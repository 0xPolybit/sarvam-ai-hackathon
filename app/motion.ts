import { flushSync } from "react-dom";

export const easeOut = "cubic-bezier(0.23, 1, 0.32, 1)";
export const easeInOut = "cubic-bezier(0.77, 0, 0.175, 1)";
export const reduced = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Change screens in the direction the learner is heading. */
export function navigate(
  direction: "forward" | "back" | "open" | "close",
  change: () => void,
) {
  if (reduced() || !document.startViewTransition) return change();
  document.documentElement.dataset.nav = direction;
  // `ready` rejects when a newer transition replaces this one. The change still applies.
  document.startViewTransition(() => flushSync(change)).ready.catch(() => {});
}
