from fastapi import APIRouter

router = APIRouter(prefix="/api/quick-start", tags=["quick-start"])


@router.get("")
def quick_start_demo() -> dict:
    return {
        "resume_text": "Priya Ramesh\\nSoftware Engineer\\nEXPERIENCE\\n- Built React dashboard features\\n- Implemented Node.js APIs\\nSKILLS\\nReact, TypeScript, Node.js, SQL, Docker",
        "job_description": "Full Stack Engineer\\nRequirements: React, TypeScript, Node.js, AWS, Docker, SQL, REST APIs",
    }
