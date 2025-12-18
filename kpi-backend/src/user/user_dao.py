from __future__ import annotations

import uuid
from datetime import datetime as dt

from sqlalchemy import DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.base.base_dao import BaseDAO
from src.permission.permission_constants import UserRole


class UserDAO(BaseDAO):
    __tablename__ = "user"

    first_name: Mapped[str] = mapped_column()
    last_name: Mapped[str] = mapped_column()
    email: Mapped[str] = mapped_column(unique=True, index=True)
    email_verified: Mapped[bool] = mapped_column()
    hash: Mapped[str] = mapped_column()
    last_login: Mapped[dt] = mapped_column(DateTime(timezone=True))
    role: Mapped[UserRole] = mapped_column()

    settings: Mapped[UserSettingsDAO] = relationship(
        "UserSettingsDAO", back_populates="user"
    )


class UserSettingsDAO(BaseDAO):
    __tablename__ = "user_settings"

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("user.id"))
    daily_emails: Mapped[bool] = mapped_column(default=True)

    user: Mapped[UserDAO] = relationship("UserDAO", back_populates="settings")
