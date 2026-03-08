"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { TopBar } from "@/components/TopBar";
import { QuestionPanel } from "@/components/QuestionPanel";
import { AnswerPanel } from "@/components/AnswerPanel";
import { MicButton } from "@/components/MicButton";
import { ManualInput } from "@/components/ManualInput";
import { useInterviewAPI } from "@/hooks/useInterviewAPI";
import { useWebSpeechSTT } from "@/hooks/useWebSpeechSTT";
import { useInterviewStore } from "@/stores/interview";
import { getApplication, type Application } from "@/lib/api";
import { useRef } from "react";

export default function InterviewPage() {
  const { id } = useParams<{ id: string }>();
  const [app, setApp] = useState<Application | null>(null);
  const [splitPct, setSplitPct] = useState(40);
  const containerRef = useRef<HTMLDivElement>(null);

  const { sendQuestion } = useInterviewAPI(id);
  const addQuestion = useInterviewStore((s) => s.addQuestion);
  const connectionStatus = useInterviewStore((s) => s.connectionStatus);

  // Load application info for context display
  useEffect(() => {
    getApplication(id).then(setApp).catch(console.error);
  }, [id]);

  const handleQuestion = useCallback(
    (text: string) => {
      addQuestion(text);
      sendQuestion(text);
    },
    [addQuestion, sendQuestion]
  );

  const { isSupported, isListening, toggleListening } =
    useWebSpeechSTT(handleQuestion);

  const startDrag = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const container = containerRef.current;
    if (!container) return;

    const onMouseMove = (ev: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setSplitPct(Math.min(75, Math.max(20, pct)));
    };
    const onMouseUp = () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    document.body.style.cursor = "ew-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white overflow-hidden">
      {/* Header — extends TopBar with application context */}
      <div className="flex items-center border-b border-gray-200 dark:border-gray-800 shrink-0">
        <div className="flex-1">
          <TopBar />
        </div>
        {app && (
          <div className="flex items-center gap-2 px-4 border-l border-gray-200 dark:border-gray-800 shrink-0">
            <Link
              href={`/applications/${id}`}
              className="text-xs text-gray-500 hover:text-gray-900 dark:hover:text-gray-300 transition-colors"
            >
              ← {app.company}
            </Link>
            <span className="text-gray-300 dark:text-gray-700 text-xs">·</span>
            <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">{app.role}</span>
            {!app.job_description_text && (
              <Link
                href={`/applications/${id}`}
                className="ml-2 text-xs text-yellow-500 hover:text-yellow-400 transition-colors"
                title="Add a job description to get role-specific answers"
              >
                ⚠ Add JD
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Main panels */}
      <div ref={containerRef} className="flex flex-1 overflow-hidden min-h-0">
        <div style={{ flexBasis: `${splitPct}%`, flexShrink: 0 }} className="overflow-hidden">
          <QuestionPanel />
        </div>

        <div
          onMouseDown={startDrag}
          onDoubleClick={() => setSplitPct(40)}
          className="w-1 shrink-0 bg-gray-200 dark:bg-gray-800 hover:bg-blue-600/70 cursor-ew-resize transition-colors flex items-center justify-center group select-none"
          title="Drag to resize · Double-click to reset"
        >
          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-[3px]">
            <span className="w-0.5 h-0.5 rounded-full bg-blue-300 block" />
            <span className="w-0.5 h-0.5 rounded-full bg-blue-300 block" />
            <span className="w-0.5 h-0.5 rounded-full bg-blue-300 block" />
          </div>
        </div>

        <div className="flex-1 overflow-hidden min-w-0">
          <AnswerPanel />
        </div>
      </div>

      {/* Bottom bar */}
      <div className="flex items-center gap-6 px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shrink-0">
        <MicButton
          isListening={isListening}
          isSupported={isSupported}
          onToggle={toggleListening}
        />
        <ManualInput
          onSubmit={handleQuestion}
          disabled={connectionStatus !== "connected"}
        />
      </div>
    </div>
  );
}
