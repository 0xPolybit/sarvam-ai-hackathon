import type { LanguageCode } from "../content/languages.ts";
import { shortText } from "./situation.ts";

export const streetStops = {
  chai: { name: "Chai stall", goal: "Order tea and a snack", person: "the tea seller", mood: "cheer", vehicle: "auto" },
  market: { name: "Local market", goal: "Agree on a price with a vendor", person: "the vendor", mood: "think", vehicle: "toto" },
  station: { name: "Railway station", goal: "Find your train and platform", person: "the railway enquiry clerk", mood: "happy", vehicle: "bus" },
  restaurant: { name: "Restaurant", goal: "Order food and explain a dietary preference", person: "the waiter", mood: "happy", vehicle: "taxi" },
} as const;

export type StreetStop = keyof typeof streetStops;
export const streetTurnLimit = 4;

export function streetDay(date = new Date()) {
  return date.toLocaleDateString("sv-SE");
}

export function dailyStreetStop(day = streetDay()): StreetStop {
  const stops = Object.keys(streetStops) as StreetStop[];
  const dayNumber = Date.parse(day) / 86_400_000;
  return stops[dayNumber % stops.length];
}

export type StreetTurn = { line: string; reply: string };
export type Suggestion = { phrase: string; roman: string; meaning: string };

/** Why a reply cannot reach the goal, whatever the models think of it. */
export type StreetHint = "language" | "repeat";

export type StreetReply = {
  line: string;
  meaning: string;
  feedback: string;
  roman?: string;
  clue?: string;
  better?: Suggestion | null;
  hint?: StreetHint | null;
  outcome: "continue" | "success";
};

export function isSuggestion(value: unknown): value is Suggestion {
  if (!value || typeof value !== "object") return false;
  const suggestion = value as Partial<Suggestion>;
  return shortText(suggestion.phrase) && shortText(suggestion.roman) && shortText(suggestion.meaning);
}

export function isStreetReply(value: unknown): value is StreetReply {
  if (!value || typeof value !== "object") return false;
  const reply = value as Partial<StreetReply>;
  return shortText(reply.line) && shortText(reply.meaning) &&
    typeof reply.feedback === "string" && reply.feedback.length <= 300 &&
    (reply.roman === undefined || shortText(reply.roman)) &&
    (reply.clue === undefined || shortText(reply.clue)) &&
    (reply.better == null || isSuggestion(reply.better)) &&
    (reply.outcome === "continue" || reply.outcome === "success");
}

const scripts: Record<LanguageCode, RegExp> = {
  hi: /\p{Script=Devanagari}/u,
  mr: /\p{Script=Devanagari}/u,
  bn: /\p{Script=Bengali}/u,
  te: /\p{Script=Telugu}/u,
  ta: /\p{Script=Tamil}/u,
  gu: /\p{Script=Gujarati}/u,
  // Spoken Urdu is often written in Devanagari, so either script is an attempt.
  ur: /\p{Script=Arabic}|\p{Script=Devanagari}/u,
  kn: /\p{Script=Kannada}/u,
  or: /\p{Script=Oriya}/u,
  ml: /\p{Script=Malayalam}/u,
};

// shortcut: only catches replies made entirely of these words; Prism judges the rest.
const english = new Set(
  ("a about am an and any are ask at bargain be by can cheaper coffee could discount does eat expensive fine food for from " +
    "get give go good have hello help here hi hotel how i in is it its let like lower make many much my name need no not of " +
    "off ok okay on one or please platform price reach room rupees say she sorry spicy sugar take tea than thank thanks that the " +
    "there they this to too train two under want was water we what when where which why will with without would yes you your").split(" "),
);

const words = (text: string) =>
  text.normalize("NFC").toLowerCase().match(/[\p{L}\p{M}]+/gu) ?? [];

export const sameWords = (a: string, b: string) => words(a).join(" ") === words(b).join(" ");

export function replyHint(turns: StreetTurn[], target: LanguageCode): StreetHint | null {
  const last = turns.at(-1);
  if (!last) return null;
  const said = words(last.reply);
  if (!said.length) return null;
  const latin = said.every((word) => /^\p{Script=Latin}+$/u.test(word));
  if (latin ? said.every((word) => english.has(word)) : !scripts[target].test(last.reply))
    return "language";
  const key = said.join(" ");
  const parroted = key === words(last.line).join(" ");
  // One-word answers such as "yes" can fairly come up twice.
  const repeated = said.length > 1 &&
    turns.slice(0, -1).some((turn) => words(turn.reply).join(" ") === key);
  return parroted || repeated ? "repeat" : null;
}
