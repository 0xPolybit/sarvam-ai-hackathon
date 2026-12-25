import type { AppLanguage } from "../ui.ts";

export type LocalText = Partial<Record<AppLanguage, string>> & { en: string };

export type RideEntry = {
  native: string;
  roman: string;
  alternatives?: string[];
  meaning: LocalText;
};

export type CityEntry = {
  phrase: string;
  roman: string;
  meaning: LocalText;
  note: LocalText;
  reply?: string;
  replyRoman?: string;
};

export type VocabEntry = { phrase: string; roman: string };

export type TargetData = {
  ride: RideEntry[];
  city: Record<string, CityEntry>;
  vocab: Record<string, VocabEntry>;
};
