"use client";

import { useCallback, useState, type ReactNode } from "react";
import { Copy, Check } from "lucide-react";
import { useInterviewStore } from "@/stores/interview";
import type { QuestionIntent } from "@/types";

const INTENT_LABELS: Record<QuestionIntent, string> = {
  behavioral: "Behavioral",
  technical: "Technical",
  system_design: "System Design",
  hr: "HR",
  unknown: "General",
};

const INTENT_COLORS: Record<QuestionIntent, string> = {
  behavioral: "bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-800",
  technical: "bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-800",
  system_design: "bg-orange-100 dark:bg-orange-900/60 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-800",
  hr: "bg-green-100 dark:bg-green-900/60 text-green-700 dark:text-green-300 border-green-300 dark:border-green-800",
  unknown: "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-700",
};

const MIN_FONT = 11;
const MAX_FONT = 22;

function IntentBadge({ intent }: { intent: QuestionIntent }) {
  return (
    <span
      className={`text-xs px-2 py-0.5 rounded-full font-medium border ${INTENT_COLORS[intent]}`}
    >
      {INTENT_LABELS[intent]}
    </span>
  );
}

// ── Simple inline markdown renderer ──────────────────────────────────────────
// All size classes use `em` units so they scale with the container font-size.

function renderInline(text: string, keyPrefix: string): ReactNode {
  const parts: ReactNode[] = [];
  const regex = /(\*\*(.+?)\*\*|`([^`]+)`|==(.+?)==)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    if (match[0].startsWith("**")) {
      parts.push(
        <strong key={`${keyPrefix}-b${i++}`} className="text-gray-900 dark:text-white font-semibold">
          {match[2]}
        </strong>
      );
    } else if (match[0].startsWith("`")) {
      parts.push(
        <code
          key={`${keyPrefix}-c${i++}`}
          className="bg-gray-200 dark:bg-gray-700 text-green-700 dark:text-green-400 text-[0.85em] px-1 py-0.5 rounded font-mono"
        >
          {match[3]}
        </code>
      );
    } else {
      // ==highlighted term==
      parts.push(
        <mark
          key={`${keyPrefix}-h${i++}`}
          className="bg-amber-200/60 dark:bg-amber-400/20 text-amber-700 dark:text-amber-300 px-0.5 rounded-sm not-italic"
        >
          {match[4]}
        </mark>
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length === 1 ? parts[0] : <>{parts}</>;
}

function renderMarkdown(text: string): ReactNode[] {
  const lines = text.split("\n");
  const nodes: ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (key: string) => {
    if (listBuffer.length === 0) return;
    nodes.push(
      <ul key={key} className="list-disc list-inside space-y-1 my-1">
        {listBuffer.map((item, i) => (
          <li key={i} className="text-gray-600 dark:text-gray-300 leading-relaxed">
            {renderInline(item, `li-${key}-${i}`)}
          </li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((line, i) => {
    const key = String(i);

    if (line.startsWith("## ")) {
      flushList(`fl-${i}`);
      nodes.push(
        <h2
          key={key}
          className="text-[1.1em] font-semibold text-gray-900 dark:text-white mt-5 mb-1.5 first:mt-0 border-b border-gray-200 dark:border-gray-800 pb-1"
        >
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      flushList(`fl-${i}`);
      nodes.push(
        <h3 key={key} className="font-semibold text-gray-700 dark:text-gray-200 mt-3 mb-1">
          {line.slice(4)}
        </h3>
      );
    } else if (line.match(/^[-*]\s/)) {
      listBuffer.push(line.slice(2));
    } else if (line.trim() === "") {
      flushList(`fl-${i}`);
      nodes.push(<div key={key} className="h-1.5" />);
    } else {
      flushList(`fl-${i}`);
      nodes.push(
        <p key={key} className="text-gray-600 dark:text-gray-300 leading-relaxed">
          {renderInline(line, key)}
        </p>
      );
    }
  });

  flushList("fl-end");
  return nodes;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function AnswerPanel() {
  const answer = useInterviewStore((s) => s.answer);
  const isStreaming = useInterviewStore((s) => s.isStreaming);
  const intent = useInterviewStore((s) => s.intent);
  const history = useInterviewStore((s) => s.history);
  const selectedQuestion = useInterviewStore((s) => s.selectedQuestion);
  const [copied, setCopied] = useState(false);
  const [fontSize, setFontSize] = useState(14);

  // If a question card is selected and has a history entry, display it
  const historyEntry = selectedQuestion
    ? (history.find((h) => h.question === selectedQuestion) ?? null)
    : null;

  const displayAnswer = historyEntry?.answer ?? answer;
  const displayIntent = (historyEntry?.intent ?? intent) as QuestionIntent | null;
  const isFromCache = historyEntry !== null;

  const handleCopy = useCallback(() => {
    if (!displayAnswer) return;
    navigator.clipboard.writeText(displayAnswer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [displayAnswer]);

  return (
    <div className="flex flex-col h-full p-4 overflow-hidden">
      {/* Header row */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500">
            Answer
          </h2>
          {displayIntent && <IntentBadge intent={displayIntent} />}
          {isFromCache && (
            <span className="text-xs text-yellow-500">⚡ from cache</span>
          )}
          {!isFromCache && isStreaming && (
            <span className="text-xs text-blue-500 dark:text-blue-400 animate-pulse">
              Generating...
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Font size controls */}
          <div className="flex items-center gap-0.5 border border-gray-200 dark:border-gray-800 rounded-md overflow-hidden">
            <button
              onClick={() => setFontSize((s) => Math.max(MIN_FONT, s - 1))}
              disabled={fontSize <= MIN_FONT}
              className="px-2 py-1 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 transition-colors text-xs leading-none select-none"
              title="Decrease font size"
            >
              A−
            </button>
            <span className="text-[10px] text-gray-400 dark:text-gray-600 w-6 text-center tabular-nums select-none">
              {fontSize}
            </span>
            <button
              onClick={() => setFontSize((s) => Math.min(MAX_FONT, s + 1))}
              disabled={fontSize >= MAX_FONT}
              className="px-2 py-1 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 transition-colors text-xs leading-none select-none"
              title="Increase font size"
            >
              A+
            </button>
          </div>

          {/* Copy button */}
          {displayAnswer && (
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors px-2.5 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
            >
              {copied ? (
                <>
                  <Check size={13} className="text-green-500 dark:text-green-400" />
                  <span className="text-green-500 dark:text-green-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy size={13} />
                  Copy
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Answer content — font-size set here so all em-based children scale */}
      <div
        className="flex-1 overflow-y-auto pr-1"
        style={{ fontSize: `${fontSize}px` }}
      >
        {!displayAnswer && !isStreaming ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-gray-400 dark:text-gray-600 text-center leading-relaxed">
              AI answer will stream here after you ask a question
            </p>
          </div>
        ) : (
          <div className="space-y-0.5">
            {renderMarkdown(displayAnswer)}
            {!isFromCache && isStreaming && (
              <span className="inline-block w-1.5 h-4 bg-blue-500 dark:bg-blue-400 animate-pulse ml-0.5 rounded-sm align-middle" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
