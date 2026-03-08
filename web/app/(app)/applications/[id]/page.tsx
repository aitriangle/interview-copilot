"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getApplication, updateApplication, type Application } from "@/lib/api";
import { config } from "@/lib/config";
import { getToken } from "@/lib/auth";

const STATUSES = ["preparing", "active", "offer", "rejected", "withdrawn"] as const;

export default function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [app, setApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("preparing");
  const [jd, setJd] = useState("");
  const [jdUrl, setJdUrl] = useState("");
  const [fetchingUrl, setFetchingUrl] = useState(false);
  const [urlError, setUrlError] = useState("");
  const [interviewDate, setInterviewDate] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    getApplication(id)
      .then((data) => {
        setApp(data);
        setCompany(data.company);
        setRole(data.role);
        setStatus(data.status);
        setJd(data.job_description_text ?? "");
        setInterviewDate(data.interview_date ?? "");
        setNotes(data.notes ?? "");
      })
      .catch(() => router.replace("/applications"))
      .finally(() => setLoading(false));
  }, [id, router]);

  const handleFetchUrl = async () => {
    if (!jdUrl.trim()) return;
    setFetchingUrl(true);
    setUrlError("");
    try {
      const token = getToken();
      const res = await fetch(`${config.apiUrl}/api/admin/job-description/fetch-url`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ url: jdUrl }),
      });
      const data = await res.json();
      if (data.status === "fetch_failed") {
        setUrlError(data.detail ?? "Could not fetch URL");
      } else if (data.text) {
        setJd(data.text);
        setJdUrl("");
      }
    } catch {
      setUrlError("Network error");
    } finally {
      setFetchingUrl(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const updated = await updateApplication(id, {
        company: company.trim(),
        role: role.trim(),
        status,
        job_description_text: jd.trim() || null,
        interview_date: interviewDate || null,
        notes: notes.trim() || null,
      });
      setApp(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!app) return null;

  return (
    <div className="max-w-2xl mx-auto px-8 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/applications" className="text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors text-sm">
          ← Applications
        </Link>
        <span className="text-gray-300 dark:text-gray-700">/</span>
        <span className="text-sm text-gray-600 dark:text-gray-300 truncate">{app.role} @ {app.company}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold">{app.role}</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">{app.company}</p>
        </div>
        <Link
          href={`/applications/${id}/interview`}
          className="shrink-0 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          🎙 Start Interview
        </Link>
      </div>

      {/* Form */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Company</label>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              required
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Role</label>
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">
              Interview date <span className="text-gray-400 dark:text-gray-600">(optional)</span>
            </label>
            <input
              type="date"
              value={interviewDate}
              onChange={(e) => setInterviewDate(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors dark:[color-scheme:dark]"
            />
          </div>
        </div>

        {/* JD */}
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
            Job description
            {jd && <span className="text-gray-400 dark:text-gray-600 ml-1">— {jd.split(/\s+/).filter(Boolean).length.toLocaleString()} words</span>}
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="url"
              value={jdUrl}
              onChange={(e) => setJdUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleFetchUrl())}
              placeholder="Paste job posting URL to auto-fetch…"
              className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
            />
            <button
              type="button"
              onClick={handleFetchUrl}
              disabled={fetchingUrl || !jdUrl.trim()}
              className="px-3 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-40 text-gray-600 dark:text-gray-300 text-xs rounded-lg border border-gray-300 dark:border-gray-700 transition-colors"
            >
              {fetchingUrl ? "Fetching…" : "Fetch"}
            </button>
          </div>
          {urlError && <p className="text-xs text-red-500 dark:text-red-400 mb-2">{urlError}</p>}
          <textarea
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            rows={8}
            placeholder="Paste the job description here…"
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors resize-none"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Recruiter contact, salary range, key requirements…"
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors resize-none"
          />
        </div>

        {error && (
          <p className="text-red-600 dark:text-red-400 text-xs bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold rounded-lg text-sm transition-colors"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
          {saved && <span className="text-green-500 dark:text-green-400 text-xs">Saved ✓</span>}
        </div>
      </form>
    </div>
  );
}
