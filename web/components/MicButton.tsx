"use client";

import { Mic, MicOff } from "lucide-react";

interface MicButtonProps {
  isListening: boolean;
  isSupported: boolean;
  onToggle: () => void;
}

export function MicButton({ isListening, isSupported, onToggle }: MicButtonProps) {
  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <button
        onClick={onToggle}
        disabled={!isSupported}
        title={
          !isSupported
            ? "Speech recognition requires Chrome or Edge"
            : isListening
            ? "Stop listening"
            : "Start listening"
        }
        className={[
          "relative w-16 h-16 rounded-full flex items-center justify-center",
          "transition-all duration-200",
          "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-950",
          isListening
            ? "bg-red-600 hover:bg-red-700 focus:ring-red-500 shadow-lg shadow-red-900/40"
            : "bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 focus:ring-gray-500",
          !isSupported ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
        ].join(" ")}
      >
        {/* Ping animation when listening */}
        {isListening && (
          <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-25" />
        )}

        {isListening ? (
          <MicOff size={24} className="text-white relative z-10" />
        ) : (
          <Mic size={24} className="text-gray-700 dark:text-white relative z-10" />
        )}
      </button>

      <span className="text-xs text-gray-500 dark:text-gray-400 text-center leading-tight">
        {!isSupported
          ? "Not supported"
          : isListening
          ? "Listening..."
          : "Click to start listening"}
      </span>
    </div>
  );
}
