import { useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, VolumeUpIcon } from "@hugeicons/core-free-icons";
import type { LanguageCode } from "../content/languages";
import type { translate } from "../content/ui";
import transcripts from "../content/conversation-transcripts.json";

export function hasAutoConversation(target: LanguageCode) {
  return Object.hasOwn(transcripts, target);
}

const choices = ["The market", "The railway station", "The airport"] as const;
const correct = "The railway station";

export function AutoConversation({
  target,
  t,
  stopAudio,
  onTest,
}: {
  target: LanguageCode;
  t: (message: Parameters<typeof translate>[1]) => string;
  stopAudio: () => void;
  onTest?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLAudioElement>(null);
  const [answer, setAnswer] = useState<(typeof choices)[number] | null>(null);
  const [audioError, setAudioError] = useState(false);
  const transcript = (transcripts as Partial<Record<LanguageCode, string[]>>)[target];
  if (!transcript) return null;

  return (
    <>
      <button
        className="key auto-conversation-open"
        onClick={() => {
          stopAudio();
          setAnswer(null);
          dialog.current?.showModal();
          const audio = player.current;
          if (audio && (audio.readyState === 0 || audio.error)) {
            setAudioError(false);
            audio.preload = "metadata";
            audio.load();
          }
        }}
      >
        <HugeiconsIcon icon={VolumeUpIcon} size={22} aria-hidden="true" />
        {t("Listen to a conversation")}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="auto-conversation-title"
        className="ticket-dialog"
        onClose={() => {
          if (player.current) {
            player.current.pause();
            player.current.currentTime = 0;
          }
        }}
      >
        <div className="ticket-dialog-head">
          <h2 id="auto-conversation-title">{t("Listen to a conversation")}</h2>
          <button className="icon" aria-label={t("Close")} onClick={() => dialog.current?.close()}>
            <HugeiconsIcon icon={Cancel01Icon} size={22} aria-hidden="true" />
          </button>
        </div>
        <div className="auto-conversation">
          <audio
            ref={player}
            controls
            preload="none"
            aria-label={t("Listen to a conversation")}
            src={`/audio/conversations/auto-to-station/${target}.mp3`}
            onError={() => setAudioError(true)}
          />
          {audioError && <p role="status">{t("Audio unavailable. You can read the transcript.")}</p>}
          <details>
            <summary>{t("Read transcript")}</summary>
            <div className="auto-transcript" lang={target} dir="auto">
              {transcript.map((line, i) => <p key={i}>{line}</p>)}
            </div>
          </details>
          <h3>{t("Where is the passenger going?")}</h3>
          {choices.map((choice) => (
            <button
              key={choice}
              className="key"
              data-wrong={answer === choice && answer !== correct}
              data-right={answer === choice && answer === correct}
              disabled={answer === correct}
              onClick={() => setAnswer(choice)}
            >
              {t(choice)}
            </button>
          ))}
          {answer && <p role="status">{t(answer === correct ? "Correct" : "Try again")}</p>}
          {answer === correct && onTest && (
            <button className="key primary" onClick={() => {
              player.current?.pause();
              dialog.current?.close();
              onTest();
            }}>
              {t("Start the test")}
            </button>
          )}
        </div>
      </dialog>
    </>
  );
}
