"""Sample test for services/ai: errors are RFC 7807 `application/problem+json` with a stable `code`."""

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.common.errors import ProblemDetailError, register_error_handlers

app = FastAPI()
register_error_handlers(app)


@app.get("/boom")
async def boom() -> None:
    raise ProblemDetailError(404, "not_found", "Resource not found")


@app.get("/items/{item_id}")
async def get_item(item_id: int) -> dict[str, int]:
    return {"id": item_id}


client = TestClient(app)


def test_problem_detail_error_has_code_and_problem_json() -> None:
    response = client.get("/boom")

    assert response.status_code == 404
    assert response.headers["content-type"].startswith("application/problem+json")
    assert response.json()["code"] == "not_found"


def test_validation_error_returns_400_validation_failed() -> None:
    response = client.get("/items/not-a-number")

    assert response.status_code == 400
    assert response.headers["content-type"].startswith("application/problem+json")
    assert response.json()["code"] == "validation_failed"
