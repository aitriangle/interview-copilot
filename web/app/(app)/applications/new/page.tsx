"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createApplication } from "@/lib/api";
import { config } from "@/lib/config";
import { getToken } from "@/lib/auth";

const STATUSES = ["preparing", "active", "offer", "rejected", "withdrawn"] as const;

export default function NewApplicationPage() {
  const router = useRouter();
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("preparing");
  const [jd, setJd] = useState("");
  const [jdUrl, setJdUrl] = useState("");
  const [fetchingUrl, setFetchingUrl] = useState(false);
  const [urlError, setUrlError] = useState("");
  const [interviewDate, setInterviewDate] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    setSaving(true);
    setError("");
    try {
      const app = await createApplication({
        company: company.trim(),
        role: role.trim(),
        status,
        job_description_text: jd.trim() || undefined,
        interview_date: interviewDate || undefined,
        notes: notes.trim() || undefined,
      });
      router.replace(`/applications/${app.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-8 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/applications" className="text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors text-sm">
          ← Applications
        </Link>
        <span className="text-gray-300 dark:text-gray-700">/</span>
        <span className="text-sm text-gray-600 dark:text-gray-300">New</span>
      </div>

      <h1 className="text-2xl font-bold mb-8">New application</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Company + Role */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Company *</label>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              required
              placeholder="Atlassian"
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Role *</label>
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              placeholder="Senior Data Engineer"
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        {/* Status + Interview date */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s} className="capitalize">
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">
              Interview date <span className="text-gray-600">(optional)</span>
            </label>
            <input
              type="date"
              value={interviewDate}
              onChange={(e) => setInterviewDate(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 transition-colors dark:[color-scheme:dark]"
            />
          </div>
        </div>

        {/* Job Description */}
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
            Job description <span className="text-gray-600">(optional — used to tailor answers)</span>
          </label>

          {/* URL fetch */}
          <div className="flex gap-2 mb-2">
            <input
              type="url"
              value={jdUrl}
              onChange={(e) => setJdUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleFetchUrl())}
              placeholder="https://… paste job posting URL"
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
          {urlError && (
            <p className="text-xs text-red-500 dark:text-red-400 mb-2">{urlError} — paste the text below instead.</p>
          )}

          <textarea
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            rows={6}
            placeholder="Or paste the job description here…"
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors resize-none"
          />
          {jd && (
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              {jd.split(/\s+/).filter(Boolean).length.toLocaleString()} words
            </p>
          )}
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">
            Notes <span className="text-gray-600">(optional)</span>
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Recruiter contact, salary range, key requirements to focus on…"
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors resize-none"
          />
        </div>

        {error && (
          <p className="text-red-600 dark:text-red-400 text-xs bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold rounded-lg text-sm transition-colors"
          >
            {saving ? "Saving…" : "Create application"}
          </button>
          <Link
            href="/applications"
            className="px-5 py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg text-sm transition-colors text-center"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
