"use client";

import { useCallback, useEffect } from "react";
import { X } from "lucide-react";
import { useInterviewStore } from "@/stores/interview";
import { config } from "@/lib/config";
import type { HistoryEntry } from "@/types";

export function QuestionPanel() {
  const questions = useInterviewStore((s) => s.questions);
  const interimTranscript = useInterviewStore((s) => s.interimTranscript);
  const history = useInterviewStore((s) => s.history);
  const selectedQuestion = useInterviewStore((s) => s.selectedQuestion);
  const setHistory = useInterviewStore((s) => s.setHistory);
  const setQuestions = useInterviewStore((s) => s.setQuestions);
  const setSelectedQuestion = useInterviewStore((s) => s.setSelectedQuestion);
  const removeHistoryEntry = useInterviewStore((s) => s.removeHistoryEntry);

  // Load persisted history from backend on mount and hydrate question list
  useEffect(() => {
    fetch(`${config.apiUrl}/history`)
      .then((r) => r.json())
      .then((data: HistoryEntry[]) => {
        setHistory(data);
        if (data.length > 0) {
          // data is newest-first; reverse so newest is last (panel reverses for display)
          setQuestions(data.map((e) => e.question).reverse());
        }
      })
      .catch(() => {
        // history unavailable — silently ignore
      });
  }, [setHistory, setQuestions]);

  const getHistoryEntry = (q: string) => history.find((h) => h.question === q) ?? null;
  const hasHistoryEntry = (q: string) => getHistoryEntry(q) !== null;

  const handleRemove = useCallback(
    async (e: React.MouseEvent, question: string) => {
      e.stopPropagation();
      const entry = history.find((h) => h.question === question);
      if (entry?.id) {
        try {
          await fetch(`${config.apiUrl}/history/${entry.id}`, { method: "DELETE" });
        } catch {
          // best-effort — still remove from local state
        }
      }
      removeHistoryEntry(question);
      if (selectedQuestion === question) setSelectedQuestion(null);
    },
    [history, removeHistoryEntry, selectedQuestion, setSelectedQuestion]
  );

  return (
    <div className="flex flex-col h-full p-4 overflow-hidden">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-4 shrink-0">
        Question
      </h2>

      {/* Live interim transcription */}
      {interimTranscript && (
        <div className="mb-3 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 bg-gray-100/60 dark:bg-gray-900/60 p-3 shrink-0">
          <p className="text-sm text-gray-500 dark:text-gray-400 italic leading-relaxed">
            {interimTranscript}
            <span className="inline-block w-0.5 h-3.5 bg-blue-400 animate-pulse ml-1 align-middle rounded-sm" />
          </p>
        </div>
      )}

      {/* Question history (newest first) */}
      <div className="flex flex-col gap-3 overflow-y-auto flex-1 pr-1">
        {questions.length === 0 && !interimTranscript ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-gray-400 dark:text-gray-600 text-center leading-relaxed">
              Questions will appear here as they&apos;re recognized or submitted
            </p>
          </div>
        ) : (
          [...questions]
            .reverse()
            .map((q, reversedIndex) => {
              const originalIndex = questions.length - 1 - reversedIndex;
              const isSelected = selectedQuestion === q;
              const isCached = hasHistoryEntry(q);

              return (
                <div
                  key={originalIndex}
                  onClick={() => setSelectedQuestion(isSelected ? null : q)}
                  className={`rounded-lg bg-gray-100 dark:bg-gray-800 border p-3 shrink-0 cursor-pointer transition-colors hover:border-gray-400 dark:hover:border-gray-500 ${
                    isSelected ? "border-blue-500" : "border-gray-200 dark:border-gray-700"
                  }`}
                >
                  <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">{q}</p>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      Q{originalIndex + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      {isCached && (
                        <span className="text-xs text-yellow-500" title="Cached answer available">
                          ⚡ cached
                        </span>
                      )}
                      {isCached && (
                        <button
                          onClick={(e) => handleRemove(e, q)}
                          className="text-gray-400 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                          title="Remove from cache"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
        )}
      </div>
    </div>
  );
}
