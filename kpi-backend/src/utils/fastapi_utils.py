from src.base.base_validator import BaseValidator
from src.settings import Settings


class DocUrl(BaseValidator):
    docs_url: str | None
    redoc_url: str | None


def public_environment(settings: Settings) -> bool:
    return settings.env in ["production", "staging"]


def get_doc_urls(settings: Settings) -> DocUrl:
    if settings.show_docs:
        return DocUrl(docs_url="/docs", redoc_url="/redoc")
    return DocUrl(docs_url=None, redoc_url=None)
