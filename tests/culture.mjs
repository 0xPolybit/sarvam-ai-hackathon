
import assert from "node:assert/strict";
import test from "node:test";
import { cultureInterests, cultureMapsUrl, culturePlaces } from "../content/culture.ts";
import { cities, languageOrder } from "../content/languages.ts";

test("every route city has a sourced recommendation for each interest", () => {
  for (const target of languageOrder) {
    const places = culturePlaces[target];
    assert.deepEqual(new Set(places.map((place) => place.interest)), new Set(cultureInterests));
    assert.equal(new Set(places.map((place) => place.id)).size, places.length);
    for (const place of places) {
      assert.ok(place.expect.length > 60);
      assert.equal(new URL(place.source).protocol, "https:");
      const maps = new URL(cultureMapsUrl(target, place));
      assert.equal(maps.origin, "https://www.google.com");
      assert.equal(maps.searchParams.get("api"), "1");
      assert.ok(maps.searchParams.get("query").includes(place.name));
      assert.ok(maps.searchParams.get("query").includes(cities[target].city));
    }
  }
});
