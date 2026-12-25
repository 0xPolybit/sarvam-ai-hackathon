import audio from "../content/audio.json";

const recordings = audio as Record<string, Record<string, string>>;

export function normalizePhrase(text: string) {
  return text.normalize("NFC").trim().replace(/\s+/gu, " ");
}

export function phraseAudio(language: string, native: string) {
  const file = recordings[language]?.[normalizePhrase(native)];
  return file ? `/audio/${language}/${file}` : undefined;
}
