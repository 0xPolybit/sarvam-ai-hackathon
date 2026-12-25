import test from "node:test";
import assert from "node:assert/strict";
import { respond, firstTries } from "../lib/ride.ts";
import course from "../content/course.json" with { type: "json" };

test("both paths have bridges and source references", () => {
  for (const p of course) {
    for (const language of ["en", "hi", "bn"]) {
      assert.ok(
        p.bridge.bn[language] && p.bridge.hi[language] && p.meaning[language],
      );
    }
    assert.ok(new Set(p.sources.split(" ")).size >= 2);
  }
});
test("fare has a floor, one discount, and explicit endings", () => {
  assert.deepEqual(respond(4, 99, 250, 210), { step: 4, fare: 250 });
  assert.deepEqual(respond(4, 4, 230, 210), { step: 5, fare: 210 });
  assert.deepEqual(respond(5, 4, 210, 170), { step: 5, fare: 210 });
  for (const n of [5, -1]) assert.equal(respond(4, n, 250, 210).step, 6);
});
test("walking away earns no extra phrase", () => {
  assert.equal(firstTries([], true, 4), 4);
  assert.equal(firstTries([1, 5], false, 5), 4);
});
