export const coachMessageLimit = 600;
export const coachReplyLimit = 1800;
export const coachHistoryLimit = 12;
export const coachWordLimit = 4;

export type CoachWord = { text: string; pronunciation: string };

export type CoachPhrase = { text: string; pronunciation: string; language: string };

export type CoachReply =
  | (CoachPhrase & { kind: "translation" })
  | (CoachPhrase & { kind: "meaning" | "reply"; gloss: string })
  | { kind: "answer"; text: string; words: CoachWord[] };

export type CoachMessage = {
  role: "user" | "assistant";
  text: string;
  reply?: CoachReply;
};

function validWord(value: unknown): value is CoachWord {
  if (!value || typeof value !== "object") return false;
  const { text, pronunciation } = value as Partial<CoachWord>;
  return (
    typeof text === "string" &&
    Boolean(text.trim()) &&
    text.length <= 120 &&
    typeof pronunciation === "string" &&
    pronunciation.length <= 180
  );
}

export function validCoachReply(value: unknown): value is CoachReply {
  if (!value || typeof value !== "object") return false;
  const reply = value as Partial<CoachReply>;
  if (reply.kind === "translation" || reply.kind === "meaning" || reply.kind === "reply") {
    return (
      typeof reply.text === "string" &&
      Boolean(reply.text.trim()) &&
      reply.text.length <= coachReplyLimit &&
      typeof reply.pronunciation === "string" &&
      reply.pronunciation.length <= coachReplyLimit &&
      typeof reply.language === "string" &&
      Boolean(reply.language) &&
      reply.language.length <= 8 &&
      (reply.kind === "translation" ||
        (typeof reply.gloss === "string" && Boolean(reply.gloss.trim()) && reply.gloss.length <= 240))
    );
  }
  if (reply.kind === "answer") {
    return (
      typeof reply.text === "string" &&
      Boolean(reply.text.trim()) &&
      reply.text.length <= coachReplyLimit &&
      Array.isArray(reply.words) &&
      reply.words.length <= coachWordLimit &&
      reply.words.every(validWord)
    );
  }
  return false;
}

export function validCoachMessage(value: unknown): value is CoachMessage {
  if (!value || typeof value !== "object") return false;
  const { role, text, reply } = value as Partial<CoachMessage>;
  if (
    (role !== "user" && role !== "assistant") ||
    typeof text !== "string" ||
    !text.trim() ||
    text.length > (role === "user" ? coachMessageLimit : coachReplyLimit)
  )
    return false;
  if (role === "user") return reply === undefined;
  return reply === undefined || validCoachReply(reply);
}
