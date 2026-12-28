import type { Chapter } from "../content/chapters.ts";
import { browserStorage } from "./browserStorage.ts";
import { autoFare } from "./ride.ts";

/**
 * `ride` and `chapter` point at phrases the course already teaches and has recordings for.
 * `tip` names the chapter whose opening entry has a city-specific usage note that fits the moment.
 */
export const missions = {
  arrive: {
    name: "Railway station", goal: "Ask the way to the auto stand", person: "a railway porter who knows the way", mood: "happy", vehicle: "bus",
    ride: [], chapter: ["Getting around", [2, 7]], tip: "Customs",
  },
  auto: {
    name: "Find an auto", goal: "Say where you are going and ask for the meter", person: "the auto driver", fare: autoFare, mood: "happy", vehicle: "auto",
    ride: [1, 2], chapter: ["Getting around", []], tip: null,
  },
  fare: {
    name: "Settle the fare", goal: "Get a lower price and agree on it", person: "the auto driver", fare: autoFare, mood: "think", vehicle: "auto",
    ride: [6, 4, 5], chapter: ["Getting around", []], tip: null,
  },
  breakfast: {
    name: "Order breakfast", goal: "Order a dish and say how you like it", person: "the breakfast stall owner", mood: "cheer", vehicle: "toto",
    ride: [3], chapter: ["Customs", [8, 1]], tip: "Local sayings",
  },
  room: {
    name: "Reach your room", goal: "Introduce yourself and ask a question about the room", person: "the landlord", mood: "happy", vehicle: "taxi",
    ride: [0], chapter: ["Customs", [6, 1]], tip: "Getting around",
  },
} as const satisfies Record<string, {
  name: string; goal: string; person: string; fare?: typeof autoFare; mood: string; vehicle: string;
  ride: readonly number[]; chapter: readonly [Chapter, readonly number[]]; tip: Chapter | null;
}>;

export type Mission = keyof typeof missions;
export const missionOrder = Object.keys(missions) as Mission[];

/** `talked` is false when the learner used the phrase check because live conversation was unavailable. */
export type MissionResult = { talked: boolean; replies: number; last: string };
export type FirstDay = Partial<Record<Mission, MissionResult>>;

const key = (routeKey: string) => `${routeKey}-first-day`;

export function readFirstDay(routeKey: string): FirstDay {
  try {
    const saved = JSON.parse(browserStorage.getItem(key(routeKey)) ?? "{}");
    return Object.fromEntries(missionOrder.flatMap((mission) => {
      const result = saved?.[mission];
      return result && typeof result === "object"
        ? [[mission, {
            talked: result.talked === true,
            replies: Number.isInteger(result.replies) ? result.replies : 0,
            last: typeof result.last === "string" ? result.last.slice(0, 300) : "",
          }]]
        : [];
    }));
  } catch {
    return {};
  }
}

export function saveMission(routeKey: string, mission: Mission, result: MissionResult) {
  const day = readFirstDay(routeKey);
  // Replaying with the phrase check must not undo a finished conversation.
  if (!result.talked && day[mission]?.talked) return day;
  const next = { ...day, [mission]: result };
  browserStorage.setItem(key(routeKey), JSON.stringify(next));
  return next;
}

export const firstDayDone = (day: FirstDay) => missionOrder.every((mission) => day[mission]);
