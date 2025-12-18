from enum import StrEnum, auto


class UserRole(StrEnum):
    """User roles for the application."""
    USER = auto()
    ADMIN = auto()
    SUPERUSER = auto()
