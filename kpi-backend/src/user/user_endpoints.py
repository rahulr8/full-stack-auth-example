from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, BackgroundTasks, Depends, Security, status

from src.auth.auth_entity import TokenData
from src.auth.auth_service import authenticate, authenticate_unverified
from src.auth.auth_service import get_user_by_id as get_user_by_id_
from src.db import SessionDep
from src.dependencies.context import ContextDep
from src.user.user_entity import UnsavedUser, UnsavedUserSettings, User, UserSettings

user_router = APIRouter(prefix="/user", tags=["user"])


@user_router.get("/me")
async def get_current_user(
    token_data: Annotated[TokenData, Depends(authenticate_unverified)],
    session: SessionDep,
) -> User:
    # We can't access ctx object here because it requires verified authentication to access
    return await get_user_by_id_(token_data.sub, session)


@user_router.get("/settings/me", dependencies=[Security(authenticate)])
async def get_current_user_settings(ctx: ContextDep) -> UserSettings:
    settings = await ctx.locator.user_settings_service.get_settings_by_user_id(
        ctx.current_user_id
    )
    return settings


@user_router.put("/settings/{user_settings_id}", dependencies=[Security(authenticate)])
async def update_user_settings(
    ctx: ContextDep, user_settings_id: UUID, unsaved_settings: UnsavedUserSettings
) -> UserSettings:
    settings = await ctx.locator.user_settings_service.update(
        unsaved_settings, user_settings_id
    )
    await ctx.session.commit()
    return settings


@user_router.get("/list", dependencies=[Security(authenticate)])
async def get_users(ctx: ContextDep) -> list[User]:
    await ctx.locator.permission_service.require_superuser()

    users = await ctx.locator.user_service.list()
    return users


@user_router.post(
    "/", status_code=status.HTTP_201_CREATED, dependencies=[Security(authenticate)]
)
async def create_user(
    unsaved_user: UnsavedUser, ctx: ContextDep, background_tasks: BackgroundTasks
) -> User:
    await ctx.locator.permission_service.require_superuser()

    user_service = ctx.locator.user_service
    user = await user_service.create(unsaved_user)
    await ctx.session.commit()
    background_tasks.add_task(user_service.send_verification_email, user)
    return user


@user_router.get("/{user_id}", dependencies=[Security(authenticate)])
async def get_user_by_id(user_id: UUID, ctx: ContextDep) -> User:
    await ctx.locator.permission_service.require_superuser()

    return await ctx.locator.user_service.get_by_id(user_id)


@user_router.delete(
    "/{user_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Security(authenticate)],
)
async def delete_user_by_id(user_id: UUID, ctx: ContextDep) -> None:
    await ctx.locator.permission_service.require_superuser()

    await ctx.locator.user_service.delete(user_id)
    await ctx.session.commit()
