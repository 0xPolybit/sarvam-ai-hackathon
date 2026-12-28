import { withinQuota } from "../../../server/quota";
import { languageOrder, type LanguageCode } from "../../../content/languages";
import { apiPassed } from "../../../lib/entry";
import { createSarvamClient, maxClipBytes, type SpeechLanguage } from "../../../server/sarvam";

const speechCodes: Record<LanguageCode, SpeechLanguage> = {
  hi: "hi-IN",
  bn: "bn-IN",
  mr: "mr-IN",
  te: "te-IN",
  ta: "ta-IN",
  gu: "gu-IN",
  ur: "ur-IN",
  kn: "kn-IN",
  or: "od-IN",
  ml: "ml-IN",
};

export const maxDuration = 30;
let windowStart = 0;
let calls = 0;

export async function POST(request: Request) {
  const failure = (status: number) =>
    Response.json({ error: true }, { status });
  if (!(await apiPassed(request))) return failure(403);
  if (request.headers.get("sec-fetch-site") === "cross-site")
    return failure(403);
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > maxClipBytes + 256_000) return failure(413);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return failure(400);
  }
  const file = form.get("file");
  const language = form.get("language");
  if (
    !(file instanceof File) ||
    !languageOrder.includes(language as LanguageCode)
  )
    return failure(400);
  if (!file.size) return failure(400);
  if (file.size > maxClipBytes) return failure(413);
  if (file.type && !file.type.startsWith("audio/")) return failure(415);

  const key = process.env.SARVAM_API_KEY;
  if (!key?.trim()) return failure(503);
  if (Date.now() - windowStart >= 60_000) {
    windowStart = Date.now();
    calls = 0;
  }
  if (calls >= 60) return failure(429);
  calls++;
  if (!(await withinQuota(request, "voice"))) return Response.json({ error: "daily" }, { status: 429 });

  try {
    const transcript = await createSarvamClient(key).transcribe(
      file,
      speechCodes[language as LanguageCode],
    );
    return Response.json(
      { transcript },
      { headers: { "cache-control": "no-store" } },
    );
  } catch {
    return failure(502);
  }
}
