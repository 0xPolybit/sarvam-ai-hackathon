import { readFileSync, writeFileSync } from "node:fs";
import { wordStarts } from "../lib/wordTiming.ts";

const root = new URL("../", import.meta.url);
const catalog = JSON.parse(readFileSync(new URL("content/audio.json", root), "utf8"));
const offsets = {};
for (const [language, phrases] of Object.entries(catalog)) {
  for (const [text, file] of Object.entries(phrases)) {
    if (!/\s/u.test(text.trim())) continue;
    const wav = readFileSync(new URL(`public/audio/${language}/${file}`, root));
    if (wav.readUInt16LE(20) !== 1 || wav.readUInt16LE(22) !== 1 ||
        wav.readUInt16LE(34) !== 16 || wav.toString("ascii", 36, 40) !== "data") {
      throw Error("Expected mono 16-bit PCM with a 44-byte header: " + file);
    }
    const frame = Math.round(wav.readUInt32LE(24) / 100) * 2;
    const energy = [];
    for (let i = 44; i < wav.length; i += frame) {
      let sum = 0;
      for (let j = i; j < Math.min(i + frame, wav.length); j += 2) sum += Math.abs(wav.readInt16LE(j));
      energy.push(sum);
    }
    const peak = Math.max(1, ...energy);
    offsets[language + "/" + file] = wordStarts(text, energy.map(n => n / peak))
      .map(n => Math.round(n * 10000) / 10000);
  }
}
writeFileSync(new URL("content/word-timing.json", root), JSON.stringify(offsets, null, 0) + "\n");
