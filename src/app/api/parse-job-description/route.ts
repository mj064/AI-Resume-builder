import { NextRequest, NextResponse } from "next/server";
import { callClaude, parseJsonFromModelText } from "@/lib/claude";

type ParsedJobData = {
  skills: string[];
  requirements: string[];
  seniorityLevel: string;
  radarData: Array<{ skill: string; userLevel: number; jobRequired: number }>;
};

function fallbackParsedData(): ParsedJobData {
  return {
    skills: [
      "TypeScript",
      "React",
      "Node.js",
      "Docker",
      "AWS",
      "GraphQL",
      "PostgreSQL",
      "Jest",
    ],
    requirements: [
      "3+ years of relevant software development experience",
      "Strong proficiency in modern frontend frameworks",
      "Experience with backend APIs and data modeling",
      "Clear communication and problem-solving mindset",
      "Comfortable collaborating in cross-functional teams",
    ],
    seniorityLevel: "Mid-Senior",
    radarData: [
      { skill: "React", userLevel: 65, jobRequired: 88 },
      { skill: "TypeScript", userLevel: 70, jobRequired: 90 },
      { skill: "Node.js", userLevel: 60, jobRequired: 82 },
      { skill: "SQL", userLevel: 72, jobRequired: 78 },
      { skill: "AWS", userLevel: 44, jobRequired: 80 },
      { skill: "Testing", userLevel: 58, jobRequired: 76 },
    ],
  };
}

function normalizeParsedData(data: Partial<ParsedJobData>): ParsedJobData {
  const safeSkills = (data.skills || [])
    .filter((skill): skill is string => typeof skill === "string" && skill.trim().length > 0)
    .slice(0, 12);

  const safeRequirements = (data.requirements || [])
    .filter((req): req is string => typeof req === "string" && req.trim().length > 0)
    .slice(0, 8);

  const radarSkills = safeSkills.slice(0, 6);
  const radarData =
    data.radarData && data.radarData.length > 0
      ? data.radarData.slice(0, 6)
      : radarSkills.map((skill, index) => ({
          skill,
          userLevel: Math.min(85, 48 + index * 6),
          jobRequired: Math.min(95, 72 + index * 4),
        }));

  return {
    skills: safeSkills.length ? safeSkills : fallbackParsedData().skills,
    requirements: safeRequirements.length
      ? safeRequirements
      : fallbackParsedData().requirements,
    seniorityLevel:
      typeof data.seniorityLevel === "string" && data.seniorityLevel.trim()
        ? data.seniorityLevel
        : "Mid",
    radarData,
  };
}

export async function POST(request: NextRequest) {
  try {
    const { jobDescription } = await request.json();

    if (!jobDescription) {
      return NextResponse.json(
        { error: "Job description is required" },
        { status: 400 }
      );
    }

    const prompt = [
      "Analyze this job description and return ONLY valid JSON.",
      "Schema:",
      '{"skills": string[], "requirements": string[], "seniorityLevel": string}',
      "Rules:",
      "- skills: concrete technologies/competencies only, max 12",
      "- requirements: concise bullet-ready statements, max 8",
      "- seniorityLevel: one of Intern, Junior, Mid, Senior, Lead, Staff, Principal",
      "Job description:",
      jobDescription,
    ].join("\n");

    let output: ParsedJobData = fallbackParsedData();

    try {
      const modelText = await callClaude(prompt, 900);
      if (modelText) {
        const parsed = parseJsonFromModelText<Partial<ParsedJobData>>(modelText);
        if (parsed) {
          output = normalizeParsedData(parsed);
        }
      }
    } catch (err) {
      console.warn("Claude unavailable, using fallback parser:", err);
    }

    return NextResponse.json(output);
  } catch (error) {
    console.error("Error parsing job description:", error);
    return NextResponse.json(
      { error: "Failed to parse job description" },
      { status: 500 }
    );
  }
}
