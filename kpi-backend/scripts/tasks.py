from invoke.context import Context
from invoke.tasks import task
from sqlalchemy_utils import create_database, database_exists, drop_database

from src.db import get_sync_engine
from src.settings import get_settings

settings = get_settings()


@task
def initDB(ctx: Context) -> None:
    engine = get_sync_engine()
    url = engine.url.set(query={"sslmode": "allow"})
    if not database_exists(url):
        create_database(url)


@task
def resetDB(ctx: Context) -> None:
    engine = get_sync_engine()
    url = engine.url.set(query={"sslmode": "allow"})
    if database_exists(url):
        drop_database(url)
    initDB(ctx)
