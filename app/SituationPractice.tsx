import { useEffect, useRef, useState } from "react";
import type { translate } from "../content/ui";
import {
  situationDuration,
  situationReplyLimit,
  type Situation,
  type SituationGrade,
} from "../lib/situation";
import { VoiceAnswer } from "./VoiceAnswer";

type Label = Parameters<typeof translate>[1];

const gradeLabel: Record<SituationGrade, Label> = {
  met: "That moved you closer to the goal.",
  partial: "Good start. Try to be more specific.",
  missed: "That reply didn’t move the situation forward.",
  unclear: "Couldn’t judge that reply.",
};

export function SituationPractice({
  situation,
  language,
  t,
  onFinish,
}: {
  situation: Situation;
  language: string;
  t: (message: Label, values?: Record<string, string | number>) => string;
  onFinish: () => void;
}) {
  const [remaining, setRemaining] = useState(situationDuration);
  const [turn, setTurn] = useState(0);
  const [reply, setReply] = useState("");
  const [previous, setPrevious] = useState("");
  const [grade, setGrade] = useState<SituationGrade | null>(null);
  const [meter, setMeter] = useState(0);
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  const active = turn < 2 && remaining > 0;

  useEffect(() => {
    if (!active) return;
    const deadline = Date.now() + situationDuration * 1000;
    const interval = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) {
        request.current?.abort();
        clearInterval(interval);
      }
    }, 250);
    return () => {
      clearInterval(interval);
      request.current?.abort();
    };
    // `turn` is left out on purpose: both turns share one deadline.
  }, [active]);

  async function judge(text: string) {
    const clean = text.trim().slice(0, situationReplyLimit);
    if (!clean || !active || grade || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    const line = situation.turns[turn].line;
    let result: SituationGrade = "unclear";
    try {
      const response = await fetch("/api/situation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "judge",
          target: language,
          goal: situation.goal,
          line,
          reply: clean,
          previous,
        }),
        signal: controller.signal,
      });
      if (response.ok) {
        const { grade } = await response.json();
        if (grade === "met" || grade === "partial" || grade === "missed")
          result = grade;
      }
    } catch {
      // An unavailable score doesn't block the learner from finishing.
    } finally {
      request.current = null;
    }
    if (controller.signal.aborted) return;
    setPrevious(clean);
    setReply(clean);
    setGrade(result);
    setMeter(
      (points) =>
        points + (result === "met" ? 50 : result === "partial" ? 25 : 0),
    );
    setBusy(false);
  }

  return (
    <div className="ticket-quiz situation-practice">
      <h3>{situation.title}</h3>
      {active && <p>{situation.setup}</p>}
      <p>
        <b>{t("Your goal")}</b> · {situation.goal}
      </p>
      <div className="situation-meter">
        <label htmlFor="situation-meter">
          {t("Convince meter")} · {meter}%
        </label>
        <meter id="situation-meter" min={0} max={100} value={meter} />
      </div>
      {active ? (
        <>
          <p>
            {t("{step} of {total}", { step: turn + 1, total: 2 })} ·{" "}
            {t("{seconds}s left", { seconds: remaining })}
          </p>
          <div className="coach-message situation-line">
            <strong lang={language} dir="auto">
              {situation.turns[turn].line}
            </strong>
            <p dir="auto">{situation.turns[turn].meaning}</p>
          </div>
          {grade && (
            <>
              {turn === 1 && (
                <p
                  className="coach-message"
                  data-role="user"
                  lang={language}
                  dir="auto"
                >
                  {reply}
                </p>
              )}
              <p role="status">{t(gradeLabel[grade])}</p>
              <button
                className="key primary"
                type="button"
                onClick={() => {
                  setGrade(null);
                  setReply("");
                  setTurn(turn + 1);
                }}
              >
                {t("Continue")}
              </button>
            </>
          )}
          {!grade &&
            (turn === 0 ? (
              <form
                className="ticket-quiz"
                onSubmit={(event) => {
                  event.preventDefault();
                  void judge(reply);
                }}
              >
                <input
                  maxLength={situationReplyLimit}
                  value={reply}
                  aria-label={t("Answer")}
                  disabled={busy}
                  lang={language}
                  dir="auto"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(event) => setReply(event.target.value)}
                />
                <button
                  className="key primary"
                  disabled={busy || !reply.trim()}
                >
                  {t("Send")}
                </button>
              </form>
            ) : (
              <VoiceAnswer
                language={language}
                disabled={busy}
                onResult={(text) => {
                  void judge(text);
                }}
                t={t}
              />
            ))}
          {busy && <p role="status">{t("Checking…")}</p>}
        </>
      ) : (
        <>
          <p role="status">
            {t(remaining ? "Situation complete" : "Time’s up")}
          </p>
          <button className="key primary" type="button" onClick={onFinish}>
            {t("Close")}
          </button>
        </>
      )}
    </div>
  );
}
