from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio.session import AsyncSession

from src.base.service_locator import ServiceLocator
from src.permission.permission_constants import UserRole

authorization_error = HTTPException(
    detail="Unauthorized", status_code=status.HTTP_403_FORBIDDEN
)


class PermissionService:
    """
    Permission service for checking user roles and permissions.
    """

    def __init__(self, session: AsyncSession, current_user_id: UUID) -> None:
        self.locator = ServiceLocator(session, current_user_id)
        self.session = session
        self.current_user_id = current_user_id

    async def _is_superuser(self) -> bool:
        user = await self.locator.user_service.get_current_user()
        return user.role == UserRole.SUPERUSER

    async def require_superuser(self) -> None:
        if await self._is_superuser():
            return
        raise authorization_error
