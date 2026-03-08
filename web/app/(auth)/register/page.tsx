"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRegister } from "@/lib/auth";
import { useAuthStore } from "@/stores/auth";

/* ── Password strength ──────────────────────────────────────────────────────── */
function getStrength(pw: string): { bars: number; label: string; color: string } {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  if (s <= 2) return { bars: 1, label: "Weak", color: "#ef4444" };
  if (s <= 4) return { bars: 2, label: "Fair", color: "#f59e0b" };
  return { bars: 3, label: "Strong", color: "#22c55e" };
}

const validatePassword = (pw: string): string => {
  const missing: string[] = [];
  if (pw.length < 8) missing.push("8+ characters");
  if (!/[A-Z]/.test(pw)) missing.push("uppercase");
  if (!/[a-z]/.test(pw)) missing.push("lowercase");
  if (!/\d/.test(pw)) missing.push("number");
  if (!/[^A-Za-z0-9]/.test(pw)) missing.push("symbol");
  return missing.length ? `Needs: ${missing.join(", ")}` : "";
};

/* ── Google icon ────────────────────────────────────────────────────────────── */
const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

/* ── Left decorative panel ──────────────────────────────────────────────────── */
function BrandPanel() {
  return (
    <div
      className="hidden lg:flex flex-col justify-between p-10 flex-1 relative overflow-hidden rounded-l-2xl"
      style={{ background: "linear-gradient(145deg, #1d4ed8 0%, #2563eb 45%, #4338ca 100%)" }}
    >
      {/* Decorative blobs */}
      <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-white/5 pointer-events-none" />
      <div className="absolute top-1/2 -right-24 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
      <div className="absolute -bottom-20 left-1/3 w-80 h-80 rounded-full bg-indigo-900/40 pointer-events-none" />

      {/* Top pill */}
      <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 self-start">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-white text-sm font-semibold">AI Interview Coach</span>
      </div>

      {/* Centre illustration */}
      <div className="flex-1 flex items-center justify-center py-6" aria-hidden="true">
        <svg viewBox="0 0 260 210" fill="none" className="w-72 max-h-52">
          {/* laptop base */}
          <rect x="35" y="70" width="165" height="105" rx="10" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="1.5" />
          <rect x="44" y="79" width="147" height="88" rx="5" fill="#1e40af" />
          {/* screen lines */}
          <rect x="58" y="91" width="55" height="4" rx="2" fill="#bfdbfe" />
          <rect x="58" y="101" width="95" height="4" rx="2" fill="#93c5fd" fillOpacity=".7" />
          <rect x="58" y="111" width="75" height="4" rx="2" fill="#93c5fd" fillOpacity=".4" />
          {/* score bar track */}
          <rect x="58" y="124" width="119" height="6" rx="3" fill="#1e3a8a" />
          <rect x="58" y="124" width="100" height="6" rx="3" fill="#60a5fa" />
          {/* green check circle */}
          <circle cx="163" cy="97" r="18" fill="#22c55e" fillOpacity=".18" stroke="#22c55e" strokeWidth="1.5" />
          <polyline points="155,97 161,103 171,88" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* laptop stand */}
          <path d="M22 177 Q35 177 35 175 L200 175 Q200 177 213 177 L225 181 H18 Z" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="1" />
          {/* person left */}
          <circle cx="73" cy="50" r="13" fill="#dbeafe" />
          <path d="M54 78 C60 62 68 57 73 53 C78 57 86 62 92 78" fill="#93c5fd" />
          {/* person right */}
          <circle cx="163" cy="50" r="13" fill="#c7d2fe" />
          <path d="M144 78 C150 62 158 57 163 53 C168 57 176 62 182 78" fill="#818cf8" />
          {/* speech bubble */}
          <rect x="90" y="28" width="62" height="24" rx="7" fill="#2563eb" />
          <path d="M105 52 L100 60 L113 52" fill="#2563eb" />
          <rect x="97" y="36" width="46" height="3" rx="1.5" fill="white" fillOpacity=".8" />
          <rect x="97" y="43" width="30" height="3" rx="1.5" fill="white" fillOpacity=".5" />
          {/* floating score badge */}
          <rect x="178" y="120" width="58" height="26" rx="8" fill="#312e81" stroke="#818cf8" strokeWidth="1" />
          <text x="207" y="137" textAnchor="middle" fontSize="11" fontWeight="700" fill="#a5b4fc">Score A+</text>
        </svg>
      </div>

      {/* Bottom copy */}
      <div>
        <h2 className="text-3xl font-bold text-white mb-2 leading-snug">
          No risk.{" "}
          <span className="text-blue-200">Just results.</span>
        </h2>
        <p className="text-blue-200 text-sm mb-6">
          Take your first AI-assisted interview in under 60 seconds.
        </p>
        <ul className="space-y-2.5">
          {[
            "Real-time answer suggestions",
            "Grounded in your CV & job description",
            "Performance analytics after every session",
          ].map((f) => (
            <li key={f} className="flex items-center gap-3 text-sm text-blue-100">
              <span className="w-5 h-5 rounded-full bg-emerald-400/20 border border-emerald-400/50 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 10 10" fill="none" className="w-3 h-3" aria-hidden="true">
                  <polyline points="2,5.5 4,7.5 8,3" stroke="#4ade80" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              {f}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────────────────────── */
export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleNote, setGoogleNote] = useState(false);

  const strength = password ? getStrength(password) : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const pwError = validatePassword(password);
    if (pwError) { setError(pwError); return; }
    setLoading(true);
    try {
      const res = await apiRegister(email, password, name);
      setAuth(res.access_token, res.user);
      router.replace("/onboarding");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl">
      <div className="flex rounded-2xl overflow-hidden shadow-2xl shadow-black/10 dark:shadow-black/40 border border-gray-200 dark:border-gray-700/60">

        {/* Left brand panel */}
        <BrandPanel />

        {/* Right form panel */}
        <div className="w-full lg:w-[420px] shrink-0 bg-white dark:bg-gray-900 px-8 py-10 flex flex-col">

          {/* Header row */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Sign Up</h1>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Free forever. No card required.</p>
            </div>
            <Link
              href="/login"
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline underline-offset-2 whitespace-nowrap"
            >
              Already have an account?
            </Link>
          </div>

          {/* Google button */}
          <button
            type="button"
            onClick={() => setGoogleNote(true)}
            className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/80 text-sm font-medium text-gray-700 dark:text-gray-200 transition-colors shadow-sm"
          >
            <GoogleIcon />
            Sign up with Google
          </button>

          {googleNote && (
            <p className="mt-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-lg px-3 py-2">
              Google sign-in requires OAuth credentials setup in Google Cloud Console. Use email registration for now.
            </p>
          )}

          {/* OR divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">OR</span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 flex-1">
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">
                Full name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Alex Smith"
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Min. 8 chars, A-Z, 0-9, symbol"
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl px-3.5 py-2.5 pr-10 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  aria-label={showPw ? "Hide password" : "Show password"}
                >
                  {showPw ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4" aria-hidden="true">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4" aria-hidden="true">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              {/* Strength indicator */}
              {strength && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex gap-1 flex-1">
                    {[1, 2, 3].map((b) => (
                      <div
                        key={b}
                        className="flex-1 h-1 rounded-full transition-all duration-300"
                        style={{ background: b <= strength.bars ? strength.color : "#e5e7eb" }}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-semibold" style={{ color: strength.color }}>
                    {strength.label}
                  </span>
                </div>
              )}
            </div>

            {error && (
              <p className="text-red-600 dark:text-red-400 text-xs bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm hover:shadow-md hover:shadow-blue-500/20 mt-2"
            >
              {loading ? "Creating account…" : "Create Account"}
            </button>
          </form>

          {/* Footer */}
          <p className="text-[11px] text-gray-400 dark:text-gray-600 text-center mt-5 leading-relaxed">
            By signing up, you agree to our{" "}
            <a href="#" className="underline underline-offset-2 hover:text-gray-600 dark:hover:text-gray-400 transition-colors">Terms</a>{" "}
            and{" "}
            <a href="#" className="underline underline-offset-2 hover:text-gray-600 dark:hover:text-gray-400 transition-colors">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
