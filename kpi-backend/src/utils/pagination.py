from typing import Any, Literal

from pydantic import Field
from sqlalchemy import ColumnElement, UnaryExpression

from src.base.base_dao import BaseDAO
from src.base.base_validator import BaseValidator


class OrderBy(BaseValidator):
    column_name: str = Field(default="id")
    direction: Literal["asc", "desc"] = Field(default="asc")

    def to_sql_alchemy_order_by(
        self, table: type[BaseDAO]
    ) -> UnaryExpression[ColumnElement[Any]]:
        """Returns SQLAlchemy sort clause e.g. OrganizationDAO.id.desc()"""
        column = getattr(table, self.column_name)
        return getattr(column, self.direction)()


class PaginationInput(BaseValidator):
    page: int
    page_size: int = Field(default=10, lt=101)
    order_by: list[OrderBy]
    filters: list[ColumnElement[bool]] = Field(default_factory=lambda: [])

    def sql_alchemy_order_by(
        self, table: type[BaseDAO]
    ) -> list[UnaryExpression[ColumnElement[Any]]]:
        rv: list[UnaryExpression[ColumnElement[Any]]] = []
        for order_by in self.order_by:
            stmt = order_by.to_sql_alchemy_order_by(table)
            rv.append(stmt)
        return rv


class Page[T: BaseValidator | BaseDAO](BaseValidator):
    items: list[T]
    total_pages: int
    total_items: int
    page: int
    page_size: int
