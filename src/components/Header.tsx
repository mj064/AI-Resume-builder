"use client";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/60 bg-white/70 backdrop-blur-lg">
      <div className="container mx-auto px-4 py-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="grid h-12 w-12 place-items-center rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-100 to-blue-200 text-2xl shadow-sm">
              🚀
            </div>
            <div>
              <h1
                className="text-2xl font-bold text-slate-900 md:text-3xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                CareerCraft AI
              </h1>
              <p className="text-xs text-slate-600 md:text-sm">
                Resume Intelligence Studio for ATS, interviews, and growth
              </p>
            </div>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <div className="rounded-xl border border-blue-100 bg-blue-50 px-3 py-2 text-center">
              <div className="text-xl font-bold text-blue-700">6+</div>
              <div className="text-xs font-medium text-blue-900">AI Workflows</div>
            </div>
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2 text-center">
              <div className="text-xl font-bold text-emerald-700">Live</div>
              <div className="text-xs font-medium text-emerald-900">ATS Scoring</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
