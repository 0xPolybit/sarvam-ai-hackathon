import assert from "node:assert/strict";
import test from "node:test";
import { schedule } from "../lib/review.ts";

test("recall intervals grow, cap at a month and reset after a miss", () => {
  let level = 0;
  for (const days of [1, 3, 7, 14, 30, 30]) {
    const next = schedule(level, true, 0);
    assert.equal(next.due, days * 86400000);
    level = next.level;
  }
  assert.deepEqual(schedule(level, false, 0), { level: 0, due: 60000, last: 0 });
});
