import { readFileSync } from "node:fs";
import { chapters, chapterStops } from "../content/chapters.ts";

export const speech = {
  kn: { code: "kn-IN", speaker: "chaitra_kn_conversation" },
  hi: { code: "hi-IN", speaker: "simran_hi_conversation" },
  bn: { code: "bn-IN", speaker: "roopa_bn_conversational" },
};

// The solo ride swaps the home destination for a rematch destination.
const soloPlaces = {
  kn: ["ಎಂ ಜಿ ರೋಡ್", "ಬ್ರಿಗೇಡ್ ರೋಡ್"],
  hi: ["साकेत", "रोहिणी"],
  bn: ["পার্ক স্ট্রিট", "গড়িয়াহাট"],
};

export function normalizePhrase(text) {
  return text.normalize("NFC").trim().replace(/\s+/gu, " ");
}

export function phraseCatalog() {
  const catalog = {};
  for (const language of Object.keys(speech)) {
    const route = JSON.parse(
      readFileSync(
        new URL(`../content/${language === "kn" ? "course" : language === "hi" ? "delhi" : "kolkata"}.json`, import.meta.url),
        "utf8",
      ),
    );
    const phrases = new Set();
    const add = (text) => {
      if (text) phrases.add(normalizePhrase(text));
    };
    for (const entry of route) add(entry.native);
    for (const chapter of Object.keys(chapters)) {
      for (const entry of chapterStops(language, chapter)) {
        add(entry.phrase);
        add(entry.reply);
      }
    }
    const [from, to] = soloPlaces[language];
    for (const entry of route)
      if (entry.native.includes(from))
        add(entry.native.replaceAll(from, to));
    catalog[language] = [...phrases].sort((a, b) =>
      a.localeCompare(b, language),
    );
  }
  return catalog;
}
