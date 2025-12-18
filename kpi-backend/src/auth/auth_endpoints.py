from datetime import datetime as dt
from typing import Annotated
from uuid import UUID

from fastapi import (
    APIRouter,
    BackgroundTasks,
    Cookie,
    Depends,
    HTTPException,
    Request,
    Response,
    Security,
    status,
)
from fastapi.security import OAuth2PasswordRequestForm

from src.auth.auth_entity import Token
from src.auth.auth_service import (
    AuthService,
    authenticate,
    credentials_exception,
    get_user_by_email,
    get_user_by_id,
    oauth2_scheme,
)
from src.db import SessionDep
from src.dependencies.context import ContextDep
from src.email_.email_client import EmailClient
from src.email_.email_entity import EmailRecipient
from src.email_.email_template_repo import (
    EMAIL_VERIFICATION_TEMPLATE_ID,
    RESET_PASSWORD_TEMPLATE_ID,
)
from src.permission.permission_constants import UserRole
from src.settings import get_settings
from src.user.user_entity import User
from src.utils.timezones import UTC

auth_router = APIRouter(prefix="/auth", tags=["auth"])


@auth_router.post(
    "/imposter",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Security(authenticate)],
)
async def imposter(
    response: Response,
    ctx: ContextDep,
    user_id: UUID,
) -> Token:
    await ctx.locator.permission_service.require_superuser()

    settings = get_settings()
    auth_service = AuthService(settings)
    user = await ctx.locator.user_service.get_by_id(user_id)
    if user.role == UserRole.SUPERUSER:
        raise HTTPException(400, "Cannot imposter superuser")

    access_token = auth_service.create_access_token(user.id, user.email_verified)
    auth_service.set_refresh_token(user, response)
    return Token(access_token=access_token, token_type="bearer")


@auth_router.post("/login", status_code=status.HTTP_201_CREATED)
async def login(
    response: Response,
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    session: SessionDep,
    background_tasks: BackgroundTasks,
) -> Token:
    settings = get_settings()
    auth_service = AuthService(settings)
    user = await get_user_by_email(form_data.username, session)
    user = auth_service.authenticate_user(form_data.username, form_data.password, user)
    access_token = auth_service.create_access_token(user.id, user.email_verified)
    auth_service.set_refresh_token(user, response)
    user_dao = await get_user_by_id(user.id, session, return_dao=True)
    user_dao.last_login = dt.now(tz=UTC)
    email_verified = user_dao.email_verified
    session.add(user_dao)
    await session.commit()

    if email_verified:
        return Token(access_token=access_token, token_type="bearer")

    # Send verification email
    verification_token = auth_service.create_email_verification_token(
        user.id, user.email_verified
    )

    # Can't use email service because we aren't authenticated
    email_client = EmailClient()
    template = email_client.get_active_template(EMAIL_VERIFICATION_TEMPLATE_ID)
    verification_url = (
        f"{settings.frontend_domain}/login/verify?token={verification_token}"
    )
    recipient = EmailRecipient(
        email=user.email,
        personalizations={"verification_url": verification_url},
    )
    background_tasks.add_task(
        email_client.send_email_template_to_recipients,
        template,
        [recipient],
        email_client.from_email,
    )

    return Token(access_token=access_token, token_type="bearer")


@auth_router.post("/refresh", status_code=status.HTTP_201_CREATED)
async def refresh_access_token(request: Request) -> Token:
    settings = get_settings()
    auth_service = AuthService(settings)
    refresh_token = request.cookies.get("refresh_token")
    if not refresh_token:
        raise credentials_exception

    token_data = auth_service.verify_token(refresh_token, "refresh")
    access_token = auth_service.create_access_token(
        user_id=token_data.sub, email_verified=token_data.custom.email_verified
    )
    return Token(access_token=access_token, token_type="bearer")


@auth_router.post("/logout")
async def logout(
    response: Response,
    access_token: Annotated[str, Depends(oauth2_scheme)],
    refresh_token: Annotated[str | None, Cookie()],
) -> None:
    settings = get_settings()
    auth_service = AuthService(settings)
    if refresh_token is None:
        raise credentials_exception

    auth_service.blacklist_token(refresh_token)
    auth_service.blacklist_token(access_token)
    response.delete_cookie(key="refresh_token")


@auth_router.post("/resend-email-verification")
async def resend_email_verification(
    access_token: Annotated[str, Depends(oauth2_scheme)],
    session: SessionDep,
    background_tasks: BackgroundTasks,
) -> None:
    settings = get_settings()
    auth_service = AuthService(settings)
    try:
        token_data = auth_service.verify_token(
            access_token, "bearer", require_email_verified=False
        )
    except ValueError:
        raise credentials_exception

    user = await get_user_by_id(token_data.sub, session)
    verification_token = auth_service.create_email_verification_token(
        user.id, user.email_verified
    )

    # Can't use email service because we aren't authenticated
    email_client = EmailClient()
    template = email_client.get_active_template(EMAIL_VERIFICATION_TEMPLATE_ID)
    verification_url = (
        f"{settings.frontend_domain}/login/verify?token={verification_token}"
    )
    recipient = EmailRecipient(
        email=user.email,
        personalizations={"verification_url": verification_url},
    )
    background_tasks.add_task(
        email_client.send_email_template_to_recipients,
        template,
        [recipient],
        email_client.from_email,
    )


@auth_router.post("/verify-email")
async def verify_email(
    response: Response,
    token: str,
    session: SessionDep,
) -> Token:
    settings = get_settings()
    auth_service = AuthService(settings)
    try:
        token_data = auth_service.verify_token(
            token, "email_verification", require_email_verified=False
        )
    except ValueError:
        raise credentials_exception
    user_dao = await get_user_by_id(token_data.sub, session, return_dao=True)
    user = User.model_validate(user_dao, from_attributes=True)
    user_dao.email_verified = True
    session.add(user_dao)
    await session.commit()
    auth_service.set_refresh_token(user, response)
    access_token = auth_service.create_access_token(user.id, email_verified=True)
    return Token(access_token=access_token, token_type="bearer")


@auth_router.post("/forgot-password")
async def forgot_password(
    email: str,
    session: SessionDep,
    background_tasks: BackgroundTasks,
) -> None:
    settings = get_settings()
    auth_service = AuthService(settings)

    try:
        user = await get_user_by_email(email, session)
    except HTTPException:
        # Don't let caller know there is no user for this email address
        return None
    token = auth_service.create_password_reset_token(user.id, user.email_verified)

    # Can't use email service because we aren't authenticated
    email_client = EmailClient()
    template = email_client.get_active_template(RESET_PASSWORD_TEMPLATE_ID)
    recipient = EmailRecipient(
        email=user.email,
        personalizations={
            "reset_password_url": f"https://{settings.frontend_domain}/login/reset-password?token={token}"
        },
    )
    background_tasks.add_task(
        email_client.send_email_template_to_recipients,
        template,
        [recipient],
        email_client.from_email,
    )


@auth_router.post("/reset-password")
async def reset_password(
    token: str,
    password: str,
    session: SessionDep,
) -> None:
    settings = get_settings()
    auth_service = AuthService(settings)
    token_data = auth_service.verify_token(
        token, "reset_password", require_email_verified=False
    )
    user = await get_user_by_id(token_data.sub, session, return_dao=True)
    hashed = auth_service.hash_password(password)
    user.hash = hashed
    session.add(user)
    await session.commit()
