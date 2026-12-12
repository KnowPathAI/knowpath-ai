"""RFC 7807 ProblemDetail errors, matching services/core's GlobalExceptionHandler shape —
one error-handling path for apps/web regardless of which backend answered.
"""

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


class ProblemDetailError(Exception):
    """`code` is the stable snake_case value the frontend switches on, shared with services/core."""

    def __init__(self, status_code: int, code: str, title: str, detail: str | None = None):
        self.status_code = status_code
        self.code = code
        self.title = title
        self.detail = detail


def _problem(
    status_code: int, code: str, title: str, detail: str | None = None, errors: list[str] | None = None
) -> JSONResponse:
    body: dict[str, object] = {"type": "about:blank", "title": title, "status": status_code, "code": code}
    if detail:
        body["detail"] = detail
    if errors:
        body["errors"] = errors
    return JSONResponse(status_code=status_code, content=body, media_type="application/problem+json")


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
        errors = [f"{'.'.join(str(p) for p in e['loc'])}: {e['msg']}" for e in exc.errors()]
        return _problem(
            status.HTTP_400_BAD_REQUEST, "validation_failed", "Invalid request fields", errors=errors
        )

    @app.exception_handler(ProblemDetailError)
    async def handle_problem_detail(_: Request, exc: ProblemDetailError) -> JSONResponse:
        return _problem(exc.status_code, exc.code, exc.title, exc.detail)

    @app.exception_handler(Exception)
    async def handle_unexpected(_: Request, exc: Exception) -> JSONResponse:
        return _problem(status.HTTP_500_INTERNAL_SERVER_ERROR, "internal_error", "Unexpected server error")
