import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import {
  normalizePhrase,
  phraseCatalog,
  speech,
  speechText,
} from "../scripts/audio-catalog.mjs";

const manifest = JSON.parse(
  await readFile(new URL("../content/audio.json", import.meta.url), "utf8"),
);
const catalog = phraseCatalog();

test("every lesson, chapter, reply, and rematch phrase has a recording", async () => {
  assert.equal(Object.keys(speech).length, 10);
  for (const phrase of catalog.ur)
    assert.ok(speechText("ur", phrase).trim().length > 0);
  for (const language of Object.keys(speech)) {
    const expected = catalog[language];
    assert.ok(expected.length > 0);
    assert.deepEqual(
      Object.keys(manifest[language]).sort(),
      [...expected].sort(),
      `${language} manifest must match the phrase catalog`,
    );
    const files = new Set();
    for (const phrase of expected) {
      const file = manifest[language][phrase];
      const hash = createHash("sha1")
        .update(normalizePhrase(phrase), "utf8")
        .digest("hex")
        .slice(0, 12);
      assert.equal(file, hash + ".wav");
      files.add(file);
      const audio = await readFile(
        new URL(`../public/audio/${language}/${file}`, import.meta.url),
      );
      assert.equal(audio.subarray(0, 4).toString(), "RIFF");
      assert.equal(audio.subarray(8, 12).toString(), "WAVE");
      const byteRate = audio.readUInt32LE(28);
      assert.ok(audio.length > 44);
      assert.ok((audio.length - 44) / byteRate > 0.2, `${phrase} is too short`);
    }
    const onDisk = await readdir(
      new URL(`../public/audio/${language}/`, import.meta.url),
    );
    assert.equal(onDisk.length, files.size);
    for (const file of onDisk) assert.ok(files.has(file));
  }
});
