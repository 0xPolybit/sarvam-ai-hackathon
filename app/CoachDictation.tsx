import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  Mic01Icon,
  StopCircleIcon,
} from "@hugeicons/core-free-icons";
import { appLanguageNames, appLanguages, type translate } from "../content/ui";
import { coachMessageLimit } from "../lib/coach";
import { dailyLimitMessage, hitDailyLimit } from "../lib/dailyLimit";

type Label = Parameters<typeof translate>[1];
type Phase = "idle" | "opening" | "recording" | "transcribing";
const recordingSeconds = 25;

export function CoachDictation({
  t,
  disabled,
  onUse,
}: {
  t: (label: Label, values?: Parameters<typeof translate>[2]) => string;
  disabled: boolean;
  onUse: (text: string) => boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  const operation = useRef<AbortController | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [language, setLanguage] = useState("auto");
  const [text, setText] = useState<string | null>(null);
  const [notice, setNotice] = useState<Label | null>(null);
  const [error, setError] = useState<Label | null>(null);
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => () => operation.current?.abort(), []);

  function reset() {
    operation.current?.abort();
    operation.current = null;
    setPhase("idle");
    setText(null);
    setError(null);
    setNotice(null);
    stop.current = null;
  }

  async function start() {
    if (operation.current) return;
    setError(null);
    setNotice(null);
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError("Microphone unavailable.");
      return;
    }

    const controller = new AbortController();
    operation.current = controller;
    setPhase("opening");
    let stream: MediaStream | undefined;

    function finish() {
      if (operation.current !== controller) return;
      operation.current = null;
      setPhase("idle");
      stop.current = null;
    }

    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream = media;
      const release = () => media.getTracks().forEach((track) => track.stop());
      if (controller.signal.aborted || !dialog.current?.open) {
        release();
        return;
      }
      const recorder = new MediaRecorder(media, { audioBitsPerSecond: 64_000 });
      const chunks: Blob[] = [];
      const stopRecording = () => {
        if (recorder.state === "recording") recorder.stop();
      };
      const timer = setTimeout(stopRecording, recordingSeconds * 1000);
      controller.signal.addEventListener(
        "abort",
        () => {
          clearTimeout(timer);
          recorder.onstop = null;
          stopRecording();
          release();
        },
        { once: true },
      );
      recorder.ondataavailable = ({ data }) => {
        if (data.size) chunks.push(data);
      };
      recorder.onerror = () => {
        controller.abort();
        setError("Could not transcribe the recording. Try again.");
        finish();
      };
      recorder.onstop = async () => {
        clearTimeout(timer);
        release();
        if (controller.signal.aborted || !dialog.current?.open) return;
        setPhase("transcribing");
        try {
          const clip = new Blob(chunks, {
            type: recorder.mimeType || chunks[0]?.type,
          });
          const response = await fetch(
            `/api/dictate?language=${encodeURIComponent(language)}`,
            {
              method: "POST",
              body: clip,
              signal: AbortSignal.any([
                controller.signal,
                AbortSignal.timeout(25_000),
              ]),
            },
          );
          if (await hitDailyLimit(response)) return setError(dailyLimitMessage);
          if (!response.ok) throw new Error("Dictation failed");
          const data = await response.json();
          if (controller.signal.aborted || !dialog.current?.open) return;
          if (typeof data.text !== "string") throw new Error("Invalid draft");
          if (!data.text.trim()) {
            setError("Couldn't hear that. Try again.");
            return;
          }
          setText(data.text.slice(0, coachMessageLimit));
          setNotice("Draft ready to edit.");
        } catch {
          if (!controller.signal.aborted)
            setError("Could not transcribe the recording. Try again.");
        } finally {
          finish();
        }
      };
      recorder.start();
      stop.current = stopRecording;
      setPhase("recording");
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      if (!controller.signal.aborted) setError("Microphone unavailable.");
      controller.abort();
      finish();
    }
  }

  async function copy() {
    if (!text?.trim()) return;
    try {
      await navigator.clipboard.writeText(text.trim());
      if (dialog.current?.open) setNotice("Copied");
    } catch {
      editor.current?.focus();
      editor.current?.select();
      if (dialog.current?.open) setNotice("Copy the selected text.");
    }
  }

  const busy = phase !== "idle";
  const recording = phase === "recording";
  return (
    <>
      <button
        className="coach-dictate-open"
        type="button"
        aria-label={t("Say it, then edit it")}
        title={t("Say it, then edit it")}
        disabled={disabled}
        onClick={() => dialog.current?.showModal()}
      >
        <HugeiconsIcon icon={Mic01Icon} size={24} strokeWidth={2.4} />
      </button>
      <dialog
        className="ticket-dialog coach-dictate"
        ref={dialog}
        onClose={reset}
        aria-labelledby="coach-dictate-title"
      >
        <div className="ticket-dialog-head">
          <h2 id="coach-dictate-title">{t("Say it, then edit it")}</h2>
          <button
            type="button"
            className="icon"
            aria-label={t("Close")}
            onClick={() => dialog.current?.close()}
          >
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2.4} />
          </button>
        </div>
        <div className="dictate-controls">
          <label>
            {t("Spoken language")}
            <select
              value={language}
              disabled={busy}
              onChange={(event) => setLanguage(event.currentTarget.value)}
            >
              <option value="auto">{t("Detect automatically")}</option>
              {appLanguages.map((code) => (
                <option key={code} value={code}>
                  {appLanguageNames[code]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className={text === null ? "key primary" : "key"}
            data-recording={recording}
            disabled={busy && !recording}
            onClick={recording ? () => stop.current?.() : () => void start()}
          >
            <HugeiconsIcon
              icon={recording ? StopCircleIcon : Mic01Icon}
              size={20}
            />
            {t(recording ? "Tap to stop" : "Tap to speak")}
          </button>
          <p className="dictate-note">
            {t(
              "Speak for up to {seconds} seconds. Sarvam turns your recording into text.",
              { seconds: recordingSeconds },
            )}
          </p>
        </div>
        <p className="dictate-status" role="status">
          {phase === "opening"
            ? t("Opening microphone…")
            : recording
              ? t("Recording…")
              : phase === "transcribing"
                ? t("Transcribing…")
                : notice
                  ? t(notice)
                  : ""}
        </p>
        {error && <p role="alert">{t(error)}</p>}
        {text !== null && (
          <>
            <label className="dictate-editor">
              {t("Your draft")}
              <textarea
                ref={editor}
                value={text}
                maxLength={coachMessageLimit}
                rows={4}
                dir="auto"
                disabled={busy}
                onChange={(event) => {
                  setText(event.currentTarget.value);
                  setError(null);
                  setNotice(null);
                }}
              />
            </label>
            <div className="dictate-actions">
              <button
                type="button"
                className="key"
                disabled={busy || !text.trim()}
                onClick={() => void copy()}
              >
                {t("Copy draft")}
              </button>
              <button
                type="button"
                className="key primary"
                disabled={busy || !text.trim()}
                onClick={() => {
                  if (onUse(text.trim())) dialog.current?.close();
                  else
                    setError("Shorten the draft or copy it to use elsewhere.");
                }}
              >
                {t("Use in chat")}
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
