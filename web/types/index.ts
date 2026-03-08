// ── AI provider ───────────────────────────────────────────────────────────────

export type AIProvider = "claude" | "openai";

// ── Question intent ───────────────────────────────────────────────────────────

export type QuestionIntent =
  | "behavioral"
  | "technical"
  | "system_design"
  | "hr"
  | "unknown";

// ── WebSocket protocol ────────────────────────────────────────────────────────

export interface WSIncoming {
  type: "token" | "complete" | "error" | "pong" | "thinking" | "intent";
  content?: string;
  message?: string;
  intent?: QuestionIntent;
}

export interface WSOutgoing {
  type: "question" | "ping";
  text?: string;
  provider?: AIProvider;
}

// ── Q&A history ───────────────────────────────────────────────────────────────

export interface HistoryEntry {
  id?: string;
  question: string;
  answer: string;
  intent: QuestionIntent | null;
  provider: AIProvider;
  created_at: string;
}

// ── UI state ──────────────────────────────────────────────────────────────────

export type ConnectionStatus = "disconnected" | "connecting" | "connected" | "error";
