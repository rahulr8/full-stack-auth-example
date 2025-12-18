# pyright: reportIncompatibleMethodOverride=false
from datetime import datetime as dt
from uuid import UUID

from sqlalchemy import select

from src.base.base_service import BaseService
from src.email_.email_client import EmailClient
from src.email_.email_entity import EmailRecipient
from src.email_.email_template_repo import EMAIL_VERIFICATION_TEMPLATE_ID
from src.user.user_dao import UserDAO, UserSettingsDAO
from src.user.user_entity import UnsavedUser, UnsavedUserSettings, User, UserSettings
from src.utils.timezones import UTC


class UserService(BaseService[UserDAO, UnsavedUser, User]):
    @property
    def dao(self) -> type[UserDAO]:
        return UserDAO

    @property
    def entity(self) -> type[User]:
        return User

    async def get_current_user(self) -> User:
        return await self.get_by_id(self.current_user_id)

    async def get_user_by_email(self, email: str) -> User:
        stmt = select(self.dao).where(self.dao.email == email)
        result = (await self.session.execute(stmt)).one()
        user_dao: UserDAO = result[0]
        return self._dao_to_entity(user_dao)

    async def create(self, unsaved_user: UnsavedUser) -> User:
        hash = self.locator.auth_service.hash_password(unsaved_user.password)

        matching_dt = dt.now(tz=UTC)
        dao = self.dao(
            created_at=matching_dt,
            updated_at=matching_dt,
            last_login=matching_dt,
            hash=hash,
            email_verified=False,
            **unsaved_user.model_dump(),
        )
        self.session.add(dao)
        await self.session.flush()

        user = self._dao_to_entity(dao)

        # Each user needs settings
        unsaved_settings = UnsavedUserSettings(
            user_id=user.id, daily_emails=True
        )
        await self.locator.user_settings_service.create(unsaved_settings)

        return user

    def send_verification_email(self, user: User) -> None:
        verification_token = self.locator.auth_service.create_email_verification_token(
            user.id, user.email_verified
        )
        verification_url = (
            f"{self.settings.frontend_domain}/login/verify?token={verification_token}"
        )

        email_client = EmailClient()
        template = email_client.get_active_template(EMAIL_VERIFICATION_TEMPLATE_ID)
        recipient = EmailRecipient(
            email=user.email,
            personalizations={"verification_url": verification_url},
        )
        email_client.send_email_template_to_recipients(
            template, [recipient], email_client.from_email
        )


class UserSettingsService(
    BaseService[UserSettingsDAO, UnsavedUserSettings, UserSettings]
):
    @property
    def dao(self) -> type[UserSettingsDAO]:
        return UserSettingsDAO

    @property
    def entity(self) -> type[UserSettings]:
        return UserSettings

    async def get_settings_by_user_id(self, user_id: UUID) -> UserSettings:
        stmt = select(self.dao).where(self.dao.user_id == user_id)
        result = await self.session.execute(stmt)
        dao = result.one()
        return self._dao_to_entity(dao.tuple()[0])
