"use client";

import { useRef, useState, useEffect } from "react";
import { config } from "@/lib/config";

// ── Tab type ──────────────────────────────────────────────────────────────────

type ActiveTab = "cv" | "jd" | "cache";

// ── CV types ──────────────────────────────────────────────────────────────────

type CVState = "idle" | "uploading" | "processing" | "preview" | "error";

interface ExtractedProfile {
  personal?: {
    name?: string;
    title?: string;
    location?: string;
    email?: string;
    years_experience?: string;
  };
  summary?: string;
  skills?: Record<string, string[]>;
  education?: Array<{ degree?: string; institution?: string; year?: number }>;
  experience?: Array<{ role?: string; company?: string; period?: string }>;
  key_metrics?: Record<string, string>;
}

interface CVUploadResult {
  backup_id: string;
  filename: string;
  profile: ExtractedProfile;
  stories: string;
  status: string;
}

// ── JD types ──────────────────────────────────────────────────────────────────

type JDState =
  | "loading"
  | "idle"
  | "fetching"
  | "fallback"
  | "uploading"
  | "pasting"
  | "preview"
  | "error";

// ── Props ─────────────────────────────────────────────────────────────────────

interface AdminDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

// ── Shared components ─────────────────────────────────────────────────────────

function Spinner() {
  return (
    <svg
      className="animate-spin h-5 w-5 text-blue-500 dark:text-blue-400"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

// ── CV sub-components ─────────────────────────────────────────────────────────

function ProfilePreview({ profile }: { profile: ExtractedProfile }) {
  const p = profile.personal ?? {};
  const metrics = profile.key_metrics ?? {};
  const skills = profile.skills ?? {};
  const allSkills = Object.values(skills).flat().slice(0, 12);

  return (
    <div className="space-y-4">
      <div>
        <p className="text-gray-900 dark:text-white font-semibold text-base">{p.name ?? "—"}</p>
        <p className="text-gray-500 dark:text-gray-400 text-sm">{p.title ?? ""}</p>
        <p className="text-gray-400 dark:text-gray-500 text-xs mt-0.5">
          {p.location ?? ""}
          {p.email ? ` · ${p.email}` : ""}
          {p.years_experience ? ` · ${p.years_experience} yrs exp` : ""}
        </p>
      </div>

      {profile.summary && (
        <p className="text-gray-600 dark:text-gray-300 text-xs leading-relaxed line-clamp-3">
          {profile.summary}
        </p>
      )}

      {allSkills.length > 0 && (
        <div>
          <p className="text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider mb-1.5">Skills</p>
          <div className="flex flex-wrap gap-1.5">
            {allSkills.map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs rounded"
              >
                {skill}
              </span>
            ))}
            {Object.values(skills).flat().length > 12 && (
              <span className="text-gray-400 dark:text-gray-500 text-xs self-center">
                +{Object.values(skills).flat().length - 12} more
              </span>
            )}
          </div>
        </div>
      )}

      {profile.experience && profile.experience.length > 0 && (
        <div>
          <p className="text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider mb-1.5">
            Experience ({profile.experience.length} roles)
          </p>
          <div className="space-y-1">
            {profile.experience.slice(0, 3).map((exp, i) => (
              <p key={i} className="text-gray-500 dark:text-gray-400 text-xs">
                <span className="text-gray-700 dark:text-gray-300">{exp.role}</span>
                {exp.company ? ` @ ${exp.company}` : ""}
                {exp.period ? (
                  <span className="text-gray-400 dark:text-gray-600"> · {exp.period}</span>
                ) : null}
              </p>
            ))}
            {profile.experience.length > 3 && (
              <p className="text-gray-400 dark:text-gray-600 text-xs">
                +{profile.experience.length - 3} more roles
              </p>
            )}
          </div>
        </div>
      )}

      {Object.keys(metrics).length > 0 && (
        <div>
          <p className="text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider mb-1.5">
            Key Metrics
          </p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            {Object.entries(metrics)
              .slice(0, 6)
              .map(([k, v]) => (
                <p key={k} className="text-xs">
                  <span className="text-blue-600 dark:text-blue-400 font-medium">{v}</span>
                  <span className="text-gray-400 dark:text-gray-500"> {k.replace(/_/g, " ")}</span>
                </p>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StoriesPreview({ stories }: { stories: string }) {
  const firstStory = stories.split(/\n---\n/)[1] ?? stories.slice(0, 600);
  return (
    <div>
      <p className="text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider mb-2">
        STAR Stories Preview (first story)
      </p>
      <pre className="text-gray-600 dark:text-gray-300 text-xs whitespace-pre-wrap leading-relaxed bg-gray-100 dark:bg-gray-900 rounded p-3 max-h-48 overflow-y-auto">
        {firstStory.trim()}
      </pre>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export function AdminDrawer({ isOpen, onClose }: AdminDrawerProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("cv");

  // ── CV state ────────────────────────────────────────────────────────────────
  const [cvState, setCvState] = useState<CVState>("idle");
  const [cvStatusMsg, setCvStatusMsg] = useState("");
  const [cvResult, setCvResult] = useState<CVUploadResult | null>(null);
  const [cvError, setCvError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const cvFileInputRef = useRef<HTMLInputElement>(null);

  // ── JD state ────────────────────────────────────────────────────────────────
  const [jdState, setJdState] = useState<JDState>("loading");
  const [jdText, setJdText] = useState("");
  const [jdWordCount, setJdWordCount] = useState(0);
  const [jdIndexed, setJdIndexed] = useState(false);
  const [jdUrlInput, setJdUrlInput] = useState("");
  const [jdPasteText, setJdPasteText] = useState("");
  const [jdShowPaste, setJdShowPaste] = useState(false);
  const [jdError, setJdError] = useState("");
  const jdFileInputRef = useRef<HTMLInputElement>(null);

  // ── Cache state ─────────────────────────────────────────────────────────────
  const [cacheClearing, setCacheClearing] = useState(false);
  const [cacheClearedMsg, setCacheClearedMsg] = useState("");

  // Load current JD whenever the drawer opens
  useEffect(() => {
    if (!isOpen) return;
    void loadCurrentJD();
  }, [isOpen]);

  async function loadCurrentJD() {
    setJdState("loading");
    try {
      const res = await fetch(`${config.apiUrl}/api/admin/job-description`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: { text: string; indexed: boolean } = await res.json();
      if (data.text) {
        setJdText(data.text);
        setJdIndexed(data.indexed);
        setJdWordCount(data.text.split(/\s+/).filter(Boolean).length);
        setJdState("preview");
      } else {
        setJdState("idle");
      }
    } catch {
      setJdState("idle");
    }
  }

  // ── JD handlers ─────────────────────────────────────────────────────────────

  async function handleJdFetchUrl() {
    const url = jdUrlInput.trim();
    if (!url) return;
    setJdState("fetching");
    setJdError("");
    try {
      const res = await fetch(
        `${config.apiUrl}/api/admin/job-description/fetch-url`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        }
      );
      const data: { status: string; detail?: string; text?: string; chunks?: number } =
        await res.json();
      if (data.status === "fetch_failed") {
        setJdError(data.detail ?? "Failed to fetch URL");
        setJdState("fallback");
      } else if (data.text) {
        setJdText(data.text);
        setJdWordCount(data.text.split(/\s+/).filter(Boolean).length);
        setJdIndexed(true);
        setJdUrlInput("");
        setJdState("preview");
      } else {
        setJdError("No text was extracted from the URL");
        setJdState("fallback");
      }
    } catch {
      setJdError("Network error — could not reach the backend");
      setJdState("fallback");
    }
  }

  async function handleJdFileUpload(file: File) {
    const suffix = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (![".txt", ".md"].includes(suffix)) {
      setJdError(`Unsupported file type "${suffix}". Upload a .txt or .md file.`);
      setJdState("error");
      return;
    }
    setJdState("uploading");
    setJdError("");
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch(
        `${config.apiUrl}/api/admin/job-description/upload`,
        { method: "POST", body: formData }
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Upload failed" }));
        throw new Error(err.detail ?? `HTTP ${res.status}`);
      }
      const data: { status: string; text: string } = await res.json();
      setJdText(data.text);
      setJdWordCount(data.text.split(/\s+/).filter(Boolean).length);
      setJdIndexed(true);
      setJdState("preview");
    } catch (err) {
      setJdError(err instanceof Error ? err.message : "Upload failed");
      setJdState("error");
    }
  }

  async function handleJdSavePaste() {
    const text = jdPasteText.trim();
    if (!text) return;
    setJdState("pasting");
    setJdError("");
    try {
      const res = await fetch(
        `${config.apiUrl}/api/admin/job-description/save`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        }
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Save failed" }));
        throw new Error(err.detail ?? `HTTP ${res.status}`);
      }
      const data: { status: string; text: string } = await res.json();
      setJdText(data.text);
      setJdWordCount(data.text.split(/\s+/).filter(Boolean).length);
      setJdIndexed(true);
      setJdPasteText("");
      setJdShowPaste(false);
      setJdState("preview");
    } catch (err) {
      setJdError(err instanceof Error ? err.message : "Save failed");
      setJdState("error");
    }
  }

  async function handleJdDelete() {
    try {
      await fetch(`${config.apiUrl}/api/admin/job-description`, {
        method: "DELETE",
      });
    } catch {
      // best-effort
    }
    setJdText("");
    setJdIndexed(false);
    setJdWordCount(0);
    setJdUrlInput("");
    setJdPasteText("");
    setJdShowPaste(false);
    setJdState("idle");
  }

  // ── CV handlers ─────────────────────────────────────────────────────────────

  function resetCV() {
    setCvState("idle");
    setCvStatusMsg("");
    setCvResult(null);
    setCvError("");
    if (cvFileInputRef.current) cvFileInputRef.current.value = "";
  }

  async function handleCVFile(file: File) {
    const allowed = [".pdf", ".docx", ".doc", ".txt", ".md"];
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!allowed.includes(ext)) {
      setCvError(`Unsupported file type "${ext}". Please upload PDF, DOCX, TXT, or MD.`);
      setCvState("error");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setCvError("File is too large (max 10 MB).");
      setCvState("error");
      return;
    }

    setCvState("uploading");
    setCvStatusMsg("Extracting text from CV…");

    const formData = new FormData();
    formData.append("file", file);

    try {
      setCvState("processing");
      setCvStatusMsg("Claude is analysing your CV — this may take 20–40 seconds…");

      const res = await fetch(`${config.apiUrl}/api/admin/upload-cv`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Unknown error" }));
        throw new Error(err.detail ?? `HTTP ${res.status}`);
      }

      const data: CVUploadResult = await res.json();
      setCvResult(data);
      setCvState("preview");
    } catch (err) {
      setCvError(err instanceof Error ? err.message : "Upload failed");
      setCvState("error");
    }
  }

  // ── Cache handler ────────────────────────────────────────────────────────────

  async function handleClearCache() {
    setCacheClearing(true);
    setCacheClearedMsg("");
    try {
      const res = await fetch(`${config.apiUrl}/api/admin/cache`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setCacheClearedMsg("Answer cache cleared — next questions will be freshly generated.");
    } catch {
      setCacheClearedMsg("Failed to clear cache. Check the backend is running.");
    } finally {
      setCacheClearing(false);
    }
  }

  if (!isOpen) return null;

  const tabs: { id: ActiveTab; label: string }[] = [
    { id: "cv", label: "CV Upload" },
    { id: "jd", label: jdText ? "Job Description ✓" : "Job Description" },
    { id: "cache", label: "Cache" },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside className="fixed top-0 right-0 h-full w-[480px] max-w-full bg-white dark:bg-gray-950 border-l border-gray-200 dark:border-gray-800 z-50 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800 shrink-0">
          <h2 className="text-gray-900 dark:text-white font-semibold text-base">Admin</h2>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors p-1 rounded"
            aria-label="Close admin panel"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-800 shrink-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2.5 text-xs font-medium transition-colors border-b-2 ${
                activeTab === tab.id
                  ? "border-blue-500 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">

          {/* ── CV Tab ──────────────────────────────────────────────────────── */}
          {activeTab === "cv" && (
            <>
              {(cvState === "idle" || cvState === "error") && (
                <div className="space-y-4">
                  <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                    Upload a CV to automatically update the candidate profile and generate
                    STAR interview stories using Claude AI.
                    The existing files will be backed up before being replaced.
                  </p>

                  <div
                    className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
                      dragOver
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600"
                    }`}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOver(false);
                      const f = e.dataTransfer.files?.[0];
                      if (f) void handleCVFile(f);
                    }}
                    onClick={() => cvFileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && cvFileInputRef.current?.click()}
                  >
                    <svg
                      className="w-10 h-10 mx-auto mb-3 text-gray-400 dark:text-gray-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <p className="text-gray-600 dark:text-gray-300 text-sm font-medium">
                      Drop your CV here or click to browse
                    </p>
                    <p className="text-gray-400 dark:text-gray-600 text-xs mt-1">
                      PDF, DOCX, TXT or MD · max 10 MB
                    </p>
                  </div>

                  <input
                    ref={cvFileInputRef}
                    type="file"
                    accept=".pdf,.docx,.doc,.txt,.md"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleCVFile(f);
                    }}
                  />

                  {cvState === "error" && (
                    <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4">
                      <p className="text-red-600 dark:text-red-400 text-sm font-medium mb-1">Upload failed</p>
                      <p className="text-red-500 dark:text-red-300 text-xs">{cvError}</p>
                      <button
                        onClick={resetCV}
                        className="mt-3 text-xs text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 underline"
                      >
                        Try again
                      </button>
                    </div>
                  )}
                </div>
              )}

              {(cvState === "uploading" || cvState === "processing") && (
                <div className="flex flex-col items-center justify-center py-16 gap-4">
                  <Spinner />
                  <p className="text-gray-500 dark:text-gray-400 text-sm text-center max-w-xs">
                    {cvStatusMsg}
                  </p>
                </div>
              )}

              {cvState === "preview" && cvResult && (
                <div className="space-y-6">
                  <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg p-4">
                    <p className="text-green-700 dark:text-green-400 text-sm font-medium">
                      Profile updated successfully
                    </p>
                    <p className="text-green-600/70 dark:text-green-300/70 text-xs mt-1">
                      {cvResult.filename} · Backup ID: {cvResult.backup_id}
                    </p>
                    <p className="text-green-600/50 dark:text-green-300/50 text-xs mt-0.5">
                      RAG index and answer cache have been refreshed.
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider mb-3">
                      Extracted Profile
                    </p>
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                      <ProfilePreview profile={cvResult.profile} />
                    </div>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                    <StoriesPreview stories={cvResult.stories} />
                  </div>

                  <button
                    onClick={resetCV}
                    className="w-full py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300 text-sm hover:border-gray-400 dark:hover:border-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    Upload another CV
                  </button>
                </div>
              )}
            </>
          )}

          {/* ── JD Tab ──────────────────────────────────────────────────────── */}
          {activeTab === "jd" && (
            <div className="space-y-4">
              {/* Single hidden file input for JD uploads */}
              <input
                ref={jdFileInputRef}
                type="file"
                accept=".txt,.md"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleJdFileUpload(f);
                  if (jdFileInputRef.current) jdFileInputRef.current.value = "";
                }}
              />

              {/* Loading */}
              {jdState === "loading" && (
                <div className="flex justify-center py-8">
                  <Spinner />
                </div>
              )}

              {/* In-progress states */}
              {(jdState === "fetching" ||
                jdState === "uploading" ||
                jdState === "pasting") && (
                <div className="flex flex-col items-center justify-center py-16 gap-4">
                  <Spinner />
                  <p className="text-gray-500 dark:text-gray-400 text-sm text-center">
                    {jdState === "fetching"
                      ? "Fetching job description…"
                      : jdState === "uploading"
                      ? "Uploading file…"
                      : "Saving…"}
                  </p>
                </div>
              )}

              {/* Idle — input options */}
              {jdState === "idle" && (
                <div className="space-y-4">
                  <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                    Load the job description so answers can be tailored to this specific role
                    and directly address the interviewer.
                  </p>

                  {/* URL input */}
                  <div>
                    <label className="text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider block mb-1.5">
                      Job posting URL
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={jdUrlInput}
                        onChange={(e) => setJdUrlInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") void handleJdFetchUrl();
                        }}
                        placeholder="https://…"
                        className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500"
                      />
                      <button
                        onClick={() => void handleJdFetchUrl()}
                        disabled={!jdUrlInput.trim()}
                        className="px-3 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-sm rounded-lg transition-colors"
                      >
                        Fetch
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-gray-200 dark:bg-gray-800" />
                    <span className="text-gray-400 dark:text-gray-600 text-xs">or</span>
                    <div className="flex-1 h-px bg-gray-200 dark:bg-gray-800" />
                  </div>

                  <button
                    onClick={() => jdFileInputRef.current?.click()}
                    className="w-full py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-sm hover:border-gray-400 dark:hover:border-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    Upload .txt or .md file
                  </button>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-gray-200 dark:bg-gray-800" />
                    <span className="text-gray-400 dark:text-gray-600 text-xs">or</span>
                    <div className="flex-1 h-px bg-gray-200 dark:bg-gray-800" />
                  </div>

                  {!jdShowPaste ? (
                    <button
                      onClick={() => setJdShowPaste(true)}
                      className="w-full py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-sm hover:border-gray-400 dark:hover:border-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
                    >
                      Paste text ↓
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <textarea
                        value={jdPasteText}
                        onChange={(e) => setJdPasteText(e.target.value)}
                        placeholder="Paste the job description here…"
                        rows={8}
                        className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500 resize-none"
                      />
                      <button
                        onClick={() => void handleJdSavePaste()}
                        disabled={!jdPasteText.trim()}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-sm rounded-lg transition-colors"
                      >
                        Save
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Fallback — URL fetch failed */}
              {jdState === "fallback" && (
                <div className="space-y-4">
                  <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <p className="text-red-600 dark:text-red-400 text-sm font-medium mb-1">
                      Could not fetch URL
                    </p>
                    <p className="text-red-500 dark:text-red-300 text-xs">{jdError}</p>
                    <p className="text-red-400/60 dark:text-red-300/60 text-xs mt-1">
                      The page may require JavaScript to load (e.g. LinkedIn).
                      Use one of the options below instead.
                    </p>
                  </div>

                  <button
                    onClick={() => jdFileInputRef.current?.click()}
                    className="w-full py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-sm hover:border-gray-400 dark:hover:border-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    Upload .txt or .md file
                  </button>

                  {!jdShowPaste ? (
                    <button
                      onClick={() => setJdShowPaste(true)}
                      className="w-full py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-sm hover:border-gray-400 dark:hover:border-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
                    >
                      Paste text ↓
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <textarea
                        value={jdPasteText}
                        onChange={(e) => setJdPasteText(e.target.value)}
                        placeholder="Paste the job description here…"
                        rows={8}
                        className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-blue-500 resize-none"
                      />
                      <button
                        onClick={() => void handleJdSavePaste()}
                        disabled={!jdPasteText.trim()}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-sm rounded-lg transition-colors"
                      >
                        Save
                      </button>
                    </div>
                  )}

                  <button
                    onClick={() => {
                      setJdState("idle");
                      setJdError("");
                      setJdShowPaste(false);
                    }}
                    className="text-xs text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 underline"
                  >
                    Try a different URL
                  </button>
                </div>
              )}

              {/* Preview — JD is loaded */}
              {jdState === "preview" && (
                <div className="space-y-4">
                  <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg p-3 flex items-center justify-between">
                    <div>
                      <p className="text-green-700 dark:text-green-400 text-sm font-medium">
                        Job description saved ✓
                      </p>
                      <p className="text-green-600/60 dark:text-green-300/60 text-xs mt-0.5">
                        {jdWordCount.toLocaleString()} words ·{" "}
                        {jdIndexed ? "indexed in RAG" : "not indexed"}
                      </p>
                    </div>
                    <button
                      onClick={() => void handleJdDelete()}
                      className="text-xs text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                    >
                      Remove
                    </button>
                  </div>

                  <div>
                    <p className="text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider mb-1.5">
                      Preview
                    </p>
                    <pre className="text-gray-600 dark:text-gray-300 text-xs whitespace-pre-wrap leading-relaxed bg-gray-100 dark:bg-gray-900 rounded p-3 max-h-48 overflow-y-auto">
                      {jdText.slice(0, 400)}
                      {jdText.length > 400 ? "\n…" : ""}
                    </pre>
                  </div>

                  <button
                    onClick={() => {
                      setJdState("idle");
                      setJdUrlInput("");
                      setJdPasteText("");
                      setJdShowPaste(false);
                    }}
                    className="w-full py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300 text-sm hover:border-gray-400 dark:hover:border-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    Replace job description
                  </button>
                </div>
              )}

              {/* Error */}
              {jdState === "error" && (
                <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <p className="text-red-600 dark:text-red-400 text-sm font-medium mb-1">Failed</p>
                  <p className="text-red-500 dark:text-red-300 text-xs">{jdError}</p>
                  <button
                    onClick={() => { setJdState("idle"); setJdError(""); }}
                    className="mt-3 text-xs text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 underline"
                  >
                    Try again
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ── Cache Tab ───────────────────────────────────────────────────── */}
          {activeTab === "cache" && (
            <div className="space-y-4">
              <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                Clear cached answers after updating the candidate profile, job description,
                or prompts.
              </p>
              <button
                onClick={() => void handleClearCache()}
                disabled={cacheClearing}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-xs hover:border-gray-400 dark:hover:border-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors disabled:opacity-50"
              >
                {cacheClearing ? (
                  <Spinner />
                ) : (
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                )}
                {cacheClearing ? "Clearing…" : "Clear answer cache"}
              </button>
              {cacheClearedMsg && (
                <p className="text-xs text-green-600 dark:text-green-400">{cacheClearedMsg}</p>
              )}
            </div>
          )}

        </div>
      </aside>
    </>
  );
}
