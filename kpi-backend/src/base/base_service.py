from abc import ABC, abstractmethod
from datetime import datetime as dt
from math import ceil
from typing import List, Literal, overload
from uuid import UUID

from sqlalchemy import delete as delete_
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio.session import AsyncSession

from src.base.base_dao import BaseDAO
from src.base.base_validator import BaseValidator
from src.base.service_locator import ServiceLocator
from src.settings import Settings
from src.utils.pagination import Page, PaginationInput
from src.utils.timezones import UTC


class BaseService[
    DAO: BaseDAO,
    UNSAVED_ENTITY: BaseValidator,
    ENTITY: BaseValidator,
](ABC):
    def __init__(
        self,
        current_user_id: UUID,
        settings: Settings,
        locator: ServiceLocator,
        session: AsyncSession,
    ) -> None:
        super().__init__()
        self.current_user_id = current_user_id
        self.settings = settings
        self.session = session
        self.locator = locator

    @property
    @abstractmethod
    def dao(self) -> type[DAO]: ...

    @property
    @abstractmethod
    def entity(self) -> type[ENTITY]: ...

    @overload
    async def get_by_id(self, id: UUID) -> ENTITY: ...

    @overload
    async def get_by_id(self, id: UUID, return_dao: Literal[False]) -> ENTITY: ...

    @overload
    async def get_by_id(self, id: UUID, return_dao: Literal[True]) -> DAO: ...

    async def get_by_id(self, id: UUID, return_dao: bool = False) -> DAO | ENTITY:
        stmt = select(self.dao).where(self.dao.id == id)
        row = (await self.session.execute(stmt)).unique().one()
        dao = row.tuple()[0]
        if return_dao:
            return dao
        return self._dao_to_entity(dao)

    @overload
    async def get_by_ids(self, ids: list[UUID]) -> list[ENTITY]: ...

    @overload
    async def get_by_ids(
        self, ids: list[UUID], return_dao: Literal[False]
    ) -> list[ENTITY]: ...

    @overload
    async def get_by_ids(
        self, ids: list[UUID], return_dao: Literal[True]
    ) -> list[DAO]: ...

    async def get_by_ids(
        self, ids: list[UUID], return_dao: bool = False
    ) -> list[DAO] | list[ENTITY]:
        stmt = select(self.dao).where(self.dao.id.in_(ids))
        rows = (await self.session.execute(stmt)).unique().all()
        if return_dao:
            return [row.tuple()[0] for row in rows]
        return [self._dao_to_entity(row.tuple()[0]) for row in rows]

    @overload
    async def paginate(self, pagination_input: PaginationInput) -> Page[ENTITY]: ...

    @overload
    async def paginate(
        self, pagination_input: PaginationInput, return_dao: Literal[False]
    ) -> Page[ENTITY]: ...

    @overload
    async def paginate(
        self, pagination_input: PaginationInput, return_dao: Literal[True]
    ) -> Page[DAO]: ...

    async def paginate(
        self, pagination_input: PaginationInput, return_dao: bool = False
    ) -> Page[ENTITY] | Page[DAO]:
        offset = (pagination_input.page - 1) * pagination_input.page_size
        order_by_list = pagination_input.sql_alchemy_order_by(self.dao)
        stmt = (
            select(self.dao)
            .where(*pagination_input.filters)
            .order_by(*order_by_list)
            .offset(offset)
            .limit(pagination_input.page_size)
        )
        result = await self.session.execute(stmt)
        rows = result.unique().all()
        if return_dao:
            items = [row[0] for row in rows]
        else:
            items = [self._dao_to_entity(row[0]) for row in rows]
        stmt = (
            select(func.count()).select_from(self.dao).where(*pagination_input.filters)
        )
        result = await self.session.execute(stmt)
        row = result.one()
        row_count = row.tuple()[0]
        total_pages = ceil(row_count / pagination_input.page_size)
        return Page(
            items=items,
            total_items=row_count,
            total_pages=total_pages,
            page=pagination_input.page,
            page_size=pagination_input.page_size,
        )

    @overload
    async def create_all(
        self, unsaved_entities: list[UNSAVED_ENTITY]
    ) -> list[ENTITY]: ...

    @overload
    async def create_all(
        self, unsaved_entities: list[UNSAVED_ENTITY], return_dao: Literal[False]
    ) -> list[ENTITY]: ...

    @overload
    async def create_all(
        self, unsaved_entities: list[UNSAVED_ENTITY], return_dao: Literal[True]
    ) -> list[DAO]: ...

    async def create_all(
        self, unsaved_entities: list[UNSAVED_ENTITY], return_dao: bool = False
    ) -> list[ENTITY] | list[DAO]:
        matching_dt = dt.now(tz=UTC)
        daos: list[DAO] = []
        for entity in unsaved_entities:
            dao = self.dao(
                created_at=matching_dt,
                updated_at=matching_dt,
                **entity.model_dump(),
            )
            daos.append(dao)
        self.session.add_all(daos)
        await self.session.flush()
        if return_dao:
            return daos
        return [self._dao_to_entity(dao) for dao in daos]

    @overload
    async def create(self, unsaved_entity: UNSAVED_ENTITY) -> ENTITY: ...

    @overload
    async def create(
        self, unsaved_entity: UNSAVED_ENTITY, return_dao: Literal[False]
    ) -> ENTITY: ...

    @overload
    async def create(
        self, unsaved_entity: UNSAVED_ENTITY, return_dao: Literal[True]
    ) -> DAO: ...

    async def create(
        self, unsaved_entity: UNSAVED_ENTITY, return_dao: bool = False
    ) -> ENTITY | DAO:
        matching_dt = dt.now(tz=UTC)
        dao = self.dao(
            created_at=matching_dt,
            updated_at=matching_dt,
            **unsaved_entity.model_dump(),
        )
        self.session.add(dao)
        await self.session.flush()
        if return_dao:
            return dao
        return self._dao_to_entity(dao)

    @overload
    async def update(self, unsaved_entity: UNSAVED_ENTITY, id: UUID) -> ENTITY: ...

    @overload
    async def update(
        self, unsaved_entity: UNSAVED_ENTITY, id: UUID, return_dao: Literal[False]
    ) -> ENTITY: ...

    @overload
    async def update(
        self, unsaved_entity: UNSAVED_ENTITY, id: UUID, return_dao: Literal[True]
    ) -> DAO: ...

    async def update(
        self, unsaved_entity: UNSAVED_ENTITY, id: UUID, return_dao: bool = False
    ) -> ENTITY | DAO:
        dao = await self.get_by_id(id, return_dao=True)
        unsaved_dict = unsaved_entity.model_dump()
        for key, value in unsaved_dict.items():
            setattr(dao, key, value)
        # Ensure dao onupdate functions will fire even if no values are changed
        dao.updated_at = dt.now(tz=UTC)
        self.session.add(dao)
        await self.session.flush()
        if return_dao:
            return dao
        return self._dao_to_entity(dao)

    # Imported typing.List to avoid naming conflict with list method
    @overload
    async def list(self) -> List[ENTITY]: ...

    @overload
    async def list(self, return_dao: Literal[False]) -> List[ENTITY]: ...

    @overload
    async def list(self, return_dao: Literal[True]) -> List[DAO]: ...

    async def list(self, return_dao: bool = False) -> List[ENTITY] | List[DAO]:
        stmt = select(self.dao).order_by(self.dao.updated_at.desc())
        rows = (await self.session.execute(stmt)).unique().all()
        if return_dao:
            return [row[0] for row in rows]
        return [self._dao_to_entity(row[0]) for row in rows]

    async def delete(self, id: UUID) -> None:
        dao = await self.get_by_id(id, return_dao=True)
        await self.session.delete(dao)

    async def bulk_delete(self, ids: List[UUID]) -> None:
        stmt = delete_(self.dao).where(self.dao.id.in_(ids))
        await self.session.execute(stmt)

    def _dao_to_entity(self, dao: DAO) -> ENTITY:
        return self.entity.model_validate(dao, from_attributes=True)
