
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { cultureInterests, cultureMapsUrl, culturePlaces } from "../content/culture.ts";
import { cities, languageOrder } from "../content/languages.ts";
import { recipes } from "../content/recipes.ts";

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

test("each city has an illustrated recipe with ingredients, a method and a source", () => {
  for (const city of languageOrder) {
    const recipe = recipes[city];
    assert.ok(recipe.ingredients.length >= 4 && recipe.steps.length >= 3);
    assert.ok(recipe.servings > 0 && recipe.minutes > 0);
    assert.equal(new URL(recipe.source).protocol, "https:");
    assert.ok(existsSync(new URL(`../public/recipes/${recipe.id}.webp`, import.meta.url)), recipe.name);
  }
});
