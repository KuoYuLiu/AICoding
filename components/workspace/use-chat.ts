"use client";

import { useCallback, useRef, useState } from "react";
import type { ChatMessageView } from "@/lib/ai/chat-constants";
import type { ReviewLink } from "@/lib/self-study/reviews";
import type { KeyPoint } from "@/lib/self-study/key-points";
import type { ChatLanguage } from "@/lib/ai/chat-language";

export interface ChatState {
  messages: ChatMessageView[];
  stage: number;
  /** Self-study key point check; null before the list or outside self-study. */
  keyPoints: KeyPoint[] | null;
  sending: boolean;
  error: string | null;
}

/** Chat with the AI assistant. The student's message shows at once; the reply follows. */
export function useChat(
  attemptId: string,
  initial: { messages: ChatMessageView[]; stage: number; keyPoints?: KeyPoint[] | null },
  onReview?: (review: ReviewLink) => void,
  /** Sent with each message, so a switch made just before sending already applies. */
  language: ChatLanguage = "zh",
) {
  const [state, setState] = useState<ChatState>({ ...initial, keyPoints: initial.keyPoints ?? null, sending: false, error: null });
  const busy = useRef(false);

  const send = useCallback(
    async (raw: string): Promise<boolean> => {
      const message = raw.trim();
      if (!message || busy.current) return false;
      busy.current = true;
      const pending: ChatMessageView = { id: `pending-${Date.now()}`, role: "student", content: message, createdAt: new Date().toISOString() };
      setState((current) => ({ ...current, messages: [...current.messages, pending], sending: true, error: null }));

      try {
        const response = await fetch(`/api/attempts/${attemptId}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message, language }),
        });
        const data = (await response.json().catch(() => ({}))) as { reply?: ChatMessageView; stage?: number; error?: string; review?: ReviewLink; keyPoints?: KeyPoint[] | null };
        if (!response.ok || !data.reply) {
          // A message the server refused before saving (rate limit, too long) is taken back so it can be resent.
          const saved = response.status >= 500;
          setState((current) => ({
            ...current,
            messages: saved ? current.messages : current.messages.filter((item) => item.id !== pending.id),
            sending: false,
            error: data.error ?? "AI 助理暫時無法回應，請稍後再試一次。",
          }));
          return saved;
        }
        const reply = data.reply;
        setState((current) => ({
          messages: [...current.messages, reply],
          stage: data.stage ?? current.stage,
          keyPoints: data.keyPoints !== undefined ? data.keyPoints : current.keyPoints,
          sending: false,
          error: null,
        }));
        if (data.review) onReview?.(data.review);
        return true;
      } catch {
        setState((current) => ({
          ...current,
          messages: current.messages.filter((item) => item.id !== pending.id),
          sending: false,
          error: "連線中斷，請檢查網路後再試一次。",
        }));
        return false;
      } finally {
        busy.current = false;
      }
    },
    [attemptId, onReview, language],
  );

  /** Adds a message the server created on its own (the reflection opener). */
  const append = useCallback((message: ChatMessageView, stage: number) => {
    setState((current) =>
      current.messages.some((item) => item.id === message.id) ? current : { ...current, messages: [...current.messages, message], stage },
    );
  }, []);

  const dismissError = useCallback(() => setState((current) => ({ ...current, error: null })), []);

  return { state, send, append, dismissError };
}
