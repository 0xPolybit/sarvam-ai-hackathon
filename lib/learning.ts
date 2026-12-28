function normalize(answer: string) {
  return answer
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\s\-‐‑–—]+/gu, " ")
    .replace(/[,،]/gu, "")
    .replace(/[?.!।॥]+$/u, "")
    .trim();
}

type Phrase = { native: string; roman: string; alternatives?: string[] };

export function matchesAnswer(answer: string, phrase: Phrase) {
  const given = normalize(answer.trim());
  return (
    given !== "" &&
    [phrase.native, phrase.roman, ...(phrase.alternatives ?? [])].some(
      (form) => normalize(form) === given,
    )
  );
}

function speechNormalize(value: string) {
  return normalize(value)
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
}

function distance(a: string, b: string) {
  const previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = previous[0];
    previous[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const saved = previous[j];
      previous[j] = Math.min(
        previous[j] + 1,
        previous[j - 1] + 1,
        diagonal + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      diagonal = saved;
    }
  }
  return previous[b.length];
}

export const similarity = (a: string, b: string) =>
  1 - distance(a, b) / Math.max(a.length, b.length, 1);

/** Only triggers the spelling hint. A close answer still counts as wrong. */
export function isCloseAnswer(answer: string, phrase: Phrase) {
  const given = normalize(answer.trim());
  if (!given || matchesAnswer(answer, phrase)) return false;
  return [phrase.native, phrase.roman, ...(phrase.alternatives ?? [])]
    .map(normalize)
    .filter((form) => form && form !== given)
    .some((form) => {
      const changes = distance(form, given);
      const longest = Math.max(form.length, given.length);
      return changes <= 2 && 1 - changes / longest >= 0.75;
    });
}

export function matchesSpeech(transcript: string, phrase: Phrase) {
  const heard = speechNormalize(transcript);
  if (!heard) return false;
  return [phrase.native, phrase.roman, ...(phrase.alternatives ?? [])]
    .map(speechNormalize)
    .filter(Boolean)
    .some((form) => {
      if (form === heard) return true;
      const longest = Math.max(form.length, heard.length);
      if (
        form.length >= 3 &&
        (heard.includes(form) || form.includes(heard)) &&
        Math.min(form.length, heard.length) / longest >= 0.7
      )
        return true;
      return 1 - distance(form, heard) / longest >= 0.8;
    });
}

export function reviewPhrase(pending: number[], lesson: number) {
  return pending.find((phrase) => phrase <= lesson) ?? Math.max(0, lesson - 1);
}

export function recordReview(
  pending: number[],
  phrase: number,
  needsReview: boolean,
) {
  const remaining = pending.filter((item) => item !== phrase);
  return needsReview ? [...remaining, phrase] : remaining;
}
