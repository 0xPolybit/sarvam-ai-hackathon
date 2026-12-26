import { shortText } from "./situation.ts";

export const voiceRideSeconds = 60;
export const firstDriverLine = "नमस्ते! आपको कहाँ जाना है?";
export const driverLineLimit = 240;

export type DriverReply = { line: string; phase: number };

export function isDriverReply(value: unknown, phase: number): value is DriverReply {
  if (!value || typeof value !== "object") return false;
  const reply = value as Partial<DriverReply>;
  return shortText(reply.line, driverLineLimit) && /[\u0904-\u0939]/.test(reply.line) &&
    typeof reply.phase === "number" && Number.isInteger(reply.phase) &&
    reply.phase >= phase && reply.phase <= Math.min(3, phase + 1);
}
