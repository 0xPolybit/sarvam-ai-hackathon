export const entryCookieName = "parley_entry";
export const entryCookieSeconds = 60 * 60 * 12;
const encoder = new TextEncoder();

export type EntryConfig = { siteKey: string; secretKey: string };

export function entryConfig(): EntryConfig | null {
  const siteKey = process.env.TURNSTILE_SITE_KEY?.trim();
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  return siteKey && secretKey ? { siteKey, secretKey } : null;
}

function base64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function hmacKey(secret: string) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode("parley-entry:" + secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function createEntryCookie(secret: string, now = Date.now()) {
  const expires = now + entryCookieSeconds * 1000;
  const payload = String(expires);
  const signature = await crypto.subtle.sign(
    "HMAC",
    await hmacKey(secret),
    encoder.encode(payload),
  );
  return `${payload}.${base64Url(new Uint8Array(signature))}`;
}

function cookieValue(request: Request, name: string) {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    if (part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return "";
}

export async function hasValidEntryCookie(
  request: Request,
  secret: string,
  now = Date.now(),
) {
  const value = cookieValue(request, entryCookieName);
  const [payload, encoded, ...rest] = value.split(".");
  if (!payload || !encoded || rest.length) return false;
  const expires = Number(payload);
  if (!Number.isFinite(expires) || expires <= now) return false;
  try {
    return await crypto.subtle.verify(
      "HMAC",
      await hmacKey(secret),
      fromBase64Url(encoded),
      encoder.encode(payload),
    );
  } catch {
    return false;
  }
}

/** API routes stay open when Turnstile is not configured, and require a passed entry otherwise. */
export async function apiPassed(request: Request) {
  const config = entryConfig();
  if (!config) return true;
  return hasValidEntryCookie(request, config.secretKey);
}

export async function verifyTurnstile(
  secret: string,
  token: string,
  remoteip?: string,
  transport: typeof fetch = fetch,
) {
  const body = new URLSearchParams({ secret, response: token });
  if (remoteip) body.set("remoteip", remoteip);
  const response = await transport(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body,
      signal: AbortSignal.timeout(10_000),
    },
  );
  if (!response.ok) return false;
  const data = (await response.json()) as {
    success?: unknown;
    action?: unknown;
  };
  return (
    data?.success === true &&
    (data.action === undefined || data.action === "parley_entry")
  );
}
