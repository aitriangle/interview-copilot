"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth";
import {
  listApplications,
  ApplicationStatus,
  type Application,
  type ApplicationStatusKey,
} from "@/lib/api";

/* ── Helpers ──────────────────────────────────────────────────────────────── */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

interface OnboardingPrefs {
  goal: string | null;
  role: string;
  experience: string | null;
}

const GOAL_LABELS: Record<string, string> = {
  skills: "Improving overall skills",
  specific_role: "Landing a specific role",
  admissions: "Admissions prep",
};

const EXPERIENCE_LABELS: Record<string, string> = {
  entry: "Entry Level",
  mid: "Mid Level",
  senior: "Senior",
  exec: "Executive",
};

/* Pipeline stages matching our app statuses */
const PIPELINE = [
  { key: "preparing", label: "Preparing", color: "#3b82f6", bg: "bg-blue-100 dark:bg-blue-900/30", text: "text-blue-700 dark:text-blue-300" },
  { key: "active", label: "Active", color: "#22c55e", bg: "bg-emerald-100 dark:bg-emerald-900/30", text: "text-emerald-700 dark:text-emerald-300" },
  { key: "offer", label: "Offer 🎉", color: "#8b5cf6", bg: "bg-violet-100 dark:bg-violet-900/30", text: "text-violet-700 dark:text-violet-300" },
  { key: "rejected", label: "Rejected", color: "#ef4444", bg: "bg-red-100 dark:bg-red-900/30", text: "text-red-600 dark:text-red-400" },
  { key: "withdrawn", label: "Withdrawn", color: "#9ca3af", bg: "bg-gray-100 dark:bg-gray-800", text: "text-gray-500 dark:text-gray-400" },
] as const;

/* Readiness checklist items derived from real data */
function getChecklist(apps: Application[]) {
  const hasApps = apps.length > 0;
  const hasJD = apps.some((a) => a.job_description_text);
  const hasDate = apps.some((a) => a.interview_date);
  const hasOffer = apps.some((a) => a.status === "offer");
  return [
    { done: true, label: "Account created", href: null },
    { done: hasApps, label: "Add your first application", href: "/applications/new" },
    { done: hasJD, label: "Upload a job description", href: hasApps ? `/applications/${apps[0]?.id}` : "/applications/new" },
    { done: hasDate, label: "Schedule an interview date", href: hasApps ? `/applications/${apps[0]?.id}` : "/applications/new" },
    { done: hasOffer, label: "Receive an offer 🎉", href: null },
  ];
}

/* ── Stat card ────────────────────────────────────────────────────────────── */
function StatCard({ icon, label, value, sub, accent }: {
  icon: React.ReactNode; label: string; value: string | number; sub?: string; accent: string;
}) {
  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 flex items-start gap-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
        {icon}
      </div>
      <div>
        <p className="text-lg font-bold text-gray-900 dark:text-white leading-tight">{value}</p>
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">{label}</p>
        {sub && <p className="text-[10px] text-gray-400 dark:text-gray-600 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

/* ── Application row ──────────────────────────────────────────────────────── */
function AppRow({ app }: { app: Application }) {
  const s = ApplicationStatus[app.status as ApplicationStatusKey] ?? ApplicationStatus.preparing;
  const created = new Date(app.created_at).toLocaleDateString("en-AU", { day: "numeric", month: "short" });
  const interviewDate = app.interview_date
    ? new Date(app.interview_date).toLocaleDateString("en-AU", { day: "numeric", month: "short" })
    : null;

  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl hover:border-blue-200 dark:hover:border-blue-800 transition-colors group">
      {/* Company initial */}
      <div className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-sm font-bold text-gray-500 dark:text-gray-400 shrink-0">
        {app.company?.[0]?.toUpperCase() ?? "?"}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{app.role}</p>
          <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium shrink-0 ${s.color}`}>
            {s.label}
          </span>
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
          {app.company} · {created}
          {interviewDate && <span className="text-amber-500 dark:text-amber-400"> · 📅 {interviewDate}</span>}
          {app.job_description_text && <span className="text-emerald-500"> · JD ✓</span>}
        </p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <Link
          href={`/applications/${app.id}/interview`}
          className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium rounded-lg transition-colors"
        >
          Interview
        </Link>
        <Link
          href={`/applications/${app.id}`}
          className="px-2.5 py-1.5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 text-xs rounded-lg transition-colors"
        >
          Edit
        </Link>
      </div>
    </div>
  );
}

/* ── Main page ────────────────────────────────────────────────────────────── */
export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [prefs, setPrefs] = useState<OnboardingPrefs | null>(null);
  const [tab, setTab] = useState<"overview" | "applications" | "activity">("overview");

  useEffect(() => {
    listApplications()
      .then(setApps)
      .catch(console.error)
      .finally(() => setLoading(false));

    try {
      const raw = localStorage.getItem("ic_onboarding_prefs");
      if (raw) setPrefs(JSON.parse(raw));
    } catch { /* ignore */ }
  }, []);

  const active = apps.filter((a) => a.status === "active" || a.status === "preparing");
  const offers = apps.filter((a) => a.status === "offer");
  const upcoming = apps.filter((a) => a.interview_date && new Date(a.interview_date) >= new Date());
  const checklist = getChecklist(apps);
  const doneCount = checklist.filter((c) => c.done).length;
  const readinessPct = Math.round((doneCount / checklist.length) * 100);

  const initials = user?.name ? getInitials(user.name) : "?";
  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">

      {/* ── Profile Hero ──────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-blue-500/20">
              {initials}
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-400 border-2 border-white dark:border-gray-900" />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
              {user?.name ?? "Welcome"}
            </h1>
            <div className="flex items-center gap-2 flex-wrap">
              {prefs?.goal && (
                <span className="text-xs font-medium px-2.5 py-1 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-full">
                  🎯 {GOAL_LABELS[prefs.goal] ?? prefs.goal}
                </span>
              )}
              {prefs?.role && (
                <span className="text-xs font-medium px-2.5 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full">
                  💼 {prefs.role}
                </span>
              )}
              {prefs?.experience && (
                <span className="text-xs font-medium px-2.5 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full">
                  {EXPERIENCE_LABELS[prefs.experience] ?? prefs.experience}
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/applications/new"
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
            >
              <svg viewBox="0 0 14 14" fill="currentColor" className="w-3 h-3" aria-hidden="true">
                <polygon points="2,1 13,7 2,13" />
              </svg>
              Start Interview
            </Link>
            <Link
              href="/applications/new"
              className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-xl transition-colors border border-gray-200 dark:border-gray-700"
            >
              + New Application
            </Link>
          </div>
        </div>

        {/* Stats strip */}
        {!loading && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-gray-100 dark:border-gray-800">
            <StatCard
              label="Total Applications"
              value={apps.length}
              sub={apps.length === 0 ? "Get started →" : `${active.length} active`}
              accent="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
              icon={<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-5 h-5" aria-hidden="true"><rect x="2" y="2" width="14" height="14" rx="2" /><line x1="6" y1="7" x2="12" y2="7" /><line x1="6" y1="10" x2="10" y2="10" /></svg>}
            />
            <StatCard
              label="Active"
              value={active.length}
              sub="Preparing + interviewing"
              accent="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
              icon={<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-5 h-5" aria-hidden="true"><polygon points="3,2 15,9 3,16" /></svg>}
            />
            <StatCard
              label="Upcoming Interviews"
              value={upcoming.length}
              sub={upcoming.length > 0 ? upcoming[0].company : "None scheduled"}
              accent="bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"
              icon={<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-5 h-5" aria-hidden="true"><rect x="2" y="3" width="14" height="13" rx="2" /><line x1="6" y1="1" x2="6" y2="5" strokeLinecap="round" /><line x1="12" y1="1" x2="12" y2="5" strokeLinecap="round" /><line x1="2" y1="8" x2="16" y2="8" /></svg>}
            />
            <StatCard
              label="Offers Received"
              value={offers.length}
              sub={offers.length > 0 ? "🎉 Congratulations!" : "Keep going!"}
              accent="bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400"
              icon={<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.7} className="w-5 h-5" aria-hidden="true"><path d="M9 2l1.8 3.6 4 .6-2.9 2.8.7 4L9 11l-3.6 1.9.7-4L3.2 6.2l4-.6z" /></svg>}
            />
          </div>
        )}
      </div>

      {/* ── Tabs ──────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-1 border-b border-gray-200 dark:border-gray-800">
        {(["overview", "applications", "activity"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors ${
              tab === t
                ? "border-blue-600 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            {t === "overview" && "Overview"}
            {t === "applications" && `Applications (${apps.length})`}
            {t === "activity" && "Activity"}
          </button>
        ))}
      </div>

      {/* ── Tab: Overview ─────────────────────────────────────────────────── */}
      {tab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left: Pipeline + Apps */}
          <div className="lg:col-span-2 space-y-5">

            {/* Recruitment Pipeline */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Recruitment Pipeline
                </h2>
                <Link href="/applications" className="text-xs text-blue-500 hover:text-blue-400 transition-colors">
                  View all →
                </Link>
              </div>

              {loading ? (
                <div className="flex justify-center py-6">
                  <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <div className="flex items-start gap-1.5">
                  {PIPELINE.map(({ key, label, color, bg, text }, i) => {
                    const count = apps.filter((a) => a.status === key).length;
                    const pct = apps.length > 0 ? Math.round((count / apps.length) * 100) : 0;
                    return (
                      <div key={key} className="flex-1 min-w-0">
                        {/* Bar */}
                        <div className="relative h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden mb-2">
                          <div
                            className="absolute inset-y-0 left-0 rounded-full transition-all duration-700"
                            style={{ width: `${pct}%`, background: color }}
                          />
                        </div>
                        {/* Count + label */}
                        <div className={`text-center py-2 rounded-xl ${count > 0 ? bg : "bg-gray-50 dark:bg-gray-800/40"}`}>
                          <p className={`text-xl font-bold ${count > 0 ? text : "text-gray-300 dark:text-gray-700"}`}>
                            {count}
                          </p>
                          <p className={`text-[10px] font-semibold mt-0.5 ${count > 0 ? text : "text-gray-400 dark:text-gray-600"}`}>
                            {label}
                          </p>
                        </div>
                        {/* Connector arrow */}
                        {i < PIPELINE.length - 1 && (
                          <div className="absolute" style={{ display: "none" }} />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {apps.length === 0 && !loading && (
                <p className="text-center text-xs text-gray-400 mt-3">
                  Add applications to see your recruitment pipeline
                </p>
              )}
            </div>

            {/* Recent Applications */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Recent Applications
                </h2>
                <Link href="/applications/new" className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-400 transition-colors">
                  <span>+</span> New
                </Link>
              </div>

              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : apps.length === 0 ? (
                <div className="text-center py-10 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-xl">
                  <p className="text-3xl mb-3">📁</p>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    No applications yet
                  </p>
                  <p className="text-xs text-gray-400 mb-4">
                    Create your first application to start preparing
                  </p>
                  <Link
                    href="/applications/new"
                    className="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    + Create Application
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {apps.slice(0, 5).map((app) => (
                    <AppRow key={app.id} app={app} />
                  ))}
                  {apps.length > 5 && (
                    <Link
                      href="/applications"
                      className="block text-center text-xs text-blue-500 hover:text-blue-400 py-2 transition-colors"
                    >
                      View all {apps.length} applications →
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Readiness + Upcoming + Quick Actions */}
          <div className="space-y-5">

            {/* Journey Readiness */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Journey Readiness
                </h2>
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400">{readinessPct}%</span>
              </div>
              {/* Progress bar */}
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden mb-4">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-700"
                  style={{ width: `${readinessPct}%` }}
                />
              </div>
              <ul className="space-y-2.5">
                {checklist.map(({ done, label, href }) => (
                  <li key={label}>
                    {href && !done ? (
                      <Link
                        href={href}
                        className="flex items-center gap-2.5 text-xs text-blue-600 dark:text-blue-400 hover:underline underline-offset-2 group"
                      >
                        <span className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-gray-600 group-hover:border-blue-400 shrink-0 flex items-center justify-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600" />
                        </span>
                        {label}
                      </Link>
                    ) : (
                      <div className="flex items-center gap-2.5 text-xs">
                        <span
                          className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center ${
                            done ? "bg-emerald-500" : "border-2 border-gray-200 dark:border-gray-700"
                          }`}
                        >
                          {done && (
                            <svg viewBox="0 0 10 10" fill="none" className="w-3 h-3" aria-hidden="true">
                              <polyline points="2,5.5 4,7.5 8,3" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </span>
                        <span className={done ? "text-gray-700 dark:text-gray-300" : "text-gray-400 dark:text-gray-500"}>
                          {label}
                        </span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Upcoming Interviews */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
              <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-3">
                Upcoming Interviews
              </h2>
              {upcoming.length === 0 ? (
                <p className="text-xs text-gray-400 dark:text-gray-600 text-center py-4">
                  No interviews scheduled yet
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {upcoming.slice(0, 3).map((app) => (
                    <li key={app.id}>
                      <Link
                        href={`/applications/${app.id}/interview`}
                        className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400 text-xs font-bold shrink-0">
                          {app.company?.[0]?.toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate">{app.role}</p>
                          <p className="text-[10px] text-gray-400">
                            📅 {new Date(app.interview_date!).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}
                          </p>
                        </div>
                        <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-3 h-3 text-gray-300 group-hover:text-blue-500 transition-colors shrink-0" aria-hidden="true">
                          <path d="M4 2l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Quick Actions */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
              <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-3">
                Quick Actions
              </h2>
              <div className="space-y-2">
                {[
                  { label: "Start Interview Session", href: "/applications", icon: "▶", primary: true },
                  { label: "Add New Application", href: "/applications/new", icon: "+", primary: false },
                  { label: "View All Applications", href: "/applications", icon: "≡", primary: false },
                ].map(({ label, href, icon, primary }) => (
                  <Link
                    key={label}
                    href={href}
                    className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                      primary
                        ? "bg-blue-600 hover:bg-blue-500 text-white"
                        : "bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700"
                    }`}
                  >
                    <span className="w-4 text-center font-bold">{icon}</span>
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab: Applications ─────────────────────────────────────────────── */}
      {tab === "applications" && (
        <div>
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : apps.length === 0 ? (
            <div className="border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl py-20 text-center">
              <p className="text-4xl mb-4">📁</p>
              <p className="text-gray-700 dark:text-gray-300 font-medium mb-4">No applications yet</p>
              <Link href="/applications/new" className="inline-block px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition-colors">
                + Create Application
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {apps.map((app) => (
                <AppRow key={app.id} app={app} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Tab: Activity ─────────────────────────────────────────────────── */}
      {tab === "activity" && (
        <div className="border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl py-20 text-center">
          <p className="text-4xl mb-3">📊</p>
          <p className="text-gray-700 dark:text-gray-300 font-medium mb-1">Activity tracking</p>
          <p className="text-gray-400 text-sm">Session history and performance analytics will appear here.</p>
        </div>
      )}
    </div>
  );
}
