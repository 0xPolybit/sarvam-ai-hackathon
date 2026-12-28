import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { chapters, chapterStops, vocabulary } from "../content/chapters.ts";
import {
  cities,
  languageOrder,
  parseRoute,
  routeKey,
  suggestions,
} from "../content/languages.ts";
import {
  appLanguageNames,
  appLanguages,
  messages,
  translate,
} from "../content/ui.ts";
import {
  rideMeanings,
  uiTranslations,
  vocabNotes,
} from "../content/translations.ts";

const addedAppLanguages = ["mr", "te", "ta", "gu", "ur", "kn", "or", "ml"];

test("all ten languages suggest routes with complete chapter content", () => {
  assert.equal(languageOrder.length, 10);
  for (const home of languageOrder) {
    assert.ok(cities[home].name && cities[home].label && cities[home].city);
    assert.ok(suggestions[home].length >= 3);
    assert.equal(suggestions[home].includes(home), false);
    for (const target of suggestions[home]) {
      assert.notEqual(home, target);
      const saved = routeKey(home, target);
      assert.deepEqual(parseRoute(saved), { home, target });
    }
  }
  assert.equal(appLanguages.length, 11);
  for (const language of appLanguages)
    assert.ok(appLanguageNames[language]?.trim());
  for (const target of languageOrder) {
    for (const appLanguage of appLanguages)
      assert.ok(cities[target].names[appLanguage]?.trim());
    for (const chapter of Object.keys(chapters)) {
      const stops = chapterStops(target, chapter);
      assert.equal(stops.length, 9);
      for (const stop of stops) {
        assert.ok(stop.phrase.trim());
        assert.ok(stop.roman.trim());
        assert.ok(stop.note.en.trim());
        for (const appLanguage of ["hi", "bn", ...addedAppLanguages]) {
          assert.ok(stop.note[appLanguage]?.trim());
          if (!(stop.category in vocabulary))
            assert.ok(stop.meaning?.[appLanguage]?.trim());
        }
      }
    }
  }
  for (const message of Object.keys(messages)) {
    const slots = [...message.matchAll(/\{(\w+)\}/g)]
      .map((match) => match[1])
      .sort();
    for (const language of addedAppLanguages) {
      const translated = uiTranslations[message]?.[language] ?? "";
      assert.ok(translated.trim(), `${message} missing ${language}`);
      const translatedSlots = [...translated.matchAll(/\{(\w+)\}/g)]
        .map((match) => match[1])
        .sort();
      assert.deepEqual(
        translatedSlots,
        slots,
        `${message} placeholders in ${language}`,
      );
    }
  }
  for (const meaning of Object.keys(rideMeanings))
    for (const language of addedAppLanguages)
      assert.ok(rideMeanings[meaning][language]?.trim());
  for (const category of Object.keys(vocabulary))
    for (const language of addedAppLanguages)
      assert.ok(vocabNotes[category][language]?.trim());
});

test("translated counts put the total before the part", () => {
  for (const message of ["{done} of {total} complete", "{score} of {total} correct", "{step} of {total}"]) {
    for (const language of appLanguages.filter((code) => code !== "en")) {
      const numbers = translate(language, message, { total: 22, done: 3, score: 3, step: 3 }).match(/\d+/g);
      assert.deepEqual(numbers, ["22", "3"], `${message} in ${language}`);
    }
  }
});

test("ride phrases are explained in every added app language", () => {
  for (const file of ["course", "delhi", "kolkata"])
    for (const { meaning } of JSON.parse(readFileSync(new URL(`../content/${file}.json`, import.meta.url), "utf8")))
      for (const language of addedAppLanguages)
        assert.ok(meaning[language] ?? rideMeanings[meaning.en]?.[language], `${file} ${meaning.en} ${language}`);
});
