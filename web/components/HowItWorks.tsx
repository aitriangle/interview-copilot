"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

// ── SVG icons ─────────────────────────────────────────────────────────────────

function IconUpload() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"
      className="w-5 h-5" aria-hidden="true">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

function IconTarget() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"
      className="w-5 h-5" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

function IconMic() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"
      className="w-5 h-5" aria-hidden="true">
      <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
      <path d="M19 10v2a7 7 0 01-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  );
}

// ── Step definitions ───────────────────────────────────────────────────────────

const STEPS = [
  {
    n: "01",
    Icon: IconUpload,
    title: "Upload your CV",
    desc: "Claude extracts your profile and generates personalised STAR stories — automatically, in seconds.",
  },
  {
    n: "02",
    Icon: IconTarget,
    title: "Add the job posting",
    desc: "Paste a URL or JD text. AI maps your skills to the role and surfaces your strongest talking points.",
  },
  {
    n: "03",
    Icon: IconMic,
    title: "Interview with confidence",
    desc: "Answers stream to your screen in real time, grounded in your experience and tailored to this role.",
  },
] as const;

// ── Browser chrome wrapper ─────────────────────────────────────────────────────

function AppFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl overflow-hidden border border-gray-700 shadow-2xl shadow-black/40 bg-gray-950">
      {/* Title bar */}
      <div className="flex items-center gap-1.5 px-4 py-3 bg-gray-900 border-b border-gray-800">
        <span className="w-2.5 h-2.5 rounded-full bg-gray-700" />
        <span className="w-2.5 h-2.5 rounded-full bg-gray-700" />
        <span className="w-2.5 h-2.5 rounded-full bg-gray-700" />
        <span className="ml-4 text-[11px] text-gray-500 font-medium">InterviewCopilot</span>
      </div>
      {children}
    </div>
  );
}

// ── Mockup panel 1 — CV Upload ─────────────────────────────────────────────────

function MockupCV() {
  return (
    <AppFrame>
      <div className="p-5 space-y-4 bg-gray-950">
        {/* Uploaded file */}
        <div className="flex items-center gap-3 bg-blue-950/60 border border-blue-800/60 rounded-xl px-3 py-2.5">
          <span className="text-lg">📄</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-blue-200 truncate">CV_Tom_Jerry_2026.pdf</p>
            <p className="text-[10px] text-blue-400">142 KB</p>
          </div>
          <span className="text-[10px] font-semibold text-green-400 bg-green-900/40 border border-green-800 px-2 py-0.5 rounded-full whitespace-nowrap">
            ✓ Processed
          </span>
        </div>

        {/* Extracted profile */}
        <div className="space-y-2">
          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Extracted Profile</p>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-3 space-y-2">
            <p className="text-sm font-semibold text-white">Tom Jerry</p>
            <p className="text-xs text-gray-400">Senior Data Engineer · 6 yrs exp</p>
            <div className="flex flex-wrap gap-1 mt-1">
              {["Python", "Kafka", "Spark", "AWS", "dbt"].map((s) => (
                <span key={s} className="px-2 py-0.5 bg-blue-900/40 text-blue-300 text-[10px] font-medium rounded border border-blue-800/60">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Index status */}
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center text-white text-[9px] shrink-0">✓</span>
          <p className="text-xs text-green-400">847 experience chunks indexed in RAG</p>
        </div>
      </div>
    </AppFrame>
  );
}

// ── Mockup panel 2 — Job Description ──────────────────────────────────────────

const SKILL_BARS = [
  { label: "Python / PySpark", pct: 95, color: "bg-blue-500" },
  { label: "Data Pipeline Design", pct: 88, color: "bg-blue-500" },
  { label: "Team Leadership", pct: 75, color: "bg-indigo-500" },
  { label: "Cloud (AWS / GCP)", pct: 70, color: "bg-indigo-500" },
];

function MockupJD() {
  return (
    <AppFrame>
      <div className="p-5 space-y-4 bg-gray-950">
        {/* URL fetched */}
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-[11px] text-gray-400 truncate">
            https://careers.abc-company.com/senior-data-engineer
          </div>
          <span className="text-[10px] font-semibold text-green-400 bg-green-900/40 border border-green-800 px-2 py-1 rounded-lg whitespace-nowrap">
            ✓ Fetched
          </span>
        </div>

        {/* Skill match */}
        <div className="space-y-2">
          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Your skill match</p>
          <div className="space-y-2.5">
            {SKILL_BARS.map(({ label, pct, color }) => (
              <div key={label}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[11px] text-gray-300">{label}</span>
                  <span className="text-[11px] font-semibold text-gray-400">{pct}%</span>
                </div>
                <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${color} rounded-full`}
                    style={{ width: `${pct}%`, transition: "width 1s ease" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Match label */}
        <div className="flex items-center gap-2 bg-blue-950/50 border border-blue-800/50 rounded-lg px-3 py-2">
          <span className="text-blue-400 text-sm">⚡</span>
          <p className="text-xs text-blue-300">Strong match — 3 top talking points surfaced</p>
        </div>
      </div>
    </AppFrame>
  );
}

// ── Mockup panel 3 — Live Interview ───────────────────────────────────────────

function MockupInterview() {
  return (
    <AppFrame>
      <div className="bg-gray-950 flex flex-col" style={{ height: 280 }}>
        {/* Question panel */}
        <div className="flex-1 border-b border-gray-800 p-4">
          <div className="flex items-center gap-2 mb-3">
            <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Question</p>
            <span className="flex items-center gap-1 text-[10px] text-red-400">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              Listening
            </span>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-3">
            <p className="text-sm text-gray-200 leading-relaxed">
              Tell me about a time you led a high-impact data project under a tight deadline.
            </p>
            <p className="text-[10px] text-gray-500 mt-1.5">Q1 · Technical</p>
          </div>
        </div>

        {/* Answer panel */}
        <div className="flex-1 p-4">
          <div className="flex items-center gap-2 mb-3">
            <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Answer</p>
            <span className="text-[10px] text-blue-400 animate-pulse">Generating…</span>
          </div>
          <p className="text-sm text-gray-300 leading-relaxed">
            In my role at{" "}
            <span className="text-white font-medium">ABC Company</span>, I led the migration of our
            batch ETL pipeline to real-time streaming using{" "}
            <span className="font-mono text-[11px] bg-gray-800 text-green-400 px-1 py-0.5 rounded">
              Kafka
            </span>{" "}
            — reducing data latency from 4h to 90s
            <span className="inline-block w-1.5 h-4 bg-blue-400 animate-pulse ml-0.5 rounded-sm align-middle" />
          </p>
        </div>
      </div>
    </AppFrame>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

const MOCKUPS = [<MockupCV key={0} />, <MockupJD key={1} />, <MockupInterview key={2} />];

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);

  // Auto-cycle through steps
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % 3);
    }, 3500);
    return () => clearInterval(timer);
  }, [paused]);

  // Scroll-triggered entrance animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    const el = document.getElementById("how-section");
    if (el) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleStepClick = useCallback((i: number) => {
    setActive(i);
    setPaused(true);
  }, []);

  return (
    <section
      id="how"
      aria-labelledby="how-heading"
      className="py-24 px-6 border-t border-gray-200/50 dark:border-gray-800/50"
    >
      <div
        id="how-section"
        className="max-w-6xl mx-auto"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(32px)",
          transition: "opacity 0.7s ease, transform 0.7s ease",
        }}
      >
        {/* ── Section label ── */}
        <div className="flex justify-center mb-4">
          <span className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/60 text-blue-700 dark:text-blue-300 text-xs font-semibold tracking-widest uppercase rounded-full px-4 py-1.5">
            How It Works
          </span>
        </div>

        {/* ── Headline ── */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2
            id="how-heading"
            className="text-4xl font-bold tracking-tight leading-tight mb-4"
          >
            Your personal{" "}
            <span className="bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent">
              AI interview coach
            </span>
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-lg leading-relaxed">
            InterviewCopilot listens to your interview in real time and streams
            tailored answers grounded in your own experience.
          </p>
        </div>

        {/* ── Two-column layout ── */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

          {/* Left — step list */}
          <div className="space-y-3">
            <ol className="space-y-3" aria-label="How InterviewCopilot works">
              {STEPS.map(({ n, Icon, title, desc }, i) => {
                const isActive = active === i;
                return (
                  <li key={n}>
                    <button
                      onClick={() => handleStepClick(i)}
                      aria-pressed={isActive}
                      className={`w-full text-left rounded-2xl p-5 transition-all duration-300 border ${
                        isActive
                          ? "bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800/60 shadow-md shadow-blue-100/50 dark:shadow-blue-900/20"
                          : "bg-white dark:bg-gray-900/50 border-gray-200 dark:border-gray-800 hover:border-blue-200 dark:hover:border-blue-900 hover:bg-blue-50/40 dark:hover:bg-blue-950/20"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        {/* Icon circle */}
                        <div
                          className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-colors duration-300 ${
                            isActive
                              ? "bg-blue-600 text-white shadow-md shadow-blue-300/40 dark:shadow-blue-900/40"
                              : "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
                          }`}
                        >
                          <Icon />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={`text-[10px] font-bold tracking-widest transition-colors duration-300 ${
                                isActive ? "text-blue-500" : "text-gray-400 dark:text-gray-600"
                              }`}
                            >
                              {n}
                            </span>
                            <h3
                              className={`text-sm font-semibold transition-colors duration-300 ${
                                isActive
                                  ? "text-blue-900 dark:text-blue-100"
                                  : "text-gray-700 dark:text-gray-300"
                              }`}
                            >
                              {title}
                            </h3>
                          </div>
                          <p
                            className={`text-sm leading-relaxed transition-colors duration-300 ${
                              isActive
                                ? "text-blue-700 dark:text-blue-300"
                                : "text-gray-500 dark:text-gray-500"
                            }`}
                          >
                            {desc}
                          </p>
                        </div>
                      </div>

                      {/* Progress bar at bottom of active step */}
                      {isActive && !paused && (
                        <div className="mt-3 h-0.5 bg-blue-100 dark:bg-blue-900/50 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-full"
                            style={{
                              animation: "how-progress 3.5s linear forwards",
                            }}
                          />
                        </div>
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* CTA */}
            <div className="pt-4 pl-1">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all hover:scale-105 shadow-lg shadow-blue-600/20 text-sm"
              >
                See How It Works for Free
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                  <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Right — animated mockup */}
          <div
            className="relative"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {/* Step dots */}
            <div className="flex justify-center gap-2 mb-4">
              {STEPS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => handleStepClick(i)}
                  aria-label={`View step ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    active === i ? "w-6 bg-blue-500" : "w-1.5 bg-gray-300 dark:bg-gray-700"
                  }`}
                />
              ))}
            </div>

            {/* Mockup container with cross-fade */}
            <div className="relative" style={{ minHeight: 340 }}>
              {MOCKUPS.map((mockup, i) => (
                <div
                  key={i}
                  className="absolute inset-0 transition-all duration-500"
                  style={{
                    opacity: active === i ? 1 : 0,
                    transform: active === i ? "scale(1) translateY(0)" : "scale(0.98) translateY(8px)",
                    pointerEvents: active === i ? "auto" : "none",
                  }}
                  aria-hidden={active !== i}
                >
                  {mockup}
                </div>
              ))}
            </div>

            {/* Decorative glow */}
            <div
              className="absolute -inset-4 rounded-3xl opacity-30 blur-2xl -z-10 transition-colors duration-500"
              style={{
                background:
                  active === 0
                    ? "radial-gradient(circle, #3b82f6 0%, transparent 70%)"
                    : active === 1
                    ? "radial-gradient(circle, #6366f1 0%, transparent 70%)"
                    : "radial-gradient(circle, #2563eb 0%, transparent 70%)",
              }}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Progress bar keyframe */}
      <style>{`
        @keyframes how-progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </section>
  );
}
