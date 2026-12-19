"""Build deck.pptx from a deck JSON with python-pptx (SCRUM-305 spike).

Usage: python make_deck.py [deck.json] [out/deck.pptx]
"""

from __future__ import annotations

import math
import sys
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, MSO_AUTO_SIZE
from pptx.oxml.xmlchemy import OxmlElement
from pptx.presentation import Presentation as PresentationType
from pptx.slide import Slide as PptxSlide
from pptx.text.text import Font
from pptx.util import Inches, Pt

from deck_schema import Deck, Slide, load_deck

# Noto Sans covers Vietnamese diacritics. If the font is missing LibreOffice substitutes another
# one with different metrics, which is the usual cause of overflowing text in the PDF.
FONT = "Noto Sans"
# python-pptx leaves the RGBColor constructor unannotated.
INK = RGBColor(0x1F, 0x29, 0x37)  # type: ignore[no-untyped-call]
MUTED = RGBColor(0x6B, 0x72, 0x80)  # type: ignore[no-untyped-call]
ACCENT = RGBColor(0x25, 0x63, 0xEB)  # type: ignore[no-untyped-call]

SOURCES_LABEL = {"vi": "Nguồn", "en": "Sources"}

# Rough capacity of the body box at 22 pt: used only to warn, never to block.
BODY_CHARS_PER_LINE = 70
BODY_MAX_LINES = 11


def _style_run(run_font: Font, size: int, *, bold: bool, color: RGBColor) -> None:
    run_font.name = FONT
    run_font.size = Pt(size)
    run_font.bold = bold
    run_font.color.rgb = color


def _add_title(slide: PptxSlide, text: str) -> None:
    box = slide.shapes.add_textbox(Inches(0.7), Inches(0.45), Inches(11.9), Inches(1.3))
    frame = box.text_frame
    frame.word_wrap = True
    frame.vertical_anchor = MSO_ANCHOR.MIDDLE
    run = frame.paragraphs[0].add_run()
    run.text = text
    _style_run(run.font, 32, bold=True, color=INK)


def _add_bullets(slide: PptxSlide, bullets: list[str]) -> None:
    box = slide.shapes.add_textbox(Inches(0.7), Inches(1.9), Inches(11.9), Inches(4.4))
    frame = box.text_frame
    frame.word_wrap = True
    # normAutofit: LibreOffice shrinks on render, PowerPoint applies it on first edit.
    frame.auto_size = MSO_AUTO_SIZE.TEXT_TO_FIT_SHAPE
    for index, bullet in enumerate(bullets):
        paragraph = frame.paragraphs[0] if index == 0 else frame.add_paragraph()
        paragraph.space_after = Pt(10)
        run = paragraph.add_run()
        run.text = bullet
        _style_run(run.font, 22, bold=False, color=INK)
        # A plain textbox has no bullet glyph; pPr children must follow schema order,
        # so the bullet goes after spcAft.
        properties = paragraph._p.get_or_add_pPr()
        properties.set("marL", "342900")
        properties.set("indent", "-342900")
        bullet_char = OxmlElement("a:buChar")
        bullet_char.set("char", "•")
        properties.append(bullet_char)


def _add_sources(slide: PptxSlide, content: Slide) -> None:
    box = slide.shapes.add_textbox(Inches(0.7), Inches(6.55), Inches(11.9), Inches(0.6))
    frame = box.text_frame
    frame.word_wrap = True
    refs = "   ".join(
        f"[{i}] {c.title} (wiki {c.page_id} · r{c.revision_id})"
        for i, c in enumerate(content.citations, start=1)
    )
    run = frame.paragraphs[0].add_run()
    run.text = f"{SOURCES_LABEL[content.lang]}: {refs}"
    _style_run(run.font, 12, bold=False, color=MUTED)


def _accent_bar(slide: PptxSlide) -> None:
    bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(0.25), Inches(7.5))
    bar.fill.solid()
    bar.fill.fore_color.rgb = ACCENT
    bar.line.fill.background()


def estimated_body_lines(bullets: list[str]) -> int:
    return sum(math.ceil(len(b) / BODY_CHARS_PER_LINE) for b in bullets)


def build_presentation(deck: Deck) -> PresentationType:
    prs = Presentation()
    prs.slide_width = Inches(13.333)  # 16:9
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]
    for number, content in enumerate(deck.slides, start=1):
        slide = prs.slides.add_slide(blank_layout)
        _accent_bar(slide)
        _add_title(slide, content.title)
        _add_bullets(slide, content.bullets)
        _add_sources(slide, content)
        slide.notes_slide.notes_text_frame.text = content.notes
        lines = estimated_body_lines(content.bullets)
        if lines > BODY_MAX_LINES:
            print(f"WARN slide {number}: ~{lines} body lines, may overflow", file=sys.stderr)
    return prs


def main() -> None:
    deck_path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("sample_deck.json")
    out_path = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("out/deck.pptx")
    deck = load_deck(deck_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    build_presentation(deck).save(str(out_path))
    print(f"wrote {out_path} ({len(deck.slides)} slides)")


if __name__ == "__main__":
    main()
