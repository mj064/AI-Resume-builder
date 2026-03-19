"use client";

import { useState } from "react";
import { getBackendBaseUrl, mapResumeForBackend } from "@/lib/backendApi";

interface PDFExportProps {
  resume: any;
}

export default function PDFExport({ resume }: PDFExportProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<string>("modern");
  const [loading, setLoading] = useState(false);

  const hasResumeData = Boolean(
    resume?.personalInfo?.fullName ||
      (Array.isArray(resume?.experience) && resume.experience.length > 0) ||
      (Array.isArray(resume?.skills) && resume.skills.length > 0)
  );

  const templates = [
    {
      id: "modern",
      name: "Modern",
      description: "Clean, contemporary design with bold accents",
      icon: "🎨",
      colors: ["blue", "white"],
    },
    {
      id: "tech",
      name: "Tech",
      description: "Developer-friendly with code-style elements",
      icon: "💻",
      colors: ["dark-blue", "gray"],
    },
    {
      id: "finance",
      name: "Finance",
      description: "Professional corporate look",
      icon: "💼",
      colors: ["navy", "white"],
    },
    {
      id: "creative",
      name: "Creative",
      description: "Modern and visually engaging",
      icon: "🎭",
      colors: ["purple", "orange"],
    },
  ];

  const previewContentSize =
    (resume?.summary?.length || 0) +
    (Array.isArray(resume?.experience)
      ? resume.experience.reduce(
          (acc: number, item: any) => acc + (item?.description?.length || 0),
          0
        )
      : 0) +
    (Array.isArray(resume?.skillDetails)
      ? resume.skillDetails.reduce(
          (acc: number, item: any) => acc + (item?.description?.length || 0),
          0
        )
      : 0);

  const previewScaleClass =
    previewContentSize < 500 ? "resume-preview--large" : previewContentSize > 1900 ? "resume-preview--compact" : "resume-preview--normal";

  const handleExport = async (template: string) => {
    if (!hasResumeData) {
      alert("Please fill in resume details first");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${getBackendBaseUrl()}/api/export/pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume: mapResumeForBackend(resume), template }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${resume.personalInfo?.fullName || "resume"}_${template}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } catch (error) {
      console.error("Error exporting PDF:", error);
      alert("Failed to export PDF");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="section-title">Export as PDF</h2>
        <p className="text-gray-600 mb-8">
          Choose a professional ATS-friendly template and download your resume
          as PDF.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((template) => (
            <div
              key={template.id}
              onClick={() => setSelectedTemplate(template.id)}
              className={`p-6 rounded-lg border-2 cursor-pointer transition-all ${
                selectedTemplate === template.id
                  ? "border-blue-600 bg-blue-50"
                  : "border-gray-300 hover:border-gray-400 bg-white"
              }`}
            >
              <div className="text-4xl mb-2">{template.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-1">{template.name}</h3>
              <p className="text-sm text-gray-600 mb-4">{template.description}</p>

              <div className="flex gap-2">
                {template.colors.map((color, idx) => (
                  <div
                    key={idx}
                    className={`w-6 h-6 rounded ${
                      color === "blue"
                        ? "bg-blue-500"
                        : color === "white"
                        ? "bg-white border border-gray-300"
                        : color === "dark-blue"
                        ? "bg-blue-900"
                        : color === "gray"
                        ? "bg-gray-500"
                        : color === "navy"
                        ? "bg-blue-800"
                        : color === "purple"
                        ? "bg-purple-500"
                        : "bg-orange-500"
                    }`}
                  ></div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={() => handleExport(selectedTemplate)}
          disabled={loading || !hasResumeData}
          className="btn-primary w-full mt-8 disabled:opacity-50"
        >
          {loading ? "Generating PDF..." : "📄 Download PDF Resume"}
        </button>
      </div>

      {/* ATS-Friendly Tips */}
      <div className="card bg-gradient-to-r from-yellow-50 to-amber-50 border border-yellow-200">
        <h3 className="text-xl font-bold text-yellow-900 mb-4">✓ ATS-Friendly Best Practices</h3>
        <ul className="space-y-3">
          <li className="flex items-start gap-3">
            <span className="text-yellow-600 font-bold">✓</span>
            <div>
              <p className="font-semibold text-yellow-900">Use Standard Fonts</p>
              <p className="text-sm text-yellow-800">Arial, Calibri, or Times New Roman for maximum ATS compatibility</p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-yellow-600 font-bold">✓</span>
            <div>
              <p className="font-semibold text-yellow-900">Keep it Simple</p>
              <p className="text-sm text-yellow-800">Avoid graphics, headers, footers, and complex formatting</p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-yellow-600 font-bold">✓</span>
            <div>
              <p className="font-semibold text-yellow-900">Use Keywords</p>
              <p className="text-sm text-yellow-800">Match keywords from the job description naturally throughout your resume</p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-yellow-600 font-bold">✓</span>
            <div>
              <p className="font-semibold text-yellow-900">Quantify Achievements</p>
              <p className="text-sm text-yellow-800">Use numbers, percentages, and metrics to highlight your impact</p>
            </div>
          </li>
        </ul>
      </div>

      {/* Template Preview */}
      {resume && (
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Preview</h3>
          <div className={`resume-preview bg-white border-4 border-gray-300 p-8 rounded-lg shadow-lg ${previewScaleClass}`}>
            {/* Simple text-based preview */}
            <div className="font-bold text-2xl text-gray-900 mb-1">
              {resume.personalInfo?.fullName || "[Your Name]"}
            </div>
            <div className="text-sm text-gray-600 mb-4">
              {resume.personalInfo?.email} • {resume.personalInfo?.phone} • {resume.personalInfo?.location}
            </div>

            <div className="border-t-2 border-gray-300 pt-4">
              {resume.experience && resume.experience.length > 0 && (
                <div className="mb-4">
                  <div className="font-bold text-gray-900">EXPERIENCE</div>
                  {resume.experience.slice(0, 2).map((exp: any, idx: number) => (
                    <div key={idx} className="text-sm text-gray-700 mt-2">
                      <div className="font-semibold">{exp.jobTitle} • {exp.company}</div>
                      <div className="text-gray-600">{exp.description?.substring(0, 60)}...</div>
                    </div>
                  ))}
                </div>
              )}

              {resume.skills && resume.skills.length > 0 && (
                <div>
                  <div className="font-bold text-gray-900">SKILLS</div>
                  <div className="text-sm text-gray-700 mt-2">
                    {resume.skills.join(" • ")}
                  </div>
                </div>
              )}

              {Array.isArray(resume.skillDetails) && resume.skillDetails.length > 0 && (
                <div className="mt-4">
                  <div className="font-bold text-gray-900">SKILL HIGHLIGHTS</div>
                  <div className="mt-2 space-y-1">
                    {resume.skillDetails.map((item: any, idx: number) => (
                      <div key={idx} className="text-sm text-gray-700">
                        <span className="font-semibold">{item?.name || "Skill"}</span>
                        {item?.description ? `: ${item.description}` : ""}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
