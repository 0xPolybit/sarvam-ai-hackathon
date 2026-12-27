import { browserStorage } from "./browserStorage";
import { isSuggestion, type Suggestion } from "./street";

/** A phrase worth saying again, with what the learner said first when it came from a conversation. */
export type Revisit = Suggestion & { said?: string; tip?: string };

const limit = 12;
const key = (routeKey: string) => `${routeKey}-revisit`;
const text = (value: unknown) => typeof value === "string" ? value.slice(0, 300) : undefined;

export function readRevisits(routeKey: string): Revisit[] {
  try {
    const saved: unknown = JSON.parse(browserStorage.getItem(key(routeKey)) ?? "[]");
    return Array.isArray(saved)
      ? saved.filter(isSuggestion).slice(0, limit).map((item: Revisit) => ({
          phrase: item.phrase, roman: item.roman, meaning: item.meaning, said: text(item.said), tip: text(item.tip),
        }))
      : [];
  } catch {
    return [];
  }
}

function write(routeKey: string, items: Revisit[]) {
  browserStorage.setItem(key(routeKey), JSON.stringify(items));
  return items;
}

export function addRevisits(routeKey: string, items: Revisit[]) {
  const phrases = new Set(items.map((item) => item.phrase));
  return write(routeKey, [
    ...items,
    ...readRevisits(routeKey).filter((item) => !phrases.has(item.phrase)),
  ].slice(0, limit));
}

export const removeRevisit = (routeKey: string, phrase: string) =>
  write(routeKey, readRevisits(routeKey).filter((item) => item.phrase !== phrase));
