"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth";

/* ── Data ─────────────────────────────────────────────────────────────────── */
const GOALS = [
  {
    id: "skills",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8" aria-hidden="true">
        <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="2" />
        <circle cx="16" cy="16" r="9" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="16" cy="16" r="4" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="16" cy="16" r="1.5" fill="currentColor" />
      </svg>
    ),
    title: "Improve my interview skills overall",
    description: "Enhance your general interview performance and confidence",
  },
  {
    id: "specific_role",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8" aria-hidden="true">
        <rect x="5" y="10" width="22" height="16" rx="2.5" stroke="currentColor" strokeWidth="2" />
        <path d="M11 10V8a5 5 0 0 1 10 0v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="16" y1="16" x2="16" y2="20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="13" y1="18" x2="19" y2="18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
    title: "Land a specific role I am targeting",
    description: "Prepare for interviews at your dream company or position",
  },
  {
    id: "admissions",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-8 h-8" aria-hidden="true">
        <path d="M16 4L2 11l14 7 14-7-14-7z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M6 14v7c0 3.3 4.5 6 10 6s10-2.7 10-6v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="28" y1="11" x2="28" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    title: "Admissions / program entrance",
    description: "Prepare for college or program admission interviews",
  },
] as const;
type GoalId = (typeof GOALS)[number]["id"];

const EXPERIENCE_LEVELS = [
  { id: "entry", label: "Entry Level", sub: "0–2 years" },
  { id: "mid", label: "Mid Level", sub: "3–5 years" },
  { id: "senior", label: "Senior", sub: "6–10 years" },
  { id: "exec", label: "Executive", sub: "10+ years" },
] as const;
type ExperienceId = (typeof EXPERIENCE_LEVELS)[number]["id"];

const JOB_ROLES = [
  "Academic Advisor", "Account Executive", "Account Manager", "Accountant",
  "Administrative Assistant", "AI / ML Engineer", "Analytics Engineer",
  "Backend Engineer", "Business Analyst", "Business Development Manager",
  "Chief of Staff", "Cloud Engineer", "Consultant", "Customer Success Manager",
  "Data Analyst", "Data Engineer", "Data Scientist", "DevOps Engineer",
  "Director of Engineering", "Director of Product", "Engineering Manager",
  "Finance Manager", "Financial Analyst", "Frontend Engineer", "Full Stack Engineer",
  "Growth Manager", "HR Manager", "Investment Banking Analyst",
  "Machine Learning Engineer", "Marketing Manager", "Operations Manager",
  "Platform Engineer", "Product Designer", "Product Manager", "Project Manager",
  "QA Engineer", "Recruiter", "Sales Manager", "Scrum Master",
  "Security Engineer", "Senior Data Engineer", "Senior Product Manager",
  "Senior Software Engineer", "Site Reliability Engineer", "Software Engineer",
  "Solutions Architect", "Staff Engineer", "Technical Program Manager",
  "UX Designer", "UX Researcher",
];

const STEPS = ["Welcome", "Goals", "Setup", "Get started"];

/* ── Step indicator ───────────────────────────────────────────────────────── */
function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center" role="list" aria-label="Onboarding steps">
      <div className="inline-flex items-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl px-6 py-3 gap-0">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center" role="listitem">
            {/* Circle */}
            <div className="flex flex-col items-center gap-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  i < current
                    ? "bg-blue-600 text-white"
                    : i === current
                    ? "bg-blue-600 text-white ring-4 ring-blue-100 dark:ring-blue-900/50"
                    : "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600"
                }`}
              >
                {i < current ? (
                  <svg viewBox="0 0 12 12" fill="none" className="w-4 h-4" aria-hidden="true">
                    <polyline points="2,6.5 5,9.5 10,3" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  i + 1
                )}
              </div>
              <span
                className={`text-[10px] font-semibold whitespace-nowrap ${
                  i === current
                    ? "text-blue-600 dark:text-blue-400"
                    : i < current
                    ? "text-blue-500 dark:text-blue-500"
                    : "text-gray-400 dark:text-gray-600"
                }`}
              >
                {label}
              </span>
            </div>
            {/* Connector line */}
            {i < STEPS.length - 1 && (
              <div
                className={`w-12 h-0.5 mx-2 mb-4 rounded-full transition-colors ${
                  i < current ? "bg-blue-500" : "bg-gray-200 dark:bg-gray-700"
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Toggle switch ────────────────────────────────────────────────────────── */
function Toggle({ checked, onChange, id }: { checked: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <button
      role="switch"
      id={id}
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
        checked ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

/* ── Step content components ──────────────────────────────────────────────── */
function WelcomeStep({ name }: { name?: string }) {
  return (
    <div className="text-center max-w-xl mx-auto">
      <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-2xl font-bold text-white mx-auto mb-6 shadow-lg shadow-blue-600/25">
        IC
      </div>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
        Welcome{name ? `, ${name.split(" ")[0]}` : ""}! 👋
      </h1>
      <p className="text-gray-500 dark:text-gray-400 text-base leading-relaxed mb-10">
        InterviewCopilot gives you real-time AI coaching during live interviews —
        grounded in your experience and personalised to the role.
      </p>
      <div className="grid grid-cols-3 gap-4 text-left">
        {[
          { icon: "🎙️", title: "Listen live", body: "Captures interviewer questions via your microphone in real time." },
          { icon: "⚡", title: "AI answers", body: "Streams STAR-format responses tailored to your CV and job description." },
          { icon: "📊", title: "Track progress", body: "Session debrief, answer scoring, and performance analytics." },
        ].map(({ icon, title, body }) => (
          <div key={title} className="bg-gray-50 dark:bg-gray-800/60 rounded-2xl p-4 border border-gray-100 dark:border-gray-700/60">
            <div className="text-2xl mb-2">{icon}</div>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">{title}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function GoalsStep({ selected, onSelect }: { selected: GoalId | null; onSelect: (g: GoalId) => void }) {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Your Goals</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Which of the following best describes your goal?</p>
      </div>
      <div
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        role="radiogroup"
        aria-label="Goal selection"
      >
        {GOALS.map(({ id, icon, title, description }) => {
          const isSelected = selected === id;
          return (
            <button
              key={id}
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(id)}
              className={`relative flex flex-col items-center text-center p-6 rounded-2xl border-2 transition-all cursor-pointer group ${
                isSelected
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30 shadow-md shadow-blue-500/10"
                  : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-sm"
              }`}
            >
              {/* Radio indicator */}
              <div
                className={`absolute top-4 right-4 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  isSelected
                    ? "border-blue-500 bg-blue-500"
                    : "border-gray-300 dark:border-gray-600 group-hover:border-blue-400"
                }`}
              >
                {isSelected && (
                  <div className="w-2 h-2 rounded-full bg-white" />
                )}
              </div>

              {/* Icon */}
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-colors ${
                  isSelected
                    ? "bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400"
                    : "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
                }`}
              >
                {icon}
              </div>

              <h3 className={`text-sm font-bold mb-2 leading-snug ${isSelected ? "text-blue-700 dark:text-blue-300" : "text-gray-800 dark:text-gray-200"}`}>
                {title}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{description}</p>
            </button>
          );
        })}
      </div>
      <p className="text-center text-xs text-gray-400 dark:text-gray-600 italic mt-5">
        You can change this anytime.
      </p>
    </div>
  );
}

function SetupStep({
  roleQuery, setRoleQuery,
  experience, setExperience,
}: {
  roleQuery: string;
  setRoleQuery: (v: string) => void;
  experience: ExperienceId | null;
  setExperience: (v: ExperienceId) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const filtered = JOB_ROLES.filter((r) =>
    r.toLowerCase().includes(roleQuery.toLowerCase())
  );

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="max-w-xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        Let&apos;s tailor your experience.
      </h2>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">
        Takes under a minute. We use this to personalise your coaching.
      </p>

      {/* Role search */}
      <div className="mb-6">
        <label htmlFor="role-input" className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
          Target Role
        </label>
        <p className="text-xs text-gray-400 dark:text-gray-600 mb-2">Type any role or select from the list below</p>
        <div ref={wrapperRef} className="relative">
          <div
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-controls="role-listbox"
            aria-owns="role-listbox"
            className={`flex items-center gap-2 rounded-xl border-2 px-4 py-3 bg-white dark:bg-gray-900 transition-colors ${
              open ? "border-blue-500" : "border-gray-200 dark:border-gray-700"
            }`}
          >
            <input
              id="role-input"
              type="text"
              value={roleQuery}
              onChange={(e) => { setRoleQuery(e.target.value); setOpen(true); }}
              onFocus={() => setOpen(true)}
              placeholder="e.g. Senior Data Engineer"
              className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none"
              aria-autocomplete="list"
            />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              aria-label="Toggle role dropdown"
            >
              <svg viewBox="0 0 16 16" fill="currentColor" className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true">
                <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {open && filtered.length > 0 && (
            <ul
              id="role-listbox"
              role="listbox"
              className="absolute z-20 w-full mt-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl overflow-y-auto max-h-52"
            >
              {filtered.map((role) => (
                <li
                  key={role}
                  role="option"
                  aria-selected={roleQuery === role}
                  onMouseDown={() => { setRoleQuery(role); setOpen(false); }}
                  className={`px-4 py-2.5 text-sm cursor-pointer transition-colors ${
                    roleQuery === role
                      ? "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-medium"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                  }`}
                >
                  {role}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Experience level */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          Experience Level
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" role="radiogroup" aria-label="Experience level">
          {EXPERIENCE_LEVELS.map(({ id, label, sub }) => {
            const sel = experience === id;
            return (
              <button
                key={id}
                role="radio"
                aria-checked={sel}
                onClick={() => setExperience(id)}
                className={`flex flex-col items-center py-3 px-2 rounded-xl border-2 text-center transition-all ${
                  sel
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300"
                    : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:border-blue-300 dark:hover:border-blue-700"
                }`}
              >
                <span className="text-sm font-semibold leading-tight">{label}</span>
                <span className="text-[11px] mt-0.5 opacity-70">{sub}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-gray-400 dark:text-gray-600 italic mt-5">
        Not sure? Select a target role and keep the rest as-is. We&apos;ll adapt!
      </p>
    </div>
  );
}

function GetStartedStep({
  consentAnalysis, setConsentAnalysis,
  saveNotes, setSaveNotes,
}: {
  consentAnalysis: boolean; setConsentAnalysis: (v: boolean) => void;
  saveNotes: boolean; setSaveNotes: (v: boolean) => void;
}) {
  return (
    <div className="max-w-xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Get started</h2>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">
        We use AI to analyse your practice and help you improve.
      </p>

      {/* Summary */}
      <div className="mb-8">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Summary</h3>
        <ul className="space-y-2.5">
          {[
            "Speech recognition runs in-browser. No audio is uploaded.",
            "Your answers are analysed locally to generate coaching feedback.",
            "You control which notes are saved or deleted.",
          ].map((item) => (
            <li key={item} className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-gray-600 mt-1.5 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Settings */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Settings</h3>
        <div className="space-y-3">
          {/* Required */}
          <div
            className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-colors ${
              consentAnalysis
                ? "border-blue-300 dark:border-blue-700 bg-blue-50/50 dark:bg-blue-950/20"
                : "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60"
            }`}
          >
            <div>
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                I consent to AI analysis of my responses
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-0.5">
                Required to receive coaching feedback
              </p>
            </div>
            <Toggle checked={consentAnalysis} onChange={setConsentAnalysis} id="consent-analysis" />
          </div>

          {/* Optional */}
          <div className="flex items-center justify-between p-4 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60">
            <div>
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                Save session notes for review
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-0.5">
                Optional — keep notes for future reference
              </p>
            </div>
            <Toggle checked={saveNotes} onChange={setSaveNotes} id="save-notes" />
          </div>
        </div>

        {!consentAnalysis && (
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 rounded-lg px-3 py-2">
            Please enable AI analysis to proceed — it&apos;s required for coaching to work.
          </p>
        )}
      </div>
    </div>
  );
}

/* ── Main page ────────────────────────────────────────────────────────────── */
export default function OnboardingPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<GoalId | null>(null);
  const [roleQuery, setRoleQuery] = useState("");
  const [experience, setExperience] = useState<ExperienceId | null>(null);
  const [consentAnalysis, setConsentAnalysis] = useState(false);
  const [saveNotes, setSaveNotes] = useState(true);

  const canContinue =
    step === 0 ? true :
    step === 1 ? goal !== null :
    step === 2 ? roleQuery.trim() !== "" :
    step === 3 ? consentAnalysis : true;

  const finish = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ic_onboarding_done", "true");
      localStorage.setItem("ic_onboarding_prefs", JSON.stringify({
        goal, role: roleQuery, experience,
      }));
    }
    router.replace("/dashboard");
  };

  const next = () => {
    if (step < STEPS.length - 1) setStep((s) => s + 1);
    else finish();
  };

  const back = () => setStep((s) => s - 1);

  return (
    <div className="w-full max-w-3xl px-4">
      {/* Step indicator */}
      <StepIndicator current={step} />

      {/* Step content */}
      <div className="mt-10 mb-8">
        {step === 0 && <WelcomeStep name={user?.name} />}
        {step === 1 && (
          <GoalsStep selected={goal} onSelect={setGoal} />
        )}
        {step === 2 && (
          <SetupStep
            roleQuery={roleQuery}
            setRoleQuery={setRoleQuery}
            experience={experience}
            setExperience={setExperience}
          />
        )}
        {step === 3 && (
          <GetStartedStep
            consentAnalysis={consentAnalysis}
            setConsentAnalysis={setConsentAnalysis}
            saveNotes={saveNotes}
            setSaveNotes={setSaveNotes}
          />
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800 pt-6">
        {step > 0 ? (
          <button
            onClick={back}
            className="flex items-center gap-1.5 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors px-4 py-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" aria-hidden="true">
              <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back
          </button>
        ) : (
          <div />
        )}

        <button
          onClick={next}
          disabled={!canContinue}
          className="flex items-center gap-1.5 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl text-sm transition-all hover:shadow-md hover:shadow-blue-500/20"
        >
          {step === STEPS.length - 1 ? "Go to Dashboard" : "Continue"}
          <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4" aria-hidden="true">
            <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
