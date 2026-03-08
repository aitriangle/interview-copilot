"use client";

import { useCallback, useRef } from "react";
import { getToken } from "@/lib/auth";
import { useInterviewStore } from "@/stores/interview";
import type { HistoryEntry } from "@/types";

export function useInterviewAPI(applicationId?: string) {
    const abortControllerRef = useRef<AbortController | null>(null);

    const {
        setConnectionStatus,
        setIsStreaming,
        appendToken,
        setIntent,
        setError,
        resetAnswer,
        addHistoryEntry,
        setSelectedQuestion,
    } = useInterviewStore();

    const sendQuestion = useCallback(
        async (text: string) => {
            // 1. Setup
            if (abortControllerRef.current) abortControllerRef.current.abort();
            abortControllerRef.current = new AbortController();

            setConnectionStatus("connecting");
            setIsStreaming(true);
            resetAnswer();
            setSelectedQuestion(null);
            setError(null);

            const token = getToken();
            const provider = useInterviewStore.getState().provider;

            try {
                const response = await fetch("/api/interview", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    },
                    body: JSON.stringify({ text, provider, applicationId }),
                    signal: abortControllerRef.current.signal,
                });

                if (!response.ok) {
                    const err = await response.json().catch(() => ({ detail: "Request failed" }));
                    throw new Error(err.detail ?? "Unknown error");
                }

                setConnectionStatus("connected");

                // 2. Read stream
                const reader = response.body?.getReader();
                if (!reader) throw new Error("No response body");

                const decoder = new TextDecoder();
                let buffer = "";

                while (true) {
                    const { value, done } = await reader.read();
                    if (done) break;

                    buffer += decoder.decode(value, { stream: true });

                    // Process SSE-style data lines
                    const lines = buffer.split("\n\n");
                    buffer = lines.pop() || ""; // keep incomplete line in buffer

                    for (const line of lines) {
                        if (!line.startsWith("data: ")) continue;
                        const data = JSON.parse(line.slice(6));

                        switch (data.type) {
                            case "intent":
                                setIntent(data.intent);
                                break;
                            case "token":
                                appendToken(data.content);
                                break;
                            case "complete":
                                setIsStreaming(false);
                                // Save to history
                                const state = useInterviewStore.getState();
                                if (state.question && state.answer) {
                                    const entry: HistoryEntry = {
                                        question: state.question,
                                        answer: state.answer,
                                        intent: state.intent,
                                        provider: state.provider,
                                        created_at: new Date().toISOString(),
                                    };
                                    addHistoryEntry(entry);
                                }
                                break;
                        }
                    }
                }
            } catch (err: any) {
                if (err.name === "AbortError") return;
                setError(err.message);
                setIsStreaming(false);
                setConnectionStatus("error");
            }
        },
        [applicationId, setConnectionStatus, setIsStreaming, resetAnswer, setSelectedQuestion, setError, setIntent, appendToken, addHistoryEntry]
    );

    const cancel = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            setIsStreaming(false);
        }
    }, [setIsStreaming]);

    return { sendQuestion, cancel };
}
