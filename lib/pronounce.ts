import type { AppLanguage } from "../content/ui.ts";
import { similarity } from "./learning.ts";

// Unicode lays these scripts out in parallel, so a letter sits at the same offset in every block.
const blocks: Partial<Record<AppLanguage, number>> = {
  hi: 0x900, mr: 0x900, bn: 0x980, gu: 0xa80, or: 0xb00, ta: 0xb80, te: 0xc00, kn: 0xc80, ml: 0xd00,
};

const consonants: Record<number, string> = {
  0x15: "k", 0x16: "kh", 0x17: "g", 0x18: "gh", 0x19: "ng", 0x1a: "ch", 0x1b: "chh", 0x1c: "j", 0x1d: "jh", 0x1e: "ny",
  0x1f: "t", 0x20: "th", 0x21: "d", 0x22: "dh", 0x23: "n", 0x24: "t", 0x25: "th", 0x26: "d", 0x27: "dh", 0x28: "n", 0x29: "n",
  0x2a: "p", 0x2b: "ph", 0x2c: "b", 0x2d: "bh", 0x2e: "m", 0x2f: "y", 0x30: "r", 0x31: "r", 0x32: "l", 0x33: "l", 0x34: "zh",
  0x35: "v", 0x36: "sh", 0x37: "sh", 0x38: "s", 0x39: "h", 0x5f: "y", 0x71: "w",
};
const vowels: Record<number, string> = {
  0x05: "a", 0x06: "aa", 0x07: "i", 0x08: "ee", 0x09: "u", 0x0a: "oo", 0x0b: "ri",
  0x0d: "e", 0x0e: "e", 0x0f: "e", 0x10: "ai", 0x11: "o", 0x12: "o", 0x13: "o", 0x14: "au",
};
const signs: Record<number, string> = {
  0x3e: "aa", 0x3f: "i", 0x40: "ee", 0x41: "u", 0x42: "oo", 0x43: "ri",
  0x45: "e", 0x46: "e", 0x47: "e", 0x48: "ai", 0x49: "o", 0x4a: "o", 0x4b: "o", 0x4c: "au", 0x57: "au",
};
const nukta: Record<number, string> = { 0x15: "q", 0x17: "g", 0x1c: "z", 0x21: "d", 0x22: "dh", 0x2b: "f", 0x2f: "y" };
// Malayalam letters that carry no vowel, and the consonants they stand for.
const chillu: Record<number, number> = { 0x7a: 0x23, 0x7b: 0x28, 0x7c: 0x30, 0x7d: 0x32, 0x7e: 0x33, 0x7f: 0x15 };

type Sound = { code: number; onset: string; vowel: string; inherent: boolean };

// Tamil and Malayalam write hard and soft stops with one letter; its neighbours decide the sound.
function southern(sounds: Sound[], i: number, language: AppLanguage) {
  const { code, onset } = sounds[i];
  const before = sounds[i - 1];
  const next = sounds[i + 1];
  const joined = before && !before.vowel;
  const rolled = code === 0x31;
  if (joined && before.code === code) return rolled ? (language === "ta" ? "r" : "t") : code === 0x24 ? "th" : onset;
  if (!sounds[i].vowel && next?.code === code) return rolled || code === 0x24 ? "t" : code === 0x1a ? "c" : onset;
  const nasal = joined && [0x19, 0x1e, 0x23, 0x28, 0x29, 0x2e].includes(before.code);
  if (nasal && rolled) return language === "ta" ? "dr" : "t";
  if (code === 0x24) return language === "ta" && (nasal || (before?.vowel && sounds[i].vowel)) ? "dh" : "th";
  if (code === 0x1f && sounds[i].vowel && (nasal || before?.vowel)) return "d";
  if (language === "ml") return code === 0x1f && nasal ? "d" : onset;
  if (code === 0x1a) return nasal ? "j" : joined ? "ch" : "s";
  if (nasal || (before?.vowel && sounds[i].vowel)) return { 0x15: "g", 0x1f: "d", 0x2a: "b" }[code] ?? onset;
  return onset;
}

// Common Bengali words that keep the final vowel most words drop.
const openBengali = new Set(["কত", "যত", "তত", "এত", "মত", "বড়", "ছোট", "ভাল", "কেন"].map((word) => word.normalize("NFC")));

function romanWord(word: string, language: AppLanguage) {
  const sounds: Sound[] = [];
  const offsets = [...word].map((letter) => letter.codePointAt(0)! - blocks[language]!);
  const inherent = language === "bn" ? "o" : "a";
  offsets.forEach((offset) => {
    const last = sounds.at(-1);
    const code = chillu[offset] ?? offset;
    if (consonants[code]) {
      let onset = consonants[code];
      if (language === "bn" || language === "or") onset = { 0x2f: "j", 0x35: "b" }[code] ?? onset;
      if (language === "bn" && code === 0x38) onset = "sh";
      // Bengali doubles the consonant before a joined য.
      if (language === "bn" && code === 0x2f && last && last.code > 0x14 && !last.vowel) onset = last.onset.slice(0, 1) === "s" ? "sh" : last.onset;
      if (language === "bn" && code === 0x2c && last?.code === 0x38 && !last.vowel) onset = "";
      if (["gu", "kn", "te"].includes(language) && code === 0x2b) onset = "f";
      if (code === 0x35 && last?.code === 0x38 && !last.vowel) onset = "w";
      sounds.push({ code, onset, vowel: code === offset ? inherent : "", inherent: code === offset });
    } else if (vowels[offset]) sounds.push({
      code: 0,
      // Speech glides between these vowels, as in "baithiye".
      onset: offset === 0x0f && last && /[ai]$|ee$/.test(last.vowel) && blocks[language]! < 0xb00 && language !== "bn" ? "y" : "",
      vowel: vowels[offset],
      inherent: false,
    });
    else if (offset === 0x3c && last) last.onset = language === "bn" && last.code === 0x21 ? "r" : nukta[last.code] ?? last.onset;
    else if (last && (signs[offset] || offset === 0x4d)) Object.assign(last, { vowel: signs[offset] ?? "", inherent: false });
    else if (offset === 0x01 || offset === 0x02) sounds.push({ code: offset, onset: "n", vowel: "", inherent: false });
    else if (offset === 0x03) sounds.push({ code: offset, onset: "h", vowel: "", inherent: false });
    else if (offset >= 0x66 && offset <= 0x6f) sounds.push({ code: 0, onset: String(offset - 0x66), vowel: "", inherent: false });
  });

  // Hindi, Marathi, Gujarati and Bengali write an inherent vowel that speech drops.
  if (["hi", "mr", "gu", "bn"].includes(language)) {
    for (let i = sounds.length - 1; i > 0; i--) {
      const joined = !sounds[i - 1].vowel && sounds[i - 1].code > 0x14;
      const drops = i === sounds.length - 1
        ? !openBengali.has(word) && (!joined || !/^[yrlvbn]$/.test(sounds[i].onset))
        : !joined && sounds[i + 1].vowel && sounds[i + 1].code > 0x14;
      if (sounds[i].inherent && drops) sounds[i].vowel = "";
    }
  }

  return sounds.map((sound, i) => {
    const next = sounds[i + 1];
    let onset = language === "ta" || language === "ml" ? southern(sounds, i, language) : sound.onset;
    if (sound.code === 0x02 && !next && (language === "mr" || (language === "gu" && sounds[i - 1]?.vowel === "u"))) return "";
    if (sound.code === 0x02) {
      const labial = next && next.code >= 0x2a && next.code <= 0x2e;
      const south = ["te", "kn", "ml", "ta"].includes(language);
      onset = labial || (south && (!next || next.code >= 0x2f)) ? "m" : language === "bn" && !next ? "ng" : "n";
    }
    // "ng" before k or g, and "ny" before ch or j, are written with a plain n.
    if ((sound.code === 0x19 || sound.code === 0x1e) && !sound.vowel && next) onset = next.code === sound.code ? "" : "n";
    if (!sound.vowel && next?.onset.startsWith("ch") && sound.onset === "ch") onset = "c";
    // A final Malayalam stop ends in a short u.
    if (language === "ml" && !next && !sound.vowel && word.endsWith("\u0d4d") && sound.code !== 0x38) return onset + "u";
    return onset + sound.vowel;
  }).join("");
}

// Letters missing from a script, mapped to the closest one readers of it use.
const nearest: Record<number, number> = {
  0x0e: 0x0f, 0x12: 0x13, 0x46: 0x47, 0x4a: 0x4b, 0x0d: 0x0f, 0x11: 0x13, 0x45: 0x47, 0x49: 0x4b, 0x01: 0x02,
  0x16: 0x15, 0x17: 0x15, 0x18: 0x15, 0x1b: 0x1a, 0x1d: 0x1c, 0x20: 0x1f, 0x21: 0x1f, 0x22: 0x1f, 0x25: 0x24, 0x26: 0x24,
  0x27: 0x24, 0x2b: 0x2a, 0x2c: 0x2a, 0x2d: 0x2a, 0x29: 0x28, 0x31: 0x30, 0x34: 0x33, 0x33: 0x32, 0x35: 0x2c, 0x36: 0x38, 0x5f: 0x2f,
};
const shortVowels = new Set([0x0e, 0x12, 0x46, 0x4a]);

function rewriteWord(word: string, from: AppLanguage, to: AppLanguage) {
  const eastern = (language: AppLanguage) => language === "bn" || language === "or";
  const codes = [...word].map((letter) => letter.codePointAt(0)! - blocks[from]!);
  return codes.map((offset, i) => {
    let code = chillu[offset] ?? offset;
    if (eastern(from) && !eastern(to) && code === 0x2f && codes[i + 1] !== 0x3c && codes[i - 1] !== 0x4d) code = 0x1c;
    if (code === 0x71) code = 0x35;
    if (code === 0x3c && !["hi", "mr", "bn", "or"].includes(to)) return "";
    if (to === "ta" && (code === 0x01 || code === 0x02)) return "ம்";
    if (["hi", "mr"].includes(to) && code === 0x31) code = 0x30;
    if (to === "ta" && code === 0x28 && i) code = 0x29;
    if (["hi", "mr"].includes(to) && shortVowels.has(code)) code = nearest[code];
    const letter = () => String.fromCodePoint(blocks[to]! + code);
    while (/\p{Cn}/u.test(letter()) && nearest[code]) code = nearest[code];
    if (/\p{Cn}/u.test(letter())) return "";
    return letter() + (chillu[offset] ? String.fromCodePoint(blocks[to]! + 0x4d) : "");
  }).join("");
}

const urduLetters: [string, RegExp][] = [
  ["b", /ب/g], ["p", /پ/g], ["t", /[تٹط]/g], ["s", /[ثسصش]/g], ["j", /[جذزضظژ]/g], ["c", /چ/g], ["k", /[خکقك]/g],
  ["d", /[دڈ]/g], ["r", /[رڑ]/g], ["g", /[غگ]/g], ["f", /ف/g], ["l", /ل/g], ["m", /م/g], ["n", /[نں]/g],
];

/** Whether a Devanagari copy has the consonants of the Urdu text, rather than a Hindi synonym. */
export function copiesUrdu(urdu: string, devanagari: string) {
  const skeleton = (text: string) => text.toLowerCase().replace(/ph/g, "f").replace(/z/g, "j").replace(/q/g, "k").replace(/[^bptsjckdrgflmn]/g, "").replace(/(.)\1+/g, "$1");
  const [wanted, copied] = [
    skeleton(urduLetters.reduce((text, [latin, letters]) => text.replace(letters, latin), urdu)),
    skeleton(pronounce(devanagari, "hi", "en")!),
  ];
  return similarity(wanted, copied) >= 0.75;
}

/** Spells a phrase in the learner's script. Returns null for Urdu text, whose script leaves out vowels. */
export function pronounce(text: string, from: AppLanguage, to: AppLanguage) {
  if (from === "en") return text;
  const base = blocks[from];
  if (!base) return null;
  const letters = new RegExp(`[\\u{${base.toString(16)}}-\\u{${(base + 0x63).toString(16)}}\\u{${(base + 0x66).toString(16)}}-\\u{${(base + 0x7f).toString(16)}}]+`, "gu");
  const spelled = text.normalize("NFC").replace(/؟/g, "?").replace(/\u200c(?=\p{L})/gu, blocks[to] ? "" : "-").replace(/[\u200b-\u200d]/g, "").replace(letters, (word) =>
    blocks[to] ? rewriteWord(word, from, to) : romanWord(word, from));
  return blocks[to] ? spelled : spelled.replace(/[।॥]/g, ".").replace(/(^|[.?!]\s+)\p{Ll}/gu, (first) => first.toUpperCase());
}
