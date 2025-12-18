from datetime import datetime as dt
from uuid import UUID

from pydantic import EmailStr, Field, ValidationInfo, computed_field, field_validator

from src.base.base_validator import BaseValidator
from src.permission.permission_constants import UserRole


class UnsavedUser(BaseValidator):
    first_name: str
    last_name: str
    email: EmailStr
    password: str = Field(min_length=8, exclude=True)
    password_confirm: str = Field(min_length=8, exclude=True)
    role: UserRole

    @field_validator("password_confirm", mode="after")
    @classmethod
    def check_passwords_match(cls, value: str, info: ValidationInfo) -> str:
        if value != info.data["password"]:
            raise ValueError("Passwords do not match")
        return value


# Can't inherit from UnsavedUser because password field can't exist on User
class User(BaseValidator):
    id: UUID
    created_at: dt
    updated_at: dt
    last_login: dt | None = None
    email: EmailStr
    email_verified: bool = False
    hash: str = Field(exclude=True)
    first_name: str
    last_name: str
    role: UserRole

    @computed_field
    @property
    def name(self) -> str:
        return f"{self.first_name} {self.last_name}"


class UserReadable(BaseValidator):
    """User without sensitive fields for API responses."""
    id: UUID
    created_at: dt
    updated_at: dt
    last_login: dt | None = None
    email: EmailStr
    email_verified: bool = False
    first_name: str
    last_name: str
    role: UserRole

    @computed_field
    @property
    def name(self) -> str:
        return f"{self.first_name} {self.last_name}"


class UnsavedUserSettings(BaseValidator):
    user_id: UUID
    daily_emails: bool = True


class UserSettings(UnsavedUserSettings):
    id: UUID
    created_at: dt
    updated_at: dt
