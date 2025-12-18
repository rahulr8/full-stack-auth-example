from functools import lru_cache
from typing import Literal

from pydantic import EmailStr
from pydantic_settings import (
    BaseSettings,
    PydanticBaseSettingsSource,
    SettingsConfigDict,
)

EnvType = Literal["development", "staging", "production", "testing"]


class Sendgrid(BaseSettings):
    api_key: str = ""
    from_email: EmailStr = "hello@example.com"


class Redis(BaseSettings):
    host: str = "localhost"
    username: str | None = None
    port: int = 6379
    db: int = 0
    protocol: int = 3
    password: str | None = None
    ssl: bool = False


class Postgres(BaseSettings):
    user: str = "postgres"
    host: str = "localhost"
    port: int = 5432
    password: str | None = None
    db_name: str = "auth_example"

    @property
    def uri(self) -> str:
        return f"postgresql+psycopg://{self.user}:{self.password}@{self.host}:{self.port}/{self.db_name}"


class UserDefault(BaseSettings):
    email: str = "admin@example.com"
    password: str = "admin"
    first_name: str = "Admin"
    last_name: str = "User"


class FastAPI(BaseSettings):
    port: int = 8000
    host: str = "localhost"
    reload: bool = True


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_nested_delimiter="__")

    frontend_domain: str = "http://localhost:3000"
    env: EnvType = "development"
    show_docs: bool = True

    # Generate your own secret key with: openssl rand -hex 32
    secret_key: str = "your-secret-key-change-in-production"
    user_default: UserDefault = UserDefault()
    postgres: Postgres = Postgres()
    sendgrid: Sendgrid = Sendgrid()
    redis: Redis = Redis()
    fast_api: FastAPI = FastAPI()

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        return (
            env_settings,
            init_settings,
            dotenv_settings,
            file_secret_settings,
        )


@lru_cache()
def get_settings() -> Settings:
    return Settings()
