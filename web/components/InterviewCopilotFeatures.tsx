"use client";

import { useState, useEffect } from "react";

// Animated waveform component
const Waveform = () => {
  const bars = 32;
  return (
    <div className="flex items-center gap-0.5 h-10 px-3">
      {Array.from({ length: bars }).map((_, i) => {
        const height = Math.sin(i * 0.4) * 60 + 40;
        // Deterministic duration based on index — avoids SSR/client hydration mismatch
        const duration = 0.8 + (i % 4) * 0.2;
        return (
          <div
            key={i}
            className="rounded-full"
            style={{
              width: "3px",
              height: `${height}%`,
              background: "linear-gradient(to top, #22c55e, #4ade80)",
              animation: `icf-waveform ${duration}s ease-in-out infinite alternate`,
              animationDelay: `${i * 0.05}s`,
            }}
          />
        );
      })}
    </div>
  );
};

// Chat bubble component
const ChatBubble = ({
  message,
  isUser,
  avatar,
}: {
  message: string;
  isUser: boolean;
  avatar?: boolean;
}) => (
  <div className={`flex items-end gap-2 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
    {avatar && (
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
          isUser
            ? "bg-gradient-to-br from-emerald-400 to-green-600 text-white"
            : "bg-gradient-to-br from-slate-600 to-slate-800 text-white"
        }`}
      >
        {isUser ? "👤" : "🤖"}
      </div>
    )}
    <div
      className={`px-4 py-2.5 rounded-2xl max-w-[220px] text-sm leading-relaxed ${
        isUser
          ? "bg-gradient-to-r from-emerald-50 to-green-50 text-slate-700 rounded-br-md border border-emerald-100"
          : "bg-gradient-to-r from-slate-50 to-slate-100 text-slate-700 rounded-bl-md border border-slate-200"
      }`}
    >
      {message}
    </div>
  </div>
);

// Badge component
type BadgeColor = "green" | "blue" | "purple" | "amber";

const Badge = ({ children, color = "green" }: { children: React.ReactNode; color?: BadgeColor }) => {
  const colors: Record<BadgeColor, string> = {
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    blue: "bg-blue-50 text-blue-700 border-blue-200",
    purple: "bg-violet-50 text-violet-700 border-violet-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
  };
  return (
    <span
      className={`inline-block px-3 py-1 text-xs font-semibold tracking-widest uppercase rounded-full border ${colors[color]}`}
    >
      {children}
    </span>
  );
};

// Typing indicator
const TypingIndicator = () => (
  <div className="flex gap-1 px-4 py-3">
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        className="w-2 h-2 rounded-full bg-emerald-400"
        style={{
          animation: "icf-typing 1.2s ease-in-out infinite",
          animationDelay: `${i * 0.2}s`,
        }}
      />
    ))}
  </div>
);

// Individual Feature Card
const FeatureCard = ({
  badge,
  badgeColor,
  title,
  description,
  children,
  delay = 0,
}: {
  badge: string;
  badgeColor: BadgeColor;
  title: string;
  description: string;
  children: React.ReactNode;
  delay?: number;
}) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      className="bg-white rounded-3xl p-8 shadow-lg shadow-slate-200/50 border border-slate-100 hover:shadow-xl hover:shadow-emerald-100/30 hover:-translate-y-1"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: "opacity 0.7s ease, transform 0.7s ease",
      }}
    >
      <Badge color={badgeColor}>{badge}</Badge>
      <h3 className="mt-4 mb-5 text-2xl font-bold text-slate-900" style={{ letterSpacing: "-0.02em" }}>
        {title}
      </h3>
      <div className="mb-5 rounded-2xl bg-gradient-to-br from-slate-50 to-emerald-50/30 border border-slate-100 p-4 min-h-[160px] flex flex-col justify-center">
        {children}
      </div>
      <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
    </div>
  );
};

// Main Component
export function InterviewCopilotFeatures() {
  return (
    <>
      <style>{`
        @keyframes icf-waveform {
          0% { transform: scaleY(0.4); }
          100% { transform: scaleY(1); }
        }
        @keyframes icf-typing {
          0%, 100% { opacity: 0.3; transform: translateY(0); }
          50% { opacity: 1; transform: translateY(-4px); }
        }
        @keyframes icf-pulseGlow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.2); }
          50% { box-shadow: 0 0 0 8px rgba(34, 197, 94, 0); }
        }
        @keyframes icf-slideIn {
          from { opacity: 0; transform: translateX(-12px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>

      <div
        className="py-24 px-6"
        style={{
          background: "linear-gradient(180deg, #f8faf9 0%, #ffffff 50%, #f0fdf4 100%)",
        }}
      >
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-full px-4 py-1.5 mb-6">
            <div
              className="w-2 h-2 rounded-full bg-emerald-500"
              style={{ animation: "icf-pulseGlow 2s infinite" }}
            />
            <span className="text-xs font-semibold text-emerald-700 tracking-wide uppercase">
              Powerful Features
            </span>
          </div>
          <h2
            className="text-4xl font-bold text-slate-900 mb-4"
            style={{ letterSpacing: "-0.03em", lineHeight: 1.2 }}
          >
            Your AI-Powered
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-green-600">
              Interview Advantage
            </span>
          </h2>
          <p className="text-slate-500 text-lg max-w-xl mx-auto">
            Real-time speech recognition paired with intelligent answer generation
            to help you ace every interview.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* Card 1 - Speech Recognition */}
          <FeatureCard
            badge="Speech Recognition"
            badgeColor="green"
            title="Blazing Fast Transcription"
            description="State-of-the-art speech recognition captures interviewer questions in real-time with high accuracy."
            delay={100}
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center text-white text-sm shadow-md shadow-emerald-200">
                  🎙️
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-800">Live Interview</div>
                  <div className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Listening...
                  </div>
                </div>
              </div>
              <Waveform />
              <div className="bg-white/80 rounded-xl px-3 py-2 text-xs text-slate-600 border border-slate-100">
                <span className="text-slate-400 mr-1">▸</span>
                &quot;Tell me about a time you led a cross-functional team...&quot;
              </div>
            </div>
          </FeatureCard>

          {/* Card 2 - AI Answers */}
          <FeatureCard
            badge="AI Answers"
            badgeColor="blue"
            title="Smart Answer Generation"
            description="Powered by Claude AI, get structured STAR-format responses tailored to your experience instantly."
            delay={250}
          >
            <div className="space-y-3">
              <ChatBubble
                message="How do you handle tight deadlines with competing priorities?"
                isUser={true}
                avatar={true}
              />
              <ChatBubble
                message="Based on your experience at ABC Company, here's a STAR response..."
                isUser={false}
                avatar={true}
              />
              <TypingIndicator />
            </div>
          </FeatureCard>

          {/* Card 3 - Discreet Display */}
          <FeatureCard
            badge="Stealth Mode"
            badgeColor="purple"
            title="Discreet & Undetectable"
            description="Minimal, clean interface designed to blend naturally during video calls without drawing attention."
            delay={400}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between bg-white/80 rounded-xl px-3 py-2 border border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-violet-400" />
                  <span className="text-xs font-medium text-slate-600">Compact View</span>
                </div>
                <div className="text-[10px] text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">Active</div>
              </div>
              <div className="bg-white/80 rounded-xl p-3 border border-slate-100 space-y-2">
                <div className="text-[11px] font-semibold text-violet-600 uppercase tracking-wider">Answer Preview</div>
                <div className="space-y-1.5">
                  {[
                    { label: "S", color: "text-emerald-600 bg-emerald-50", w: "w-full" },
                    { label: "T", color: "text-blue-600 bg-blue-50", w: "w-4/5" },
                    { label: "A", color: "text-amber-600 bg-amber-50", w: "w-full" },
                    { label: "R", color: "text-rose-600 bg-rose-50", w: "w-3/5" },
                  ].map(({ label, color, w }) => (
                    <div key={label} className="flex items-start gap-2">
                      <span className={`text-[10px] font-bold ${color} px-1.5 py-0.5 rounded shrink-0`}>{label}</span>
                      <div className={`h-2 bg-slate-200 rounded-full ${w}`} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </FeatureCard>

          {/* Card 4 - Knowledge Base */}
          <FeatureCard
            badge="Your Data"
            badgeColor="amber"
            title="Personalised Responses"
            description="Upload your CV, STAR stories, and job descriptions. Every answer is tailored to your unique background."
            delay={550}
          >
            <div className="space-y-2">
              {[
                { icon: "📄", name: "CV_Tom_Jerry_2026.pdf", size: "142 KB", color: "emerald" },
                { icon: "⭐", name: "STAR_Stories_Bank.json", size: "89 KB", color: "amber" },
                { icon: "🎯", name: "Job_Description.txt", size: "24 KB", color: "blue" },
              ].map((file, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 bg-white/80 rounded-xl px-3 py-2.5 border border-slate-100"
                  style={{
                    animation: `icf-slideIn 0.5s ease forwards`,
                    animationDelay: `${i * 0.15}s`,
                  }}
                >
                  <span className="text-lg">{file.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-slate-700 truncate">{file.name}</div>
                    <div className="text-[10px] text-slate-400">{file.size}</div>
                  </div>
                  <div className="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    ✓ Indexed
                  </div>
                </div>
              ))}
            </div>
          </FeatureCard>

          {/* Card 5 - Vector Search */}
          <FeatureCard
            badge="RAG Engine"
            badgeColor="green"
            title="Semantic Search"
            description="Qdrant vector database finds the most relevant experiences from your history for each question."
            delay={700}
          >
            <div className="space-y-3">
              <div className="bg-white/80 rounded-xl px-3 py-2 border border-slate-100">
                <div className="text-[10px] text-slate-400 mb-1">Query Vector</div>
                <div className="flex gap-0.5">
                  {Array.from({ length: 20 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-sm"
                      style={{
                        height: `${Math.abs(Math.sin(i * 0.8)) * 24 + 4}px`,
                        background: `hsl(${150 + i * 3}, 70%, ${50 + Math.sin(i) * 15}%)`,
                        opacity: 0.8,
                      }}
                    />
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                {[
                  { match: "97%", text: "Led data pipeline migration..." },
                  { match: "89%", text: "Built ML model for fraud..." },
                  { match: "82%", text: "Mentored junior engineers..." },
                ].map((result, i) => (
                  <div key={i} className="flex items-center gap-2 bg-white/80 rounded-lg px-2.5 py-1.5 border border-slate-100">
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded shrink-0">
                      {result.match}
                    </span>
                    <span className="text-[11px] text-slate-600 truncate">{result.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </FeatureCard>

          {/* Card 6 - Privacy */}
          <FeatureCard
            badge="Privacy First"
            badgeColor="purple"
            title="100% Local & Secure"
            description="All processing happens locally. Your interview data never leaves your machine."
            delay={850}
          >
            <div className="flex flex-col items-center justify-center gap-3 py-2">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-3xl shadow-lg shadow-violet-200">
                  🔒
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center border-2 border-white">
                  <span className="text-white text-[10px]">✓</span>
                </div>
              </div>
              <div className="flex gap-4 text-center">
                {[
                  { label: "Local", icon: "💻" },
                  { label: "Encrypted", icon: "🔐" },
                  { label: "Private", icon: "👁️" },
                ].map((item) => (
                  <div key={item.label} className="flex flex-col items-center gap-1">
                    <span className="text-lg">{item.icon}</span>
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </FeatureCard>
        </div>
      </div>
    </>
  );
}
