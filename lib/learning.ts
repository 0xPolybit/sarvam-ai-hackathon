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
