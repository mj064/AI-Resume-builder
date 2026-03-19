from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routes.ats import router as ats_router
from app.routes.bullets import router as bullets_router
from app.routes.cover_letter import router as cover_letter_router
from app.routes.export import router as export_router
from app.routes.health import router as health_router
from app.routes.interview import router as interview_router
from app.routes.job_description import router as job_description_router
from app.routes.quick_start import router as quick_start_router
from app.routes.resumes import router as resumes_router
from app.routes.skills import router as skills_router

settings = get_settings()

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1|0\.0\.0\.0|192\.168\.\d+\.\d+)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(quick_start_router)
app.include_router(job_description_router)
app.include_router(ats_router)
app.include_router(bullets_router)
app.include_router(skills_router)
app.include_router(interview_router)
app.include_router(cover_letter_router)
app.include_router(export_router)
app.include_router(resumes_router)


@app.get("/")
def root() -> dict:
    return {
        "service": settings.app_name,
        "env": settings.app_env,
        "status": "running",
    }
