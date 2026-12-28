import audio from "../content/audio.json";
import offsets from "../content/word-timing.json";
import { wordStarts } from "../lib/wordTiming";

const speech = new Map<string, string>();
for (const [language, phrases] of Object.entries(audio)) {
  for (const [text, file] of Object.entries(phrases)) speech.set("/audio/" + language + "/" + file, text);
}

export function speechUrl(blob: Blob, text: string) {
  const url = URL.createObjectURL(blob);
  speech.set(url, text);
  return url;
}

export function releaseSpeech(url: string) {
  speech.delete(url);
  URL.revokeObjectURL(url);
}

let frame = 0;

export function clearHighlight() {
  cancelAnimationFrame(frame);
  CSS.highlights?.delete("spoken-word");
}

// Ranges leave the original text nodes intact for Indic shaping, selection and screen readers.
export function readAlong(clip: HTMLAudioElement) {
  clearHighlight();
  if (!CSS.highlights || typeof Highlight === "undefined") return;
  const src = clip.getAttribute("src") ?? "";
  const text = speech.get(src);
  if (!text) return;
  const starts: number[] = src.startsWith("/audio/") ? offsets[src.slice(7)] ?? wordStarts(text) : wordStarts(text);
  const lines = [];
  for (const element of document.querySelectorAll<HTMLElement>("[data-spoken]")) {
    const node = element.firstChild;
    if (element.dataset.spoken !== text || !(node instanceof Text)) continue;
    const words = Array.from(node.data.matchAll(/\S+/gu));
    if (!words.length) continue;
    lines.push({ node, words, index: -1, starts: words.length === starts.length ? starts : wordStarts(node.data) });
  }
  if (!lines.length) return;
  const highlight = new Highlight();
  CSS.highlights.set("spoken-word", highlight);
  function tick() {
    if (clip.paused || clip.ended || clip.error || !lines.some(line => line.node.isConnected)) {
      clearHighlight();
      return;
    }
    const position = clip.currentTime / clip.duration;
    if (Number.isFinite(position)) {
      let changed = false;
      for (const line of lines) {
        const old = line.index;
        while (line.starts[line.index + 1] <= position) line.index++;
        while (line.index > 0 && line.starts[line.index] > position) line.index--;
        if (old !== line.index) changed = true;
      }
      if (changed) {
        highlight.clear();
        lines.forEach(({ node, words, index }) => {
          const word = words[index];
          if (!node.isConnected || !word || node.data !== word.input) return;
          const range = new Range();
          range.setStart(node, word.index);
          range.setEnd(node, word.index + word[0].length);
          highlight.add(range);
        });
      }
    }
    frame = requestAnimationFrame(tick);
  }
  tick();
}
