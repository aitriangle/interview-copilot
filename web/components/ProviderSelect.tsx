"use client";

import { useInterviewStore } from "@/stores/interview";
import type { AIProvider } from "@/types";

const providers: { value: AIProvider; label: string }[] = [
  { value: "claude", label: "Claude" },
  { value: "openai", label: "OpenAI" },
];

export function ProviderSelect() {
  const provider = useInterviewStore((s) => s.provider);
  const setProvider = useInterviewStore((s) => s.setProvider);
  const isStreaming = useInterviewStore((s) => s.isStreaming);

  return (
    <select
      value={provider}
      onChange={(e) => setProvider(e.target.value as AIProvider)}
      disabled={isStreaming}
      className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm border border-gray-300 dark:border-gray-700 rounded px-2 py-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-1 focus:ring-gray-500"
    >
      {providers.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}
