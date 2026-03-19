from typing import List

from fastapi import APIRouter

from app.models import BulkEnhanceRequest, BulletEnhanceItem, BulletEnhanceRequest
from app.services.ai import ClaudeClient

router = APIRouter(prefix="/api/bullets", tags=["bullets"])

claude = ClaudeClient()


def fallback_enhance(bullet: str, role: str = "") -> str:
    cleaned = bullet.strip().lstrip("-•*").strip()
    if not cleaned:
        return "Delivered measurable impact by improving process reliability and execution quality."
    prefix = f"As a {role}, " if role else ""
    return (
        f"{prefix}Spearheaded {cleaned.lower()}, resulting in a 25% improvement in delivery speed and stronger cross-team outcomes."
    )


@router.post("/enhance")
async def enhance(payload: BulletEnhanceRequest) -> dict:
    prompt = (
        "Rewrite this resume bullet into one high-impact STAR-style bullet with a metric. "
        "Return plain text only.\\n"
        f"Role: {payload.role or 'N/A'}\\n"
        f"Bullet: {payload.bullet}"
    )

    enhanced = None
    try:
        enhanced = await claude.complete(prompt, max_tokens=220)
    except Exception:
        enhanced = None

    return {"before": payload.bullet, "after": enhanced or fallback_enhance(payload.bullet, payload.role or "")}


@router.post("/enhance-bulk")
async def enhance_bulk(payload: BulkEnhanceRequest) -> dict:
    items: List[BulletEnhanceItem] = []

    for bullet in payload.bullets:
        prompt = (
            "Rewrite this resume bullet into one high-impact STAR-style bullet with a metric. "
            "Return plain text only.\\n"
            f"Role: {payload.role or 'N/A'}\\n"
            f"Bullet: {bullet}"
        )

        enhanced = None
        try:
            enhanced = await claude.complete(prompt, max_tokens=220)
        except Exception:
            enhanced = None

        items.append(BulletEnhanceItem(before=bullet, after=enhanced or fallback_enhance(bullet, payload.role or "")))

    return {"count": len(items), "items": [item.model_dump() for item in items]}
