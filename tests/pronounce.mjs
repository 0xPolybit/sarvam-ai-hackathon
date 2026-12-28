import assert from "node:assert/strict";
import test from "node:test";
import { chapters, chapterStops } from "../content/chapters.ts";
import { languageOrder } from "../content/languages.ts";
import { pronounce } from "../lib/pronounce.ts";

test("phrases the model misread are spelled as written", () => {
  assert.equal(pronounce("ನಾನು ಈ ಊರಿಗೆ ಹೊಸಬ", "kn", "en"), "Naanu ee oorige hosaba");
  assert.equal(pronounce("ಬಸ್ ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ?", "kn", "en"), "Bas nildaana ellide?");
  assert.equal(pronounce("ಸ್ವಲ್ಪ", "kn", "en"), "Swalpa");
});

test("learners with another app language read it in their own script", () => {
  assert.equal(pronounce("ಸ್ವಲ್ಪ", "kn", "hi"), "स्वल्प");
  assert.equal(pronounce("ধন্যবাদ", "bn", "hi"), "धन्यबाद");
  assert.equal(pronounce("ಸ್ವಲ್ಪ", "kn", "ur"), "Swalpa");
  assert.equal(pronounce("MG Road ಗೆ", "kn", "en"), "MG Road ge");
  assert.equal(pronounce("شکریہ", "ur", "en"), null);
});

// Doubled letters are spelling choices in the course, not different sounds.
const sound = (text) => text.toLowerCase().replace(/[^a-z]/g, "")
  .replace(/ee/g, "i").replace(/oo/g, "u").replace(/(.)\1/g, "$1").replace(/w/g, "v").replace(/([td])h/g, "$1");

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++)
    row = row.reduce((next, up, j) => [...next, j ? Math.min(up + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : i], []);
  return row[b.length];
}

test("spellings stay close to the course romanizations in every script", () => {
  for (const target of languageOrder.filter((code) => code !== "ur")) {
    const scores = Object.keys(chapters).flatMap((chapter) => chapterStops(target, chapter))
      .filter(({ phrase, roman }) => phrase && roman && !/[A-Za-z]/.test(phrase))
      .map(({ phrase, roman }) => {
        const [ours, theirs] = [sound(pronounce(phrase, target, "en")), sound(roman)];
        return 1 - distance(ours, theirs) / Math.max(ours.length, theirs.length);
      });
    const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    assert.ok(scores.length > 20 && average >= 0.9, `${target}: ${average.toFixed(3)} over ${scores.length}`);
  }
});
