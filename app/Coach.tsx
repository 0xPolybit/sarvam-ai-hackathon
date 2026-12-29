import { speechUrl, releaseSpeech } from "./readAlong";
import { addRevisits, readRevisits } from "../lib/revisit";
import { isSuggestion } from "../lib/street";
import { browserStorage } from "../lib/browserStorage";
import { dailyLimitMessage, hitDailyLimit } from "../lib/dailyLimit";
import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  Loading03Icon,
  VolumeUpIcon,
} from "@hugeicons/core-free-icons";
import type { LanguageCode } from "../content/languages";
import { translate, type AppLanguage } from "../content/ui";
import {
  coachHistoryLimit,
  coachMessageLimit,
  validCoachMessage,
  validCoachReply,
  type CoachMessage,
  type CoachReply,
  type CoachWord,
} from "../lib/coach";
import { CoachPhoto } from "./CoachPhoto";
import { CoachDictation } from "./CoachDictation";
import City from "./City";
import { Pom } from "./Pom";

type Segment = { text?: string; word?: CoachWord };

function segmentsFor(text: string, words: CoachWord[]): Segment[] {
  const usable = words
    .filter((word) => word.text && text.includes(word.text))
    .sort((a, b) => b.text.length - a.text.length);
  if (!usable.length) return [{ text }];
  const pattern = new RegExp(
    `(${usable
      .map((word) => word.text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|")})`,
    "g",
  );
  const byText = new Map(usable.map((word) => [word.text, word]));
  return text
    .split(pattern)
    .filter(Boolean)
    .map((part) =>
      byText.has(part) ? { word: byText.get(part) } : { text: part },
    );
}

function SpeakButton({
  text,
  language,
  loading,
  onPlay,
  label,
}: {
  text: string;
  language: string;
  loading: boolean;
  onPlay: (text: string, language: string) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className="listen coach-listen"
      data-loading={loading}
      aria-label={label}
      disabled={loading}
      onClick={(event) => {
        event.stopPropagation();
        onPlay(text, language);
      }}
    >
      <HugeiconsIcon
        icon={loading ? Loading03Icon : VolumeUpIcon}
        size={20}
        strokeWidth={2.2}
      />
    </button>
  );
}

export function Coach({
  home,
  target,
  language,
  routeKey,
  sound,
  say,
}: {
  home: LanguageCode;
  target: LanguageCode;
  language: AppLanguage;
  routeKey: string;
  sound: boolean;
  say: (src: string) => void;
}) {
  const t = (key: Parameters<typeof translate>[1], values?: Parameters<typeof translate>[2]) =>
    translate(language, key, values);
  const key = `parley-coach-${home}-${target}-${language}`;
  const [history, setHistory] = useState<CoachMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState("");
  const [failed, setFailed] = useState<false | "daily" | "error">(false);
  const [loadingAudio, setLoadingAudio] = useState("");
  const composer = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  const audioUrls = useRef(new Map<string, string>());
  const alive = useRef(true);

  useEffect(() => {
    try {
      const saved = JSON.parse(browserStorage.getItem(key) ?? "[]");
      if (Array.isArray(saved))
        setHistory(saved.filter(validCoachMessage).slice(-coachHistoryLimit));
    } catch {
      // An unreadable history can be replaced by the next conversation.
    }
    return () => request.current?.abort();
  }, [key]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      for (const url of audioUrls.current.values()) releaseSpeech(url);
      audioUrls.current.clear();
    };
  }, []);

  useEffect(() => {
    if (log.current)
      log.current.scrollTop =
        history.length || pending ? log.current.scrollHeight : 0;
  }, [history, pending, failed]);

  function save(messages: CoachMessage[]) {
    setHistory(messages);
    try {
      browserStorage.setItem(key, JSON.stringify(messages));
    } catch {
      // The conversation still works when browser storage is unavailable.
    }
  }

  async function playText(text: string, lang: string) {
    const audioKey = lang + "\u0000" + text;
    const cached = audioUrls.current.get(audioKey);
    if (cached) {
      say(cached);
      return;
    }
    if (loadingAudio) return;
    setLoadingAudio(audioKey);
    try {
      const response = await fetch("/api/speak", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, language: lang }),
        signal: AbortSignal.timeout(12_000),
      });
      if (!response.ok) throw new Error("Speech unavailable");
      const blob = await response.blob();
      if (!alive.current) return;
      const url = speechUrl(blob, text);
      audioUrls.current.set(audioKey, url);
      say(url);
    } catch {
      // Leave the button ready to retry.
    } finally {
      if (alive.current) setLoadingAudio("");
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
    let daily = false;
    const message: CoachMessage = { role: "user", text };
    const messages = [...history, message].slice(-(coachHistoryLimit - 1));
    try {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ home, target, language, history: messages }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(60_000)]),
      });
      daily = await hitDailyLimit(response);
      if (!response.ok) throw new Error("Coach unavailable");
      const { reply } = await response.json();
      if (!controller.signal.aborted) {
        const answer: CoachMessage = validCoachReply(reply)
          ? { role: "assistant", text: "gloss" in reply ? reply.text + " — " + reply.gloss : reply.text, reply }
          : {
              role: "assistant",
              text:
                typeof reply === "string" && reply.trim()
                  ? reply
                  : t(
                      "I can help with everyday phrases, meanings, and translations for your Parley route.",
                    ),
            };
        save([...messages, answer]);
      }
    } catch {
      if (!controller.signal.aborted) {
        setDraft(text);
        setFailed(daily ? "daily" : "error");
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending("");
    }
  }

  function speakButton(text: string, lang: string) {
    const audioKey = lang + "\u0000" + text;
    return (
      <SpeakButton
        text={text}
        language={lang}
        loading={loadingAudio === audioKey}
        onPlay={playText}
        label={t("Listen") + ": " + text}
      />
    );
  }

  const [saved, setSaved] = useState(() => readRevisits(routeKey));

  function renderReply(reply: CoachReply) {
    if (reply.kind !== "answer") {
      const item = { phrase: reply.text, roman: reply.pronunciation,
        meaning: "gloss" in reply ? reply.gloss : "" };
      const alreadySaved = saved.some(entry => entry.phrase === item.phrase);
      return (
        <div className="coach-translation" data-kind={reply.kind}>
          <div className="coach-translation-head">
            <strong data-spoken={reply.text} lang={reply.language} dir="auto">
              {reply.text}
            </strong>
            {speakButton(reply.text, reply.language)}
          </div>
          {reply.pronunciation && (
            <p data-spoken={reply.text} className="coach-pronunciation" lang={language} dir="auto">
              {reply.pronunciation}
            </p>
          )}
          {reply.language === target && isSuggestion(item) &&
            <button className="link" disabled={alreadySaved}
              onClick={() => setSaved(addRevisits(routeKey, [item]))}>
              {t(alreadySaved ? "Saved for revision" : "Save phrase")}
            </button>}
          {"gloss" in reply && (
            <p className="coach-gloss" lang={language} dir="auto">{reply.gloss}</p>
          )}
        </div>
      );
    }
    return (
      <p className="coach-explanation" dir="auto">
        {segmentsFor(reply.text, reply.words).map((segment, index) =>
          segment.word ? (
            <span className="coach-word" key={index}>
              <b lang={target} dir="auto">
                {segment.word.text}
              </b>
              {segment.word.pronunciation && (
                <span
                  className="coach-word-pronunciation"
                  lang={language}
                  dir="auto"
                >
                  {segment.word.pronunciation}
                </span>
              )}
              {speakButton(segment.word.text, target)}
            </span>
          ) : (
            <span key={index}>{segment.text}</span>
          ),
        )}
      </p>
    );
  }

  return (
    <section className="coach-page" aria-labelledby="coach-title">
      <div className="coach-title">
        <h1 id="coach-title">{t("Coach")}</h1>
        <div className="coach-title-actions">
          <CoachPhoto
            t={t}
            disabled={Boolean(pending)}
            {...{ target, language, routeKey, sound, say }}
            onAsk={(text) => {
              setDraft(text);
              setFailed(false);
              composer.current?.focus();
            }}
          />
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
      </div>

      <div className="coach-log" ref={log} role="log" aria-label={t("Coach")}>
        {!history.length && !pending && (
          <div className="coach-welcome">
            <div className="coach-sky">
              <City code={target} />
              <Pom size={86} mood="happy" />
            </div>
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
                  onClick={() => {
                    setDraft(t(prompt));
                    composer.current?.focus();
                  }}
                >
                  <span>{t(prompt)}</span>
                  <HugeiconsIcon className="mirror" icon={ArrowRight01Icon} size={20} strokeWidth={2} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )}
        {history.map((message, index) =>
          message.role === "assistant" && message.reply ? (
            <div
              key={index}
              className="coach-message coach-answer"
              data-role="assistant"
            >
              {renderReply(message.reply)}
            </div>
          ) : (
            <p
              key={index}
              className="coach-message"
              data-role={message.role}
              dir="auto"
            >
              {message.text}
            </p>
          ),
        )}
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
            {t(failed === "daily" ? dailyLimitMessage : "The coach is unavailable right now. Try again shortly.")}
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
            ref={composer}
            aria-label={t("Ask about a phrase")}
            enterKeyHint="send"
            onKeyDown={event => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                if (draft.trim() && !pending) event.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder={t("Ask about a phrase")}
            dir="auto"
            rows={2}
            maxLength={coachMessageLimit}
            value={draft}
            disabled={Boolean(pending)}
            onChange={(event) => setDraft(event.target.value)}
          />
          <CoachDictation
            t={t}
            disabled={Boolean(pending)}
            onUse={(text) => {
              const next = [draft.trimEnd(), text].filter(Boolean).join("\n");
              if (next.length > coachMessageLimit) return false;
              setDraft(next);
              setFailed(false);
              requestAnimationFrame(() => composer.current?.focus());
              return true;
            }}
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
      </form>
    </section>
  );
}
