export const coachMessageLimit = 600;
export const coachReplyLimit = 1800;
export const coachHistoryLimit = 12;

export type CoachMessage = { role: "user" | "assistant"; text: string };

export function validCoachMessage(value: unknown): value is CoachMessage {
  if (!value || typeof value !== "object") return false;
  const { role, text } = value as Partial<CoachMessage>;
  return (
    (role === "user" || role === "assistant") &&
    typeof text === "string" &&
    Boolean(text.trim()) &&
    text.length <= (role === "user" ? coachMessageLimit : coachReplyLimit)
  );
}
