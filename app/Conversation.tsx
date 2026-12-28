import { useEffect, useRef, useState } from "react";
import { cities, type LanguageCode } from "../content/languages";
import type { AppLanguage, translate } from "../content/ui";
import { dailyLimitMessage, hitDailyLimit } from "../lib/dailyLimit";
import { addRevisits, readRevisits } from "../lib/revisit";
import { isStreetReply, streetTurnLimit, type StreetReply, type StreetTurn } from "../lib/street";
import { readAlong, speechUrl, releaseSpeech } from "./readAlong";
import { SpeakText } from "./Listen";
import { Pom } from "./Pom";
import { VoiceAnswer } from "./VoiceAnswer";

type Translate = (
  label: Parameters<typeof translate>[1],
  values?: Parameters<typeof translate>[2],
) => string;

/** One goal-driven exchange. It starts when mounted, so give it a new key to start over. */
export function Conversation({ scene, vehicle, mood, target, language, routeKey, sound, t, success, failure, onSuccess }: {
  scene: Record<string, unknown>;
  vehicle: Parameters<typeof Pom>[0]["vehicle"];
  mood: Parameters<typeof Pom>[0]["mood"];
  target: LanguageCode;
  language: AppLanguage;
  routeKey: string;
  sound: boolean;
  t: Translate;
  success: React.ReactNode;
  failure?: React.ReactNode;
  onSuccess: (turns: StreetTurn[]) => void;
}) {
  const request = useRef<AbortController | null>(null);
  const player = useRef<HTMLAudioElement>(null);
  const [level, setLevel] = useState<"Guided" | "Independent" | "Street level">("Guided");
  const [turns, setTurns] = useState<StreetTurn[]>([]);
  const [reply, setReply] = useState<StreetReply | null>(null);
  const [draft, setDraft] = useState("");
  const [saved, setSaved] = useState(() => readRevisits(routeKey));
  const [editSpeech, setEditSpeech] = useState(false);
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<false | "daily" | "error">(false);
  const [audio, setAudio] = useState("");
  const [audioFailed, setAudioFailed] = useState(false);
  useEffect(() => {
    if (listening || busy) player.current?.pause();
  }, [listening, busy]);
  const succeeded = reply?.outcome === "success";
  const outOfTurns = !succeeded && turns.length === streetTurnLimit;
  const savedLine = saved.some(item => item.phrase === reply?.line);

  useEffect(() => {
    void advance([]);
    return () => {
      request.current?.abort();
      request.current = null;
    };
  }, []);
  useEffect(() => {
    if (!reply || !sound) return;
    const controller = new AbortController();
    let url = "";
    void (async () => {
      try {
        const response = await fetch("/api/speak", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ text: reply.line, language: target }),
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12_000)]),
        });
        if (!response.ok) throw new Error("Audio unavailable");
        const clip = await response.blob();
        if (controller.signal.aborted) return;
        url = speechUrl(clip, reply.line);
        setAudio(url);
      } catch {
        if (!controller.signal.aborted) setAudioFailed(true);
      }
    })();
    const element = player.current;
    return () => {
      controller.abort();
      element?.pause();
      if (url) releaseSpeech(url);
    };
  }, [reply, sound, target]);

  async function advance(next: StreetTurn[]) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setFailed(false);
    try {
      const response = await fetch("/api/situation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "street", ...scene, target, language, turns: next, ...(level === "Street level" && { challenge: true }) }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(28_000)]),
      });
      const limited = await hitDailyLimit(response);
      if (controller.signal.aborted) return;
      if (limited) return setFailed("daily");
      if (!response.ok) throw new Error("Challenge unavailable");
      const { reply } = await response.json();
      if (!isStreetReply(reply)) throw new Error("Invalid challenge reply");
      if (controller.signal.aborted) return;
      setAudio("");
      setAudioFailed(false);
      setTurns(next);
      setReply(reply);
      setDraft("");
      if (reply.better)
        setSaved(addRevisits(routeKey, [{ ...reply.better, said: next.at(-1)?.reply, tip: reply.feedback }]));
      if (reply.outcome === "success") onSuccess(next);
    } catch {
      if (!controller.signal.aborted) setFailed("error");
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  function send(text: string) {
    const said = text.trim().slice(0, 300);
    if (said && reply && !request.current && !succeeded && !outOfTurns) {
      setDraft(said);
      void advance([...turns, { line: reply.line, reply: said }]);
    }
  }

  function restart() {
    setReply(null);
    setTurns([]);
    void advance([]);
  }

  return (
    <div className="ticket-quiz conversation">
      <Pom vehicle={vehicle} mood={succeeded ? "cheer" : outOfTurns ? "oops" : mood} size={72} />
      {reply && (
        <>
          {turns.length > 0 && (
            <details className="turn-history" key={turns.length}>
              <summary>{t("Conversation history")} ({turns.length})</summary>
              {turns.map((turn, index) => (
                <div key={index} lang={target}>
                  <p className="coach-message" dir="auto">{turn.line}</p>
                  <p className="coach-message" data-role="user" dir="auto">{turn.reply}</p>
                </div>
              ))}
            </details>
          )}
          {turns.length > 0 && <p className="coach-message" data-role="user" lang={target} dir="auto">{turns.at(-1)?.reply}</p>}
          <div className="coach-message" aria-live="polite" aria-atomic="true">
            <div key={turns.length} className="turn-line">
              <strong data-spoken={reply.line} lang={target} dir="auto">{reply.line}</strong>
              {level === "Guided" ? <p dir="auto">{reply.meaning}</p> :
                <details><summary>{t("Show meaning")}</summary><p dir="auto">{reply.meaning}</p></details>}
            </div>
          </div>
          {reply.roman && <button type="button" className="link" disabled={savedLine}
            onClick={() => setSaved(addRevisits(routeKey, [{ phrase: reply.line, roman: reply.roman!, meaning: reply.meaning }]))}>
            {t(savedLine ? "Saved for revision" : "Save phrase")}</button>}
          <audio ref={player} onPlaying={event => readAlong(event.currentTarget)} src={sound && audio ? audio : undefined} autoPlay={!listening && !busy} />
          {sound && !audioFailed && <div className="play-preferences"><button type="button" className="key" disabled={!audio || listening || busy} onClick={() => {
            if (player.current) {
              player.current.playbackRate = 1;
              player.current.currentTime = 0;
            }
            void player.current?.play().catch((error) => {
              if (error.name !== "AbortError") setAudioFailed(true);
            });
          }}>{t("Listen")}</button>
          <button type="button" className="key" disabled={!audio || listening || busy} onClick={() => {
            if (!player.current) return;
            player.current.playbackRate = 0.75;
            player.current.currentTime = 0;
            void player.current.play().catch(error => {
              if (error.name !== "AbortError") setAudioFailed(true);
            });
          }}>0.75×</button></div>}
          {audioFailed && sound && <p role="status">{t("Audio unavailable")}</p>}
          {(reply.hint || reply.feedback || reply.better) && (
            <div className="ticket-quiz-result" data-right={succeeded} role="status">
              {reply.hint && <p>{reply.hint === "language"
                ? t("Reply in {language} to reach the goal.", { language: cities[target].names[language] })
                : t("Say something new to move on.")}</p>}
              {reply.feedback && <p dir="auto">{reply.feedback}</p>}
              {reply.better && (
                <p className="better-reply">
                  <span>{t("Try saying")}</span>
                  <strong lang={target} dir="auto">{reply.better.phrase}</strong>
                  <span dir="auto">{reply.better.roman}</span>
                  <span dir="auto">{reply.better.meaning}</span>
                </p>
              )}
            </div>
          )}
        </>
      )}
      {busy && (
        <>
          {draft && <p className="coach-message" data-role="user" lang={target} dir="auto">{draft}</p>}
          <p role="status">{t("Checking…")}</p>
        </>
      )}
      {failed && <p role="alert">{t(failed === "daily" ? dailyLimitMessage : "Couldn’t load the challenge. Try again.")}</p>}
      {failed === "error" && !reply && <button type="button" className="key" onClick={() => void advance([])}>{t("Try again")}</button>}
      {failed && failure}
      {succeeded && <>
        <div className="mission-summary">
          <strong>{t("Replies you gave")} · {turns.length}</strong>
          {turns.length > 0 && <details>
            <summary>{t("Listen to a conversation")}</summary>
            {turns.flatMap(turn => [turn.line, turn.reply]).concat(reply.line).map((line, i) =>
              <div key={i} className="mission-line">
                <span data-spoken={line} dir="auto">{line}</span>
                <SpeakText language={target} text={line} label={t("Listen") + ": " + line}
                  unavailable={t("Audio unavailable")} onPlay={src => {
                    if (player.current) {
                      player.current.src = src;
                      void player.current.play().catch(() => setAudioFailed(true));
                    }
                  }} />
              </div>)}
          </details>}
        </div>
        {success}
      </>}
      {outOfTurns && (
        <>
          <p role="status">{t("Challenge finished. Try again to reach your goal.")}</p>
          <button type="button" className="key primary" onClick={restart}>{t("Try again")}</button>
        </>
      )}
      {reply && !succeeded && !outOfTurns && (
        <>
          <div className="play-preferences">
            {(["Guided", "Independent", "Street level"] as const).map(mode =>
              <button type="button" key={mode} className="chip" aria-pressed={level === mode}
                disabled={busy || listening} onClick={() => setLevel(mode)}>{t(mode)}</button>)}
          </div>
          {reply.clue && <details key={"hint-" + turns.length} className="local-tip">
            <summary>{t("Hint")}</summary>
            <p dir="auto">{reply.clue}</p>
          </details>}
          <VoiceAnswer key={turns.length} language={target} disabled={busy} t={t} onActiveChange={setListening}
            onResult={text => editSpeech ? setDraft(text.slice(0, 300)) : send(text)} />
          <label className="photo-line">
            <input type="checkbox" checked={editSpeech} disabled={listening || busy}
              onChange={event => setEditSpeech(event.target.checked)} />
            {t("Edit before sending")}
          </label>
          <form onSubmit={(event) => {
            event.preventDefault();
            if (!listening) send(draft);
          }}>
            <input placeholder={t("Answer")} enterKeyHint="send" value={busy ? "" : draft} maxLength={300} dir="auto" lang={target} aria-label={t("Answer")}
              disabled={busy || listening} onChange={(event) => setDraft(event.target.value)} />
            <button className="key" disabled={busy || listening || !draft.trim()}>{t("Send")}</button>
          </form>
        </>
      )}
    </div>
  );
}
