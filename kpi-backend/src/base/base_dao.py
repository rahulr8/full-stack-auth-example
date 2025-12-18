import uuid
from datetime import datetime as dt
from typing import Any

from sqlalchemy import DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.ext.asyncio import AsyncAttrs
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from src.utils.timezones import UTC


class BaseDAO(AsyncAttrs, DeclarativeBase):
    __abstract__ = True

    # UUID(as_uuid=True) needed for `.fake` method to detect the type as UUID
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    created_at: Mapped[dt] = mapped_column(
        DateTime(timezone=True),
        index=True,
        default=lambda: dt.now(tz=UTC),
    )
    updated_at: Mapped[dt] = mapped_column(
        DateTime(timezone=True),
        index=True,
        default=lambda: dt.now(tz=UTC),
        onupdate=lambda: dt.now(tz=UTC),
    )

    def __repr__(self) -> str:
        return f"<{self.__class__.__name__}(id={self.id})>"

    def to_dict(self) -> dict[str, Any]:
        rv: dict[str, Any] = {}
        for column in self.__table__.columns:
            rv[column.name] = getattr(self, column.name)
        return rv
