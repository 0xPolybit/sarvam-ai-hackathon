import { withinQuota } from "../../../server/quota";
import { appLanguages } from "../../../content/ui";
import { coachMessageLimit } from "../../../lib/coach";
import { apiPassed } from "../../../lib/entry";
import { createSarvamClient, maxClipBytes } from "../../../server/sarvam";

export const maxDuration = 30;
const extensions: Record<string, string> = {
  "audio/webm": "webm",
  "audio/mp4": "m4a",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
};
let windowStart = 0;
let calls = 0;

export async function POST(request: Request) {
  const error = (status: number) => Response.json({ error: true }, { status });
  if (!(await apiPassed(request))) return error(403);
  if (request.headers.get("sec-fetch-site") === "cross-site") return error(403);
  const type =
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() ??
    "";
  if (!Object.hasOwn(extensions, type)) return error(415);
  if (Number(request.headers.get("content-length")) > maxClipBytes)
    return error(413);
  const language = new URL(request.url).searchParams.get("language");
  if (language !== "auto" && !appLanguages.some((code) => code === language))
    return error(400);
  const key = process.env.SARVAM_API_KEY?.trim();
  if (!key) return error(503);
  const reader = request.body?.getReader();
  if (!reader) return error(400);

  try {
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxClipBytes) {
        await reader.cancel();
        return error(413);
      }
      chunks.push(value);
    }
    if (!size) return error(400);
    if (Date.now() - windowStart >= 60_000) {
      windowStart = Date.now();
      calls = 0;
    }
    if (calls >= 30) return error(429);
    calls++;
    if (!(await withinQuota(request, "voice"))) return Response.json({ error: "daily" }, { status: 429 });

    const file = new File(
      [new Uint8Array(Buffer.concat(chunks))],
      `draft.${extensions[type]}`,
      { type },
    );
    const text = await createSarvamClient(key).dictate(
      file,
      language === "auto" ? "auto" : `${language}-IN`,
      request.signal,
    );
    return Response.json(
      { text: text.slice(0, coachMessageLimit) },
      { headers: { "cache-control": "no-store" } },
    );
  } catch {
    return error(502);
  }
}
