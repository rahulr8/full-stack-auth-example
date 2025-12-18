from __future__ import annotations

from typing import TYPE_CHECKING
from uuid import UUID

from sqlalchemy.ext.asyncio.session import AsyncSession

from src.settings import get_settings

if TYPE_CHECKING:
    from src.auth.auth_service import AuthService
    from src.permission.permission_service import PermissionService
    from src.user.user_service import UserService, UserSettingsService


class ServiceLocator:
    def __init__(self, session: AsyncSession, current_user_id: UUID) -> None:
        self.settings = get_settings()
        self.session = session
        self.current_user_id = current_user_id

        self._user_service: UserService | None = None
        self._user_settings_service: UserSettingsService | None = None
        self._permission_service: PermissionService | None = None
        self._auth_service: AuthService | None = None

    @property
    def user_service(self) -> UserService:
        if self._user_service:
            return self._user_service

        from src.user.user_service import UserService

        self._user_service = UserService(
            self.current_user_id, self.settings, self, self.session
        )
        return self._user_service

    @property
    def user_settings_service(self) -> UserSettingsService:
        if self._user_settings_service:
            return self._user_settings_service

        from src.user.user_service import UserSettingsService

        self._user_settings_service = UserSettingsService(
            self.current_user_id, self.settings, self, self.session
        )
        return self._user_settings_service

    @property
    def permission_service(self) -> PermissionService:
        if self._permission_service:
            return self._permission_service

        from src.permission.permission_service import PermissionService

        self._permission_service = PermissionService(self.session, self.current_user_id)
        return self._permission_service

    @property
    def auth_service(self) -> AuthService:
        if self._auth_service:
            return self._auth_service

        from src.auth.auth_service import AuthService

        self._auth_service = AuthService(self.settings)
        return self._auth_service
