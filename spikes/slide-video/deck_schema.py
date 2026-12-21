"""Deck JSON schema shared by the spike scripts (SCRUM-305).

In production the deck comes from the LLM through the Gateway; here it is hand-written.
The length limits exist so text cannot overflow a slide: they are the first line of defence
against overflow, auto-fit in PowerPoint/LibreOffice is the second.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, Field, field_validator

MAX_TITLE_CHARS = 60
MAX_BULLETS = 6
MAX_BULLET_CHARS = 90


class Citation(BaseModel):
    # Mirrors the wiki snapshot core sends in the job message: ai never calls core back.
    page_id: str
    revision_id: int
    title: str
    passage: str = Field(min_length=1)


class Slide(BaseModel):
    title: str = Field(min_length=1, max_length=MAX_TITLE_CHARS)
    bullets: list[str] = Field(min_length=1, max_length=MAX_BULLETS)
    notes: str = Field(min_length=1)
    citations: list[Citation] = Field(min_length=1)
    lang: Literal["vi", "en"] = "vi"

    @field_validator("bullets")
    @classmethod
    def _bullet_length(cls, bullets: list[str]) -> list[str]:
        too_long = [b for b in bullets if len(b) > MAX_BULLET_CHARS]
        if too_long:
            raise ValueError(f"bullet longer than {MAX_BULLET_CHARS} chars: {too_long[0]!r}")
        return bullets


class Deck(BaseModel):
    title: str
    slides: list[Slide] = Field(min_length=1, max_length=20)


def load_deck(path: Path) -> Deck:
    return Deck.model_validate(json.loads(path.read_text(encoding="utf-8")))
