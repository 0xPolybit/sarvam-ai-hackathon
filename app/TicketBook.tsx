import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import type { AppLanguage, translate } from "../content/ui";
import { isCloseAnswer, matchesAnswer, matchesSpeech } from "../lib/learning";
import type { SoundEffect } from "../lib/useParley";
import { phraseAudio } from "../lib/audio";
import { Listen } from "./Listen";
import { isSituation, practiceMode, type Situation } from "../lib/situation";
import { SituationPractice } from "./SituationPractice";
import { VoiceAnswer } from "./VoiceAnswer";

type Phrase = Parameters<typeof matchesSpeech>[1] & { recall: string };

export function TicketBook({
  earned,
  phrases,
  language,
  recallLanguage,
  appLanguage,
  t,
  ticket,
  play,
  say,
}: {
  earned: number[];
  phrases: Phrase[];
  language: string;
  recallLanguage: string;
  appLanguage: AppLanguage;
  t: (
    message: Parameters<typeof translate>[1],
    values?: Parameters<typeof translate>[2],
  ) => string;
  ticket: (index: number, action: ReactNode) => ReactNode;
  play: (effect: SoundEffect) => void;
  say: (src: string, afterCurrent?: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const summary = useRef<HTMLHeadingElement>(null);
  const [detail, setDetail] = useState<number | null>(null);
  const [situation, setSituation] = useState<Situation | "loading" | null>(null);
  const [sceneFailed, setSceneFailed] = useState(false);
  const sceneRequest = useRef<AbortController | null>(null);
  useEffect(() => () => sceneRequest.current?.abort(), []);
  const [quiz, setQuiz] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  const [nearMiss, setNearMiss] = useState(false);
  const [score, setScore] = useState(0);
  const count = Math.min(4, earned.length);
  const question = phrases[quiz[index]];
  const finished = index === quiz.length;

  async function start() {
    const pool = [...earned];
    const sample = Array.from(
      { length: count },
      () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
    );
    const mode = practiceMode(Math.random());
    flushSync(() => {
      setDetail(null);
      setSceneFailed(false);
      setSituation(mode === "situation" ? "loading" : null);
      setQuiz(sample);
      setIndex(0);
      setAnswer("");
      setResult(null);
      setNearMiss(false);
      setScore(0);
    });
    dialog.current?.showModal();
    if (mode === "words") {
      input.current?.focus();
      return;
    }
    const controller = new AbortController();
    sceneRequest.current = controller;
    try {
      const phrase = phrases[sample[0]];
      const response = await fetch("/api/situation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "start", target: language, language: appLanguage, phrase: phrase.native, meaning: phrase.recall }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)]),
      });
      if (!response.ok) throw new Error("Situation unavailable");
      const { situation: next } = await response.json();
      if (!isSituation(next)) throw new Error("Invalid situation");
      if (!controller.signal.aborted) setSituation(next);
    } catch {
      if (!controller.signal.aborted) {
        setSituation(null);
        setSceneFailed(true);
      }
    } finally {
      if (sceneRequest.current === controller) sceneRequest.current = null;
    }
  }

  function check(correct: boolean, near = false) {
    play(correct ? "correct" : "retry");
    flushSync(() => {
      setResult(correct);
      setNearMiss(near);
      if (correct) setScore(score + 1);
    });
    next.current?.focus();
  }

  const resultPhrase =
    detail === null && result !== null ? question.native : null;
  useEffect(() => {
    if (!resultPhrase) return;
    const src = phraseAudio(language, resultPhrase);
    if (src) say(src, true);
  }, [resultPhrase, index, language, say]);

  const close = (
    <button
      className="icon"
      aria-label={t("Close")}
      onClick={() => dialog.current?.close()}
    >
      <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2.4} />
    </button>
  );

  return (
    <>
      <section className="ticket-revise" aria-labelledby="revise-heading">
        <div>
          <h2 id="revise-heading">{t("Revise")}</h2>
          <p>{t("Review phrases or try a short roleplay.")}</p>
        </div>
        <button className="key primary" onClick={start}>
          {t("Start practice")}
        </button>
      </section>
      <div className="ticket-grid">
        {earned.map((n) => (
          <button
            className="ticket-mini"
            key={n}
            lang={language}
            onClick={() => {
              flushSync(() => setDetail(n));
              dialog.current?.showModal();
              const src = phraseAudio(language, phrases[n].native);
              if (src) say(src);
            }}
          >
            {phrases[n].native}
          </button>
        ))}
      </div>
      <dialog
        className={
          detail === null ? "ticket-dialog" : "ticket-dialog ticket-expanded"
        }
        ref={dialog}
        onClose={(event) => {
          if (event.currentTarget.open) return;
          setQuiz([]);
          setIndex(0);
          setResult(null);
          sceneRequest.current?.abort();
          sceneRequest.current = null;
          setSituation(null);
        }}
        aria-labelledby={detail === null ? "ticket-dialog-title" : undefined}
        aria-label={detail === null ? undefined : phrases[detail].native}
        onClick={(event) => {
          if (detail !== null && event.target === event.currentTarget)
            dialog.current?.close();
        }}
      >
        {detail === null && (
          <div className="ticket-dialog-head">
            <h2 id="ticket-dialog-title">{t(situation ? "One more situation" : "Quick quiz")}</h2>
            {close}
          </div>
        )}
        {sceneFailed && detail === null && <p role="status">{t("Situation unavailable. Let’s review words.")}</p>}
        {detail !== null ? (
          ticket(detail, close)
        ) : situation === "loading" ? (
          <p role="status">{t("Setting the scene…")}</p>
        ) : situation ? (
          <SituationPractice situation={situation} language={language} t={t}
            onFinish={() => dialog.current?.close()} />
        ) : finished ? (
          <div className="ticket-quiz">
            <h3 ref={summary} tabIndex={-1}>
              {t("Quiz complete")}
            </h3>
            <p role="status">
              {t("{score} of {total} correct", { score, total: quiz.length })}
            </p>
          </div>
        ) : (
          <form
            className="ticket-quiz"
            onSubmit={(event) => {
              event.preventDefault();
              if (result !== null || index !== 0 || !answer.trim()) return;
              const correct = matchesAnswer(answer, question);
              check(
                correct,
                !correct && isCloseAnswer(answer, question),
              );
            }}
          >
            <p>
              {t("{step} of {total}", { step: index + 1, total: quiz.length })}{" "}
              · {t("Translate from memory")}
            </p>
            <h3 lang={recallLanguage}>{question.recall}</h3>
            {result === null ? (
              <>
                {index === 0 ? (
                  <>
                    <input
                      ref={input}
                      aria-label={t("Answer")}
                      value={answer}
                      onChange={(event) => setAnswer(event.target.value)}
                      autoComplete="off"
                      autoCapitalize="none"
                      autoCorrect="off"
                      enterKeyHint="go"
                      spellCheck={false}
                    />
                    <button className="key primary" disabled={!answer.trim()}>
                      {t("Check answer")}
                    </button>
                  </>
                ) : (
                  <VoiceAnswer
                    key={index}
                    language={language}
                    t={t}
                    onResult={(transcript) =>
                      check(matchesSpeech(transcript, question))
                    }
                  />
                )}
                <button
                  className="link"
                  type="button"
                  onClick={() => check(false)}
                >
                  {t("Show answer")}
                </button>
              </>
            ) : (
              <>
                <div
                  role="status"
                  className="ticket-quiz-result"
                  data-right={result}
                >
                  <span>{t(result ? "Correct" : "Correct answer")}</span>
                  {!result && nearMiss && (
                    <span>{t("So close! Check your spelling.")}</span>
                  )}
                  <div className="quiz-phrase">
                    <strong data-spoken={question.native} lang={language}>{question.native}</strong>
                    <Listen
                      language={language}
                      text={question.native}
                      label={t("Listen") + ": " + question.roman}
                      onPlay={say}
                    />
                  </div>
                  <span data-spoken={question.native}>{question.roman}</span>
                </div>
                <button
                  className="key primary"
                  type="button"
                  ref={next}
                  onClick={() => {
                    flushSync(() => {
                      setIndex(index + 1);
                      setAnswer("");
                      setResult(null);
                      setNearMiss(false);
                    });
                    (
                      dialog.current?.querySelector<HTMLButtonElement>(
                        ".voice-button",
                      ) ?? summary.current
                    )?.focus();
                  }}
                >
                  {t("Continue")}
                </button>
              </>
            )}
          </form>
        )}
      </dialog>
    </>
  );
}
