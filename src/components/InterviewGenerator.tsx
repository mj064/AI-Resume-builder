"use client";

import { useState } from "react";
import { postJson } from "@/lib/backendApi";

interface InterviewGeneratorProps {
  resume: any;
  resumeText: string;
  jobDescription: string;
}

interface InterviewQuestion {
  question: string;
  tip: string;
  starFormat?: string;
  sampleAnswer?: string;
  commonProblems?: string[];
}

export default function InterviewGenerator({
  resume,
  resumeText,
  jobDescription,
}: InterviewGeneratorProps) {
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [generatedAnswer, setGeneratedAnswer] = useState<string>("");
  const [askInput, setAskInput] = useState("");
  const [askAnswer, setAskAnswer] = useState("");
  const [asking, setAsking] = useState(false);

  const copyQuestion = async (question: string) => {
    try {
      await navigator.clipboard.writeText(question);
    } catch (error) {
      console.error("Failed to copy question:", error);
    }
  };

  const buildAnswerTemplate = (q: InterviewQuestion) => {
    setGeneratedAnswer(
      `Question: ${q.question}\n\nSuggested structure:\n${q.starFormat || "Situation -> Task -> Action -> Result"}\n\nTip:\n${q.tip}`
    );
  };

  const generateQuestions = async () => {
    const effectiveResumeText = (resumeText || "").trim() || JSON.stringify(resume || {});
    if (!effectiveResumeText || !jobDescription?.trim()) return;

    setLoading(true);
    try {
      const data = await postJson<
        {
          resume_text: string;
          job_description: string;
          question_type: string;
          level: string;
          count: number;
        },
        {
          questions: Array<{
            question: string;
            tip: string;
            star_format: string;
            sample_answer?: string;
            common_problems?: string[];
          }>;
        }
      >("/api/interview/questions", {
        resume_text: effectiveResumeText,
        job_description: jobDescription,
        question_type: "all",
        level: "mid",
        count: 10,
      });

      const mapped = (data.questions || []).map((item) => ({
        question: item.question,
        tip: item.tip,
        starFormat: item.star_format,
        sampleAnswer: item.sample_answer,
        commonProblems: item.common_problems || [],
      }));
      setQuestions(mapped);
      setExpandedIndex(null);
    } catch (error) {
      console.error("Error generating questions:", error);
    } finally {
      setLoading(false);
    }
  };

  const askOllama = async () => {
    const effectiveResumeText = (resumeText || "").trim() || JSON.stringify(resume || {});
    if (!askInput.trim() || !effectiveResumeText || !jobDescription?.trim()) return;

    setAsking(true);
    setAskAnswer("");
    try {
      const data = await postJson<
        { resume_text: string; job_description: string; question: string },
        { answer: string }
      >("/api/interview/ask", {
        resume_text: effectiveResumeText,
        job_description: jobDescription,
        question: askInput,
      });
      setAskAnswer(data.answer || "No answer returned.");
    } catch (error) {
      console.error("Error asking Ollama:", error);
      setAskAnswer("Failed to get response from Ollama. Please try again.");
    } finally {
      setAsking(false);
    }
  };

  const displayQuestions = questions;

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="section-title">Interview Question Generator</h2>
        <p className="text-gray-600 mb-6">
          Get AI-generated interview questions tailored to your resume and the
          job description, with STAR method tips.
        </p>

        {questions.length === 0 && (
          <button
            onClick={generateQuestions}
            disabled={loading || !((resumeText || "").trim() || resume) || !jobDescription?.trim()}
            className="btn-primary disabled:opacity-50"
          >
            {loading ? "Generating..." : "🎯 Generate Interview Questions"}
          </button>
        )}
      </div>

      {displayQuestions.length > 0 && (
        <div className="space-y-4">
          {displayQuestions.map((q: InterviewQuestion, idx: number) => (
            <div
              key={idx}
              className="card cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() =>
                setExpandedIndex(expandedIndex === idx ? null : idx)
              }
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 text-lg">
                    {idx + 1}. {q.question}
                  </h3>
                </div>
                <span className="text-2xl flex-shrink-0">
                  {expandedIndex === idx ? "▼" : "▶"}
                </span>
              </div>

              {expandedIndex === idx && (
                <div className="mt-4 space-y-4 border-t border-gray-300 pt-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-2">💡 Interview Tip:</h4>
                    <p className="text-blue-800 text-sm">{q.tip}</p>
                  </div>

                  {q.starFormat && (
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-purple-900 mb-2">⭐ STAR Format Guide:</h4>
                      <p className="text-purple-800 text-sm whitespace-pre-line">
                        {q.starFormat}
                      </p>
                    </div>
                  )}

                  {q.sampleAnswer && (
                    <div className="bg-emerald-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-emerald-900 mb-2">🤖 Ollama Sample Answer:</h4>
                      <p className="text-emerald-800 text-sm whitespace-pre-line">{q.sampleAnswer}</p>
                    </div>
                  )}

                  {Array.isArray(q.commonProblems) && q.commonProblems.length > 0 && (
                    <div className="bg-amber-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-amber-900 mb-2">⚠️ Likely Problems to Avoid:</h4>
                      <ul className="list-disc ml-5 text-amber-800 text-sm space-y-1">
                        {q.commonProblems.map((problem, pidx) => (
                          <li key={pidx}>{problem}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-4 flex gap-2">
                    <button
                      className="btn-primary text-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        copyQuestion(q.question);
                      }}
                    >
                      📋 Copy Question
                    </button>
                    <button
                      className="btn-secondary text-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        buildAnswerTemplate(q);
                      }}
                    >
                      📝 Generate Answer
                    </button>
                  </div>

                  {generatedAnswer && expandedIndex === idx && (
                    <div className="mt-3 rounded-lg border border-gray-300 bg-gray-50 p-3">
                      <p className="text-sm whitespace-pre-line">{generatedAnswer}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {displayQuestions.length === 0 && !loading && (
        <div className="card border border-amber-200 bg-amber-50">
          <p className="text-sm text-amber-900">
            Generate questions to get unique, role-specific interview prep from Ollama.
          </p>
        </div>
      )}

      <div className="card">
        <h3 className="text-lg font-bold text-gray-100 mb-3">Ask Ollama Anything</h3>
        <p className="text-sm text-gray-400 mb-3">
          Ask follow-up interview questions about your resume and this job description.
        </p>
        <textarea
          className="soft-input"
          rows={3}
          value={askInput}
          onChange={(e) => setAskInput(e.target.value)}
          placeholder="Example: How should I answer if they ask why I am switching roles?"
        />
        <div className="mt-3">
          <button
            className="btn-primary"
            onClick={askOllama}
            disabled={asking || !askInput.trim() || !jobDescription?.trim()}
          >
            {asking ? "Asking Ollama..." : "Ask Ollama"}
          </button>
        </div>
        {askAnswer && (
          <div className="mt-4 rounded-lg border border-[#22334c] bg-[#111826] p-4">
            <p className="text-sm text-gray-200 whitespace-pre-line">{askAnswer}</p>
          </div>
        )}
      </div>

      {/* Quick Tips Section */}
      <div className="card bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200">
        <h3 className="text-xl font-bold text-green-900 mb-4">🚀 Interview Prep Tips</h3>
        <ul className="space-y-3">
          <li className="flex items-start gap-3">
            <span className="text-green-600 font-bold text-lg">1.</span>
            <div>
              <p className="font-semibold text-green-900">Research the Company</p>
              <p className="text-sm text-green-800">Know their mission, recent news, and how you fit their culture.</p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-green-600 font-bold text-lg">2.</span>
            <div>
              <p className="font-semibold text-green-900">Practice the STAR Method</p>
              <p className="text-sm text-green-800">Prepare 5-7 stories that showcase your achievements.</p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-green-600 font-bold text-lg">3.</span>
            <div>
              <p className="font-semibold text-green-900">Ask Thoughtful Questions</p>
              <p className="text-sm text-green-800">Prepare 3-5 questions about the role, team, and company.</p>
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-green-600 font-bold text-lg">4.</span>
            <div>
              <p className="font-semibold text-green-900">Mock Interview</p>
              <p className="text-sm text-green-800">Practice with a friend or mentor before the real interview.</p>
            </div>
          </li>
        </ul>
      </div>
    </div>
  );
}
