# pyright: reportIncompatibleVariableOverride=false

from factory.declarations import Iterator, LazyFunction, SelfAttribute, SubFactory

from src.base.base_factory import BaseFactory, fake
from src.user.user_dao import UserDAO, UserSettingsDAO
from src.permission.permission_constants import UserRole


class UserFactory(BaseFactory[UserDAO]):
    class Meta:
        model = UserDAO
        sqlalchemy_get_or_create = ("email",)

    first_name = LazyFunction(fake.first_name)
    last_name = LazyFunction(fake.last_name)
    email = LazyFunction(fake.email)
    email_verified = LazyFunction(fake.boolean)
    hash = LazyFunction(fake.sha256)
    last_login = LazyFunction(fake.past_date)
    role = Iterator([UserRole.USER, UserRole.ADMIN])


class UserSettingsFactory(BaseFactory[UserSettingsDAO]):
    class Meta:
        model = UserSettingsDAO

    user_id = SelfAttribute("user.id")
    daily_emails = LazyFunction(fake.boolean)

    user = SubFactory("src.user.user_factory.UserFactory")
