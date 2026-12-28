import test from "node:test";
import assert from "node:assert/strict";
import { boundaries } from "../content/boundaries.ts";
import { introduceFamily } from "../content/familyScene.ts";
import { languageOrder } from "../content/languages.ts";
import { sceneLine } from "../content/lessonScenes.ts";
import { chapterStops } from "../content/chapters.ts";

test("every non-family topic has a distinct cue in each target language", () => {
  for (const target of languageOrder) {
    const cues = new Set();
    for (const chapter of ["Getting around", "Customs", "Local sayings"]) {
      for (const { category, phrase } of chapterStops(target, chapter)) {
        const cue = sceneLine(category, target);
        assert.ok(cue?.trim(), target + " " + category);
        assert.notEqual(cue, phrase);
        cues.add(cue);
      }
    }
    assert.equal(cues.size, 27);
    assert.equal(sceneLine("Parents", target), undefined);
  }
});

test("family recall completes the same sentence introduced earlier in every course", () => {
  for (const target of languageOrder) {
    for (const { category, phrase } of chapterStops(target, "Family relations")) {
      const prompt = introduceFamily(target, "____", category);
      assert.ok(prompt.includes("____"));
      assert.equal(prompt.replace("____", phrase), introduceFamily(target, phrase, category));
    }
  }
});

test("each refusal has a pronunciation and matching meaning in every interface language", () => {
  for (const target of languageOrder) {
    for (const language of ["en", ...languageOrder]) {
      const items = boundaries(target, language);
      assert.equal(new Set(items.map(item => item.native)).size, 4);
      for (const item of items) assert.ok(item.roman && item.meaning && item.native);
      if (language !== "en") assert.deepEqual(items.map(item => item.meaning),
        boundaries(language, "en").map(item => item.native));
    }
  }
});
