import { clearHighlight, readAlong } from "./readAlong";
import { browserStorage } from "../lib/browserStorage";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SoundEffect } from "../lib/useParley";

const preference = "parley-sound";

export function useSound() {
  const [enabled, setEnabled] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [repeat, setRepeat] = useState(false);
  const clips = useRef(new Map<string, HTMLAudioElement>());
  const current = useRef<HTMLAudioElement | null>(null);
  const queued = useRef<{ src: string; controller: AbortController } | null>(null);
  const clearQueue = useCallback(() => {
    queued.current?.controller.abort();
    queued.current = null;
  }, []);

  const stop = useCallback(() => {
    clearQueue();
    current.current?.pause();
    clearHighlight();
  }, [clearQueue]);

  useEffect(() => {
    setEnabled(browserStorage.getItem(preference) !== "off");
    return stop;
  }, [stop]);

  const start = useCallback((src: string) => {
    if (typeof Audio === "undefined") return;
    clearQueue();
    let clip = clips.current.get(src);
    if (!clip) {
      clip = new Audio(src);
      clips.current.set(src, clip);
    }
    current.current?.pause();
    clearHighlight();
    current.current = clip;
    clip.onplaying = () => {
      if (clip === current.current) readAlong(clip);
    };
    const speech = !src.startsWith("/sounds/");
    clip.playbackRate = speech ? speed : 1;
    let remaining = speech && repeat ? 2 : 0;
    clip.onended = () => {
      if (current.current === clip && remaining-- > 0)
        void clip.play().catch(() => { /* Playback can be interrupted by navigation. */ });
    };
    clip.currentTime = 0;
    // A blocked or interrupted sound must never interrupt practice.
    void clip.play().catch(() => {});
  }, [clearQueue, speed, repeat]);

  const play = useCallback(
    (effect: SoundEffect) => {
      if (!enabled || typeof Audio === "undefined") return;
      start("/sounds/" + effect + ".wav");
    },
    [enabled, start],
  );

  const say = useCallback(
    (src: string, afterCurrent = false) => {
      if (!enabled || !src || typeof Audio === "undefined") return;
      const playing = current.current;
      if (afterCurrent && playing && !playing.paused && !playing.ended) {
        if (queued.current?.src === src) return;
        clearQueue();
        const controller = new AbortController();
        queued.current = { src, controller };
        playing.addEventListener("ended", () => start(src), {
          once: true,
          signal: controller.signal,
        });
        return;
      }
      start(src);
    },
    [clearQueue, enabled, start],
  );

  const toggle = useCallback(() => {
    if (enabled) stop();
    browserStorage.setItem(preference, enabled ? "off" : "on");
    setEnabled(!enabled);
  }, [enabled, stop]);

  return { speed, setSpeed, repeat, setRepeat, enabled, toggle, play, say, replay: start, stop };
}
