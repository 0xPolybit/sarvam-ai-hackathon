// Fractions of clip duration, so playback speed and buffering need no timer adjustments.
export function wordStarts(text: string, energy?: number[]) {
  const weights = text.trim().split(/\s+/).map(word =>
    Math.sqrt(1 + (word.match(/[\p{L}\p{N}]/gu)?.length ?? 0)));
  const total = weights.reduce((a, b) => a + b, 0);
  const first = energy?.findIndex(value => value > 0.04) ?? -1;
  let end = energy?.length ?? 0;
  while (energy && end > first + 1 && energy[end - 1] < 0.04) end--;
  const frames = first >= 0 ? end - first : 0;
  let sum = 0;
  return weights.map((weight, i) => {
    const fraction = sum / total;
    sum += weight;
    if (!i || !energy || !frames) return fraction;
    const expected = first + fraction * frames;
    // Disjoint windows keep the boundaries ordered even for short or silent clips.
    const radius = Math.min(14, frames * Math.min(weight, weights[i - 1]) / total * 0.44);
    let best = expected;
    let score = Infinity;
    for (let j = Math.ceil(expected - radius); j <= expected + radius; j++) {
      const cost = energy[j] + 0.12 * ((j - expected) / radius) ** 2;
      if (cost < score) {
        score = cost;
        best = j;
      }
    }
    return best / energy.length;
  });
}
