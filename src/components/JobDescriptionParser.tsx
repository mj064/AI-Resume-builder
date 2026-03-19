"use client";

import { useState } from "react";
import { postJson } from "@/lib/backendApi";

interface JobDescriptionParserProps {
  jobDescription: string;
  setJobDescription: (jd: string) => void;
  setSkills: (skills: any) => void;
}

export default function JobDescriptionParser({
  jobDescription,
  setJobDescription,
  setSkills,
}: JobDescriptionParserProps) {
  const [parsedData, setParsedData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleParse = async () => {
    if (!jobDescription.trim()) return;

    setLoading(true);
    try {
      const data = await postJson<
        { job_description: string },
        {
          skills: string[];
          requirements: string[];
          seniority_level: string;
          summary: string;
        }
      >("/api/job-description/parse", {
        job_description: jobDescription,
      });

      setParsedData({
        skills: data.skills,
        requirements: data.requirements,
        seniorityLevel: data.seniority_level,
        summary: data.summary,
      });

      setSkills({
        radarData: (data.skills || []).slice(0, 8).map((skill, idx) => ({
          skill,
          userLevel: Math.max(20, 65 - idx * 6),
          jobRequired: Math.min(95, 82 + idx * 2),
        })),
      });
    } catch (error) {
      console.error("Error parsing job description:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="section-title">Job Description Parser</h2>
        <p className="text-gray-600 mb-4">
          Paste a job description or job URL to extract required skills,
          keywords, and experience level.
        </p>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Job URL or Description
          </label>
          <textarea
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Paste job URL or job description here..."
            rows={6}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
        </div>

        <button
          onClick={handleParse}
          disabled={loading || !jobDescription.trim()}
          className="btn-primary disabled:opacity-50"
        >
          {loading ? "Parsing..." : "📋 Parse Job Description"}
        </button>

        {parsedData && (
          <div className="mt-8 space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Required Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {parsedData.skills?.map((skill: string, idx: number) => (
                  <span
                    key={idx}
                    className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Key Requirements
              </h3>
              <ul className="space-y-2">
                {parsedData.requirements?.map((req: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="text-blue-600 font-bold">•</span>
                    <span className="text-gray-700">{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Seniority Level
              </h3>
              <div className="bg-blue-50 px-4 py-3 rounded-lg">
                <p className="text-blue-900 font-semibold">
                  {parsedData.seniorityLevel || "Not specified"}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
