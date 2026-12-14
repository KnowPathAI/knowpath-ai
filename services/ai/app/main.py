from fastapi import FastAPI

from app.common.errors import register_error_handlers

app = FastAPI(title="KnowPath AI - AI service")
register_error_handlers(app)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
