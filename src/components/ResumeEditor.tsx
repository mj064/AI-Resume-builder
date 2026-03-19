"use client";

import { useState } from "react";

interface ResumeEditorProps {
  resume: any;
  setResume: (resume: any) => void;
}

export default function ResumeEditor({ resume, setResume }: ResumeEditorProps) {
  const [activeSection, setActiveSection] = useState<string>("personalInfo");
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillDescription, setNewSkillDescription] = useState("");

  const handleExperienceChange = (index: number, field: string, value: string) => {
    const experience = resume?.experience || [];
    experience[index] = { ...experience[index], [field]: value };
    setResume({ ...resume, experience });
  };

  const skillDetails = Array.isArray(resume?.skillDetails)
    ? resume.skillDetails
    : (resume?.skills || []).map((skill: string) => ({ name: skill, description: "" }));

  const addSkillDetail = () => {
    const name = newSkillName.trim();
    const description = newSkillDescription.trim();
    if (!name) return;

    const updatedSkillDetails = [...skillDetails, { name, description }];
    setResume({
      ...resume,
      skillDetails: updatedSkillDetails,
      skills: updatedSkillDetails.map((item: any) => item.name).filter(Boolean),
    });
    setNewSkillName("");
    setNewSkillDescription("");
  };

  const updateSkillDetail = (index: number, field: "name" | "description", value: string) => {
    const updatedSkillDetails = [...skillDetails];
    updatedSkillDetails[index] = {
      ...updatedSkillDetails[index],
      [field]: value,
    };
    setResume({
      ...resume,
      skillDetails: updatedSkillDetails,
      skills: updatedSkillDetails.map((item: any) => (item?.name || "").trim()).filter(Boolean),
    });
  };

  const removeSkillDetail = (index: number) => {
    const updatedSkillDetails = skillDetails.filter((_: any, i: number) => i !== index);
    setResume({
      ...resume,
      skillDetails: updatedSkillDetails,
      skills: updatedSkillDetails.map((item: any) => item?.name).filter(Boolean),
    });
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="section-title">Resume Editor</h2>
        <p className="text-sm text-gray-400 mb-5">
          Create a cleaner, recruiter-ready profile with richer skill context.
        </p>

        {/* Upload Resume */}
        <div className="mb-6 rounded-xl border border-[#22334c] bg-[#111826] p-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Existing Resume (PDF/DOCX)
          </label>
          <input
            type="file"
            accept=".pdf,.docx,.doc"
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                // Mock file reading - in real app, parse PDF/DOCX
                const reader = new FileReader();
                reader.onload = () => {
                  setResume({
                    personalInfo: {
                      fullName: "",
                      email: "",
                      phone: "",
                      location: "",
                    },
                    experience: [],
                    skills: [],
                    education: [],
                  });
                };
                reader.readAsText(file);
              }
            }}
          />
        </div>

        {/* Tabs for different sections */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {[
            { id: "personalInfo", label: "👤 Personal Info" },
            { id: "experience", label: "💼 Experience" },
            { id: "skills", label: "🎯 Skills" },
            { id: "education", label: "🎓 Education" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeSection === tab.id
                  ? "bg-emerald-500 text-[#04110a]"
                  : "bg-[#172235] text-gray-300 hover:bg-[#1d2c42]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Personal Info Section */}
        {activeSection === "personalInfo" && (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Full Name"
              className="soft-input"
              value={resume?.personalInfo?.fullName || ""}
              onChange={(e) =>
                setResume({
                  ...resume,
                  personalInfo: {
                    ...resume?.personalInfo,
                    fullName: e.target.value,
                  },
                })
              }
            />
            <input
              type="email"
              placeholder="Email"
              className="soft-input"
              value={resume?.personalInfo?.email || ""}
              onChange={(e) =>
                setResume({
                  ...resume,
                  personalInfo: {
                    ...resume?.personalInfo,
                    email: e.target.value,
                  },
                })
              }
            />
            <input
              type="tel"
              placeholder="Phone"
              className="soft-input"
              value={resume?.personalInfo?.phone || ""}
              onChange={(e) =>
                setResume({
                  ...resume,
                  personalInfo: {
                    ...resume?.personalInfo,
                    phone: e.target.value,
                  },
                })
              }
            />
            <input
              type="text"
              placeholder="Location"
              className="soft-input"
              value={resume?.personalInfo?.location || ""}
              onChange={(e) =>
                setResume({
                  ...resume,
                  personalInfo: {
                    ...resume?.personalInfo,
                    location: e.target.value,
                  },
                })
              }
            />
          </div>
        )}

        {/* Experience Section */}
        {activeSection === "experience" && (
          <div className="space-y-4">
            {(resume?.experience || []).map((exp: any, idx: number) => (
              <div key={idx} className="border border-gray-300 rounded-lg p-4 space-y-2">
                <input
                  type="text"
                  placeholder="Job Title"
                  className="soft-input"
                  value={exp.jobTitle || ""}
                  onChange={(e) =>
                    handleExperienceChange(idx, "jobTitle", e.target.value)
                  }
                />
                <input
                  type="text"
                  placeholder="Company"
                  className="soft-input"
                  value={exp.company || ""}
                  onChange={(e) =>
                    handleExperienceChange(idx, "company", e.target.value)
                  }
                />
                <textarea
                  placeholder="Description"
                  className="soft-input"
                  rows={3}
                  value={exp.description || ""}
                  onChange={(e) =>
                    handleExperienceChange(idx, "description", e.target.value)
                  }
                />
              </div>
            ))}
            <button
              onClick={() =>
                setResume({
                  ...resume,
                  experience: [
                    ...(resume?.experience || []),
                    { jobTitle: "", company: "", description: "" },
                  ],
                })
              }
              className="btn-primary"
            >
              + Add Experience
            </button>
          </div>
        )}

        {/* Skills Section */}
        {activeSection === "skills" && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#22334c] bg-[#111826] p-4 space-y-3">
              <p className="text-sm text-gray-300 font-semibold">Add Skill With Description</p>
              <input
                type="text"
                placeholder="Skill name (e.g., React)"
                className="soft-input"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
              />
              <textarea
                placeholder="How you used this skill / level / impact"
                className="soft-input"
                rows={2}
                value={newSkillDescription}
                onChange={(e) => setNewSkillDescription(e.target.value)}
              />
              <button className="btn-primary" onClick={addSkillDetail}>
                + Add Skill Detail
              </button>
            </div>

            {skillDetails.map((item: any, idx: number) => (
              <div key={idx} className="rounded-xl border border-[#22334c] bg-[#111826] p-4 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs uppercase tracking-wide text-gray-400">Skill #{idx + 1}</p>
                  <button
                    className="text-sm text-red-300 hover:text-red-200"
                    onClick={() => removeSkillDetail(idx)}
                  >
                    Remove
                  </button>
                </div>
                <input
                  type="text"
                  className="soft-input"
                  value={item?.name || ""}
                  onChange={(e) => updateSkillDetail(idx, "name", e.target.value)}
                  placeholder="Skill name"
                />
                <textarea
                  className="soft-input"
                  rows={2}
                  value={item?.description || ""}
                  onChange={(e) => updateSkillDetail(idx, "description", e.target.value)}
                  placeholder="Skill description"
                />
              </div>
            ))}
          </div>
        )}

        {/* Education Section */}
        {activeSection === "education" && (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="School/University"
              className="soft-input"
              value={resume?.education?.school || ""}
              onChange={(e) =>
                setResume({
                  ...resume,
                  education: {
                    ...resume?.education,
                    school: e.target.value,
                  },
                })
              }
            />
            <input
              type="text"
              placeholder="Degree"
              className="soft-input"
              value={resume?.education?.degree || ""}
              onChange={(e) =>
                setResume({
                  ...resume,
                  education: {
                    ...resume?.education,
                    degree: e.target.value,
                  },
                })
              }
            />
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="text-lg font-bold text-gray-100 mb-3">Live Resume Snapshot</h3>
        <div className="rounded-xl border border-[#22334c] bg-[#111826] p-4 space-y-3">
          <p className="text-xl font-semibold text-emerald-300">{resume?.personalInfo?.fullName || "Your Name"}</p>
          <p className="text-sm text-gray-400">
            {[resume?.personalInfo?.email, resume?.personalInfo?.phone, resume?.personalInfo?.location]
              .filter(Boolean)
              .join(" • ") || "Add contact details"}
          </p>

          <div>
            <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">Top Skills</p>
            <div className="space-y-2">
              {skillDetails.slice(0, 4).map((item: any, idx: number) => (
                <div key={idx} className="rounded-lg border border-[#263750] bg-[#0f1522] p-3">
                  <p className="text-sm font-semibold text-gray-100">{item?.name || "Skill"}</p>
                  <p className="text-xs text-gray-400 mt-1">{item?.description || "Add skill description"}</p>
                </div>
              ))}
              {skillDetails.length === 0 && <p className="text-xs text-gray-500">No skills added yet.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
