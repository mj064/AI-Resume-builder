"use client";

import { useEffect } from "react";
import { postJson } from "@/lib/backendApi";

interface ATSScoreProps {
  atsScore: number;
  resume: any;
  resumeText?: string;
  jobDescription: string;
  setAtsScore: (score: number) => void;
}

export default function ATSScore({
  atsScore,
  resume,
  resumeText,
  jobDescription,
  setAtsScore,
}: ATSScoreProps) {
  useEffect(() => {
    const calculateScore = async () => {
      const effectiveResumeText = (resumeText || "").trim() || JSON.stringify(resume || {});
      if (!effectiveResumeText || !jobDescription) {
        setAtsScore(0);
        return;
      }

      try {
        const data = await postJson<
          { resume_text: string; job_description: string },
          { score: number }
        >("/api/ats/score", {
          resume_text: effectiveResumeText,
          job_description: jobDescription,
        });
        setAtsScore(data.score || 0);
      } catch (error) {
        console.error("Error calculating ATS score:", error);
      }
    };

    calculateScore();
  }, [resume, resumeText, jobDescription, setAtsScore]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "#00d97e";
    if (score >= 60) return "#ffb84d";
    return "#ff5a5a";
  };

  const scoreColor = getScoreColor(atsScore);

  return (
    <div className="card">
      <h3 className="text-2xl font-bold mb-2">ATS Match Score</h3>

      <div className="mb-6">
        <div className="relative w-32 h-32 mx-auto mb-4">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="#1e2d42"
              strokeWidth="8"
            />
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke={scoreColor}
              strokeWidth="8"
              strokeDasharray={`${(atsScore / 100) * 339.3} 339.3`}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl font-bold" style={{ color: scoreColor }}>
                {atsScore}%
              </div>
              <div className="text-xs text-slate-500">Match</div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="rounded-lg border px-3 py-2" style={{ borderColor: "#1e2d42", background: "#141923" }}>
          <p className="text-xs font-semibold" style={{ color: "#00d97e" }}>Keywords Match: {Math.round(atsScore * 0.4)}%</p>
        </div>
        <div className="rounded-lg border px-3 py-2" style={{ borderColor: "#1e2d42", background: "#141923" }}>
          <p className="text-xs font-semibold" style={{ color: "#4d9fff" }}>Experience Match: {Math.round(atsScore * 0.35)}%</p>
        </div>
        <div className="rounded-lg border px-3 py-2" style={{ borderColor: "#1e2d42", background: "#141923" }}>
          <p className="text-xs font-semibold" style={{ color: "#a78bfa" }}>Skills Match: {Math.round(atsScore * 0.25)}%</p>
        </div>
      </div>

      {atsScore < 70 && (
        <div className="mt-4 rounded-lg border p-3" style={{ borderColor: "rgba(255,184,77,0.35)", background: "rgba(255,184,77,0.08)" }}>
          <p className="text-sm font-semibold" style={{ color: "#ffb84d" }}>
            Tip: Use the Bullet Enhancer to improve your match score.
          </p>
        </div>
      )}
    </div>
  );
}
