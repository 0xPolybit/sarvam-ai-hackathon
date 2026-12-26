import assert from "node:assert/strict";
import test from "node:test";
import { matchesAnswer } from "../lib/learning.ts";
import { matchesSpeech } from "../lib/learning.ts";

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
