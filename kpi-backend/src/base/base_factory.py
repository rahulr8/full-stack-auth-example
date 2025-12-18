# pyright: reportIncompatibleVariableOverride=false

from datetime import datetime as dt
from uuid import uuid4

from factory.alchemy import (
    SESSION_PERSISTENCE_COMMIT,
    SESSION_PERSISTENCE_FLUSH,
    SQLAlchemyModelFactory,
)
from factory.declarations import LazyFunction
from faker import Faker
from sqlalchemy.orm import Session, sessionmaker

from src.base.base_dao import BaseDAO
from src.db import get_sync_engine
from src.settings import get_settings
from src.utils.timezones import UTC

settings = get_settings()
fake = Faker()


def get_sync_session() -> Session:
    engine = get_sync_engine()
    Session = sessionmaker(bind=engine)
    return Session()


# When creating factories, only include SQLAlchemy relationships on the factory if necessary for factory creation.
# I.e. An organization requires a hierarchy to exist, but does not require users
# Therefore we define a subfactory on org for hierarchy, but do no include a users attribute.
# Allowing the factory to fall back to the DAO `users` attribute instead


class BaseFactory[T: BaseDAO](SQLAlchemyModelFactory):
    class Meta:
        model = BaseDAO
        abstract = True
        sqlalchemy_session = get_sync_session()

        # Commit if not testing (i.e. seed script)
        # Dont commit if testing
        sqlalchemy_session_persistence = (
            SESSION_PERSISTENCE_FLUSH
            if settings.env == "testing"
            else SESSION_PERSISTENCE_COMMIT
        )

    id = LazyFunction(lambda: uuid4())
    created_at = LazyFunction(lambda: dt.now(tz=UTC))
    updated_at = LazyFunction(lambda: dt.now(tz=UTC))

    @classmethod
    def create(cls, **kwargs) -> T:
        """
        Support type hints when calling `factory.create`
        """
        return super().create(**kwargs)
