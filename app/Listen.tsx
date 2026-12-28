"use client";

import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Loading03Icon, VolumeOffIcon, VolumeUpIcon } from "@hugeicons/core-free-icons";
import { speechUrl, releaseSpeech } from "./readAlong";
import { phraseAudio } from "../lib/audio";

export function Listen({
  language,
  text,
  label,
  onPlay,
}: {
  language: string;
  text: string;
  label: string;
  onPlay: (src: string) => void;
}) {
  const src = phraseAudio(language, text);
  if (!src) return null;
  return (
    <button
      type="button"
      className="listen"
      aria-label={label}
      onClick={(event) => {
        event.stopPropagation();
        onPlay(src);
      }}
    >
      <HugeiconsIcon icon={VolumeUpIcon} size={20} strokeWidth={2.2} />
    </button>
  );
}

/** For wording with no saved recording. Generates the clip once, on the first tap. */
export function SpeakText({ language, text, label, unavailable, onPlay }: {
  language: string;
  text: string;
  label: string;
  unavailable: string;
  onPlay: (src: string) => void;
}) {
  const [state, setState] = useState<"idle" | "loading" | "failed">("idle");
  const clip = useRef("");
  const request = useRef<AbortController | null>(null);
  useEffect(() => {
    setState("idle");
    return () => {
      request.current?.abort();
      if (clip.current) releaseSpeech(clip.current);
      clip.current = "";
    };
  }, [language, text]);

  if (phraseAudio(language, text)) return <Listen {...{ language, text, label, onPlay }} />;

  async function play() {
    if (clip.current) return onPlay(clip.current);
    const controller = new AbortController();
    request.current = controller;
    setState("loading");
    try {
      const response = await fetch("/api/speak", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, language }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12_000)]),
      });
      if (!response.ok) throw new Error("Audio unavailable");
      const blob = await response.blob();
      if (controller.signal.aborted) return;
      clip.current = speechUrl(blob, text);
      setState("idle");
      onPlay(clip.current);
    } catch {
      if (!controller.signal.aborted) setState("failed");
    }
  }

  return (
    <button type="button" className="listen" aria-busy={state === "loading"} disabled={state === "loading"}
      aria-label={state === "failed" ? unavailable : label} title={state === "failed" ? unavailable : undefined}
      onClick={() => void play()}>
      <HugeiconsIcon icon={state === "loading" ? Loading03Icon : state === "failed" ? VolumeOffIcon : VolumeUpIcon} size={20} strokeWidth={2.2} />
    </button>
  );
}
