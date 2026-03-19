from fastapi import APIRouter

from app.models import SaveSessionRequest
from app.services.repositories import ResumeRepository

router = APIRouter(prefix="/api/resumes", tags=["resumes"])

repo = ResumeRepository()


@router.post("/save")
def save(payload: SaveSessionRequest) -> dict:
    result = repo.save_session(
        user_id=payload.user_id,
        resume_payload=payload.resume.model_dump(),
        resume_text=payload.resume_text,
        job_description=payload.job_description,
        analysis=payload.analysis,
    )
    return result


@router.get("/list/{user_id}")
def list_sessions(user_id: str) -> dict:
    data = repo.list_sessions(user_id)
    return {"count": len(data), "items": data}


@router.get("/{session_id}")
def get_session(session_id: str) -> dict:
    item = repo.get_session(session_id)
    return {"item": item}
