from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy.ext.asyncio.session import AsyncSession

from src.auth.auth_entity import TokenData
from src.auth.auth_service import authenticate
from src.base.base_validator import BaseValidator
from src.base.service_locator import ServiceLocator
from src.db import SessionDep


class Context(BaseValidator):
    session: AsyncSession
    token_data: TokenData
    locator: ServiceLocator

    @property
    def current_user_id(self) -> UUID:
        return self.token_data.sub


def get_context(
    session: SessionDep, token_data: Annotated[TokenData, Depends(authenticate)]
) -> Context:
    locator = ServiceLocator(session=session, current_user_id=token_data.sub)
    return Context(session=session, locator=locator, token_data=token_data)


ContextDep = Annotated[Context, Depends(get_context)]
