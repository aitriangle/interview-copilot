import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { InterviewCopilotFeatures } from "@/components/InterviewCopilotFeatures";
import { HowItWorks } from "@/components/HowItWorks";
import { TrustSection } from "@/components/TrustSection";
import { PricingSection } from "@/components/PricingSection";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white">
      {/* ── Nav ─────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-200/60 dark:border-gray-800/60">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-xs font-bold text-white">
              IC
            </span>
            <span className="font-semibold">InterviewCopilot</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-500 dark:text-gray-400">
            <a href="#features" className="hover:text-gray-900 dark:hover:text-white transition-colors">Features</a>
            <a href="#how" className="hover:text-gray-900 dark:hover:text-white transition-colors">How it works</a>
            <a href="#pricing" className="hover:text-gray-900 dark:hover:text-white transition-colors">Pricing</a>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors px-3 py-1.5"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-lg transition-colors font-medium"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section className="pt-32 pb-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-blue-600/10 border border-blue-600/30 text-blue-600 dark:text-blue-400 text-xs font-medium px-3 py-1 rounded-full mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-blue-400 animate-pulse" />
            Real-time AI — powered by Claude
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 leading-tight">
            Land the role{" "}
            <span className="bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent">
              you deserve
            </span>
          </h1>
          <p className="text-lg md:text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Real-time AI support during live interviews — grounded in <em className="text-gray-700 dark:text-gray-300 not-italic font-medium">your</em> experience,
            personalised to the job description, streaming answers as you speak.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/register"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all hover:scale-105 shadow-lg shadow-blue-600/20 text-sm"
            >
              Start for Free — No credit card
            </Link>
            <a
              href="#how"
              className="px-6 py-3 bg-gray-100 dark:bg-gray-800/60 hover:bg-gray-200 dark:hover:bg-gray-700/60 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-medium rounded-xl transition-colors text-sm"
            >
              See how it works ↓
            </a>
          </div>
        </div>

        {/* ── App mockup ──────────────────────────────────────────────── */}
        <div className="max-w-5xl mx-auto mt-16 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/60 overflow-hidden shadow-2xl shadow-black/10 dark:shadow-black/40">
          {/* title bar */}
          <div className="flex items-center gap-1.5 px-4 py-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <span className="w-3 h-3 rounded-full bg-gray-300 dark:bg-gray-700" />
            <span className="w-3 h-3 rounded-full bg-gray-300 dark:bg-gray-700" />
            <span className="w-3 h-3 rounded-full bg-gray-300 dark:bg-gray-700" />
            <span className="ml-4 text-xs text-gray-400 dark:text-gray-500">InterviewCopilot — ABC Company · Senior Data Engineer</span>
          </div>
          {/* panels */}
          <div className="flex h-72">
            {/* left */}
            <div className="w-2/5 border-r border-gray-200 dark:border-gray-800 p-4 space-y-3">
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Questions</p>
              <div className="bg-blue-600/20 border border-blue-600/40 rounded-lg p-3">
                <p className="text-xs text-blue-700 dark:text-blue-200">
                  Can you tell us about your experience with large-scale data pipelines?
                </p>
              </div>
              <div className="bg-gray-100 dark:bg-gray-800/40 rounded-lg p-3">
                <p className="text-xs text-gray-400 dark:text-gray-500">How do you approach system design for high-throughput systems?</p>
              </div>
              <div className="bg-gray-100 dark:bg-gray-800/40 rounded-lg p-3">
                <p className="text-xs text-gray-400 dark:text-gray-500">Tell me about a challenging project you led.</p>
              </div>
            </div>
            {/* right */}
            <div className="flex-1 p-4">
              <div className="flex items-center gap-2 mb-4">
                <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Answer</p>
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-800">
                  Technical
                </span>
                <span className="text-xs text-blue-500 dark:text-blue-400 animate-pulse ml-auto">Generating…</span>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                  In my previous role at <span className="text-gray-900 dark:text-white font-medium">ABC Company</span>, I architected and led the migration of our
                  batch ETL pipeline to a real-time streaming architecture using{" "}
                  <span className="bg-gray-200 dark:bg-gray-700 text-green-700 dark:text-green-400 text-xs px-1 py-0.5 rounded font-mono">Apache Kafka</span>{" "}
                  and <span className="bg-gray-200 dark:bg-gray-700 text-green-700 dark:text-green-400 text-xs px-1 py-0.5 rounded font-mono">Spark Structured Streaming</span>.
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                  This reduced our data latency from <span className="text-gray-900 dark:text-white font-medium">4 hours → 90 seconds</span> and enabled
                  the ML team to retrain models daily rather than weekly...
                  <span className="inline-block w-1.5 h-4 bg-blue-500 dark:bg-blue-400 animate-pulse ml-0.5 rounded-sm align-middle" />
                </p>
              </div>
            </div>
          </div>
          {/* bottom bar */}
          <div className="flex items-center gap-4 px-4 py-3 border-t border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Listening…</span>
            </div>
            <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-1.5">
              <span className="text-xs text-gray-400 dark:text-gray-600">Or type your question…</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────────── */}
      <HowItWorks />

      {/* ── Features ─────────────────────────────────────────────────────── */}
      <section id="features">
        <InterviewCopilotFeatures />
      </section>

      {/* ── Trust & Security ─────────────────────────────────────────────── */}
      <TrustSection />

      {/* ── Pricing ──────────────────────────────────────────────────────── */}
      <PricingSection />

      {/* ── Final CTA ────────────────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to land your next role?</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8 text-sm leading-relaxed">
            Join thousands of candidates who use InterviewCopilot to walk into interviews
            prepared, confident, and grounded in their own real experience.
          </p>
          <Link
            href="/register"
            className="inline-block px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all hover:scale-105 shadow-lg shadow-blue-600/20"
          >
            Start for Free
          </Link>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer className="border-t border-gray-200 dark:border-gray-800 py-8 px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-blue-600 flex items-center justify-center text-xs font-bold text-white">
              IC
            </span>
            <span className="text-sm font-medium">InterviewCopilot</span>
          </div>
          <p className="text-gray-400 dark:text-gray-600 text-xs">© 2026 InterviewCopilot. All rights reserved.</p>
          <div className="flex gap-5 text-xs text-gray-400 dark:text-gray-500">
            <a href="#" className="hover:text-gray-700 dark:hover:text-gray-300 transition-colors">Privacy</a>
            <a href="#" className="hover:text-gray-700 dark:hover:text-gray-300 transition-colors">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
