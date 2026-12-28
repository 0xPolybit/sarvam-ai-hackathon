"use client";

import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Loading03Icon,
  Mic01Icon,
  StopCircleIcon,
} from "@hugeicons/core-free-icons";
import type { translate } from "../content/ui";
import { dailyLimitMessage, hitDailyLimit } from "../lib/dailyLimit";

type VoiceState = "idle" | "requesting" | "recording" | "checking";

const maxRecordingMs = 8000;
const silenceMs = 1000;
const monitorMs = 50;
const mimeTypes = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg;codecs=opus",
];

export function VoiceAnswer({
  language,
  disabled = false,
  onResult,
  retryGoal,
  onActiveChange,
  compare = false,
  t,
}: {
  language: string;
  disabled?: boolean;
  onResult: (transcript: string) => boolean | void;
  compare?: boolean;
  onActiveChange?: (active: boolean) => void;
  retryGoal?: { native: string; meaning: string };
  t: (
    message: Parameters<typeof translate>[1],
    values?: Parameters<typeof translate>[2],
  ) => string;
}) {
  const permissionAttempt = useRef(0);
  const [state, setState] = useState<VoiceState>("idle");
  useEffect(() => {
    onActiveChange?.(state !== "idle");
  }, [state, onActiveChange]);
  const level = useRef<HTMLMeterElement>(null);
  const [recording, setRecording] = useState("");
  useEffect(() => () => {
    if (recording) URL.revokeObjectURL(recording);
  }, [recording]);
  const [hint, setHint] = useState("");
  const speechRequest = useRef<AbortController | null>(null);
  const hintRequest = useRef<AbortController | null>(null);
  const [heard, setHeard] = useState("");
  const [message, setMessage] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const monitor = useRef<{
    interval: ReturnType<typeof setInterval>;
    context: AudioContext;
    source: MediaStreamAudioSourceNode;
  } | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      speechRequest.current?.abort();
      hintRequest.current?.abort();
      clearTimeout(timer.current);
      if (recorder.current && recorder.current.state !== "inactive") {
        recorder.current.onstop = null;
        recorder.current.stop();
      }
      release();
    };
  }, []);

  function stopMonitoring() {
    const current = monitor.current;
    if (!current) return;
    monitor.current = null;
    clearInterval(current.interval);
    current.source.disconnect();
    void current.context.close().catch(() => {});
  }

  function release() {
    stopMonitoring();
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
  }

  function watchForEndOfSpeech(media: MediaStream) {
    if (typeof AudioContext === "undefined") return;
    try {
      const context = new AudioContext();
      const source = context.createMediaStreamSource(media);
      const analyser = context.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      void context.resume().catch(() => {});
      const samples = new Float32Array(analyser.fftSize);
      let noiseFloor = 0.005;
      let loudFrames = 0;
      let speaking = false;
      let lastLoud = performance.now();
      const interval = setInterval(() => {
        if (recorder.current?.state !== "recording") return;
        analyser.getFloatTimeDomainData(samples);
        let sum = 0;
        for (const sample of samples) sum += sample * sample;
        const rms = Math.sqrt(sum / samples.length);
        if (level.current) level.current.value = Math.min(1, rms * 8);
        const now = performance.now();
        const threshold = Math.max(0.015, noiseFloor * 3);
        if (rms > threshold) {
          lastLoud = now;
          loudFrames++;
          if (loudFrames >= 2) speaking = true;
        } else if (!speaking) {
          loudFrames = 0;
          noiseFloor = noiseFloor * 0.9 + rms * 0.1;
        }
        if (speaking && now - lastLoud >= silenceMs) stopRecording();
      }, monitorMs);
      monitor.current = { interval, context, source };
    } catch {
      // Fall back to tapping to stop and the maximum recording length.
    }
  }

  async function send(blob: Blob, type: string) {
    if (!alive.current) return;
    if (!blob.size) {
      setState("idle");
      setMessage(t("Couldn't hear that. Try again."));
      return;
    }
    if (compare) {
      setRecording(URL.createObjectURL(blob));
      setState("idle");
      return;
    }
    const extension = type.includes("mp4")
      ? "mp4"
      : type.includes("ogg")
        ? "ogg"
        : "webm";
    const form = new FormData();
    form.set("file", new File([blob], `answer.${extension}`, { type }));
    form.set("language", language);
    const controller = new AbortController();
    speechRequest.current?.abort();
    speechRequest.current = controller;
    try {
      const response = await fetch("/api/stt", {
        method: "POST",
        body: form,
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(30_000)]),
      });
      if (await hitDailyLimit(response)) {
        if (alive.current && !controller.signal.aborted) {
          setState("idle");
          setMessage(t(dailyLimitMessage));
        }
        return;
      }
      if (!response.ok) throw new Error("Speech check unavailable");
      const data = (await response.json()) as { transcript?: unknown };
      const transcript =
        typeof data?.transcript === "string" ? data.transcript.trim() : "";
      if (!alive.current || controller.signal.aborted) return;
      if (!transcript) {
        setState("idle");
        setMessage(t("Couldn't hear that. Try again."));
        return;
      }
      setHeard(transcript);
      setMessage("");
      setState("idle");
      if (onResult(transcript) === false && retryGoal)
        void requestHint(transcript, retryGoal);
    } catch {
      if (alive.current && !controller.signal.aborted) {
        setState("idle");
        setMessage(t("Couldn't hear that. Try again."));
      }
    } finally {
      if (speechRequest.current === controller) speechRequest.current = null;
    }
  }

  async function requestHint(transcript: string, goal: { native: string; meaning: string }) {
    const controller = new AbortController();
    hintRequest.current = controller;
    try {
      const response = await fetch("/api/stt/retry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ transcript, expected: goal.native, meaning: goal.meaning }),
        signal: controller.signal,
      });
      if (!response.ok) return;
      const result = await response.json();
      if (!alive.current || controller.signal.aborted) return;
      if (result.hint === "same") setHint(t("The meaning was close. Try the lesson phrase."));
      if (result.hint === "different") setHint(t("That means something different. Aim for “{meaning}”.", { meaning: goal.meaning }));
    } catch {
      // The regular retry is already visible.
    }
  }

  async function start() {
    setRecording("");
    hintRequest.current?.abort();
    setHint("");
    setMessage("");
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setMessage(t("Microphone unavailable."));
      return;
    }
    const attempt = ++permissionAttempt.current;
    setState("requesting");
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current || attempt !== permissionAttempt.current) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = media;
      const mimeType = mimeTypes.find((type) =>
        MediaRecorder.isTypeSupported(type),
      );
      const active = mimeType
        ? new MediaRecorder(media, { mimeType })
        : new MediaRecorder(media);
      recorder.current = active;
      chunks.current = [];
      active.ondataavailable = (event) => {
        if (event.data.size) chunks.current.push(event.data);
      };
      active.onerror = () => {
        clearTimeout(timer.current);
        active.onstop = null;
        recorder.current = null;
        release();
        if (alive.current) {
          setState("idle");
          setMessage(t("Couldn't hear that. Try again."));
        }
      };
      active.onstop = () => {
        clearTimeout(timer.current);
        release();
        const type =
          active.mimeType || chunks.current[0]?.type || "audio/webm";
        const blob = new Blob(chunks.current, { type });
        recorder.current = null;
        if (alive.current) void send(blob, type);
      };
      active.start();
      setState("recording");
      watchForEndOfSpeech(media);
      timer.current = setTimeout(() => stopRecording(), maxRecordingMs);
    } catch {
      if (attempt !== permissionAttempt.current) return;
      release();
      if (alive.current) {
        setState("idle");
        setMessage(t("Microphone unavailable."));
      }
    }
  }

  function stopRecording() {
    clearTimeout(timer.current);
    stopMonitoring();
    const active = recorder.current;
    if (active && active.state !== "inactive") {
      setState("checking");
      active.stop();
    }
  }

  const label =
    state === "recording"
      ? t("Tap to stop")
      : state === "requesting" ? t("Allow microphone access")
      : state === "checking"
        ? t("Checking…")
        : t("Tap to speak");

  return (
    <div className="voice-answer" data-state={state}>
      <button
        type="button"
        className="key primary voice-button"
        data-state={state}
        aria-label={label}
        aria-live="polite"
        disabled={disabled || state === "checking" || state === "requesting"}
        onClick={() => {
          if (state === "recording") stopRecording();
          else if (state === "idle") void start();
        }}
      >
        <HugeiconsIcon
          icon={
            state === "recording"
              ? StopCircleIcon
              : state === "checking"
                ? Loading03Icon
                : Mic01Icon
          }
          size={24}
          strokeWidth={2.2}
        />
        <span>{label}</span>
      </button>
      {state === "requesting" && <button type="button" className="link" onClick={() => {
        permissionAttempt.current++;
        setState("idle");
      }}>{t("Back")}</button>}
      {state === "recording" && <meter ref={level} min={0} max={1} aria-label={label} />}
      {recording && <audio controls src={recording} aria-label={t("Listen")} />}
      {heard && (
        <p className="voice-heard" lang={language} aria-live="polite">
          <span>{t("Heard")}:</span> <b>{heard}</b>
        </p>
      )}
      {hint && <p className="voice-heard" aria-live="polite">{hint}</p>}
      {message && (
        <p className="voice-message" role="alert">
          {message}
        </p>
      )}
    </div>
  );
}
