import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { hitDailyLimit } from "../lib/dailyLimit.ts";
import { spend } from "../server/usage.ts";

function database() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(readFileSync(new URL("../migrations/0001_accounts.sql", import.meta.url), "utf8"));
  return {
    prepare: (sql) => ({ bind: (...values) => ({
      first: async () => sqlite.prepare(sql).get(...values) ?? null,
      run: async () => sqlite.prepare(sql).run(...values),
    }) }),
    days: () => sqlite.prepare("SELECT DISTINCT day FROM usage").all().map((row) => row.day),
  };
}

test("one network can finish several first days, then stops for the day", async () => {
  const db = database();
  for (let i = 0; i < 40; i++) assert.equal(await spend(db, "2026-12-28", "office", "conversation"), true);
  assert.equal(await spend(db, "2026-12-28", "office", "conversation"), false);
  assert.equal(await spend(db, "2026-12-28", "home", "conversation"), true);
  assert.equal(await spend(db, "2026-12-28", "office", "photo"), true);
  assert.equal(await spend(db, "2026-12-29", "office", "conversation"), true);
  assert.deepEqual(db.days(), ["2026-12-29"]);
});

test("all networks together stop at the site limit", async () => {
  const db = database();
  let allowed = 0;
  for (let network = 0; network < 12; network++)
    for (let i = 0; i < 10; i++) allowed += await spend(db, "2026-12-28", "n" + network, "photo");
  assert.equal(allowed, 100);
});

test("only the daily limit is reported as one that waits for the reset", async () => {
  assert.equal(await hitDailyLimit(Response.json({ error: "daily" }, { status: 429 })), true);
  assert.equal(await hitDailyLimit(Response.json({ error: true }, { status: 429 })), false);
  assert.equal(await hitDailyLimit(new Response("busy", { status: 429 })), false);
  assert.equal(await hitDailyLimit(Response.json({ error: "daily" }, { status: 502 })), false);
});
