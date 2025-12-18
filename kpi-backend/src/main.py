from typing import Literal

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.routing import APIRoute

from src.auth.auth_endpoints import auth_router
from src.settings import get_settings
from src.user.user_endpoints import user_router
from src.utils.fastapi_utils import get_doc_urls

settings = get_settings()

doc_urls = get_doc_urls(settings)
app = FastAPI(
    title="Full-Stack Auth Example",
    summary="Full-stack authentication example with FastAPI, Next.js, and JWT",
    # Hide docs on prod/staging
    docs_url=doc_urls.docs_url,
    redoc_url=doc_urls.redoc_url,
    # Collapse swagger UI dropdowns by default
    swagger_ui_parameters={"docExpansion": "none"},
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://localhost:3000"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "Cookie"],
)


@app.get("/")
async def health_check() -> Literal["ok"]:
    return "ok"


app.include_router(router=auth_router)
app.include_router(router=user_router)


def use_route_names_as_operation_ids(app: FastAPI) -> None:
    """
    Simplify operation IDs so that generated API clients have simpler function
    names.
    """
    for route in app.routes:
        if isinstance(route, APIRoute):
            route.operation_id = route.name


use_route_names_as_operation_ids(app)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        app="main:app",
        host=settings.fast_api.host,
        port=settings.fast_api.port,
        reload=settings.fast_api.reload,
    )
