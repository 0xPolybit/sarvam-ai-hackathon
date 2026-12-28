import { languageOrder, type LanguageCode } from "../content/languages.ts";
import { similarity } from "../lib/learning.ts";
import { pronounce } from "../lib/pronounce.ts";
import { replyHint } from "../lib/street.ts";
import type { createSarvamClient, SpeechLanguage } from "./sarvam.ts";

export const speechCode = (language: LanguageCode) =>
  `${language === "or" ? "od" : language}-IN` as SpeechLanguage;

/**
 * Told to expect Kannada, Saaras can write spoken Hindi as its Kannada translation, which would
 * pass as a correct answer. So detect the language first, and return what was really said when it
 * is clearly another course language or an English sentence.
 */
export async function hear(
  client: Pick<ReturnType<typeof createSarvamClient>, "detectSpeech" | "transcribe">,
  file: File,
  target: LanguageCode,
) {
  const heard = await client.detectSpeech(file).catch(() => null);
  if (heard?.transcript && heard.language === speechCode(target)) return heard.transcript;

  const expected = await client.transcribe(file, speechCode(target));
  // Loanwords are normal in every course, so only a phrase of everyday English words counts as English.
  const english = heard?.language === "en-IN" && /\s/.test(heard.transcript) &&
    replyHint([{ line: "", reply: heard.transcript }], target) === "language";
  // Saaras may spell the English out in the lesson script, which sounds the same but is still English.
  if (english && heard.probability >= 0.8) return heard.transcript;
  const spoken = languageOrder.find((code) => speechCode(code) === heard?.language);
  // Spoken Hindi and Urdu overlap too much to tell apart.
  if (!heard?.transcript || !spoken || heard.probability < 0.8 || (target === "ur" && spoken === "hi")) return expected;

  const [said, wanted] = [pronounce(heard.transcript, spoken, "en"), pronounce(expected, target, "en")];
  // A beginner's accent can fool detection, but then both transcripts sound alike. A translation does not.
  return said === null || wanted === null || similarity(said.toLowerCase(), wanted.toLowerCase()) >= 0.55
    ? expected
    : heard.transcript;
}
