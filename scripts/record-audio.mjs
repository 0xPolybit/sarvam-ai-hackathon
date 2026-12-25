import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { createSarvamClient, speechLanguages } from "../server/sarvam.ts";
import {
  normalizePhrase,
  phraseCatalog,
  speech,
  speechText,
} from "./audio-catalog.mjs";

const root = new URL("../", import.meta.url);
const audioRoot = new URL("public/audio/", root);
const manifestPath = new URL("content/audio.json", root);
const isRecording = (audio) =>
  audio.length >= 44 &&
  audio.subarray(0, 4).toString() === "RIFF" &&
  audio.subarray(8, 12).toString() === "WAVE";
const fileName = (text) =>
  createHash("sha1").update(text, "utf8").digest("hex").slice(0, 12) + ".wav";

async function loadManifest() {
  try {
    return JSON.parse(await readFile(manifestPath, "utf8"));
  } catch {
    return {};
  }
}

async function saveManifest(manifest) {
  const ordered = Object.fromEntries(
    Object.keys(speech).map((language) => [
      language,
      Object.fromEntries(
        Object.entries(manifest[language] ?? {}).sort(([a], [b]) =>
          a.localeCompare(b),
        ),
      ),
    ]),
  );
  const destination = fileURLToPath(manifestPath);
  const temporary = destination + ".tmp";
  await writeFile(temporary, JSON.stringify(ordered, null, 2) + "\n");
  await rename(temporary, destination);
}

async function existing(language, text, manifest) {
  const file = manifest[language]?.[text] ?? fileName(text);
  try {
    const audio = await readFile(new URL(`${language}/${file}`, audioRoot));
    if (!isRecording(audio)) return null;
    manifest[language] ??= {};
    manifest[language][text] = file;
    return file;
  } catch {
    return null;
  }
}

const { values } = parseArgs({
  options: {
    live: { type: "boolean" },
    lang: { type: "string" },
  },
});

const languages = values.lang ? [values.lang] : Object.keys(speech);
if (
  languages.some((language) => !speechLanguages.includes(speech[language]?.code))
) {
  console.error("Usage: npm run sarvam:record -- [--live] [--lang kn|hi|bn]");
  process.exit(1);
}

const catalog = phraseCatalog();
const manifest = await loadManifest();
const pending = [];
let recorded = 0;
for (const language of languages) {
  for (const text of catalog[language]) {
    if (await existing(language, text, manifest)) {
      recorded++;
      continue;
    }
    pending.push({ language, text });
  }
}

if (!values.live) {
  for (const language of languages)
    console.log(
      `${language}: ${catalog[language].length} phrases, ${catalog[language].length - pending.filter((item) => item.language === language).length} already recorded, ${pending.filter((item) => item.language === language).length} to record.`,
    );
  console.log(
    `Dry run: ${pending.length} phrases need Bulbul v4 Flash. Add --live to record them.`,
  );
  process.exit(0);
}

if (!pending.length) {
  await saveManifest(manifest);
  console.log("All phrases are already recorded.");
  process.exit(0);
}

const client = createSarvamClient(process.env.SARVAM_API_KEY ?? "");
let requestCount = 0;
for (const [index, { language, text }] of pending.entries()) {
  await mkdir(new URL(`${language}/`, audioRoot), { recursive: true });
  let audio;
  for (let attempt = 1; ; attempt++) {
    try {
      audio = await client.synthesize(
        speechText(language, text),
        speech[language].code,
        speech[language].speaker,
      );
      requestCount++;
      break;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const retryable = /HTTP (429|500|502|503|504)\.|fetch failed|timeout/i.test(
        message,
      );
      if (!retryable || attempt >= 4) throw error;
      const wait = attempt * 4000;
      console.log(`Retrying ${language} in ${wait / 1000}s: ${message}`);
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }
  if (!isRecording(audio)) throw new Error(`Invalid WAV audio for ${text}.`);
  const file = fileName(text);
  await writeFile(new URL(`${language}/${file}`, audioRoot), audio);
  manifest[language] ??= {};
  manifest[language][text] = file;
  await saveManifest(manifest);
  console.log(
    `[${index + 1}/${pending.length}] ${language} ${file} ${audio.length}b ${text}`,
  );
}
console.log(
  `Recorded ${requestCount} new clips. Manifest updated at content/audio.json.`,
);
