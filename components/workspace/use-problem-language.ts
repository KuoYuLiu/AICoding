import { useCallback, useEffect, useState } from "react";
import type { ChatLanguage, ForeignChatLanguage } from "@/lib/ai/chat-language";
import type { ProblemText } from "@/lib/problems/translation-check";

export type Translations = Partial<Record<ForeignChatLanguage, ProblemText>>;

export interface ProblemReading {
  language: ChatLanguage;
  choose: (language: ChatLanguage) => void;
  /** The version in `language`; null while it is being written, when it failed, and in Chinese. */
  translation: ProblemText | null;
  failed: boolean;
  retry: () => void;
}

/**
 * The language the problem is read in. It follows the assistant's language until the student picks one
 * here; the pick is saved on the account. A version not written yet is asked for once.
 */
export function useProblemLanguage(attemptId: string, chatLanguage: ChatLanguage, saved: ChatLanguage | null, initial: Translations): ProblemReading {
  const [chosen, setChosen] = useState(saved);
  const [versions, setVersions] = useState(initial);
  const [failed, setFailed] = useState<Partial<Record<ForeignChatLanguage, true>>>({});
  const language = chosen ?? chatLanguage;
  const translation = language === "zh" ? null : (versions[language] ?? null);
  const hasFailed = language !== "zh" && Boolean(failed[language]);

  useEffect(() => {
    if (language === "zh" || translation || hasFailed) return;
    let cancelled = false;
    fetch(`/api/attempts/${attemptId}/translation`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ language }) })
      .then(async (response) => {
        if (!response.ok) throw new Error(String(response.status));
        const version = (await response.json()) as ProblemText;
        if (!cancelled) setVersions((current) => ({ ...current, [language]: version }));
      })
      .catch(() => {
        if (!cancelled) setFailed((current) => ({ ...current, [language]: true }));
      });
    return () => {
      cancelled = true;
    };
  }, [attemptId, language, translation, hasFailed]);

  const choose = useCallback((next: ChatLanguage) => {
    setChosen(next);
    void fetch("/api/me/problem-language", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ language: next }) }).catch(() => undefined);
  }, []);
  const retry = useCallback(() => setFailed({}), []);

  return { language, choose, translation, failed: hasFailed, retry };
}
