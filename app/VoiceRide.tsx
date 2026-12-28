import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Mic01Icon } from "@hugeicons/core-free-icons";
import type { translate } from "../content/ui";
import { dailyLimitMessage, hitDailyLimit } from "../lib/dailyLimit";
import { firstDriverLine, isDriverReply, voiceRideSeconds } from "../lib/voiceRide";
import { VoiceAnswer } from "./VoiceAnswer";

type Localize = (message: Parameters<typeof translate>[1], values?: Parameters<typeof translate>[2]) => string;

export function VoiceRide({ t, enabled, stopAudio }: {
  t: Localize;
  enabled: boolean;
  stopAudio: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [started, setStarted] = useState(false);

  return (
    <>
      <button className="key auto-conversation-open" onClick={() => dialog.current?.showModal()}>
        <HugeiconsIcon icon={Mic01Icon} size={22} aria-hidden="true" />
        {t("Practice a voice ride")}
      </button>
      <dialog
        ref={dialog}
        className="ticket-dialog"
        aria-labelledby="voice-ride-title"
        onClose={() => setStarted(false)}
      >
        <div className="ticket-dialog-head">
          <h2 id="voice-ride-title">{t("Practice a voice ride")}</h2>
          <button className="icon" aria-label={t("Close")} onClick={() => dialog.current?.close()}>
            <HugeiconsIcon icon={Cancel01Icon} size={22} aria-hidden="true" />
          </button>
        </div>
        {started ? (
          <RidePractice t={t} enabled={enabled} onClose={() => dialog.current?.close()} />
        ) : (
          <div className="auto-conversation">
            <p>{t("Tell the driver where you’re going and ask about the fare in Hindi.")}</p>
            <p className="coach-pronunciation">{t("One minute. Your spoken replies are sent to Sarvam.")}</p>
            <button className="key primary" onClick={() => {
              stopAudio();
              setStarted(true);
            }}>
              {t("Start practice")}
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}

function RidePractice({ t, enabled, onClose }: {
  t: Localize;
  enabled: boolean;
  onClose: () => void;
}) {
  const [seconds, setSeconds] = useState(voiceRideSeconds);
  const [turn, setTurn] = useState({ line: firstDriverLine, phase: 0, index: 0 });
  const [transcript, setTranscript] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<false | "daily" | "error">(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [playing, setPlaying] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(true);
  const player = useRef<HTMLAudioElement>(null);
  const request = useRef<AbortController | null>(null);
  const expired = seconds === 0;
  const complete = turn.phase === 3;

  useEffect(() => {
    const deadline = Date.now() + voiceRideSeconds * 1000;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) {
        clearInterval(timer);
        request.current?.abort();
      }
    }, 250);
    return () => {
      clearInterval(timer);
      request.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (expired) return;
    const controller = new AbortController();
    let url = "";
    setAudioUrl("");
    setPlaying(false);
    setLoadingAudio(true);
    fetch("/api/speak", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: turn.line, language: "hi" }),
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]),
    }).then(async (response) => {
      if (!response.ok) return;
      const blob = await response.blob();
      if (controller.signal.aborted) return;
      url = URL.createObjectURL(blob);
      setAudioUrl(url);
    }).catch(() => {
      // The on-screen line remains available when speech playback fails.
    }).finally(() => {
      if (!controller.signal.aborted) setLoadingAudio(false);
    });
    const audio = player.current;
    return () => {
      controller.abort();
      audio?.pause();
      if (url) URL.revokeObjectURL(url);
    };
  }, [turn, expired]);

  useEffect(() => {
    if (!enabled) {
      player.current?.pause();
    } else if (audioUrl && !expired && player.current) {
      setPlaying(true);
      void player.current.play().catch(() => setPlaying(false));
    }
  }, [audioUrl, enabled, expired]);

  async function answer(text: string) {
    if (request.current || expired || complete) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError(false);
    try {
      const response = await fetch("/api/voice-ride", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phase: turn.phase, line: turn.line, transcript: text.slice(0, 300) }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)]),
      });
      if (await hitDailyLimit(response)) return setError("daily");
      const reply = await response.json();
      if (!response.ok || !isDriverReply(reply, turn.phase)) throw Error("Invalid driver reply");
      if (controller.signal.aborted) return;
      setTranscript(text);
      setTurn({ ...reply, index: turn.index + 1 });
    } catch {
      if (!controller.signal.aborted) setError("error");
    } finally {
      if (request.current === controller) request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <div className="auto-conversation">
      {!complete && <p>{t("{seconds}s left", { seconds })}</p>}
      {transcript && <p className="coach-message" data-role="user" lang="hi" dir="auto">{transcript}</p>}
      <p className="coach-message" lang="hi" dir="auto" aria-live="polite">{turn.line}</p>
      <audio
        ref={player}
        src={audioUrl || undefined}
        controls={false}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => setPlaying(false)}
      />
      {audioUrl && !expired && (
        <button className="key" onClick={() => {
          const audio = player.current;
          if (!audio) return;
          audio.currentTime = 0;
          void audio.play().catch(() => {});
        }}>
          {t("Listen")}
        </button>
      )}
      {expired || complete ? (
        <p role="status">{t(complete ? "Ride complete!" : "Time’s up")}</p>
      ) : (
        <>
          <VoiceAnswer key={turn.index} language="hi" t={t} disabled={busy || playing || loadingAudio} onResult={(text) => { void answer(text); }} />
          {(busy || loadingAudio) && <p role="status">{t("Checking…")}</p>}
          {error && <p role="status">{t(error === "daily" ? dailyLimitMessage : "Try again")}</p>}
          <button className="link skip-exercise" onClick={onClose}>{t("I can't speak")}</button>
        </>
      )}
    </div>
  );
}
