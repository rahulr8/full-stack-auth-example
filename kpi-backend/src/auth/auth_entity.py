from datetime import datetime as dt
from typing import Literal
from uuid import UUID

from pydantic import Field

from src.base.base_validator import BaseValidator

TokenType = Literal["bearer", "refresh", "email_verification", "reset_password"]


class Token(BaseValidator):
    # Swagger expects snake case attribute to save the access token
    # override parent class camel case conversion
    access_token: str = Field(serialization_alias="access_token")
    token_type: TokenType


class CustomClaims(BaseValidator):
    purpose: TokenType
    email_verified: bool


class TokenData(BaseValidator):
    # JWT ID
    jti: UUID
    # Subject ID - user ID as a string
    sub: UUID
    # Issued at
    iat: dt
    # Issued by
    iss: str
    # Expires at
    exp: dt
    # Signing algorithm
    alg: str
    # Type of token
    typ: str
    # Intended audience for this token
    aud: str
    # Custom claims
    custom: CustomClaims
