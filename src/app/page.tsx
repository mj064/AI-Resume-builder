"use client";

import { useEffect, useMemo, useState } from "react";
import ResumeEditor from "@/components/ResumeEditor";
import JobDescriptionParser from "@/components/JobDescriptionParser";
import ATSScore from "@/components/ATSScore";
import BulletPointEnhancer from "@/components/BulletPointEnhancer";
import SkillGapRadar from "@/components/SkillGapRadar";
import InterviewGenerator from "@/components/InterviewGenerator";
import PDFExport from "@/components/PDFExport";
import { postJson } from "@/lib/backendApi";

type TabId =
  | "home"
  | "input"
  | "ats"
  | "enhance"
  | "skills"
  | "interview"
  | "builder"
  | "export";

type ResumeData = {
  personalInfo?: {
    fullName?: string;
    email?: string;
    phone?: string;
    location?: string;
  };
  experience?: Array<{
    jobTitle?: string;
    company?: string;
    description?: string;
  }>;
  skills?: string[];
  skillDetails?: Array<{
    name?: string;
    description?: string;
  }>;
  education?: {
    school?: string;
    degree?: string;
  };
};

type Analysis = {
  matched: string[];
  missing: string[];
};

const SAMPLE_RESUME_TEXT = `Priya Ramesh\nSoftware Engineer\n\nEXPERIENCE\nSoftware Engineer at InnoTech Solutions\n- Built React dashboard features\n- Implemented Node.js APIs\n- Improved performance by 30%\n\nSKILLS\nReact, TypeScript, Node.js, SQL, Git, Docker`;

const SAMPLE_JD_TEXT = `Full Stack Engineer\nRequirements:\n- React\n- TypeScript\n- Node.js\n- AWS\n- Docker\n- REST APIs\n- Git\n- Agile collaboration`;

function extractKeywords(text: string): string[] {
  const dictionary = [
    "react",
    "typescript",
    "node",
    "node.js",
    "aws",
    "docker",
    "sql",
    "postgres",
    "mongodb",
    "rest",
    "api",
    "git",
    "agile",
    "jest",
    "next.js",
    "next",
    "ci/cd",
    "graphql",
    "redis",
  ];

  const lower = text.toLowerCase();
  return dictionary.filter((word) => lower.includes(word));
}

function runLocalAnalysis(resumeText: string, jdText: string): Analysis {
  const resumeKeywords = extractKeywords(resumeText);
  const jdKeywords = extractKeywords(jdText);

  const matched = jdKeywords.filter((word) => resumeKeywords.includes(word));
  const missing = jdKeywords.filter((word) => !resumeKeywords.includes(word));

  return {
    matched,
    missing,
  };
}

function buildResumeFromText(text: string): ResumeData {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const fullName = lines[0] || "Candidate";
  const email = lines.find((line) => line.includes("@")) || "";

  const bulletLines = lines
    .filter((line) => line.startsWith("-") || line.startsWith("•"))
    .map((line) => line.replace(/^[-•]\s*/, ""));

  const skillsLine = lines.find((line) => /skills/i.test(line));
  const inferredSkills =
    skillsLine && skillsLine.includes(":")
      ? skillsLine
          .split(":")[1]
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : extractKeywords(text).map((skill) => skill.toUpperCase());

  return {
    personalInfo: {
      fullName,
      email,
      phone: "",
      location: "",
    },
    experience: [
      {
        jobTitle: "Experience",
        company: "Your Work History",
        description:
          bulletLines.slice(0, 3).join(" ") || "Add experience details in the Builder tab.",
      },
    ],
    skills: inferredSkills,
    skillDetails: inferredSkills.map((name) => ({ name, description: "" })),
    education: {
      school: "",
      degree: "",
    },
  };
}

function resumeToText(resume: ResumeData): string {
  const fullName = resume?.personalInfo?.fullName || "";
  const summary = (resume as any)?.summary || "";
  const skills = Array.isArray(resume?.skills) ? resume.skills.join(", ") : "";
  const skillDetails = Array.isArray(resume?.skillDetails)
    ? resume.skillDetails
        .map((item) => {
          const name = (item?.name || "").trim();
          const description = (item?.description || "").trim();
          if (!name) return "";
          return description ? `${name}: ${description}` : name;
        })
        .filter(Boolean)
        .join("\n")
    : "";
  const experienceLines = (resume?.experience || [])
    .map((item) =>
      [item?.jobTitle, item?.company, item?.description].filter(Boolean).join(" - ")
    )
    .filter(Boolean)
    .join("\n");

  const chunks = [
    fullName,
    summary,
    experienceLines,
    skills ? `SKILLS: ${skills}` : "",
    skillDetails ? `SKILL DETAILS:\n${skillDetails}` : "",
  ].filter(Boolean);

  return chunks.join("\n\n");
}

export default function Home() {
  const [resume, setResume] = useState<ResumeData>({
    personalInfo: {},
    experience: [],
    skills: [],
    education: {},
  });
  const [jobDescription, setJobDescription] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [atsScore, setAtsScore] = useState(0);
  const [skills, setSkills] = useState<{ radarData?: Array<{ skill: string; userLevel: number; jobRequired: number }> } | null>(null);
  const [skillsLoading, setSkillsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);

  const effectiveResumeText = useMemo(() => {
    if (resumeText.trim()) return resumeText.trim();
    return resumeToText(resume).trim();
  }, [resumeText, resume]);

  const navItems: Array<{ id: TabId; label: string; icon: string; section: string }> = [
    { id: "home", label: "Home", icon: "🏠", section: "Main" },
    { id: "input", label: "Input", icon: "📄", section: "Main" },
    { id: "ats", label: "ATS Score", icon: "🎯", section: "Analysis" },
    { id: "enhance", label: "AI Enhance", icon: "✨", section: "Analysis" },
    { id: "skills", label: "Skill Gap", icon: "📊", section: "Analysis" },
    { id: "interview", label: "Interview Prep", icon: "🎤", section: "Analysis" },
    { id: "builder", label: "Builder", icon: "🏗️", section: "Build" },
    { id: "export", label: "Export", icon: "⬇️", section: "Build" },
  ];

  const keywordScore = useMemo(() => {
    if (!analysis) return 0;
    const total = analysis.matched.length + analysis.missing.length;
    if (total === 0) return 0;
    return Math.round((analysis.matched.length / total) * 100);
  }, [analysis]);

  const runCombinedAnalysis = () => {
    if (!resumeText.trim() || !jobDescription.trim()) return;

    const analysisResult = runLocalAnalysis(resumeText, jobDescription);
    const total = analysisResult.matched.length + analysisResult.missing.length;
    const score = total > 0 ? Math.round((analysisResult.matched.length / total) * 100) : 0;

    setResume(buildResumeFromText(resumeText));
    setAnalysis(analysisResult);
    setAtsScore(score);

    setActiveTab("ats");
  };

  const loadDemo = () => {
    setResumeText(SAMPLE_RESUME_TEXT);
    setJobDescription(SAMPLE_JD_TEXT);
    setResume({
      personalInfo: {
        fullName: "Priya Ramesh",
        email: "priya.ramesh@gmail.com",
        phone: "+91 98765 43210",
        location: "Bangalore, India",
      },
      experience: [
        {
          jobTitle: "Software Engineer",
          company: "InnoTech Solutions",
          description: "Built React dashboard features and implemented Node.js APIs.",
        },
      ],
      skills: ["React", "TypeScript", "Node.js", "SQL", "Docker", "Git"],
      skillDetails: [
        { name: "React", description: "Built reusable UI components and optimized rendering performance." },
        { name: "TypeScript", description: "Improved type safety and reduced production bugs in frontend modules." },
        { name: "Node.js", description: "Developed REST APIs with validation and structured error handling." },
      ],
      education: {
        school: "VIT Vellore",
        degree: "B.Tech Computer Science",
      },
    });

    const analysisResult = runLocalAnalysis(SAMPLE_RESUME_TEXT, SAMPLE_JD_TEXT);
    const total = analysisResult.matched.length + analysisResult.missing.length;
    setAnalysis(analysisResult);
    setAtsScore(total > 0 ? Math.round((analysisResult.matched.length / total) * 100) : 0);
  };

  const grouped = {
    Main: navItems.filter((item) => item.section === "Main"),
    Analysis: navItems.filter((item) => item.section === "Analysis"),
    Build: navItems.filter((item) => item.section === "Build"),
  };

  useEffect(() => {
    if (!effectiveResumeText || !jobDescription.trim()) {
      setSkills(null);
      setSkillsLoading(false);
      return;
    }

    let cancelled = false;
    setSkillsLoading(true);

    const timer = setTimeout(async () => {
      try {
        const data = await postJson<
          { resume_text: string; job_description: string },
          {
            have_skills: string[];
            missing_skills: string[];
            radar_data: Array<{ skill: string; user_level: number; job_required: number }>;
            suggested_courses: Array<{ title: string; provider: string; url: string }>;
          }
        >("/api/skills/gap", {
          resume_text: effectiveResumeText,
          job_description: jobDescription,
        });

        if (!cancelled) {
          setSkills(data as any);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Error updating skill gap:", error);
          setSkills(null);
        }
      } finally {
        if (!cancelled) {
          setSkillsLoading(false);
        }
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [effectiveResumeText, jobDescription]);

  return (
    <main className="cc-app">
      <header className="cc-header">
        <div className="cc-logo">
          Career<span>Craft</span> AI
        </div>
        <div className={`cc-ats-pill ${atsScore >= 75 ? "high" : atsScore >= 50 ? "mid" : "low"}`}>
          ATS: {atsScore > 0 ? `${atsScore}%` : "-"}
        </div>
      </header>

      <aside className="cc-sidebar">
        <div className="cc-nav-section">Main</div>
        {grouped.Main.map((item) => (
          <button
            key={item.id}
            className={`cc-nav-item ${activeTab === item.id ? "active" : ""}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}

        <div className="cc-nav-section">Analysis</div>
        {grouped.Analysis.map((item) => (
          <button
            key={item.id}
            className={`cc-nav-item ${activeTab === item.id ? "active" : ""}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}

        <div className="cc-nav-section">Build</div>
        {grouped.Build.map((item) => (
          <button
            key={item.id}
            className={`cc-nav-item ${activeTab === item.id ? "active" : ""}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </aside>

      <section className="cc-main">
        {activeTab === "home" && (
          <div className="cc-page">
            <div className="cc-hero">
              <h1>
                Build a resume that
                <br />
                actually gets interviews
              </h1>
              <p>
                AI-powered resume intelligence with live ATS scoring, bullet enhancements, skill gap analysis, and interview prep.
              </p>
              <div className="cc-hero-actions">
                <button className="btn-primary" onClick={loadDemo}>
                  Quick Start - Load Demo
                </button>
                <button className="btn-secondary" onClick={() => setActiveTab("input")}>
                  Start from Scratch
                </button>
              </div>

              <div className="cc-feature-pills">
                <span>ATS Score</span>
                <span>AI Bullet Enhancer</span>
                <span>Skill Gap Radar</span>
                <span>Interview Q and A</span>
                <span>Builder</span>
                <span>PDF Export</span>
              </div>
            </div>

            <div className="cc-grid-3 cc-mt">
              <article className="card cc-feature-card cc-feature-green">
                <div className="cc-feature-icon">🎯</div>
                <h3>ATS Optimization</h3>
                <p>Compare your resume against any role and get specific keyword and structure guidance.</p>
              </article>
              <article className="card cc-feature-card cc-feature-blue">
                <div className="cc-feature-icon">✨</div>
                <h3>STAR Bullet Rewrites</h3>
                <p>Turn weak responsibilities into quantified, action-first achievement bullets in one click.</p>
              </article>
              <article className="card cc-feature-card cc-feature-amber">
                <div className="cc-feature-icon">📊</div>
                <h3>Skill Gap Mapping</h3>
                <p>See where your profile is strong, what is missing, and where to focus learning next.</p>
              </article>
            </div>
          </div>
        )}

        {activeTab === "input" && (
          <div className="cc-page">
            <div className="cc-grid-2">
              <div className="card">
                <h2 className="section-title">Resume Input</h2>
                <textarea
                  className="soft-input cc-textarea"
                  rows={12}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your full resume text"
                />
              </div>

              <div className="card">
                <h2 className="section-title">Job Description</h2>
                <textarea
                  className="soft-input cc-textarea"
                  rows={12}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste target job description"
                />
                <div className="cc-actions-row">
                  <button className="btn-primary" onClick={runCombinedAnalysis}>
                    Analyze and Score
                  </button>
                </div>
              </div>
            </div>

            <div className="card cc-mt">
              <h3 className="section-title">AI Job Parser</h3>
              <JobDescriptionParser
                jobDescription={jobDescription}
                setJobDescription={setJobDescription}
                setSkills={setSkills}
              />
            </div>
          </div>
        )}

        {activeTab === "ats" && (
          <div className="cc-page">
            <div className="cc-grid-4 cc-mt-sm cc-mb">
              <div className="cc-stat-card">
                <div className="cc-stat-value cc-green">{atsScore || 0}%</div>
                <div className="cc-stat-label">Overall Score</div>
              </div>
              <div className="cc-stat-card">
                <div className="cc-stat-value cc-blue">{keywordScore}%</div>
                <div className="cc-stat-label">Keyword Match</div>
              </div>
              <div className="cc-stat-card">
                <div className="cc-stat-value cc-amber">{analysis?.matched.length || 0}</div>
                <div className="cc-stat-label">Keywords Found</div>
              </div>
              <div className="cc-stat-card">
                <div className="cc-stat-value cc-red">{analysis?.missing.length || 0}</div>
                <div className="cc-stat-label">Keywords Missing</div>
              </div>
            </div>

            <div className="cc-grid-2">
              <ATSScore
                atsScore={atsScore}
                resume={resume}
                resumeText={effectiveResumeText}
                jobDescription={jobDescription}
                setAtsScore={setAtsScore}
              />

              <div className="card">
                <h3 className="section-title">Keyword Analysis</h3>
                {!analysis && <p className="cc-muted">Run analysis from Input first.</p>}
                {!!analysis && (
                  <>
                    <div className="cc-tags">
                      {analysis.matched.map((word) => (
                        <span key={word} className="cc-tag cc-tag-match">
                          {word}
                        </span>
                      ))}
                    </div>
                    <div className="cc-tags cc-mt-sm">
                      {analysis.missing.map((word) => (
                        <span key={word} className="cc-tag cc-tag-miss">
                          {word}
                        </span>
                      ))}
                    </div>
                    <p className="cc-muted cc-mt-sm">Keyword match: {keywordScore}%</p>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "enhance" && (
          <div className="cc-page">
            <BulletPointEnhancer
              resume={resume}
              setResume={setResume}
              resumeText={effectiveResumeText}
            />
          </div>
        )}

        {activeTab === "skills" && (
          <div className="cc-page">
            <SkillGapRadar skills={skills} loading={skillsLoading} />
          </div>
        )}

        {activeTab === "interview" && (
          <div className="cc-page">
            <InterviewGenerator
              resume={resume}
              resumeText={effectiveResumeText}
              jobDescription={jobDescription}
            />
          </div>
        )}

        {activeTab === "builder" && (
          <div className="cc-page">
            <ResumeEditor resume={resume} setResume={setResume} />
          </div>
        )}

        {activeTab === "export" && (
          <div className="cc-page">
            <PDFExport resume={resume} />
          </div>
        )}
      </section>
    </main>
  );
}
