import re
from typing import Dict, List, Set

KEYWORDS = [
    "react",
    "typescript",
    "javascript",
    "node.js",
    "node",
    "python",
    "aws",
    "docker",
    "kubernetes",
    "sql",
    "postgresql",
    "mongodb",
    "graphql",
    "rest",
    "api",
    "git",
    "agile",
    "ci/cd",
    "jest",
    "next.js",
]

STOPWORDS: Set[str] = {
    "and",
    "the",
    "for",
    "with",
    "you",
    "your",
    "our",
    "are",
    "this",
    "that",
    "will",
    "have",
    "has",
    "from",
    "into",
    "about",
    "role",
    "team",
    "work",
    "years",
    "year",
    "using",
    "strong",
    "good",
    "plus",
    "nice",
    "must",
    "required",
}

COURSE_MAP: Dict[str, Dict[str, str]] = {
    "aws": {"title": "AWS Cloud Practitioner", "provider": "AWS", "url": "https://www.coursera.org/learn/aws-fundamentals"},
    "docker": {"title": "Docker and Kubernetes", "provider": "Udemy", "url": "https://www.udemy.com/course/docker-kubernetes-the-practical-guide/"},
    "typescript": {"title": "TypeScript Complete Guide", "provider": "Udemy", "url": "https://www.udemy.com/course/understanding-typescript/"},
    "graphql": {"title": "GraphQL with Apollo", "provider": "Coursera", "url": "https://www.coursera.org/learn/graphql"},
    "ci/cd": {"title": "CI/CD with GitHub Actions", "provider": "GitHub", "url": "https://skills.github.com/"},
}


def extract_keywords(text: str) -> List[str]:
    lower = text.lower()
    return [keyword for keyword in KEYWORDS if keyword in lower]


def tokenize_terms(text: str) -> Set[str]:
    lower = text.lower()
    lower = lower.replace("nodejs", "node.js").replace("nextjs", "next.js")
    tokens = set(re.findall(r"[a-zA-Z0-9.+#/\-]{2,}", lower))
    cleaned = set()
    for token in tokens:
        token = token.strip(".-_ ")
        if not token or token in STOPWORDS:
            continue
        if token.isdigit():
            continue
        cleaned.add(token)
    return cleaned


def extract_required_terms(jd_text: str) -> Set[str]:
    required_lines = []
    for raw in jd_text.splitlines():
        line = raw.strip().lower()
        if not line:
            continue
        if any(key in line for key in ["require", "must", "experience with", "proficient", "skills"]):
            required_lines.append(line)

    required_blob = "\n".join(required_lines)
    explicit = set(extract_keywords(required_blob or jd_text))
    tokens = tokenize_terms(required_blob or jd_text)
    filtered = {t for t in tokens if len(t) >= 3}
    return set(list(explicit) + list(filtered)[:30])


def score_ats(resume_text: str, jd_text: str) -> Dict[str, object]:
    resume_keywords = set(extract_keywords(resume_text))
    jd_keywords = set(extract_keywords(jd_text))

    resume_terms = tokenize_terms(resume_text)
    jd_terms = tokenize_terms(jd_text)
    required_terms = extract_required_terms(jd_text)

    target_terms = set(list(jd_keywords | required_terms | jd_terms)[:45])
    matched_terms = sorted([term for term in target_terms if term in resume_terms or term in resume_keywords])
    missing_terms = sorted([term for term in target_terms if term not in resume_terms and term not in resume_keywords])

    keyword_match = int((len(matched_terms) / max(len(target_terms), 1)) * 100)
    required_match = int(
        (
            len([term for term in required_terms if term in resume_terms or term in resume_keywords])
            / max(len(required_terms), 1)
        )
        * 100
    )

    format_score = 40
    lower_resume = resume_text.lower()
    if "experience" in lower_resume:
        format_score += 20
    if "education" in lower_resume:
        format_score += 15
    if "skills" in lower_resume:
        format_score += 15
    if "@" in resume_text:
        format_score += 5
    if any(ch.isdigit() for ch in resume_text):
        format_score += 5
    format_score = min(format_score, 95)

    bullet_lines = [line.strip() for line in resume_text.splitlines() if line.strip().startswith(("-", "*", "•"))]
    quantified = [line for line in bullet_lines if any(token in line for token in ["%", "$", "x", "K", "M"]) or any(ch.isdigit() for ch in line)]
    bullet_score = int(min(100, 30 + (len(quantified) / max(len(bullet_lines), 1)) * 70)) if bullet_lines else 45

    score = int(keyword_match * 0.45 + required_match * 0.25 + format_score * 0.15 + bullet_score * 0.15)

    recommendations: List[str] = []
    if missing_terms:
        recommendations.append(f"Add missing keywords from JD: {', '.join(missing_terms[:6])}")
    if len(quantified) < max(1, len(bullet_lines) // 3):
        recommendations.append("Quantify achievement bullets with percentages, savings, scale, or timelines.")
    if "summary" not in lower_resume:
        recommendations.append("Add a tailored professional summary targeting this specific role.")
    if not recommendations:
        recommendations.append("Strong baseline. Focus on tailoring top 3 bullets for this exact role.")

    return {
        "score": min(100, score),
        "keyword_match": keyword_match,
        "format_score": format_score,
        "bullet_score": bullet_score,
        "matched_keywords": matched_terms[:20],
        "missing_keywords": missing_terms[:20],
        "recommendations": recommendations,
    }


def skill_gap(resume_text: str, jd_text: str) -> Dict[str, object]:
    have = extract_keywords(resume_text)
    need = extract_keywords(jd_text)

    missing = [skill for skill in need if skill not in have]

    radar = []
    for skill in need[:8]:
        radar.append(
            {
                "skill": skill,
                "user_level": 70 if skill in have else 25,
                "job_required": 85,
            }
        )

    courses = [COURSE_MAP[s] for s in missing if s in COURSE_MAP][:5]

    return {
        "have_skills": have,
        "missing_skills": missing,
        "radar_data": radar,
        "suggested_courses": courses,
    }
