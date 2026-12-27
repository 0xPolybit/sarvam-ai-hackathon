
import { shortText } from "./situation.ts";

export const streetStops = {
  chai: { name: "Chai stall", goal: "Order tea and a snack", mood: "cheer", vehicle: "auto" },
  market: { name: "Local market", goal: "Agree on a price with a vendor", mood: "think", vehicle: "toto" },
  station: { name: "Railway station", goal: "Find your train and platform", mood: "happy", vehicle: "bus" },
  restaurant: { name: "Restaurant", goal: "Order food and explain a dietary preference", mood: "happy", vehicle: "taxi" },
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

export type StreetReply = {
  line: string;
  meaning: string;
  feedback: string;
  outcome: "continue" | "success";
};

export function isStreetReply(value: unknown): value is StreetReply {
  if (!value || typeof value !== "object") return false;
  const reply = value as Partial<StreetReply>;
  return shortText(reply.line) && shortText(reply.meaning) &&
    typeof reply.feedback === "string" && reply.feedback.length <= 300 &&
    (reply.outcome === "continue" || reply.outcome === "success");
}
