import { readFileSync } from "node:fs";
import { chapters, chapterStops } from "../content/chapters.ts";
import { cities } from "../content/languages.ts";
import { newTargets } from "../content/targets/index.ts";

export const speech = {
  kn: { code: "kn-IN", speaker: "chaitra_kn_conversation" },
  hi: { code: "hi-IN", speaker: "simran_hi_conversation" },
  bn: { code: "bn-IN", speaker: "roopa_bn_conversational" },
  mr: { code: "mr-IN", speaker: "ishita_mr_conversational" },
  te: { code: "te-IN", speaker: "kavitha_te_conversation" },
  ta: { code: "ta-IN", speaker: "meenakshi_ta_narration" },
  gu: { code: "gu-IN", speaker: "pooja_gu_conversational" },
  ur: { code: "hi-IN", speaker: "simran_hi_conversation" },
  or: { code: "od-IN", speaker: "subhashree_or_customer" },
  ml: { code: "ml-IN", speaker: "anagha_ml_companion" },
};

const legacyFiles = { kn: "course.json", hi: "delhi.json", bn: "kolkata.json" };
let urduSpeech;

export function normalizePhrase(text) {
  return text.normalize("NFC").trim().replace(/\s+/gu, " ");
}

export function speechText(language, text) {
  if (language !== "ur") return text;
  if (urduSpeech === undefined) {
    try {
      urduSpeech = JSON.parse(
        readFileSync(
          new URL("../content/urdu-speech.json", import.meta.url),
          "utf8",
        ),
      );
    } catch {
      urduSpeech = {};
    }
  }
  const spoken = urduSpeech[normalizePhrase(text)];
  if (!spoken)
    throw new Error(`Missing Urdu pronunciation for: ${normalizePhrase(text)}`);
  return spoken;
}

export function routeEntries(language) {
  if (language in legacyFiles)
    return JSON.parse(
      readFileSync(
        new URL(`../content/${legacyFiles[language]}`, import.meta.url),
        "utf8",
      ),
    );
  return newTargets[language].ride;
}

export function phraseCatalog() {
  const catalog = {};
  for (const language of Object.keys(speech)) {
    const route = routeEntries(language);
    const phrases = new Set();
    const add = (text) => {
      if (text) phrases.add(normalizePhrase(text));
    };
    for (const entry of route) add(entry.native);
    add(cities[language].morning.native);
    for (const chapter of Object.keys(chapters)) {
      for (const entry of chapterStops(language, chapter)) {
        add(entry.phrase);
        add(entry.reply);
      }
    }
    const [from, to] = [cities[language].script, cities[language].replacement];
    for (const entry of route)
      if (entry.native.includes(from))
        add(entry.native.replaceAll(from, to));
    catalog[language] = [...phrases].sort((a, b) =>
      a.localeCompare(b, language),
    );
  }
  return catalog;
}
