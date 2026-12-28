import assert from "node:assert/strict";
import test from "node:test";
import { languageOrder } from "../content/languages.ts";
import { photoExampleKinds, photoExampleLines } from "../content/photoExamples.ts";
import { replyHint } from "../lib/street.ts";
import { photoLesson } from "../server/photoLesson.ts";
import { createSarvamClient } from "../server/sarvam.ts";

const phrase = { phrase: "ಒಂದು ಕಾಫಿ ಕೊಡಿ", roman: "Ondu coffee kodi", meaning: "One coffee, please" };
const lesson = {
  items: [{ text: "ಕಾಫಿ ₹25", meaning: "Coffee, 25 rupees" }],
  phrases: [phrase, phrase, phrase],
  place: "Café counter",
  goal: "Order a coffee",
};

const run = (content) => photoLesson(
  createSarvamClient("fixture-key", async (_url, request) => {
    const input = JSON.parse(JSON.parse(request.body).messages[1].content);
    assert.deepEqual(input.photoText, ["ಕಾಫಿ ₹25"]);
    assert.equal(input.interface, "ଓଡ଼ିଆ");
    return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify(content) } }] });
  }),
  { lines: ["ಕಾಫಿ ₹25"], target: "kn", language: "or" },
);

test("a photo becomes a lesson only when every part is usable", async () => {
  const spelled = { ...phrase, roman: "Ondu kaafi kodi" };
  assert.deepEqual(await run(lesson), { ...lesson, phrases: [spelled, spelled, spelled] });
  assert.equal(await run({ ...lesson, phrases: [phrase] }), null);
  assert.equal(await run({ ...lesson, items: [] }), null);
  assert.equal(await run({ ...lesson, goal: "" }), null);
});

test("every target language has example photos in its own script", () => {
  for (const target of languageOrder)
    for (const kind of photoExampleKinds) {
      const lines = photoExampleLines(target, kind);
      assert.equal(replyHint([{ line: "?", reply: lines.join(" ") }], target), null, `${target} ${kind}`);
      assert.ok(lines.every((line) => line.trim()));
    }
});
