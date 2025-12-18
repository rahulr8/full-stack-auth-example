from pydantic import AliasGenerator, BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class BaseValidator(BaseModel):
    model_config = ConfigDict(
        alias_generator=AliasGenerator(alias=to_camel),
        populate_by_name=True,
        arbitrary_types_allowed=True,
        extra="forbid",
        str_min_length=1,
    )

    @classmethod
    def get_model_name(cls) -> str:
        return cls.__name__.lower()
