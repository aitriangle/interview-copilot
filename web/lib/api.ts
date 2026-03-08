import { getToken } from "./auth";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function apiFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });

  if (res.status === 204) return {} as T;

  if (!res.ok) {
    const err = await res
      .json()
      .catch(() => ({ detail: `HTTP ${res.status}` }));
    throw new Error(err.detail ?? `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

// ── Application API helpers ───────────────────────────────────────────────────

export interface Application {
  id: string;
  user_id: string;
  company: string;
  role: string;
  status: string;
  job_description_text: string | null;
  interview_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export const ApplicationStatus = {
  preparing: { label: "Preparing", color: "text-blue-700 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/40 border-blue-300 dark:border-blue-800" },
  active: { label: "Active", color: "text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/40 border-green-300 dark:border-green-800" },
  offer: { label: "Offer", color: "text-purple-700 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/40 border-purple-300 dark:border-purple-800" },
  rejected: { label: "Rejected", color: "text-red-700 dark:text-red-400 bg-red-100 dark:bg-red-900/40 border-red-300 dark:border-red-800" },
  withdrawn: { label: "Withdrawn", color: "text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800/60 border-gray-300 dark:border-gray-700" },
} as const;

export type ApplicationStatusKey = keyof typeof ApplicationStatus;

export const listApplications = () =>
  apiFetch<Application[]>("/api/applications");

export const getApplication = (id: string) =>
  apiFetch<Application>(`/api/applications/${id}`);

export const createApplication = (body: {
  company: string;
  role: string;
  status?: string;
  job_description_text?: string;
  interview_date?: string;
  notes?: string;
}) => apiFetch<Application>("/api/applications", { method: "POST", body: JSON.stringify(body) });

export const updateApplication = (
  id: string,
  body: Partial<Omit<Application, "id" | "user_id" | "created_at" | "updated_at">>
) =>
  apiFetch<Application>(`/api/applications/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });

export const deleteApplication = (id: string) =>
  apiFetch<void>(`/api/applications/${id}`, { method: "DELETE" });
