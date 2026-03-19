from io import BytesIO
from typing import Dict, List

from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas


def _content_size(resume: Dict[str, object]) -> int:
    summary = str(resume.get("summary", ""))
    exp_items = resume.get("experience", []) if isinstance(resume.get("experience", []), list) else []
    skill_items = resume.get("skills", []) if isinstance(resume.get("skills", []), list) else []
    skill_details = resume.get("skill_details", []) if isinstance(resume.get("skill_details", []), list) else []

    exp_text = " ".join(str(item.get("description", "")) for item in exp_items if isinstance(item, dict))
    skill_detail_text = " ".join(
        f"{item.get('name', '')} {item.get('description', '')}" for item in skill_details if isinstance(item, dict)
    )
    return len(summary) + len(exp_text) + len(skill_detail_text) + (len(skill_items) * 10)


def _typography_profile(resume: Dict[str, object]) -> Dict[str, int]:
    content_size = _content_size(resume)

    if content_size < 700:
        return {
            "name_size": 30,
            "contact_size": 12,
            "section_size": 15,
            "body_size": 13,
            "line_height": 17,
            "margin": 38,
        }

    if content_size > 2100:
        return {
            "name_size": 18,
            "contact_size": 9,
            "section_size": 11,
            "body_size": 9,
            "line_height": 11,
            "margin": 50,
        }

    return {
        "name_size": 23,
        "contact_size": 10,
        "section_size": 13,
        "body_size": 11,
        "line_height": 14,
        "margin": 44,
    }


def render_resume_pdf(resume: Dict[str, object], template: str = "modern") -> bytes:
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    typography = _typography_profile(resume)

    y = height - 50
    margin = typography["margin"]

    personal = resume.get("personal_info", {}) if isinstance(resume, dict) else {}
    full_name = personal.get("full_name", "Candidate")
    email = personal.get("email", "")
    phone = personal.get("phone", "")
    location = personal.get("location", "")

    pdf.setFont("Helvetica-Bold", typography["name_size"])
    pdf.drawString(margin, y, str(full_name))
    y -= int(typography["name_size"] * 1.15)

    pdf.setFont("Helvetica", typography["contact_size"])
    pdf.drawString(margin, y, f"{email} | {phone} | {location}")
    y -= int(typography["line_height"] * 1.5)

    def section(title: str) -> None:
        nonlocal y
        pdf.setFont("Helvetica-Bold", typography["section_size"])
        pdf.drawString(margin, y, title.upper())
        y -= typography["line_height"]

    summary = str(resume.get("summary", ""))
    if summary.strip():
        section("Summary")
        pdf.setFont("Helvetica", typography["body_size"])
        summary_width = max(64, int(104 - (typography["body_size"] * 1.8)))
        for line in _split(summary, summary_width):
            pdf.drawString(margin, y, line)
            y -= typography["line_height"]
        y -= 4

    experience_items = resume.get("experience", []) if isinstance(resume.get("experience", []), list) else []
    if experience_items:
        section("Experience")

    for exp in experience_items:
        if not isinstance(exp, dict):
            continue
        title = exp.get("job_title", "")
        company = exp.get("company", "")
        desc = exp.get("description", "")
        pdf.setFont("Helvetica-Bold", typography["body_size"])
        pdf.drawString(margin, y, f"{title} - {company}")
        y -= typography["line_height"]
        pdf.setFont("Helvetica", typography["body_size"])
        body_width = max(60, int(98 - (typography["body_size"] * 1.6)))
        for line in _split(str(desc), body_width):
            pdf.drawString(margin + 8, y, f"- {line}")
            y -= typography["line_height"]
        y -= 4

    skills = resume.get("skills", [])
    if isinstance(skills, list) and skills:
        section("Skills")
        pdf.setFont("Helvetica", typography["body_size"])
        pdf.drawString(margin, y, ", ".join(str(s) for s in skills))
        y -= typography["line_height"] + 2

    skill_details = resume.get("skill_details", [])
    if isinstance(skill_details, list) and skill_details:
        section("Skill Highlights")
        for item in skill_details:
            if not isinstance(item, dict):
                continue
            name = str(item.get("name", "")).strip()
            description = str(item.get("description", "")).strip()
            if not name and not description:
                continue
            line = f"{name}: {description}" if name and description else (name or description)
            detail_width = max(58, int(96 - (typography["body_size"] * 1.5)))
            for split_line in _split(line, detail_width):
                pdf.setFont("Helvetica", typography["body_size"])
                pdf.drawString(margin + 8, y, f"- {split_line}")
                y -= typography["line_height"]
            y -= 2

    education = resume.get("education", [])
    if isinstance(education, list) and education:
        section("Education")
        for edu in education:
            if not isinstance(edu, dict):
                continue
            degree = edu.get("degree", "")
            school = edu.get("school", "")
            period = edu.get("period", "")
            pdf.setFont("Helvetica", typography["body_size"])
            pdf.drawString(margin, y, f"{degree} - {school} ({period})")
            y -= typography["line_height"]

    pdf.save()
    buffer.seek(0)
    return buffer.read()


def render_resume_html(resume: Dict[str, object], template: str = "modern") -> str:
    personal = resume.get("personal_info", {}) if isinstance(resume, dict) else {}
    skills = resume.get("skills", []) if isinstance(resume.get("skills", []), list) else []
    skill_details = resume.get("skill_details", []) if isinstance(resume.get("skill_details", []), list) else []
    experience: List[dict] = [item for item in resume.get("experience", []) if isinstance(item, dict)] if isinstance(resume.get("experience", []), list) else []

    exp_html = "".join(
        f"<div><h4>{item.get('job_title', '')} - {item.get('company', '')}</h4><p>{item.get('description', '')}</p></div>"
        for item in experience
    )

    skill_details_html = "".join(
        f"<li><strong>{item.get('name', '')}</strong>{': ' + item.get('description', '') if item.get('description', '') else ''}</li>"
        for item in skill_details
        if isinstance(item, dict) and (item.get("name") or item.get("description"))
    )

    typography = _typography_profile(resume)
    body_size = typography["body_size"]
    heading_size = typography["section_size"]
    name_size = typography["name_size"]
    content_size = _content_size(resume)
    line_height = 1.58 if content_size < 700 else (1.42 if content_size > 2100 else 1.5)
    page_padding = 44 if content_size < 700 else 34

    return f"""
<!doctype html>
<html>
<head>
<meta charset=\"utf-8\" />
<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />
<title>{personal.get('full_name', 'Resume')}</title>
<style>
body {{ font-family: Arial, sans-serif; margin: 0; color: #0f172a; font-size: {body_size}px; line-height: {line_height}; background: #f8fafc; }}
.page {{ max-width: 840px; min-height: 1050px; margin: 0 auto; background: #ffffff; padding: {page_padding}px; }}
h1 {{ margin-bottom: 6px; font-size: {name_size}px; }}
small {{ color: #475569; }}
h3 {{ margin-top: 18px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; font-size: {heading_size}px; }}
h4 {{ margin-bottom: 4px; }}
ul {{ margin-top: 6px; }}
</style>
</head>
<body>
<div class="page">
<h1>{personal.get('full_name', 'Candidate')}</h1>
<small>{personal.get('email', '')} | {personal.get('phone', '')} | {personal.get('location', '')}</small>
<h3>Summary</h3>
<p>{resume.get('summary', '')}</p>
<h3>Experience</h3>
{exp_html}
<h3>Skills</h3>
<p>{', '.join(str(s) for s in skills)}</p>
{f'<h3>Skill Highlights</h3><ul>{skill_details_html}</ul>' if skill_details_html else ''}
</div>
</body>
</html>
""".strip()


def _split(text: str, width: int) -> List[str]:
    text = text.strip()
    if not text:
        return [""]

    words = text.split()
    lines: List[str] = []
    current = ""

    for word in words:
        trial = f"{current} {word}".strip()
        if len(trial) <= width:
            current = trial
        else:
            lines.append(current)
            current = word

    if current:
        lines.append(current)
    return lines
