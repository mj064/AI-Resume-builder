from fastapi import APIRouter

from app.models import ATSScoreRequest, ATSScoreResponse
from app.services.ai import ClaudeClient, parse_json
from app.services.analysis import score_ats

router = APIRouter(prefix="/api/ats", tags=["ats"])
claude = ClaudeClient()


def clamp_score(value: int) -> int:
    return max(0, min(100, int(value)))


@router.post("/score", response_model=ATSScoreResponse)
async def ats_score(payload: ATSScoreRequest) -> ATSScoreResponse:
    result = score_ats(payload.resume_text, payload.job_description)

    prompt = (
        "You are an ATS resume reviewer. Return ONLY JSON with keys: "
        "score (int 0-100), keyword_match (int 0-100), matched_keywords (string[]), "
        "missing_keywords (string[]), recommendations (string[] max 6).\\n"
        f"Resume:\\n{payload.resume_text}\\n\\n"
        f"Job Description:\\n{payload.job_description}"
    )

    parsed = None
    try:
        text = await claude.complete(prompt, max_tokens=1000)
        if text:
            parsed = parse_json(text)
    except Exception:
        parsed = None

    if isinstance(parsed, dict):
        recommendations = parsed.get("recommendations")
        if isinstance(recommendations, list):
            clean_recs = [str(item).strip() for item in recommendations if str(item).strip()]
            if clean_recs:
                existing = list(result.get("recommendations", []))
                result["recommendations"] = (existing + clean_recs)[:6]

    return ATSScoreResponse(**result)
