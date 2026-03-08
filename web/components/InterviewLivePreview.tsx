"use client";

import { useState, useEffect } from "react";

/* ── Data ─────────────────────────────────────────────────────────────────── */
const SESSIONS = [
  {
    question: "Tell me about a time you led a cross-functional team.",
    answerLines: [
      "In my role at ABC Company, I led a 6-person",
      "team spanning eng, product, and design —",
      "cutting our release cycle from 3 weeks to 5 days.",
    ],
    scores: [92, 87, 94, 89],
  },
  {
    question: "How do you handle competing priorities under pressure?",
    answerLines: [
      "When our Q3 deadline moved up by 2 weeks,",
      "I triaged scope, unblocked two engineers, and",
      "shipped on time with zero P0 regressions.",
    ],
    scores: [88, 93, 90, 95],
  },
  {
    question: "Describe a complex technical problem you solved.",
    answerLines: [
      "Our data pipeline was dropping 3% of events",
      "under peak load. I profiled the bottleneck,",
      "added backpressure — losses dropped to 0.01%.",
    ],
    scores: [95, 89, 92, 91],
  },
];

const SCORE_LABELS = [
  { label: "Clarity", color: "#3b82f6" },
  { label: "Confidence", color: "#22c55e" },
  { label: "Relevance", color: "#8b5cf6" },
  { label: "STAR Format", color: "#f59e0b" },
];

/* Step timing */
const STEPS = 4; // 0,1 = interview  |  2,3 = analytics
const STEP_MS = 2800;

/* ── Sub-components ───────────────────────────────────────────────────────── */
const PersonSVG = () => (
  <svg viewBox="0 0 40 44" fill="currentColor" className="w-8 h-8" aria-hidden="true">
    <circle cx="20" cy="13" r="8" />
    <path d="M4 44c0-8.8 7.2-16 16-16s16 7.2 16 16" />
  </svg>
);

function VideoTile({
  name,
  role,
  accent,
  pulse,
}: {
  name: string;
  role: string;
  accent: string;
  pulse: boolean;
}) {
  return (
    <div
      className="flex-1 rounded-xl overflow-hidden relative flex flex-col items-center justify-center py-3 gap-0.5"
      style={{ background: accent }}
    >
      <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/80">
        <PersonSVG />
      </div>
      <span className="text-[11px] font-semibold text-white/90">{name}</span>
      <span className="text-[9px] text-white/50">{role}</span>
      {/* camera dot */}
      <div
        className={`absolute top-2 right-2 w-1.5 h-1.5 rounded-full ${
          pulse ? "bg-emerald-400 animate-pulse" : "bg-white/20"
        }`}
      />
    </div>
  );
}

/* ── Main component ───────────────────────────────────────────────────────── */
export function InterviewLivePreview() {
  const [step, setStep] = useState(0);
  const [sIdx, setSIdx] = useState(0);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setStep((s) => {
        const next = (s + 1) % STEPS;
        if (next === 0) {
          setSIdx((i) => (i + 1) % SESSIONS.length);
          setAnimKey((k) => k + 1);
        }
        return next;
      });
    }, STEP_MS);
    return () => clearInterval(id);
  }, []);

  const session = SESSIONS[sIdx];
  const isInterview = step < 2;
  const showAnswer = step === 1;
  const isAnalytics = step >= 2;
  const showGrade = step === 3;

  return (
    <>
      <style>{`
        @keyframes ilp-slideup {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes ilp-fadein {
          from { opacity: 0; transform: translateX(-5px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes ilp-scaleX {
          from { transform: scaleX(0); }
          to   { transform: scaleX(1); }
        }
        @keyframes ilp-pop {
          0%   { opacity: 0; transform: scale(0.6); }
          70%  { transform: scale(1.08); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes ilp-badge {
          0%   { opacity: 0; transform: translateX(12px); }
          100% { opacity: 1; transform: translateX(0); }
        }
      `}</style>

      <div className="relative select-none" aria-hidden="true">
        {/* Ambient glow */}
        <div
          className="absolute -inset-6 rounded-3xl blur-3xl transition-all duration-1000 pointer-events-none"
          style={{
            background: isAnalytics
              ? "radial-gradient(ellipse at 60% 40%, rgba(34,197,94,.12), transparent 70%)"
              : "radial-gradient(ellipse at 40% 40%, rgba(59,130,246,.12), transparent 70%)",
          }}
        />

        {/* Browser frame */}
        <div className="relative rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700/80 shadow-2xl shadow-black/10 dark:shadow-black/40 bg-white dark:bg-gray-900">

          {/* Title bar */}
          <div className="flex items-center gap-1.5 px-4 py-2.5 bg-gray-50 dark:bg-gray-950 border-b border-gray-100 dark:border-gray-800">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="ml-3 text-[11px] text-gray-400 dark:text-gray-600 truncate">
              {isInterview ? "InterviewCopilot · Senior Data Engineer" : "Performance Report · Session Complete"}
            </span>
            <div className="ml-auto flex items-center gap-1.5 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
              <span className="text-[10px] font-semibold text-gray-400 dark:text-gray-500">
                {isInterview ? "LIVE" : "DONE"}
              </span>
            </div>
          </div>

          {/* ── INTERVIEW VIEW ──────────────────────────────────────────────── */}
          <div
            className="absolute inset-x-0 top-10 transition-all duration-500 px-4 pb-4 pt-3"
            style={{
              opacity: isInterview ? 1 : 0,
              transform: isInterview ? "translateY(0)" : "translateY(-10px)",
              pointerEvents: isInterview ? "auto" : "none",
            }}
          >
            {/* Video tiles */}
            <div className="flex gap-2 h-24 mb-3" key={`tiles-${animKey}`}>
              <VideoTile
                name="Alex Chen"
                role="Interviewer"
                accent="linear-gradient(135deg,#1e3a5f,#1a2744)"
                pulse={true}
              />
              <VideoTile
                name="You"
                role="Candidate"
                accent="linear-gradient(135deg,#14532d,#0f2420)"
                pulse={false}
              />
            </div>

            {/* Question bubble */}
            <div
              key={`q-${animKey}`}
              className="bg-gray-50 dark:bg-gray-800/70 rounded-xl p-3 mb-3"
              style={{ animation: "ilp-slideup .45s ease both" }}
            >
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                Interviewer Question
              </p>
              <p className="text-sm text-gray-700 dark:text-gray-200 leading-snug">
                {session.question}
              </p>
            </div>

            {/* AI Answer */}
            <div
              className="rounded-xl border border-blue-200 dark:border-blue-800/60 bg-blue-50/50 dark:bg-blue-950/20 p-3 transition-opacity duration-500"
              style={{ opacity: showAnswer ? 1 : 0 }}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 10 10" fill="white" className="w-2.5 h-2.5" aria-hidden="true">
                    <polygon points="5,1 6.2,3.6 9,4.1 6.8,6.2 7.3,9.1 5,7.9 2.7,9.1 3.2,6.2 1,4.1 3.8,3.6" />
                  </svg>
                </div>
                <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider">
                  AI Suggestion
                </span>
                <span className="ml-auto text-[10px] text-blue-400 animate-pulse">Streaming…</span>
              </div>
              <div className="space-y-1" key={`ans-${animKey}`}>
                {session.answerLines.map((line, i) => (
                  <p
                    key={i}
                    className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed"
                    style={{
                      animation: "ilp-fadein .4s ease both",
                      animationDelay: `${i * 0.28}s`,
                      opacity: 0,
                    }}
                  >
                    {line}
                    {i === session.answerLines.length - 1 && (
                      <span className="inline-block w-0.5 h-3.5 bg-blue-500 animate-pulse ml-0.5 rounded-sm align-middle" />
                    )}
                  </p>
                ))}
              </div>
            </div>
          </div>

          {/* ── ANALYTICS VIEW ──────────────────────────────────────────────── */}
          <div
            className="absolute inset-x-0 top-10 transition-all duration-500 px-4 pb-4 pt-3"
            style={{
              opacity: isAnalytics ? 1 : 0,
              transform: isAnalytics ? "translateY(0)" : "translateY(10px)",
              pointerEvents: isAnalytics ? "auto" : "none",
            }}
          >
            {/* Session complete header */}
            <div
              className="flex justify-center mb-4"
              style={{ animation: isAnalytics ? "ilp-slideup .4s ease both" : "none" }}
            >
              <div className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 rounded-full px-4 py-1.5">
                <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
                  <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                  <polyline points="5,8.5 7,10.5 11,5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="text-sm font-semibold">Great Answer!</span>
              </div>
            </div>

            {/* Score bars */}
            <div className="space-y-3 mb-4" key={`scores-${animKey}-${step}`}>
              {SCORE_LABELS.map(({ label, color }, i) => {
                const score = session.scores[i];
                return (
                  <div
                    key={label}
                    className="flex items-center gap-3"
                    style={{
                      animation: "ilp-slideup .4s ease both",
                      animationDelay: `${i * 0.1}s`,
                      opacity: 0,
                    }}
                  >
                    <span className="text-xs text-gray-500 dark:text-gray-400 w-20 shrink-0">
                      {label}
                    </span>
                    <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${score}%`,
                          background: color,
                          transformOrigin: "left center",
                          animation: `ilp-scaleX 1s ease both`,
                          animationDelay: `${0.15 + i * 0.12}s`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300 w-6 text-right">
                      {score}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Overall grade */}
            {showGrade && (
              <div
                className="flex items-center gap-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl px-4 py-3 border border-gray-100 dark:border-gray-700/60"
                style={{ animation: "ilp-pop .5s ease both" }}
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-500/25 shrink-0">
                  <span className="text-xl font-bold text-white">A</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Excellent response</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    STAR format detected · {Math.round(session.scores.reduce((a, b) => a + b) / session.scores.length)}/100
                  </p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-[10px] text-gray-400">Next question</p>
                  <p className="text-[10px] text-blue-500 font-medium animate-pulse">Loading…</p>
                </div>
              </div>
            )}
          </div>

          {/* Spacer so the card has a fixed height */}
          <div style={{ height: "360px" }} />

          {/* Bottom status bar */}
          <div className="flex items-center gap-3 px-4 py-2.5 border-t border-gray-100 dark:border-gray-800 bg-gray-50/80 dark:bg-gray-950/80">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] text-gray-500 dark:text-gray-400">
                {isInterview ? "Listening…" : "Analysing response…"}
              </span>
            </div>
            {/* Step dots */}
            <div className="ml-auto flex gap-1.5">
              {Array.from({ length: STEPS }).map((_, i) => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full transition-colors duration-300"
                  style={{ background: i === step ? "#3b82f6" : undefined }}
                  {...(i !== step ? { className: "w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-700 transition-colors duration-300" } : {})}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Floating notification badge */}
        <div
          key={`badge-${step}`}
          className="absolute -right-3 top-20 text-white text-[11px] font-semibold px-3 py-1.5 rounded-full shadow-lg"
          style={{
            animation: "ilp-badge .4s ease both",
            background: showAnswer
              ? "linear-gradient(135deg,#059669,#047857)"
              : showGrade
              ? "linear-gradient(135deg,#2563eb,#1d4ed8)"
              : "transparent",
            opacity: showAnswer || showGrade ? 1 : 0,
            boxShadow: showAnswer
              ? "0 4px 14px rgba(5,150,105,.4)"
              : showGrade
              ? "0 4px 14px rgba(37,99,235,.4)"
              : "none",
          }}
        >
          {showAnswer && "✓ Answer ready"}
          {showGrade && "⭐ Score: A"}
        </div>

        {/* Social proof */}
        <p className="mt-5 text-center text-xs text-gray-400 dark:text-gray-600">
          Trusted by 10,000+ candidates worldwide
        </p>
      </div>
    </>
  );
}
