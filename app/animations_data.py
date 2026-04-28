"""Список анимаций. CSS в app/c/{id}.css"""
from __future__ import annotations

from pathlib import Path

_C = Path(__file__).parent / "c"

# id, name, category, description, duration_ms, easing
_RAW: list[tuple] = [
    (
        "slide-up",
        "Slide Up",
        "Transitions",
        "Element enters from bottom with spring easing",
        520,
        "cubic-bezier(0.16,1,0.3,1)",
    ),
    (
        "scale-pop",
        "Scale Pop",
        "Micro",
        "Satisfying pop effect for buttons and icons",
        400,
        "cubic-bezier(0.34,1.56,0.64,1)",
    ),
    (
        "fade-blur",
        "Fade + Blur",
        "Transitions",
        "Cinematic blur-in reveal for modals and overlays",
        450,
        "ease",
    ),
    (
        "skeleton",
        "Skeleton Load",
        "Loading",
        "Shimmer skeleton for content placeholders",
        1400,
        "linear",
    ),
    (
        "bottom-sheet",
        "Bottom Sheet",
        "Transitions",
        "Native-feel bottom sheet slide-up",
        450,
        "cubic-bezier(0.16,1,0.3,1)",
    ),
    (
        "stagger-list",
        "Stagger List",
        "Transitions",
        "List items cascade in with staggered delay",
        380,
        "ease",
    ),
    (
        "flip-card",
        "Flip Card",
        "Transitions",
        "3D flip between front and back of a card",
        600,
        "cubic-bezier(0.4,0,0.2,1)",
    ),
    (
        "zoom-center",
        "Zoom from Center",
        "Transitions",
        "Scale and fade in from the viewport center",
        480,
        "cubic-bezier(0.16,1,0.3,1)",
    ),
    (
        "crossfade",
        "Crossfade",
        "Transitions",
        "Two layers crossfade in place",
        500,
        "ease",
    ),
    (
        "ripple-tap",
        "Ripple Tap",
        "Micro",
        "Material-style radial ripple on press",
        450,
        "ease",
    ),
    (
        "toggle-switch",
        "Toggle Switch",
        "Micro",
        "Thumb glides and track fills on toggle",
        200,
        "ease",
    ),
    (
        "like-heart",
        "Like · Heart Burst",
        "Micro",
        "Burst particles around a heart on like",
        500,
        "ease",
    ),
    (
        "progress-bar",
        "Progress Bar",
        "Loading",
        "Linear progress fill 0% → 100%",
        2000,
        "linear",
    ),
    (
        "typing-dots",
        "Typing Dots",
        "Loading",
        "Bouncing three-dot typing indicator",
        1000,
        "linear",
    ),
    (
        "circular-spinner",
        "Circular Spinner",
        "Loading",
        "Rotating stroke ring",
        1200,
        "linear",
    ),
    (
        "parallax-reveal",
        "Parallax Reveal",
        "Scroll",
        "Background and foreground move at different rates",
        800,
        "linear",
    ),
    (
        "sticky-header-shrink",
        "Sticky Header Shrink",
        "Scroll",
        "Header compacts and title scales on scroll",
        700,
        "ease",
    ),
]


def _css(aid: str) -> str:
    p = _C / f"{aid}.css"
    if not p.exists():
        return ""
    return p.read_text(encoding="utf-8")


ANIMATIONS: list[dict] = [
    {
        "id": t[0],
        "name": t[1],
        "category": t[2],
        "description": t[3],
        "timing": {"duration": t[4], "easing": t[5]},
        "css": _css(t[0]),
    }
    for t in _RAW
]
BY_ID: dict[str, dict] = {a["id"]: a for a in ANIMATIONS}
DEFAULT_ID: str = ANIMATIONS[0]["id"]


def get_by_id(anim_id: str) -> dict | None:
    return BY_ID.get(anim_id)
