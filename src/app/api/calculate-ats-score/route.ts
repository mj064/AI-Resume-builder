import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { resume, jobDescription } = await request.json();

    if (!resume || !jobDescription) {
      return NextResponse.json(
        { error: "Resume and job description are required" },
        { status: 400 }
      );
    }

    // Mock ATS calculation logic
    const resumeText = JSON.stringify(resume).toLowerCase();
    const jobText = jobDescription.toLowerCase();

    // Extract keywords from job description
    const jobKeywords = jobText
      .split(/\s+/)
      .filter((word: string) => word.length > 3);

    // Calculate match score
    const matchedKeywords = jobKeywords.filter((keyword: string) =>
      resumeText.includes(keyword)
    );

    const keywordMatchPercentage =
      jobKeywords.length > 0 ? (matchedKeywords.length / jobKeywords.length) * 40 : 0;
    const experienceScore = 35; // Mock
    const skillsScore = 25; // Mock

    const totalScore = Math.round(keywordMatchPercentage + experienceScore + skillsScore);

    return NextResponse.json({
      score: Math.min(100, totalScore),
      breakdown: {
        keywords: Math.round(keywordMatchPercentage),
        experience: experienceScore,
        skills: skillsScore,
      },
      matchedKeywords: matchedKeywords.slice(0, 10),
    });
  } catch (error) {
    console.error("Error calculating ATS score:", error);
    return NextResponse.json(
      { error: "Failed to calculate ATS score" },
      { status: 500 }
    );
  }
}
