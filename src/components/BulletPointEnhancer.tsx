"use client";

import { useState } from "react";
import { postJson } from "@/lib/backendApi";

interface BulletPointEnhancerProps {
  resume: any;
  setResume: (resume: any) => void;
  resumeText?: string;
}

export default function BulletPointEnhancer({
  resume,
  setResume,
  resumeText,
}: BulletPointEnhancerProps) {
  const [selectedBulletIndex, setSelectedBulletIndex] = useState<number | null>(null);
  const [enhancedBullet, setEnhancedBullet] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const parsedBullets = (resumeText || "")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("-") || line.startsWith("•"))
    .map((line) => line.replace(/^[-•]\s*/, ""))
    .filter(Boolean)
    .slice(0, 6)
    .map((description) => ({
      jobTitle: "Resume Bullet",
      company: "Pasted Resume",
      description,
    }));

  const experienceItems = (resume?.experience || []).length > 0
    ? resume.experience
    : parsedBullets;

  const handleEnhance = async (bullet: string, index: number) => {
    setErrorMessage("");
    setLoading(true);
    setSelectedBulletIndex(index);

    try {
      const data = await postJson<
        { bullet: string; role?: string },
        {
          before?: string;
          after?: string;
          enhanced_bullet?: string;
          result?: string;
        }
      >("/api/bullets/enhance", {
        bullet,
        role:
          resume?.experience?.[index]?.jobTitle ||
          resume?.experience?.[index]?.job_title ||
          "",
      });

      const rewritten = data.after || data.enhanced_bullet || data.result || "";
      if (!rewritten) {
        setErrorMessage("Enhancement returned empty output. Try again with a longer bullet.");
      }
      setEnhancedBullet(rewritten);
    } catch (error) {
      console.error("Error enhancing bullet:", error);
      setErrorMessage("Failed to enhance bullet. Check backend and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (selectedBulletIndex !== null && enhancedBullet) {
      const currentExperience = (resume?.experience || []).length > 0
        ? [...resume.experience]
        : [...experienceItems];
      if (!currentExperience[selectedBulletIndex]) {
        return;
      }

      const updatedExperience = currentExperience;
      updatedExperience[selectedBulletIndex].description = enhancedBullet;
      setResume({ ...resume, experience: updatedExperience });
      setSelectedBulletIndex(null);
      setEnhancedBullet("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="section-title">AI Bullet Point Enhancer</h2>
        <p className="text-gray-600 mb-6">
          Transform weak bullet points into impactful STAR-formatted achievements.
        </p>

        <div className="space-y-4">
          {experienceItems.map((exp: any, idx: number) => (
            <div key={idx} className="border border-gray-300 rounded-lg p-4">
              <div className="mb-3">
                <h4 className="font-semibold text-gray-900">
                  {exp.jobTitle} @ {exp.company}
                </h4>
              </div>

              <div className="bg-gray-50 p-3 rounded mb-3">
                <p className="text-gray-700 text-sm">{exp.description}</p>
              </div>

              <button
                onClick={() => handleEnhance(exp.description, idx)}
                disabled={loading}
                className="btn-primary disabled:opacity-50"
              >
                {loading && selectedBulletIndex === idx
                  ? "Enhancing..."
                  : "✨ Enhance Bullet"}
              </button>
            </div>
          ))}
        </div>

        {experienceItems.length === 0 && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 mt-4">
            <p className="text-sm text-amber-900">
              Add experience in Builder or paste resume bullets in Input to use AI Enhance.
            </p>
          </div>
        )}

        {errorMessage && (
          <div className="rounded-lg border border-red-300 bg-red-50 p-3 mt-4">
            <p className="text-sm text-red-800">{errorMessage}</p>
          </div>
        )}

        {selectedBulletIndex !== null && enhancedBullet && (
          <div className="mt-8 bg-gradient-to-r from-green-50 to-green-100 border-2 border-green-300 rounded-lg p-6">
            <h3 className="text-lg font-bold text-green-900 mb-4">Enhanced Version</h3>

            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-green-800 mb-1">Before:</p>
                <div className="bg-white p-3 rounded border border-gray-300">
                  <p className="text-gray-700">
                    {experienceItems?.[selectedBulletIndex]?.description}
                  </p>
                </div>
              </div>

              <div className="text-center text-green-600 font-bold">↓</div>

              <div>
                <p className="text-sm font-semibold text-green-800 mb-1">After:</p>
                <div className="bg-white p-3 rounded border border-green-500">
                  <p className="text-gray-900 font-semibold">{enhancedBullet}</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-4">
              <button onClick={handleApply} className="btn-primary flex-1">
                ✓ Apply Enhancement
              </button>
              <button
                onClick={() => {
                  setSelectedBulletIndex(null);
                  setEnhancedBullet("");
                }}
                className="btn-secondary flex-1"
              >
                ✕ Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
