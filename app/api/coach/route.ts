import { withinQuota } from "../../../server/quota";
import { appLanguages, type AppLanguage } from "../../../content/ui";
import {
  languageOrder,
  suggestions,
  type LanguageCode,
} from "../../../content/languages";
import { coachHistoryLimit, validCoachMessage } from "../../../lib/coach";
import { apiPassed } from "../../../lib/entry";
import { answerCoach } from "../../../server/coach";
import { createSarvamClient } from "../../../server/sarvam";

export const maxDuration = 60;
let windowStart = 0;
let calls = 0;

export async function POST(request: Request) {
  const failure = (status: number) =>
    Response.json({ error: true }, { status });
  if (!(await apiPassed(request))) return failure(403);
  if (request.headers.get("sec-fetch-site") === "cross-site")
    return failure(403);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return failure(415);

  let body;
  try {
    const reader = request.body?.getReader();
    if (!reader) return failure(400);
    const decoder = new TextDecoder();
    let text = "";
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 64_000) {
        await reader.cancel();
        return failure(413);
      }
      text += decoder.decode(value, { stream: true });
    }
    body = JSON.parse(text + decoder.decode());
  } catch {
    return failure(400);
  }

  const { history, home, target, language } = (body ?? {}) as {
    history?: unknown;
    home: LanguageCode;
    target: LanguageCode;
    language: AppLanguage;
  };
  if (
    !languageOrder.includes(home) ||
    !suggestions[home].includes(target) ||
    !appLanguages.includes(language) ||
    !Array.isArray(history) ||
    !history.length ||
    history.length > coachHistoryLimit ||
    !history.every(validCoachMessage) ||
    history.at(-1)?.role !== "user"
  )
    return failure(400);

  const key = process.env.SARVAM_API_KEY;
  if (!key?.trim()) return failure(503);
  if (Date.now() - windowStart >= 60_000) {
    windowStart = Date.now();
    calls = 0;
  }
  // Bound paid calls per server instance without storing client identifiers.
  if (calls >= 30) return failure(429);
  calls++;
  if (!(await withinQuota(request, "conversation"))) return Response.json({ error: "daily" }, { status: 429 });

  try {
    const reply = await answerCoach(
      createSarvamClient(key),
      history,
      home,
      target,
      language,
    );
    return Response.json(
      { reply },
      { headers: { "cache-control": "no-store" } },
    );
  } catch {
    return failure(502);
  }
}
