from __future__ import annotations

import json
import os
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.animations_data import ANIMATIONS, DEFAULT_ID, get_by_id
from app.highlighting import highlight_css

BASE = Path(__file__).resolve().parent.parent
app = FastAPI()
app.mount("/static", StaticFiles(directory=BASE / "static"), name="static")
templates = Jinja2Templates(directory=str(BASE / "templates"))

SITE = os.environ.get("SITE_URL", "http://localhost:8000").rstrip("/")


@app.get("/")
def root():
    return RedirectResponse(url=f"/animations/{DEFAULT_ID}", status_code=302)


@app.get("/animations/{anim_id}", response_class=HTMLResponse)
def anim_page(request: Request, anim_id: str) -> HTMLResponse:
    a = get_by_id(anim_id)
    if not a:
        return templates.TemplateResponse(
            "404.html",
            {
                "request": request,
                "site": SITE,
                "default_id": DEFAULT_ID,
            },
            status_code=404,
        )
    code_html = highlight_css(a["css"])
    an_brief = json.dumps(
        [{"id": x["id"], "n": x["name"], "c": x["category"]} for x in ANIMATIONS]
    )
    return templates.TemplateResponse(
        "animation.html",
        {
            "request": request,
            "animation": a,
            "animations": ANIMATIONS,
            "code_html": code_html,
            "animations_json": an_brief,
            "site": SITE,
            "default_id": DEFAULT_ID,
        },
    )
