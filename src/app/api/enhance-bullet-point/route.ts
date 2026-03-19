import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/claude";

export async function POST(request: NextRequest) {
  try {
    const { bullet } = await request.json();

    if (!bullet) {
      return NextResponse.json(
        { error: "Bullet point is required" },
        { status: 400 }
      );
    }

    const mockEnhancements: { [key: string]: string } = {
      "helped with sales":
        "Drove 23% increase in Q3 pipeline by streamlining outreach cadence and implementing targeted follow-up sequences, resulting in $500K in new closed deals.",
      "worked on project":
        "Led cross-functional team of 5 engineers to deliver project 2 weeks ahead of schedule, reducing production bugs by 40% through automated testing implementation.",
      "improved process":
        "Optimized data processing pipeline by implementing caching strategies, reducing query response time from 8s to 1.2s and improving system efficiency by 85%.",
      "managed team":
        "Directed team of 8 developers through complete product redesign, maintaining 95% on-time delivery rate and achieving 4.8/5 team satisfaction score.",
    };

    // Fallback enhancer for when Claude is not configured/available.
    const lowerBullet = bullet.toLowerCase();
    const fallbackEnhancedBullet =
      Object.entries(mockEnhancements).find(([key]) =>
        lowerBullet.includes(key)
      )?.[1] ||
      `Achieved significant results in "${bullet}" by implementing strategic improvements and leveraging data-driven decisions, resulting in measurable business impact and enhanced team performance.`;

    let enhancedBullet = fallbackEnhancedBullet;

    try {
      const prompt = [
        "Rewrite this resume bullet into a high-impact STAR-style bullet.",
        "Rules:",
        "- Keep to one bullet sentence.",
        "- Include strong action verb.",
        "- Include metric/impact (%, $, time, scale).",
        "- Keep under 34 words.",
        "- Return plain text only, no quotes.",
        `Original bullet: ${bullet}`,
      ].join("\n");

      const modelText = await callClaude(prompt, 220);
      if (modelText && modelText.trim().length > 0) {
        enhancedBullet = modelText
          .replace(/^[-*]\s*/, "")
          .replace(/^"|"$/g, "")
          .trim();
      }
    } catch (err) {
      console.warn("Claude unavailable, using fallback enhancer:", err);
    }

    return NextResponse.json({
      enhancedBullet,
    });
  } catch (error) {
    console.error("Error enhancing bullet point:", error);
    return NextResponse.json(
      { error: "Failed to enhance bullet point" },
      { status: 500 }
    );
  }
}
