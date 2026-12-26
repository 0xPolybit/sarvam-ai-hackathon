export const situationDuration = 120;
export const situationReplyLimit = 300;

export type Situation = {
  title: string;
  setup: string;
  goal: string;
  turns: [{ line: string; meaning: string }, { line: string; meaning: string }];
};

export function shortText(
  value: unknown,
  length = situationReplyLimit,
): value is string {
  return (
    typeof value === "string" && Boolean(value.trim()) && value.length <= length
  );
}

export function isSituation(value: unknown): value is Situation {
  if (!value || typeof value !== "object") return false;
  const draft = value as Partial<Situation>;
  return (
    shortText(draft.title, 80) &&
    shortText(draft.setup) &&
    shortText(draft.goal) &&
    Array.isArray(draft.turns) &&
    draft.turns.length === 2 &&
    draft.turns.every(
      (turn) => turn && shortText(turn.line) && shortText(turn.meaning),
    )
  );
}

export type SituationGrade = "met" | "partial" | "missed" | "unclear";

export function practiceMode(random: number) {
  return random < 0.5 ? "words" : "situation";
}
