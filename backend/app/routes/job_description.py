from fastapi import APIRouter

from app.models import ParseJDRequest, ParseJDResponse
from app.services.ai import ClaudeClient, parse_json
from app.services.analysis import extract_keywords

router = APIRouter(prefix="/api/job-description", tags=["job-description"])

claude = ClaudeClient()


@router.post("/parse", response_model=ParseJDResponse)
async def parse_job_description(payload: ParseJDRequest) -> ParseJDResponse:
    prompt = (
        "Extract skills, requirements, seniority level, and a concise summary from this job description. "
        "Return ONLY JSON with keys: skills (string[]), requirements (string[]), seniority_level (string), summary (string).\\n"
        f"job_description={payload.job_description}"
    )

    parsed = None
    try:
        text = await claude.complete(prompt, max_tokens=1200)
        if text:
            parsed = parse_json(text)
    except Exception:
        parsed = None

    if isinstance(parsed, dict):
        skills = parsed.get("skills", [])
        requirements = parsed.get("requirements", [])
        seniority = parsed.get("seniority_level", "Mid")
        summary = parsed.get("summary", "")

        if isinstance(skills, list) and isinstance(requirements, list):
            clean_skills = [str(item).strip() for item in skills if str(item).strip()][:15]
            clean_reqs = [str(item).strip() for item in requirements if str(item).strip()][:12]
            return ParseJDResponse(
                skills=clean_skills,
                requirements=clean_reqs,
                seniority_level=str(seniority),
                summary=str(summary),
            )

    fallback_skills = extract_keywords(payload.job_description)
    fallback_requirements = [
        "Demonstrated hands-on project delivery",
        "Strong communication and teamwork",
        "Ownership mindset and problem-solving",
    ]

    return ParseJDResponse(
        skills=fallback_skills,
        requirements=fallback_requirements,
        seniority_level="Mid",
        summary="Role-focused profile requiring technical execution and collaboration.",
    )
