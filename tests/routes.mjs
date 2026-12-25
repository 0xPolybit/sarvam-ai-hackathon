import assert from "node:assert/strict";
import test from "node:test";
import { chapters, chapterStops } from "../content/chapters.ts";
import {
  cities,
  languageOrder,
  parseRoute,
  routeKey,
  suggestions,
} from "../content/languages.ts";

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
  for (const target of languageOrder) {
    for (const chapter of Object.keys(chapters)) {
      const stops = chapterStops(target, chapter);
      assert.equal(stops.length, 9);
      for (const stop of stops) {
        assert.ok(stop.phrase.trim());
        assert.ok(stop.roman.trim());
        assert.ok(stop.note.en.trim());
      }
    }
  }
});
