from datetime import datetime as dt
from datetime import timedelta
from typing import Annotated, Any, Literal, overload
from uuid import UUID, uuid4

import bcrypt
import jwt
from fastapi import Depends, HTTPException, Response, status
from fastapi.security import OAuth2PasswordBearer
from jwt.exceptions import InvalidTokenError
from sqlalchemy import select
from sqlalchemy.exc import NoResultFound
from sqlalchemy.ext.asyncio.session import AsyncSession

from src.auth.auth_entity import TokenData, TokenType
from src.db import get_redis
from src.settings import Settings, get_settings
from src.user.user_dao import UserDAO
from src.user.user_entity import User
from src.utils.timezones import UTC

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

credentials_exception = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Could not validate credentials",
    headers={"WWW-Authenticate": "Bearer"},
)


@overload
async def get_user_by_id(id: UUID, session: AsyncSession) -> User: ...


@overload
async def get_user_by_id(
    id: UUID, session: AsyncSession, return_dao: Literal[False]
) -> User: ...


@overload
async def get_user_by_id(
    id: UUID, session: AsyncSession, return_dao: Literal[True]
) -> UserDAO: ...


# Cannot access most services without authentication
# so we use raw SQLalchemy at the endpoint level here.
async def get_user_by_id(
    id: UUID, session: AsyncSession, return_dao: bool = False
) -> User | UserDAO:
    stmt = select(UserDAO).where(UserDAO.id == id)
    try:
        row = (await session.execute(stmt)).one()
    except NoResultFound:
        raise credentials_exception
    user_dao: UserDAO = row[0]
    if return_dao:
        return user_dao
    return User.model_validate(user_dao, from_attributes=True)


async def get_user_by_email(email: str, session: AsyncSession) -> User:
    stmt = select(UserDAO).where(UserDAO.email == email)
    try:
        row = (await session.execute(stmt)).one()
    except NoResultFound:
        raise credentials_exception
    user_dao: UserDAO = row[0]
    return User.model_validate(user_dao, from_attributes=True)


class AuthService:
    ALGORITHM = "HS256"
    REFRESH_TOKEN_EXPIRES_DAYS = 30
    ACCESS_TOKEN_EXPIRES_MINUTES = 60
    ISSUER = "api.auth-example.com"
    AUDIENCE = "app.auth-example.com"

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.redis = get_redis()

    def create_password_reset_token(self, user_id: UUID, email_verified: bool) -> str:
        return self._create_token(
            user_id,
            self.ACCESS_TOKEN_EXPIRES_MINUTES,
            purpose="reset_password",
            email_verified=email_verified,
        )

    def create_refresh_token(self, user_id: UUID, email_verified: bool) -> str:
        expires_minutes = self.REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60
        return self._create_token(
            user_id, expires_minutes, purpose="refresh", email_verified=email_verified
        )

    def create_access_token(self, user_id: UUID, email_verified: bool) -> str:
        return self._create_token(
            user_id,
            self.ACCESS_TOKEN_EXPIRES_MINUTES,
            "bearer",
            email_verified=email_verified,
        )

    def create_email_verification_token(
        self, user_id: UUID, email_verified: bool
    ) -> str:
        return self._create_token(
            user_id,
            self.ACCESS_TOKEN_EXPIRES_MINUTES,
            "email_verification",
            email_verified=email_verified,
        )

    def _create_token(
        self,
        user_id: UUID,
        expires_minutes: int,
        purpose: TokenType,
        email_verified: bool,
    ) -> str:
        now = dt.now(tz=UTC)
        expires = now + timedelta(minutes=expires_minutes)
        # JWT decode expects sub to be a string
        headers = {
            "alg": self.ALGORITHM,
            "typ": "JWT",
        }
        payload = {
            "sub": str(user_id),
            "exp": expires,
            "iat": now,
            "aud": self.AUDIENCE,
            "iss": self.ISSUER,
            "jti": str(uuid4()),
            "custom": {"purpose": purpose, "email_verified": email_verified},
        }
        encoded_jwt = jwt.encode(
            payload=payload,
            key=self.settings.secret_key,
            headers=headers,
            algorithm=self.ALGORITHM,
        )
        return encoded_jwt

    def verify_token(
        self, token: str, purpose: TokenType, require_email_verified: bool = True
    ) -> TokenData:
        token_data = self._decode_token(token)
        self._raise_if_blacklisted(token_data)
        if token_data.custom.purpose != purpose:
            raise credentials_exception
        if require_email_verified and not token_data.custom.email_verified:
            raise credentials_exception
        return token_data

    def _decode_token(self, token: str) -> TokenData:
        try:
            jwt_data: dict[str, Any] = jwt.decode_complete(
                jwt=token,
                issuer=self.ISSUER,
                audience=self.AUDIENCE,
                key=self.settings.secret_key,
                algorithms=[self.ALGORITHM],
                # Allow for clock drift
                leeway=timedelta(minutes=2),
                options={"require": ["aud", "iss", "iat", "exp", "jti"]},
            )
        except InvalidTokenError:
            raise credentials_exception

        return TokenData(**jwt_data["payload"], **jwt_data["header"])

    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        password_byte_enc = plain_password.encode("utf-8")
        hash_byte_enc = hashed_password.encode("utf-8")
        return bcrypt.checkpw(password=password_byte_enc, hashed_password=hash_byte_enc)

    def hash_password(self, password: str) -> str:
        pwd_bytes = password.encode("utf-8")
        salt = bcrypt.gensalt()
        hashed_password = bcrypt.hashpw(password=pwd_bytes, salt=salt)
        return hashed_password.decode("utf-8")

    def authenticate_user(self, email: str, password: str, user: User) -> User:
        if email != user.email:
            raise credentials_exception
        if not self.verify_password(password, user.hash):
            raise credentials_exception
        return user

    def _raise_if_blacklisted(self, token_data: TokenData) -> None:
        is_blacklisted = self.redis.get(str(token_data.jti))
        if is_blacklisted:
            raise credentials_exception

    def blacklist_token(self, token: str) -> None:
        token_data = self._decode_token(token)
        now = dt.now(tz=UTC)
        safety_buffer = timedelta(minutes=5)
        remaining = token_data.exp - now + safety_buffer
        self.redis.set(str(token_data.jti), value=1, ex=remaining)

    def set_refresh_token(self, user: User, response: Response) -> None:
        refresh_token = self.create_refresh_token(user.id, user.email_verified)
        max_age_seconds = self.REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60
        response.set_cookie(
            key="refresh_token",
            value=refresh_token,
            httponly=True,
            secure=True,
            samesite="lax",
            max_age=max_age_seconds,
        )


def authenticate(token: Annotated[str, Depends(oauth2_scheme)]) -> TokenData:
    settings = get_settings()
    auth = AuthService(settings)
    token_data = auth.verify_token(token, "bearer")
    return token_data


def authenticate_unverified(token: Annotated[str, Depends(oauth2_scheme)]) -> TokenData:
    """
    Authenticate user but allow unverified accounts
    """
    settings = get_settings()
    auth = AuthService(settings)
    token_data = auth.verify_token(token, "bearer", False)
    return token_data
