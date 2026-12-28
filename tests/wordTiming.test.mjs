import test from "node:test";
import assert from "node:assert/strict";
import { wordStarts } from "../lib/wordTiming.ts";
import catalog from "../content/audio.json" with { type: "json" };
import offsets from "../content/word-timing.json" with { type: "json" };

test("every recorded multiword phrase has ordered offsets", () => {
  for (const [language, phrases] of Object.entries(catalog)) {
    for (const [text, file] of Object.entries(phrases)) {
      const words = text.trim().split(/\s+/u);
      if (words.length < 2) continue;
      const starts = offsets[language + "/" + file];
      assert.equal(starts.length, words.length);
      assert.equal(starts[0], 0);
      assert.ok(starts.every((n, i) => n < 1 && (!i || n > starts[i - 1])));
    }
  }
});

test("timing prefers nearby silence and falls back for generated speech", () => {
  const energy = Array(100).fill(1);
  energy[45] = 0;
  assert.deepEqual(wordStarts("one two", energy), [0, 0.45]);
  assert.deepEqual(wordStarts("  one   two "), [0, 0.5]);
  assert.deepEqual(wordStarts("नमस्कार"), [0]);
});
