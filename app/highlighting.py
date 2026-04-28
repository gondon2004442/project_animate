"""Подсветка CSS через Pygments (сервер)."""
from __future__ import annotations

from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import CssLexer


def highlight_css(code: str) -> str:
    if not code.strip():
        return ""
    fm = HtmlFormatter(
        style="github-dark",
        wrapcode=True,
        noclasses=True,
    )
    return highlight(code, CssLexer(), fm)
