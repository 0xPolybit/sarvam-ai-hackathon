import assert from "node:assert/strict";
import test from "node:test";
import {
  apiPassed,
  createEntryCookie,
  entryCookieName,
  entryCookieSeconds,
  hasValidEntryCookie,
  verifyTurnstile,
} from "../lib/entry.ts";

test("entry cookie is signed, expires, and rejects tampering", async () => {
  const now = 1_000_000;
  const value = await createEntryCookie("test-secret", now);
  const request = new Request("https://parley.example/", {
    headers: { cookie: `${entryCookieName}=${value}` },
  });
  assert.equal(await hasValidEntryCookie(request, "test-secret", now + 1000), true);
  assert.equal(await hasValidEntryCookie(request, "other-secret", now + 1000), false);
  assert.equal(
    await hasValidEntryCookie(
      request,
      "test-secret",
      now + entryCookieSeconds * 1000,
    ),
    false,
  );

  const tampered = value.replace(/\.[^.]+$/, ".AAAA");
  const bad = new Request("https://parley.example/", {
    headers: { cookie: `${entryCookieName}=${tampered}` },
  });
  assert.equal(await hasValidEntryCookie(bad, "test-secret", now + 1000), false);
});

test("API routes require a valid entry cookie only when Turnstile is configured", async () => {
  const priorSite = process.env.TURNSTILE_SITE_KEY;
  const priorSecret = process.env.TURNSTILE_SECRET_KEY;
  delete process.env.TURNSTILE_SITE_KEY;
  delete process.env.TURNSTILE_SECRET_KEY;
  try {
    const request = new Request("https://parley.example/api/coach", { method: "POST" });
    assert.equal(await apiPassed(request), true);

    process.env.TURNSTILE_SITE_KEY = "site";
    process.env.TURNSTILE_SECRET_KEY = "secret";
    assert.equal(await apiPassed(request), false);

    const cookie = await createEntryCookie("secret");
    const passed = new Request("https://parley.example/api/coach", {
      method: "POST",
      headers: { cookie: `${entryCookieName}=${cookie}` },
    });
    assert.equal(await apiPassed(passed), true);
  } finally {
    if (priorSite === undefined) delete process.env.TURNSTILE_SITE_KEY;
    else process.env.TURNSTILE_SITE_KEY = priorSite;
    if (priorSecret === undefined) delete process.env.TURNSTILE_SECRET_KEY;
    else process.env.TURNSTILE_SECRET_KEY = priorSecret;
  }
});

test("Turnstile verification checks the token, action, and result", async () => {
  let call;
  const confirmed = await verifyTurnstile(
    "secret",
    "token",
    "203.0.113.7",
    async (url, init) => {
      call = { url, init };
      return Response.json({ success: true, action: "parley_entry" });
    },
  );
  assert.equal(confirmed, true);
  assert.equal(call.url, "https://challenges.cloudflare.com/turnstile/v0/siteverify");
  assert.equal(call.init.method, "POST");
  assert.equal(call.init.body.get("secret"), "secret");
  assert.equal(call.init.body.get("response"), "token");
  assert.equal(call.init.body.get("remoteip"), "203.0.113.7");

  assert.equal(
    await verifyTurnstile("secret", "token", undefined, async () =>
      Response.json({ success: false }),
    ),
    false,
  );
  assert.equal(
    await verifyTurnstile("secret", "token", undefined, async () =>
      Response.json({ success: true, action: "other_action" }),
    ),
    false,
  );
});
