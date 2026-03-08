"use client";

import { useCallback, useEffect, useRef } from "react";
import { config } from "@/lib/config";
import { getToken } from "@/lib/auth";
import { useInterviewStore } from "@/stores/interview";
import type { HistoryEntry, WSIncoming, WSOutgoing } from "@/types";

export function useWebSocket(applicationId?: string) {
  const wsRef = useRef<WebSocket | null>(null);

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

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    setConnectionStatus("connecting");
    const token = getToken();
    const params = new URLSearchParams();
    if (token) params.set("token", token);
    if (applicationId) params.set("application_id", applicationId);
    const wsUrl = params.toString()
      ? `${config.wsUrl}?${params.toString()}`
      : config.wsUrl;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnectionStatus("connected");
      setError(null);
    };

    ws.onclose = () => setConnectionStatus("disconnected");

    ws.onerror = () => {
      setConnectionStatus("error");
      setError("WebSocket connection failed");
    };

    ws.onmessage = (event: MessageEvent<string>) => {
      const msg: WSIncoming = JSON.parse(event.data);
      switch (msg.type) {
        case "thinking":
          setIsStreaming(true);
          resetAnswer();
          setSelectedQuestion(null); // clear selected so AnswerPanel shows streaming
          break;
        case "intent":
          if (msg.intent) setIntent(msg.intent);
          break;
        case "token":
          if (msg.content) appendToken(msg.content);
          break;
        case "complete": {
          setIsStreaming(false);
          // Save completed Q&A to local history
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
        case "error":
          setError(msg.message ?? "Unknown server error");
          setIsStreaming(false);
          break;
      }
    };
  }, [
    applicationId,
    setConnectionStatus,
    setIsStreaming,
    appendToken,
    setIntent,
    setError,
    resetAnswer,
    addHistoryEntry,
    setSelectedQuestion,
  ]);

  const disconnect = useCallback(() => {
    wsRef.current?.close();
  }, []);

  const sendQuestion = useCallback(
    (text: string) => {
      if (wsRef.current?.readyState !== WebSocket.OPEN) {
        setError("Not connected to server");
        return;
      }
      const provider = useInterviewStore.getState().provider;
      const msg: WSOutgoing = { type: "question", text, provider };
      wsRef.current.send(JSON.stringify(msg));
    },
    [setError]
  );

  const ping = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      const msg: WSOutgoing = { type: "ping" };
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  useEffect(() => {
    connect();
    return disconnect;
  }, [connect, disconnect]);

  return { connect, disconnect, sendQuestion, ping };
}
