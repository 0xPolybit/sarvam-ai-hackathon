import { withinQuota } from "../../../server/quota";
import { languageOrder } from "../../../content/languages";
import { appLanguageNames } from "../../../content/ui";
import { apiPassed } from "../../../lib/entry";
import { photoLessonLines } from "../../../lib/photoLesson";
import { shortText } from "../../../lib/situation";
import { readJson } from "../../../server/body";
import { photoLesson } from "../../../server/photoLesson";
import { createSarvamClient } from "../../../server/sarvam";

export const maxDuration = 30;
let windowStart = 0;
let calls = 0;

export async function POST(request: Request) {
  const error = (status: number) => Response.json({ error: true }, { status });
  if (!(await apiPassed(request))) return error(403);
  if (request.headers.get("sec-fetch-site") === "cross-site") return error(403);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return error(415);
  const key = process.env.SARVAM_API_KEY?.trim();
  if (!key) return error(503);

  try {
    const body = await readJson(request, 32_768).catch(() => ({}));
    if (body === null) return error(413);
    const { lines, target, language } = body;
    if (
      !languageOrder.includes(target) ||
      typeof language !== "string" || !Object.hasOwn(appLanguageNames, language) ||
      !Array.isArray(lines) || !lines.length || lines.length > photoLessonLines ||
      !lines.every((line) => shortText(line))
    ) return error(400);

    if (Date.now() - windowStart >= 60_000) {
      windowStart = Date.now();
      calls = 0;
    }
    if (calls >= 10) return error(429);
    calls++;
    if (!(await withinQuota(request, "lesson"))) return Response.json({ error: "daily" }, { status: 429 });
    const lesson = await photoLesson(createSarvamClient(key), {
      lines, target, language: language as keyof typeof appLanguageNames,
    });
    return lesson
      ? Response.json({ lesson }, { headers: { "cache-control": "no-store" } })
      : error(502);
  } catch {
    return error(502);
  }
}
