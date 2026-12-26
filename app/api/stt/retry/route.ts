import { apiPassed } from "../../../../lib/entry";
import { createSarvamClient } from "../../../../server/sarvam";

export const maxDuration = 15;
let windowStart = 0;
let calls = 0;

export async function POST(request: Request) {
  const noHint = () => Response.json({ hint: null });
  if (!(await apiPassed(request))) return new Response(null, { status: 403 });
  if (request.headers.get("sec-fetch-site") === "cross-site")
    return new Response(null, { status: 403 });
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 415 });

  const key = process.env.SARVAM_API_KEY;
  if (!key?.trim()) return noHint();
  try {
    const reader = request.body?.getReader();
    if (!reader) return noHint();
    const decoder = new TextDecoder();
    let body = "";
    let size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8192) {
        await reader.cancel();
        return new Response(null, { status: 413 });
      }
      body += decoder.decode(value, { stream: true });
    }
    const { transcript, expected, meaning } = JSON.parse(body + decoder.decode());
    const valid = (value: unknown): value is string =>
      typeof value === "string" && value.length <= 500 && Boolean(value.trim());
    if (!valid(transcript) || !valid(expected) || !valid(meaning)) return noHint();

    if (Date.now() - windowStart >= 60_000) {
      windowStart = Date.now();
      calls = 0;
    }
    if (calls >= 30) return noHint();
    calls++;
    const hint = await createSarvamClient(key).speechRetry(transcript, expected, meaning);
    return Response.json({ hint });
  } catch {
    return noHint();
  }
}
