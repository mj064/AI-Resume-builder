type PersonalInfo = {
  fullName?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
};

type Experience = {
  jobTitle?: string;
  company?: string;
  period?: string;
  description?: string;
};

type Education = {
  school?: string;
  degree?: string;
  period?: string;
};

type FrontendResume = {
  personalInfo?: PersonalInfo;
  summary?: string;
  experience?: Experience[];
  education?: Education | Education[];
  skills?: string[];
  skillDetails?: Array<{ name?: string; description?: string }>;
  projects?: Array<Record<string, string>>;
};

export function getBackendBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000").replace(/\/$/, "");
}

export async function postJson<TRequest, TResponse>(
  path: string,
  body: TRequest
): Promise<TResponse> {
  const response = await fetch(`${getBackendBaseUrl()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Request failed with ${response.status}`);
  }

  return response.json() as Promise<TResponse>;
}

export function mapResumeForBackend(resume: FrontendResume) {
  const educationArray = Array.isArray(resume?.education)
    ? resume.education
    : resume?.education
    ? [resume.education]
    : [];

  return {
    personal_info: {
      full_name: resume?.personalInfo?.fullName || "",
      email: resume?.personalInfo?.email || "",
      phone: resume?.personalInfo?.phone || "",
      location: resume?.personalInfo?.location || "",
      linkedin: resume?.personalInfo?.linkedin || "",
      github: resume?.personalInfo?.github || "",
    },
    summary: resume?.summary || "",
    experience: (resume?.experience || []).map((item) => ({
      job_title: item.jobTitle || "",
      company: item.company || "",
      period: item.period || "",
      description: item.description || "",
    })),
    education: educationArray.map((item) => ({
      school: item.school || "",
      degree: item.degree || "",
      period: item.period || "",
    })),
    skills:
      resume?.skills && resume.skills.length > 0
        ? resume.skills
        : (resume?.skillDetails || []).map((item) => item.name || "").filter(Boolean),
    skill_details: (resume?.skillDetails || [])
      .map((item) => ({
        name: item?.name || "",
        description: item?.description || "",
      }))
      .filter((item) => item.name || item.description),
    projects: resume?.projects || [],
  };
}
