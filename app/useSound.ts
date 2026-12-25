import { useCallback, useEffect, useRef, useState } from "react";
import type { SoundEffect } from "../lib/useParley";

const preference = "parley-sound";

export function useSound() {
  const [enabled, setEnabled] = useState(true);
  const clips = useRef(new Map<string, HTMLAudioElement>());
  const current = useRef<HTMLAudioElement | null>(null);
  const queuedKey = useRef("");
  const token = useRef(0);

  useEffect(() => {
    setEnabled(localStorage.getItem(preference) !== "off");
    return () => current.current?.pause();
  }, []);

  const start = useCallback((src: string) => {
    if (typeof Audio === "undefined") return;
    token.current++;
    queuedKey.current = "";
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
  }, []);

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
      const active = Boolean(playing && !playing.paused && !playing.ended);
      if (afterCurrent && active) {
        if (queuedKey.current === src) return;
        const wait = ++token.current;
        queuedKey.current = src;
        playing!.addEventListener(
          "ended",
          () => {
            if (token.current !== wait) return;
            queuedKey.current = "";
            start(src);
          },
          { once: true },
        );
        return;
      }
      start(src);
    },
    [enabled, start],
  );

  const toggle = useCallback(() => {
    if (enabled) current.current?.pause();
    localStorage.setItem(preference, enabled ? "off" : "on");
    setEnabled(!enabled);
  }, [enabled]);

  return { enabled, toggle, play, say };
}
