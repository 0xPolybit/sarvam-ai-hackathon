import { useEffect, useRef, useState } from "react";
import { reduced } from "./motion";

/** The meter's number, which counts to a new fare instead of jumping. */
export function Fare({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    const from = current.current;
    const started = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = reduced()
        ? 1
        : Math.min(1, Math.max(0, now - started) / 500);
      current.current = Math.round(
        value + (from - value) * (1 - progress) ** 3,
      );
      setShown(current.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    if (from !== value) frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <strong>₹{shown}</strong>;
}
