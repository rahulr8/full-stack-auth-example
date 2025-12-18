# ruff: noqa: F401
# pyright: reportUnusedImport=false

from functools import lru_cache
from ssl import VerifyMode
from typing import Annotated, AsyncGenerator

from fastapi import Depends
from redis import Redis
from sqlalchemy import Engine, create_engine
from sqlalchemy.ext.asyncio import AsyncEngine, async_sessionmaker, create_async_engine
from sqlalchemy.ext.asyncio.session import AsyncSession

from src import daos
from src.settings import get_settings

settings = get_settings()


@lru_cache
def get_redis() -> Redis:
    return Redis(
        host=settings.redis.host,
        username=settings.redis.username,
        port=settings.redis.port,
        db=settings.redis.db,
        password=settings.redis.password,
        ssl=settings.redis.ssl,
        ssl_cert_reqs=VerifyMode.CERT_NONE,
    )


@lru_cache
def get_engine() -> AsyncEngine:
    return create_async_engine(settings.postgres.uri, connect_args={"sslmode": "allow"})


@lru_cache
def get_sync_engine() -> Engine:
    return create_engine(settings.postgres.uri, connect_args={"sslmode": "allow"})


async def get_session() -> AsyncGenerator[AsyncSession, None]:
    engine = get_engine()
    Session = async_sessionmaker(bind=engine)
    async with Session() as session:
        yield session


SessionDep = Annotated[AsyncSession, Depends(get_session)]
