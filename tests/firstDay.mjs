import assert from "node:assert/strict";
import test from "node:test";
import { chapterStops } from "../content/chapters.ts";
import { languageOrder } from "../content/languages.ts";
import { appLanguages } from "../content/ui.ts";
import audio from "../content/audio.json" with { type: "json" };
import { missions } from "../lib/firstDay.ts";

test("every city has the phrases, recordings, and local tip each first-day mission uses", () => {
  for (const target of languageOrder) {
    for (const [name, mission] of Object.entries(missions)) {
      const [chapter, indices] = mission.chapter;
      const phrases = indices.map((index) => chapterStops(target, chapter)[index].phrase);
      assert.ok(phrases.length + mission.ride.length > 0, name);
      for (const phrase of phrases)
        assert.ok(audio[target][phrase.normalize("NFC")], `${target} ${phrase}`);
      if (!mission.tip) continue;
      const { note } = chapterStops(target, mission.tip)[0];
      for (const language of appLanguages) assert.ok(note[language]?.trim(), `${target} ${name} tip in ${language}`);
    }
  }
});
