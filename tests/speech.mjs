import assert from "node:assert/strict";
import test from "node:test";
import {
  isCloseAnswer,
  matchesAnswer,
  matchesSpeech,
} from "../lib/learning.ts";

const phrase = {
  native: "ನಮಸ್ಕಾರ",
  roman: "Namaskara",
  alternatives: ["Namaskaara"],
};

test("speech matching accepts close pronunciations and rejects unrelated speech", () => {
  assert.equal(matchesSpeech("ನಮಸ್ಕಾರ", phrase), true);
  assert.equal(matchesSpeech(" ನಮಸ್ಕಾರ. ", phrase), true);
  assert.equal(matchesSpeech("Namaskaara", phrase), true);
  assert.equal(matchesSpeech("ನಮಸ್ಕರ", phrase), true);
  assert.equal(matchesSpeech("Namaskar", phrase), true);
  assert.equal(matchesSpeech("ಧನ್ಯವಾದಗಳು", phrase), false);
  assert.equal(matchesSpeech("", phrase), false);
  assert.equal(matchesAnswer("Namaskara", phrase), true);
});

test("close answer detection catches small typos only", () => {
  assert.equal(isCloseAnswer("Namaskar", phrase), true);
  assert.equal(isCloseAnswer("Namsakara", phrase), true);
  assert.equal(isCloseAnswer("Namaskara", phrase), false);
  assert.equal(isCloseAnswer("Namaskaara", phrase), false);
  assert.equal(isCloseAnswer("ಧನ್ಯವಾದಗಳು", phrase), false);
  assert.equal(isCloseAnswer("hello", phrase), false);
  assert.equal(isCloseAnswer("", phrase), false);
});
