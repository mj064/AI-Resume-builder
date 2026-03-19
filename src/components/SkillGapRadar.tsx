"use client";

import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";

interface SkillGapRadarProps {
  skills: any;
  loading?: boolean;
}

export default function SkillGapRadar({ skills, loading = false }: SkillGapRadarProps) {
  const radarData = (skills?.radarData || skills?.radar_data || []).map((item: any) => ({
    skill: item.skill,
    userLevel: Number(item.userLevel ?? item.user_level ?? 0),
    jobRequired: Number(item.jobRequired ?? item.job_required ?? 0),
  }));

  const gaps = radarData
    .map((item: any) => ({
      ...item,
      gap: Math.max(0, item.jobRequired - item.userLevel),
    }))
    .sort((a: any, b: any) => b.gap - a.gap);

  const suggestedCourses: { [key: string]: string } = {
    AWS: "https://www.coursera.org/learn/aws-fundamentals",
    DevOps: "https://www.coursera.org/learn/devops",
    Python: "https://www.coursera.org/learn/python",
  };

  const backendCourses = Array.isArray(skills?.suggested_courses)
    ? skills.suggested_courses
    : [];

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="section-title">Skill Gap Analysis</h2>
        <p className="text-gray-600 mb-6">
          Visualize the gap between your skills and job requirements.
        </p>

        {loading && <p className="text-sm text-gray-600 mb-4">Updating skill gap analysis...</p>}

        {!loading && radarData.length === 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
            <p className="text-amber-900 text-sm">
              Add your resume and job description in Input. Skill gap updates automatically.
            </p>
          </div>
        )}

        <div className="bg-white p-6 rounded-lg border border-gray-300">
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="skill" tick={{ fill: "#6b7280", fontSize: 12 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} />
              <Radar
                name="Your Level"
                dataKey="userLevel"
                stroke="#2563eb"
                fill="#2563eb"
                fillOpacity={0.25}
              />
              <Radar
                name="Job Required"
                dataKey="jobRequired"
                stroke="#ef4444"
                fill="#ef4444"
                fillOpacity={0.1}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex gap-6 justify-center mt-6">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-sm text-gray-700">Your Level</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-sm text-gray-700">Job Required</span>
          </div>
        </div>
      </div>

      {/* Skill Gaps */}
      <div className="card">
        <h3 className="text-xl font-bold text-gray-900 mb-4">📊 Priority Skill Gaps</h3>

        <div className="space-y-3">
          {gaps.map((item: any, idx: number) => (
            <div key={idx} className="border border-gray-300 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-gray-900">{item.skill}</span>
                <span className="text-sm text-gray-600">
                  Gap: {item.gap} points
                </span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    item.gap > 50
                      ? "bg-red-500"
                      : item.gap > 20
                      ? "bg-yellow-500"
                      : "bg-green-500"
                  }`}
                  style={{ width: `${(item.gap / 100) * 100}%` }}
                ></div>
              </div>

              {item.gap > 20 && suggestedCourses[item.skill] && (
                <a
                  href={suggestedCourses[item.skill]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  📚 Recommended Course
                </a>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Suggested Courses Section */}
      <div className="card">
        <h3 className="text-xl font-bold text-gray-900 mb-4">🎓 Suggested Learning Path</h3>

        {backendCourses.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {backendCourses.map((course: any, idx: number) => (
              <div key={idx} className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-gray-900 mb-2">{course.title}</h4>
                <p className="text-sm text-gray-600 mb-3">{course.provider}</p>
                {course.url && (
                  <a
                    href={course.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 inline-block"
                  >
                    Open Course →
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gaps
            .filter((item: any) => item.gap > 20)
            .slice(0, 4)
            .map((item: any, idx: number) => (
              <div key={idx} className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-gray-900 mb-2">{item.skill}</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Current: {item.userLevel}% → Target: {item.jobRequired}%
                </p>
                {suggestedCourses[item.skill] && (
                  <a
                    href={suggestedCourses[item.skill]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 inline-block"
                  >
                    Learn on Coursera →
                  </a>
                )}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
