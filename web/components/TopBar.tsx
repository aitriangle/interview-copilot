"use client";

import { useEffect, useState } from "react";
import { useInterviewStore } from "@/stores/interview";
import { ProviderSelect } from "@/components/ProviderSelect";
import { AdminDrawer } from "@/components/AdminDrawer";
import type { ConnectionStatus } from "@/types";

function StatusDot({ status }: { status: ConnectionStatus }) {
  const colorMap: Record<ConnectionStatus, string> = {
    connected: "bg-green-500",
    connecting: "bg-yellow-500 animate-pulse",
    disconnected: "bg-gray-500",
    error: "bg-red-500",
  };
  const labelMap: Record<ConnectionStatus, string> = {
    connected: "Connected",
    connecting: "Connecting...",
    disconnected: "Disconnected",
    error: "Connection Error",
  };

  return (
    <div className="flex items-center gap-2">
      <span className={`w-2.5 h-2.5 rounded-full ${colorMap[status]}`} />
      <span className="text-sm text-gray-500 dark:text-gray-400">{labelMap[status]}</span>
    </div>
  );
}

function SessionTimer() {
  const [elapsed, setElapsed] = useState(0);
  const connectionStatus = useInterviewStore((s) => s.connectionStatus);

  useEffect(() => {
    if (connectionStatus !== "connected") return;
    const interval = setInterval(() => setElapsed((n) => n + 1), 1000);
    return () => clearInterval(interval);
  }, [connectionStatus]);

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  return (
    <span className="font-mono text-sm text-gray-500 dark:text-gray-400 tabular-nums" suppressHydrationWarning>
      {mm}:{ss}
    </span>
  );
}

export function TopBar() {
  const connectionStatus = useInterviewStore((s) => s.connectionStatus);
  const error = useInterviewStore((s) => s.error);
  const [adminOpen, setAdminOpen] = useState(false);

  return (
    <>
      <header className="flex items-center justify-between px-6 py-3 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shrink-0">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white tracking-tight">
          AI Interview Assistant
        </h1>
        <div className="flex items-center gap-6">
          {error && (
            <span className="text-xs text-red-500 dark:text-red-400 max-w-xs truncate">{error}</span>
          )}
          <ProviderSelect />
          <StatusDot status={connectionStatus} />
          <SessionTimer />
          <button
            onClick={() => setAdminOpen(true)}
            className="text-gray-500 hover:text-gray-900 dark:hover:text-gray-300 transition-colors p-1 rounded"
            title="Admin — Upload CV"
            aria-label="Open admin panel"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.75}
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.75}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </button>
        </div>
      </header>

      <AdminDrawer isOpen={adminOpen} onClose={() => setAdminOpen(false)} />
    </>
  );
}
