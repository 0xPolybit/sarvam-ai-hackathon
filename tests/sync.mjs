import test from "node:test";
import assert from "node:assert/strict";
import { cleanValue, mergeProgress, syncable } from "../lib/sync.ts";

test("sync excludes private inputs and strips conversation text", () => {
  for (const k of ["parley-name","parley-profile","parley-hi-photo-en","parley-coach-hi-kn-en","parley-hi-revisit","__proto__"])
    assert.equal(syncable(k), false);
  assert.ok(!cleanValue("parley-hi-first-day", JSON.stringify({ auto: { talked: true, last: "private" } })).includes("private"));
});

test("an older device adds completions without rewinding newer preferences", () => {
  const key = "parley-hi-Getting around";
  const remote = { [key]: { value: '{"completed":[1]}', time: 3 }, parley: { value: "hi", time: 4 } };
  const local = { [key]: { value: '{"completed":[0]}', time: 1 }, parley: { value: "bn", time: 2 } };
  const merged = mergeProgress(remote, local);
  assert.deepEqual(JSON.parse(merged[key].value).completed, [0, 1]);
  assert.equal(merged.parley.value, "hi");
  assert.deepEqual(mergeProgress(merged, local), merged);
});
