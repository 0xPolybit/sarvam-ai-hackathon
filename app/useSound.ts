import { browserStorage } from "../lib/browserStorage";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SoundEffect } from "../lib/useParley";

const preference = "parley-sound";

export function useSound() {
  const [enabled, setEnabled] = useState(true);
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
    current.current = clip;
    clip.currentTime = 0;
    // A blocked or interrupted sound must never interrupt practice.
    void clip.play().catch(() => {});
  }, [clearQueue]);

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

  return { enabled, toggle, play, say, replay: start, stop };
}
