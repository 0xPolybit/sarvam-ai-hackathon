import { useEffect, useRef, useState } from "react";
import type { SoundEffect } from "../lib/useParley";

const preference = "parley-sound";

export function useSound() {
  const [enabled, setEnabled] = useState(true);
  const clips = useRef(new Map<SoundEffect, HTMLAudioElement>());
  const current = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setEnabled(localStorage.getItem(preference) !== "off");
    return () => current.current?.pause();
  }, []);

  function play(effect: SoundEffect) {
    if (!enabled || typeof Audio === "undefined") return;
    let clip = clips.current.get(effect);
    if (!clip) {
      clip = new Audio("/sounds/" + effect + ".wav");
      clips.current.set(effect, clip);
    }
    current.current?.pause();
    current.current = clip;
    clip.currentTime = 0;
    // A blocked or interrupted sound must never interrupt practice.
    void clip.play().catch(() => {});
  }

  function toggle() {
    if (enabled) current.current?.pause();
    localStorage.setItem(preference, enabled ? "off" : "on");
    setEnabled(!enabled);
  }

  return { enabled, toggle, play };
}
