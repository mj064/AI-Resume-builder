from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class ResumeExperience(BaseModel):
    job_title: str = ""
    company: str = ""
    period: str = ""
    description: str = ""


class ResumeEducation(BaseModel):
    school: str = ""
    degree: str = ""
    period: str = ""


class ResumePersonalInfo(BaseModel):
    full_name: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    linkedin: str = ""
    github: str = ""


class ResumeSkillDetail(BaseModel):
    name: str = ""
    description: str = ""


class ResumeData(BaseModel):
    personal_info: ResumePersonalInfo = Field(default_factory=ResumePersonalInfo)
    summary: str = ""
    experience: List[ResumeExperience] = Field(default_factory=list)
    education: List[ResumeEducation] = Field(default_factory=list)
    skills: List[str] = Field(default_factory=list)
    skill_details: List[ResumeSkillDetail] = Field(default_factory=list)
    projects: List[Dict[str, str]] = Field(default_factory=list)


class ATSScoreRequest(BaseModel):
    resume_text: str
    job_description: str


class ATSScoreResponse(BaseModel):
    score: int
    keyword_match: int
    format_score: int
    bullet_score: int
    matched_keywords: List[str]
    missing_keywords: List[str]
    recommendations: List[str]


class ParseJDRequest(BaseModel):
    job_description: str


class ParseJDResponse(BaseModel):
    skills: List[str]
    requirements: List[str]
    seniority_level: str
    summary: str


class BulletEnhanceRequest(BaseModel):
    bullet: str
    role: Optional[str] = None


class BulkEnhanceRequest(BaseModel):
    bullets: List[str]
    role: Optional[str] = None


class BulletEnhanceItem(BaseModel):
    before: str
    after: str


class SkillGapRequest(BaseModel):
    resume_text: str
    job_description: str


class SkillGapItem(BaseModel):
    skill: str
    user_level: int
    job_required: int


class SkillGapResponse(BaseModel):
    have_skills: List[str]
    missing_skills: List[str]
    radar_data: List[SkillGapItem]
    suggested_courses: List[Dict[str, str]]


class InterviewRequest(BaseModel):
    resume_text: str
    job_description: str
    question_type: str = "all"
    level: str = "mid"
    count: int = 10


class InterviewAskRequest(BaseModel):
    resume_text: str
    job_description: str
    question: str


class InterviewQuestion(BaseModel):
    question: str
    tip: str
    star_format: str
    sample_answer: str = ""
    common_problems: List[str] = Field(default_factory=list)


class CoverLetterRequest(BaseModel):
    resume: ResumeData
    job_description: str
    tone: str = "professional"


class ExportPDFRequest(BaseModel):
    resume: ResumeData
    template: str = "modern"


class ExportHTMLRequest(BaseModel):
    resume: ResumeData
    template: str = "modern"


class SaveSessionRequest(BaseModel):
    user_id: str
    resume: ResumeData
    resume_text: str = ""
    job_description: str = ""
    analysis: Dict[str, Any] = Field(default_factory=dict)


class ResumeRecord(BaseModel):
    id: str
    user_id: str
    payload: Dict[str, Any]
    created_at: datetime
    updated_at: datetime
