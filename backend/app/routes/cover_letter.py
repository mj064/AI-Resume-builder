from fastapi import APIRouter

from app.models import CoverLetterRequest
from app.services.ai import ClaudeClient

router = APIRouter(prefix="/api/cover-letter", tags=["cover-letter"])

claude = ClaudeClient()


def fallback_letter(payload: CoverLetterRequest) -> str:
    name = payload.resume.personal_info.full_name or "Candidate"
    top_skills = ", ".join(payload.resume.skills[:4]) if payload.resume.skills else "software development"
    return (
        "Dear Hiring Manager,\\n\\n"
        f"I am excited to apply for this role. I bring hands-on experience in {top_skills} and a strong focus on delivering measurable outcomes. "
        "I am confident my background aligns with your needs and I would value the opportunity to contribute to your team.\\n\\n"
        "Thank you for your consideration.\\n\\n"
        f"Sincerely,\\n{name}"
    )


@router.post("")
async def generate_cover_letter(payload: CoverLetterRequest) -> dict:
    prompt = (
        "Write a professional cover letter tailored to the job description and candidate profile. "
        "Tone must be "
        f"{payload.tone}. Return plain text only.\\n"
        f"Resume JSON: {payload.resume.model_dump_json()}\\n"
        f"Job Description: {payload.job_description}"
    )

    try:
        text = await claude.complete(prompt, max_tokens=900)
        if text:
            return {"cover_letter": text}
    except Exception:
        pass

    return {"cover_letter": fallback_letter(payload)}
