"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { listApplications, deleteApplication, ApplicationStatus, type Application, type ApplicationStatusKey } from "@/lib/api";

const STATUS_FILTERS = ["all", "preparing", "active", "offer", "rejected", "withdrawn"] as const;

export default function ApplicationsPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    listApplications()
      .then(setApps)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = filter === "all" ? apps : apps.filter((a) => a.status === filter);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this application?")) return;
    setDeleting(id);
    try {
      await deleteApplication(id);
      setApps((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Applications</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            {apps.length} job application{apps.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/applications/new"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          + New Application
        </Link>
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 flex-wrap mb-6">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              filter === s
                ? "bg-blue-600 text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            {s === "all" ? "All" : ApplicationStatus[s as ApplicationStatusKey]?.label ?? s}
            {s === "all"
              ? ` (${apps.length})`
              : ` (${apps.filter((a) => a.status === s).length})`}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl py-16 text-center">
          <p className="text-gray-500 text-sm">No applications match this filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => {
            const s = ApplicationStatus[app.status as ApplicationStatusKey] ?? ApplicationStatus.preparing;
            const created = new Date(app.created_at).toLocaleDateString("en-AU", {
              day: "numeric", month: "short", year: "numeric",
            });
            return (
              <div
                key={app.id}
                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-5 py-4 flex items-center gap-4 hover:border-gray-300 dark:hover:border-gray-700 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-medium text-gray-900 dark:text-white text-sm">{app.role}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${s.color}`}>
                      {s.label}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    {app.company} · {created}
                    {app.job_description_text ? " · JD added" : ""}
                    {app.interview_date ? ` · Interview ${app.interview_date}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/applications/${app.id}/interview`}
                    className="px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-600 dark:text-blue-300 hover:text-white text-xs font-medium rounded-lg border border-blue-300/50 dark:border-blue-800/50 hover:border-transparent transition-all"
                  >
                    Interview
                  </Link>
                  <Link
                    href={`/applications/${app.id}`}
                    className="px-3 py-1.5 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white text-xs rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(app.id)}
                    disabled={deleting === app.id}
                    className="px-2 py-1.5 text-gray-400 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 text-xs rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
                  >
                    {deleting === app.id ? "…" : "✕"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
