import { create } from "zustand";
import type { AIProvider, ConnectionStatus, HistoryEntry, QuestionIntent } from "@/types";

interface InterviewState {
  // ── Data ───────────────────────────────────────────────────────
  question: string;
  questions: string[];
  answer: string;
  intent: QuestionIntent | null;
  interimTranscript: string;

  // ── Status ─────────────────────────────────────────────────────
  isStreaming: boolean;
  isListening: boolean;
  connectionStatus: ConnectionStatus;
  error: string | null;

  // ── AI Provider ────────────────────────────────────────────────
  provider: AIProvider;

  // ── Q&A History ────────────────────────────────────────────────
  history: HistoryEntry[];
  selectedQuestion: string | null;

  // ── Actions ────────────────────────────────────────────────────
  setQuestion: (question: string) => void;
  setQuestions: (questions: string[]) => void;
  addQuestion: (question: string) => void;
  setAnswer: (answer: string) => void;
  appendToken: (token: string) => void;
  setIntent: (intent: QuestionIntent) => void;
  setIsStreaming: (streaming: boolean) => void;
  setIsListening: (listening: boolean) => void;
  setInterimTranscript: (text: string) => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
  setError: (error: string | null) => void;
  resetAnswer: () => void;
  setProvider: (provider: AIProvider) => void;
  setHistory: (items: HistoryEntry[]) => void;
  addHistoryEntry: (entry: HistoryEntry) => void;
  removeHistoryEntry: (question: string) => void;
  setSelectedQuestion: (question: string | null) => void;
}

export const useInterviewStore = create<InterviewState>((set) => ({
  question: "",
  questions: [],
  answer: "",
  intent: null,
  interimTranscript: "",
  isStreaming: false,
  isListening: false,
  connectionStatus: "disconnected",
  error: null,
  provider: "claude",
  history: [],
  selectedQuestion: null,

  setQuestion: (question) => set({ question }),
  setQuestions: (questions) => set({ questions }),
  addQuestion: (question) =>
    set((s) => ({ questions: [...s.questions, question], question })),
  setAnswer: (answer) => set({ answer }),
  appendToken: (token) => set((s) => ({ answer: s.answer + token })),
  setIntent: (intent) => set({ intent }),
  setIsStreaming: (isStreaming) => set({ isStreaming }),
  setIsListening: (isListening) => set({ isListening }),
  setInterimTranscript: (interimTranscript) => set({ interimTranscript }),
  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),
  setError: (error) => set({ error }),
  resetAnswer: () =>
    set({ answer: "", intent: null, isStreaming: false, error: null }),
  setProvider: (provider) => set({ provider }),
  setHistory: (items) => set({ history: items }),
  addHistoryEntry: (entry) =>
    set((s) => ({ history: [entry, ...s.history] })),
  removeHistoryEntry: (question) =>
    set((s) => ({ history: s.history.filter((e) => e.question !== question) })),
  setSelectedQuestion: (selectedQuestion) => set({ selectedQuestion }),
}));
