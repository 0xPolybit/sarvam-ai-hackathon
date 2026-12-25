import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import type { LanguageCode } from "../content/languages";
import { translate, type AppLanguage } from "../content/ui";
import {
  coachHistoryLimit,
  coachMessageLimit,
  validCoachMessage,
  type CoachMessage,
} from "../lib/coach";
import { Pom } from "./Pom";
import "./coach.css";

export function Coach({
  home,
  target,
  language,
}: {
  home: LanguageCode;
  target: LanguageCode;
  language: AppLanguage;
}) {
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);
  const key = `parley-coach-${home}-${target}-${language}`;
  const [history, setHistory] = useState<CoachMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState("");
  const [failed, setFailed] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (Array.isArray(saved))
        setHistory(saved.filter(validCoachMessage).slice(-coachHistoryLimit));
    } catch {
      // An unreadable history can be replaced by the next conversation.
    }
    return () => request.current?.abort();
  }, [key]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = history.length || pending ? log.current.scrollHeight : 0;
  }, [history, pending, failed]);

  function save(messages: CoachMessage[]) {
    setHistory(messages);
    try {
      localStorage.setItem(key, JSON.stringify(messages));
    } catch {
      // The conversation still works when browser storage is unavailable.
    }
  }

  async function send() {
    const text = draft.trim();
    if (!text || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(text);
    setDraft("");
    setFailed(false);
    const message: CoachMessage = { role: "user", text };
    const messages = [...history, message].slice(-(coachHistoryLimit - 1));
    try {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ home, target, language, history: messages }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Coach unavailable");
      const { reply } = await response.json();
      if (!controller.signal.aborted) {
        const answer: CoachMessage = {
          role: "assistant",
          text:
            reply ??
            t(
              "I can help with everyday phrases, meanings, and translations for your Parley route.",
            ),
        };
        save([...messages, answer]);
      }
    } catch {
      if (!controller.signal.aborted) {
        setDraft(text);
        setFailed(true);
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending("");
    }
  }

  return (
    <section className="coach-page" aria-labelledby="coach-title">
      <div className="coach-title">
        <h1 id="coach-title">{t("Coach")}</h1>
        {history.length > 0 && (
          <button
            className="icon"
            aria-label={t("New chat")}
            title={t("New chat")}
            disabled={Boolean(pending)}
            onClick={() => {
              if (!confirm(t("Clear this chat?"))) return;
              save([]);
              setDraft("");
              setFailed(false);
            }}
          >
            <HugeiconsIcon icon={Add01Icon} strokeWidth={2.4} />
          </button>
        )}
      </div>

      <div className="coach-log" ref={log} role="log" aria-label={t("Coach")}>
        {!history.length && !pending && (
          <div className="coach-welcome">
            <Pom size={72} />
            <h2>{t("Ask about a phrase")}</h2>
            <p>
              {t(
                "Practise everyday phrases, ask what a word means, or translate something for your route.",
              )}
            </p>
            <div className="coach-suggestions">
              {(
                [
                  "Translate “How much is the fare?”",
                  "How do I greet a driver politely?",
                ] as const
              ).map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setDraft(t(prompt))}
                >
                  {t(prompt)}
                </button>
              ))}
            </div>
          </div>
        )}
        {history.map((message, index) => (
          <p
            key={index}
            className="coach-message"
            data-role={message.role}
            dir="auto"
          >
            {message.text}
          </p>
        ))}
        {pending && (
          <>
            <p className="coach-message" data-role="user" dir="auto">
              {pending}
            </p>
            <p className="coach-message" role="status">
              {t("Thinking…")}
            </p>
          </>
        )}
        {failed && (
          <p role="alert">
            {t("The coach is unavailable right now. Try again shortly.")}
          </p>
        )}
      </div>

      <form
        className="coach-composer"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <div>
          <textarea
            aria-label={t("Ask about a phrase")}
            placeholder={t("Ask about a phrase")}
            dir="auto"
            rows={2}
            maxLength={coachMessageLimit}
            value={draft}
            disabled={Boolean(pending)}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button
            className="coach-send"
            type="submit"
            aria-label={t("Send")}
            disabled={!draft.trim() || Boolean(pending)}
          >
            <HugeiconsIcon icon={ArrowUp01Icon} strokeWidth={2.4} />
          </button>
        </div>
        <p>
          {t(
            "Your recent chat stays in this browser. Messages are sent to Sarvam for replies.",
          )}
        </p>
      </form>
    </section>
  );
}
