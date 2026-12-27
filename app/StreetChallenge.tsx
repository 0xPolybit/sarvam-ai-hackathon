
import { useEffect, useRef, useState } from "react";
import type { AppLanguage, translate } from "../content/ui";
import type { LanguageCode } from "../content/languages";
import { browserStorage } from "../lib/browserStorage";
import { dailyStreetStop, isStreetReply, streetDay, streetStops, streetTurnLimit, type StreetReply, type StreetStop } from "../lib/street";
import { Pom } from "./Pom";
import { VoiceAnswer } from "./VoiceAnswer";

type Turn = { line: string; reply: string };
type Translate = (label: Parameters<typeof translate>[1]) => string;

export function StreetChallenge({ stop, target, language, routeKey, sound, t, onEarn }: {
  stop: StreetStop;
  target: LanguageCode;
  language: AppLanguage;
  routeKey: string;
  sound: boolean;
  t: Translate;
  onEarn?: () => void;
}) {
  const place = streetStops[stop];
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController | null>(null);
  const player = useRef<HTMLAudioElement>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [scene, setScene] = useState<StreetReply | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [audio, setAudio] = useState("");
  const [audioFailed, setAudioFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const finished = scene?.outcome === "success" || turns.length === streetTurnLimit;

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (!open || !scene || !sound) return;
    const controller = new AbortController();
    let url = "";
    void (async () => {
      try {
        const response = await fetch("/api/speak", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ text: scene.line, language: target }),
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12_000)]),
        });
        if (!response.ok) throw new Error("Audio unavailable");
        const clip = await response.blob();
        if (controller.signal.aborted) return;
        url = URL.createObjectURL(clip);
        setAudio(url);
      } catch {
        if (!controller.signal.aborted) setAudioFailed(true);
      }
    })();
    const element = player.current;
    return () => {
      controller.abort();
      element?.pause();
      if (url) URL.revokeObjectURL(url);
    };
  }, [scene, open, sound, target]);

  async function advance(next: Turn[]) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setFailed(false);
    try {
      const response = await fetch("/api/situation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "street", stop, target, language, turns: next }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(25_000)]),
      });
      if (!response.ok) throw new Error("Challenge unavailable");
      const { reply } = await response.json();
      if (!isStreetReply(reply)) throw new Error("Invalid challenge reply");
      if (controller.signal.aborted) return;
      setAudio("");
      setAudioFailed(false);
      setTurns(next);
      setScene(reply);
      setDraft("");
      if (reply.outcome === "success") {
        const day = streetDay();
        browserStorage.setItem(`${routeKey}-street-${stop}`, day);
        if (dailyStreetStop(day) === stop) browserStorage.setItem(`${routeKey}-street-day-${day}`, "1");
        onEarn?.();
      }
    } catch {
      if (!controller.signal.aborted) setFailed(true);
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  function close() {
    request.current?.abort();
    request.current = null;
    setOpen(false);
    setBusy(false);
    setFailed(false);
    setScene(null);
    setTurns([]);
    setDraft("");
    setAudio("");
    setAudioFailed(false);
  }

  function send(text: string) {
    const reply = text.trim().slice(0, 300);
    if (reply && scene && !finished) {
      setDraft(reply);
      void advance([...turns, { line: scene.line, reply }]);
    }
  }

  return (
    <>
      <button type="button" className="key primary" onClick={() => {
        dialog.current?.showModal();
        setOpen(true);
        void advance([]);
      }}>{t("Street Challenge")}</button>
      <dialog className="ticket-dialog" ref={dialog} onClose={close} aria-label={t("Street Challenge")}>
        {open && (
          <div className="ticket-quiz">
            <div className="ticket-dialog-head">
              <h2>{t(place.name)}</h2>
              <button type="button" className="key" onClick={() => dialog.current?.close()}>{t("Close")}</button>
            </div>
            <p><strong>{t("Your goal")}</strong> · {t(place.goal)}</p>
            <Pom vehicle={place.vehicle} mood={scene?.outcome === "success" ? "cheer" : place.mood} size={72} />
            {scene && (
              <>
                {turns.length > 0 && <p className="coach-message" data-role="user" lang={target} dir="auto">{turns.at(-1)?.reply}</p>}
                <div className="coach-message" aria-live="polite">
                  <strong lang={target} dir="auto">{scene.line}</strong>
                  <p dir="auto">{scene.meaning}</p>
                </div>
                <audio ref={player} src={sound && audio ? audio : undefined} />
                {sound && audio && <button type="button" className="key" onClick={() => {
                  void player.current?.play().catch(() => setAudioFailed(true));
                }}>{t("Listen")}</button>}
                {audioFailed && sound && <p role="status">{t("Audio unavailable")}</p>}
                {scene.feedback && <p className="ticket-quiz-result" role="status">{scene.feedback}</p>}
              </>
            )}
            {busy && <p role="status">{t("Checking…")}</p>}
            {failed && <p role="alert">{t("Couldn’t load the challenge. Try again.")}</p>}
            {failed && !scene && <button className="key" onClick={() => void advance([])}>{t("Try again")}</button>}
            {finished && <p role="status">{t(scene?.outcome === "success" ? "Street ticket earned!" : "Challenge finished. Try again to reach your goal.")}</p>}
            {scene && !finished && (
              <>
                <VoiceAnswer key={turns.length} language={target} disabled={busy} t={t} onResult={send} />
                <form className="ticket-quiz" onSubmit={(event) => {
                  event.preventDefault();
                  send(draft);
                }}>
                  <input value={draft} maxLength={300} dir="auto" lang={target} aria-label={t("Answer")}
                    disabled={busy} onChange={(event) => setDraft(event.target.value)} />
                  <button className="key" disabled={busy || !draft.trim()}>{t("Send")}</button>
                </form>
              </>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
