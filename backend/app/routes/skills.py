from fastapi import APIRouter

from app.models import SkillGapRequest, SkillGapResponse
from app.services.ai import ClaudeClient, parse_json
from app.services.analysis import skill_gap

router = APIRouter(prefix="/api/skills", tags=["skills"])
claude = ClaudeClient()


def clamp_level(value: int) -> int:
    return max(0, min(100, int(value)))


@router.post("/gap", response_model=SkillGapResponse)
async def skills_gap(payload: SkillGapRequest) -> SkillGapResponse:
    result = skill_gap(payload.resume_text, payload.job_description)

    prompt = (
        "Analyze resume vs job description for skill gap. Return ONLY JSON with keys: "
        "have_skills (string[]), missing_skills (string[]), radar_data (object[] with skill,user_level,job_required), "
        "suggested_courses (object[] with title,provider,url).\\n"
        f"Resume:\\n{payload.resume_text}\\n\\n"
        f"Job Description:\\n{payload.job_description}"
    )

    parsed = None
    try:
        text = await claude.complete(prompt, max_tokens=1200)
        if text:
            parsed = parse_json(text)
    except Exception:
        parsed = None

    if isinstance(parsed, dict):
        if isinstance(parsed.get("have_skills"), list):
            result["have_skills"] = [str(item).strip().lower() for item in parsed["have_skills"] if str(item).strip()][:20]

        if isinstance(parsed.get("missing_skills"), list):
            result["missing_skills"] = [str(item).strip().lower() for item in parsed["missing_skills"] if str(item).strip()][:20]

        radar = parsed.get("radar_data")
        if isinstance(radar, list):
            clean_radar = []
            for item in radar[:10]:
                if not isinstance(item, dict):
                    continue
                skill = str(item.get("skill", "")).strip().lower()
                if not skill:
                    continue
                user_level = item.get("user_level")
                job_required = item.get("job_required")
                if not isinstance(user_level, int) or not isinstance(job_required, int):
                    continue
                clean_radar.append(
                    {
                        "skill": skill,
                        "user_level": clamp_level(user_level),
                        "job_required": clamp_level(job_required),
                    }
                )
            if clean_radar:
                result["radar_data"] = clean_radar

        courses = parsed.get("suggested_courses")
        if isinstance(courses, list):
            clean_courses = []
            for item in courses[:6]:
                if not isinstance(item, dict):
                    continue
                title = str(item.get("title", "")).strip()
                provider = str(item.get("provider", "")).strip()
                url = str(item.get("url", "")).strip()
                if title and provider and url:
                    clean_courses.append({"title": title, "provider": provider, "url": url})
            if clean_courses:
                result["suggested_courses"] = clean_courses

    return SkillGapResponse(**result)
