import { browserStorage } from "./browserStorage.ts";

type Result = { due: number; level: number; last: number };
export function schedule(level: number, correct: boolean, now = Date.now()): Result {
  const days = [1, 3, 7, 14, 30];
  return {
    level: correct ? Math.min(level + 1, days.length) : 0,
    due: now + (correct ? days[Math.min(level, days.length - 1)] * 86400000 : 60000),
    last: now,
  };
}

export function reviews(key: string): Map<string, Result> {
  try {
    const saved = JSON.parse(browserStorage.getItem(key + "-reviews") ?? "[]");
    return new Map(saved.filter(([text, r]: [string, Result]) =>
      typeof text === "string" && Number.isFinite(r.due) && Number.isInteger(r.level) && r.level >= 0));
  } catch {
    return new Map();
  }
}

export function recordReview(key: string, text: string, correct: boolean) {
  const day = new Date().toLocaleDateString("sv-SE");
  browserStorage.setItem(key + "-practice-" + day, "1");
  const saved = reviews(key);
  saved.set(text, schedule(saved.get(text)?.level ?? 0, correct));
  browserStorage.setItem(key + "-reviews", JSON.stringify([...saved]));
}
