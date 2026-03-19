import { NextRequest, NextResponse } from "next/server";
import { callClaude, parseJsonFromModelText } from "@/lib/claude";

type InterviewQuestion = {
  question: string;
  tip: string;
  starFormat: string;
};

type InterviewPayload = {
  questions: InterviewQuestion[];
};

export async function POST(request: NextRequest) {
  try {
    const { resume, jobDescription } = await request.json();

    if (!resume || !jobDescription) {
      return NextResponse.json(
        { error: "Resume and job description are required" },
        { status: 400 }
      );
    }

    const fallbackQuestions: InterviewQuestion[] = [
      {
        question: "Tell me about a time you led a project from start to finish.",
        tip: "Use the STAR method to structure your answer. Highlight your leadership skills and project outcomes.",
        starFormat: "Situation → Task → Action → Result",
      },
      {
        question:
          "How have you handled conflicts with team members or stakeholders?",
        tip: "Focus on your communication and problem-solving skills. Show empathy and constructive resolution.",
        starFormat:
          "Describe a specific conflict, how you approached it, and the positive outcome.",
      },
      {
        question:
          "Describe your experience with the technologies mentioned in this job description.",
        tip: "Link your technical experience directly to the job requirements.",
        starFormat:
          "Provide specific project examples where you used these technologies.",
      },
      {
        question: "Why are you interested in this role and our company?",
        tip: "Research the company thoroughly. Connect their mission to your career goals.",
        starFormat:
          "Show genuine interest by mentioning specific projects, values, or recent company news.",
      },
      {
        question: "What are your greatest strengths?",
        tip: "Select strengths that directly align with the job description.",
        starFormat:
          "Back each strength with a concrete example from your resume.",
      },
    ];

    let questions = fallbackQuestions;

    try {
      const prompt = [
        "Generate interview preparation content and return ONLY valid JSON.",
        "Schema:",
        '{"questions":[{"question":"string","tip":"string","starFormat":"string"}]}',
        "Rules:",
        "- 10 questions.",
        "- Questions must be role-specific.",
        "- Keep tips practical and concise.",
        "- starFormat should guide how to structure an answer.",
        "Resume:",
        JSON.stringify(resume),
        "Job description:",
        jobDescription,
      ].join("\n");

      const modelText = await callClaude(prompt, 1500);
      if (modelText) {
        const parsed = parseJsonFromModelText<InterviewPayload>(modelText);
        const normalized = (parsed?.questions || [])
          .filter(
            (item) =>
              typeof item?.question === "string" &&
              typeof item?.tip === "string" &&
              typeof item?.starFormat === "string"
          )
          .slice(0, 10);

        if (normalized.length > 0) {
          questions = normalized;
        }
      }
    } catch (err) {
      console.warn("Claude unavailable, using fallback interview set:", err);
    }

    return NextResponse.json({
      questions,
      total: questions.length,
    });
  } catch (error) {
    console.error("Error generating interview questions:", error);
    return NextResponse.json(
      { error: "Failed to generate interview questions" },
      { status: 500 }
    );
  }
}
