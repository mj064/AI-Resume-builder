import re
from typing import List

from fastapi import APIRouter

from app.models import InterviewAskRequest, InterviewQuestion, InterviewRequest
from app.services.ai import ClaudeClient, parse_json

router = APIRouter(prefix="/api/interview", tags=["interview"])

claude = ClaudeClient()


FALLBACK_QUESTIONS = [
    InterviewQuestion(
        question="Tell me about a time you led a project from start to finish.",
        tip="Use STAR and include measurable outcomes.",
        star_format="Situation -> Task -> Action -> Result",
        sample_answer="In my previous role, our release cycle was delayed by handoffs. I was asked to reduce release time. I mapped blockers, automated checks, and introduced a clear rollout checklist. Within two sprints, release turnaround improved by 32% and post-release issues dropped.",
        common_problems=["No measurable result", "Too much context, not enough action"],
    ),
    InterviewQuestion(
        question="How do you prioritize when deadlines conflict?",
        tip="Explain your prioritization framework and communication style.",
        star_format="Context -> Decision framework -> Execution -> Outcome",
        sample_answer="When deadlines collide, I score tasks by business impact, urgency, and dependency risk. I align with stakeholders on trade-offs, sequence high-risk work first, and share a revised timeline early. This keeps delivery predictable and avoids surprises.",
        common_problems=["No prioritization framework", "No stakeholder communication"],
    ),
]


def normalize_star_format(value: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        return "Situation -> Task -> Action -> Result"

    # Some local models return symbols like stars instead of STAR structure.
    non_alpha = sum(1 for ch in cleaned if not ch.isalnum())
    if non_alpha > max(3, len(cleaned) // 2):
        return "Situation -> Task -> Action -> Result"

    lower = cleaned.lower()
    if "situation" in lower and "task" in lower and "action" in lower and "result" in lower:
        return cleaned

    if len(cleaned) < 12:
        return "Situation -> Task -> Action -> Result"

    return cleaned


def extract_questions_from_text(text: str, count: int) -> List[InterviewQuestion]:
    questions: List[InterviewQuestion] = []
    seen = set()

    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line:
            continue

        # Handle common list prefixes like "1. ", "- ", "* ".
        line = re.sub(r"^\s*(?:\d+[\.)]|[-*])\s+", "", line).strip()
        if not line:
            continue

        # Skip obvious section headers that are not actual questions.
        if line.lower() in {"questions", "interview questions", "question"}:
            continue

        if "?" not in line:
            continue

        # Keep only the first sentence-ending question segment.
        if line.count("?") > 1:
            line = line.split("?", 1)[0].strip() + "?"

        normalized = line.lower()
        if normalized in seen:
            continue
        seen.add(normalized)

        questions.append(
            InterviewQuestion(
                question=line,
                tip="Use STAR and include concrete impact, trade-offs, and results.",
                star_format="Situation -> Task -> Action -> Result",
                sample_answer="Frame your answer in STAR order, include your specific action, and end with a measurable outcome.",
                common_problems=["Generic answer", "Missing numbers in result"],
            )
        )
        if len(questions) >= count:
            break

    return questions


def dedupe_questions(items: List[InterviewQuestion]) -> List[InterviewQuestion]:
    unique: List[InterviewQuestion] = []
    seen = set()
    for item in items:
        normalized = item.question.strip().lower()
        if not normalized or normalized in seen:
            continue
        seen.add(normalized)
        unique.append(item)
    return unique


def fallback_unique_questions(count: int) -> List[InterviewQuestion]:
    pool = [
        InterviewQuestion(
            question="Tell me about a time you improved system performance under pressure.",
            tip="Focus on bottleneck analysis and measurable latency or throughput gains.",
            star_format="Situation -> Task -> Action -> Result",
            sample_answer="A checkout API had high p95 latency during peak traffic. I was responsible for reducing latency before a launch. I profiled slow DB joins, added indexes, and introduced caching for hot endpoints. p95 dropped from 780ms to 290ms and error rate decreased by 40%.",
            common_problems=["No baseline metrics", "No mention of trade-offs"],
        ),
        InterviewQuestion(
            question="Describe a project where you had to balance speed and code quality.",
            tip="Show how you shipped quickly while managing technical debt intentionally.",
            star_format="Situation -> Constraints -> Decision -> Outcome",
            sample_answer="We had a fixed two-week launch deadline and incomplete requirements. I split scope into must-have and follow-up items, added critical tests around risky modules, and documented debt tickets. We shipped on time with zero Sev-1 incidents and closed debt in the following sprint.",
            common_problems=["Only saying 'we' without your role", "No quality safeguards mentioned"],
        ),
        InterviewQuestion(
            question="How do you handle ambiguous requirements from stakeholders?",
            tip="Explain your discovery approach and how you reduce ambiguity early.",
            star_format="Context -> Clarification steps -> Execution -> Result",
            sample_answer="A feature request arrived with unclear success criteria. I ran a short discovery session, translated goals into user stories, and aligned acceptance criteria with PM and design. That avoided rework and reduced iteration cycles by about 30%.",
            common_problems=["Jumping to implementation too early", "No alignment with stakeholders"],
        ),
        InterviewQuestion(
            question="Tell me about a time you resolved a production incident.",
            tip="Cover incident detection, communication, rollback/fix, and prevention actions.",
            star_format="Incident -> Ownership -> Mitigation -> Prevention",
            sample_answer="During a release, users faced intermittent 500 errors. I led triage, rolled back the latest change, and communicated status every 15 minutes. After stabilizing, I added contract tests and deployment guards, preventing recurrence over the next quarter.",
            common_problems=["No incident communication details", "No prevention step"],
        ),
        InterviewQuestion(
            question="What is your approach to making technical decisions in a team?",
            tip="Mention options considered, decision criteria, and how you documented trade-offs.",
            star_format="Problem -> Options -> Decision -> Impact",
            sample_answer="For state management, we compared two libraries against complexity, learning curve, and debugging support. I proposed a lightweight option for current scope and documented migration triggers. The team aligned quickly and implementation time dropped by 20%.",
            common_problems=["No decision criteria", "No impact after decision"],
        ),
        InterviewQuestion(
            question="How have you influenced teammates without formal authority?",
            tip="Show collaboration and influence through evidence, not job title.",
            star_format="Situation -> Influence actions -> Buy-in -> Outcome",
            sample_answer="A migration plan stalled due to conflicting opinions. I prepared a small prototype and compared error rates and maintenance effort. The team aligned on the approach, and we completed migration with fewer incidents and faster onboarding.",
            common_problems=["Claiming authority instead of influence", "No concrete outcome"],
        ),
        InterviewQuestion(
            question="Describe a time you had to debug a hard-to-reproduce issue.",
            tip="Explain your debugging method and instrumentation strategy.",
            star_format="Symptom -> Investigation -> Root cause -> Fix",
            sample_answer="Users reported intermittent checkout failures that logs didn't clearly show. I added correlation IDs and structured logs, traced failures to a timeout chain, and tuned retry logic plus circuit breaking. Failures dropped significantly and support tickets declined.",
            common_problems=["No debugging process", "No root cause clarity"],
        ),
        InterviewQuestion(
            question="How do you ensure your work aligns with business goals?",
            tip="Connect technical work to measurable product or revenue impact.",
            star_format="Goal -> Technical plan -> Measurement -> Impact",
            sample_answer="Before implementation, I define success metrics with PM, such as conversion lift and response latency. For a search feature, we optimized relevance and reduced median latency, increasing successful sessions and improving retention.",
            common_problems=["Only technical details", "No business metric"],
        ),
        InterviewQuestion(
            question="Tell me about a mistake you made and how you handled it.",
            tip="Be honest, accountable, and focus on corrective actions.",
            star_format="Mistake -> Ownership -> Recovery -> Prevention",
            sample_answer="I underestimated integration complexity and missed an internal milestone. I owned the miss, communicated revised milestones, and requested targeted help for critical blockers. We recovered within a sprint and I added risk checkpoints to future planning.",
            common_problems=["Blaming others", "No prevention measures"],
        ),
        InterviewQuestion(
            question="How do you approach testing for fast-moving product teams?",
            tip="Balance confidence and speed by focusing on high-risk areas first.",
            star_format="Risk assessment -> Test strategy -> Execution -> Result",
            sample_answer="I prioritize tests around high-risk paths and user-critical flows, then add smoke and integration checks in CI. On a rapid release project, this strategy reduced escaped defects while keeping delivery cadence stable.",
            common_problems=["Trying to test everything equally", "No CI integration"],
        ),
    ]
    unique_pool = dedupe_questions(pool)
    if count <= len(unique_pool):
        return unique_pool[:count]
    result = list(unique_pool)
    idx = 0
    while len(result) < count:
        seed = unique_pool[idx % len(unique_pool)]
        idx += 1
        candidate = InterviewQuestion(
            question=f"{seed.question} (variant {idx})",
            tip=seed.tip,
            star_format=seed.star_format,
            sample_answer=seed.sample_answer,
            common_problems=seed.common_problems,
        )
        result.append(candidate)
    return result[:count]


@router.post("/questions")
async def generate_questions(payload: InterviewRequest) -> dict:
    count = max(1, min(payload.count, 25))

    prompt = (
        "Generate interview questions and return ONLY valid JSON object with key 'questions'. "
        "Each question item must contain: question, tip, star_format, sample_answer, common_problems. "
        "common_problems must be an array of short strings.\\n"
        f"question_type={payload.question_type}, level={payload.level}, count={count}\\n"
        f"resume={payload.resume_text}\\n"
        f"job_description={payload.job_description}"
    )

    parsed = None
    raw_text = ""
    try:
        raw_text = await claude.complete(prompt, max_tokens=1500) or ""
        if raw_text:
            parsed = parse_json(raw_text)
    except Exception:
        parsed = None

    questions: List[InterviewQuestion] = []
    if isinstance(parsed, dict) and isinstance(parsed.get("questions"), list):
        for item in parsed["questions"][:count]:
            if isinstance(item, dict):
                q = item.get("question")
                tip = item.get("tip")
                star = item.get("star_format") or item.get("starFormat")
                sample_answer = item.get("sample_answer") or item.get("answer") or ""
                problems = item.get("common_problems") or item.get("problems") or []
                if isinstance(q, str) and isinstance(tip, str) and isinstance(star, str):
                    clean_problems: List[str] = []
                    if isinstance(problems, list):
                        clean_problems = [str(p).strip() for p in problems if str(p).strip()][:4]
                    questions.append(
                        InterviewQuestion(
                            question=q.strip(),
                            tip=tip.strip(),
                            star_format=normalize_star_format(star),
                            sample_answer=str(sample_answer).strip(),
                            common_problems=clean_problems,
                        )
                    )

    if not questions and raw_text:
        questions = extract_questions_from_text(raw_text, count)

    questions = dedupe_questions(questions)

    if not questions:
        questions = fallback_unique_questions(count)

    if len(questions) < count:
        fillers = fallback_unique_questions(count)
        questions = dedupe_questions(questions + fillers)[:count]

    return {"count": len(questions), "questions": [item.model_dump() for item in questions]}


@router.post("/ask")
async def ask_ollama(payload: InterviewAskRequest) -> dict:
    prompt = (
        "You are an interview coach. Answer the user's interview question with practical guidance based on their resume and job description. "
        "Return plain text only with three short sections: Direct Answer, Better Framing, and What to Avoid.\\n"
        f"Resume: {payload.resume_text}\\n"
        f"Job Description: {payload.job_description}\\n"
        f"User Question: {payload.question}"
    )

    try:
        text = await claude.complete(prompt, max_tokens=700)
        if text and text.strip():
            return {"answer": text.strip()}
    except Exception:
        pass

    fallback = (
        "Direct Answer:\n"
        "Start with a concise position in 1-2 lines, then support it with one concrete example tied to your experience.\\n\\n"
        "Better Framing:\n"
        "Use STAR structure and include one measurable outcome (time saved, performance gain, or business impact).\\n\\n"
        "What to Avoid:\n"
        "Avoid generic statements, overlong context, and answers without your individual contribution."
    )
    return {"answer": fallback}
