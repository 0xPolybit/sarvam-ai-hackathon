import {
  createEntryCookie,
  entryConfig,
  entryCookieName,
  entryCookieSeconds,
  verifyTurnstile,
} from "../../../../lib/entry";

export const maxDuration = 15;
let windowStart = 0;
let calls = 0;

export async function POST(request: Request) {
  const failure = (status: number) => Response.json({ ok: false }, { status });
  if (request.headers.get("sec-fetch-site") === "cross-site")
    return failure(403);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return failure(415);
  const config = entryConfig();
  if (!config) return failure(503);
  if (Number(request.headers.get("content-length")) > 4096) return failure(413);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failure(400);
  }
  const token = (body as { token?: unknown } | null)?.token;
  if (typeof token !== "string" || !token.trim() || token.length > 2048)
    return failure(400);

  if (Date.now() - windowStart >= 60_000) {
    windowStart = Date.now();
    calls = 0;
  }
  if (calls >= 20) return failure(429);
  calls++;

  const remoteip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    undefined;
  try {
    if (!(await verifyTurnstile(config.secretKey, token, remoteip)))
      return failure(400);
    const cookie = await createEntryCookie(config.secretKey);
    const proto =
      request.headers.get("x-forwarded-proto") ??
      new URL(request.url).protocol.replace(":", "");
    const secure = proto === "https" ? "; Secure" : "";
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: {
        "content-type": "application/json",
        "cache-control": "no-store",
        "set-cookie": `${entryCookieName}=${cookie}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${entryCookieSeconds}${secure}`,
      },
    });
  } catch {
    return failure(502);
  }
}
