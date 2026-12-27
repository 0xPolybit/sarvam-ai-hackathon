import { useEffect, useRef, useState } from "react";
import { phraseAudio } from "../lib/audio";
import type { translate } from "../content/ui";
import type { PrepPhrase } from "./PhraseCheck";

export function OfflinePack({ phrases, target, t }: {
  phrases: PrepPhrase[];
  target: string;
  t: (label: Parameters<typeof translate>[1]) => string;
}) {
  const [status, setStatus] = useState<"idle" | "busy" | "failed">("idle");
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function download() {
    const controller = new AbortController();
    request.current = controller;
    setStatus("busy");
    const doc = document.implementation.createHTMLDocument("Parley · " + t("Quick phrases"));
    doc.head.insertAdjacentHTML("afterbegin", '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font:18px/1.5 system-ui;color:#143832;max-width:36rem;margin:auto;padding:16px;overflow-wrap:anywhere}article{padding:16px;border-radius:18px;background:#eff8f2;margin-bottom:16px}audio{max-width:100%}h2{margin:0}</style>');
    try {
      for (const phrase of phrases) {
        controller.signal.throwIfAborted();
        const card = doc.createElement("article");
        for (const text of [phrase.native, phrase.roman, phrase.meaning]) {
          const line = doc.createElement(card.childElementCount ? "p" : "h2");
          line.dir = "auto";
          line.textContent = text;
          card.append(line);
        }
        const src = phraseAudio(target, phrase.native);
        if (src) {
          const response = await fetch(src, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]) });
          if (!response.ok) throw Error();
          const blob = await response.blob();
          const audio = doc.createElement("audio");
          audio.controls = true;
          audio.src = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          card.append(audio);
        }
        doc.body.append(card);
      }
      controller.signal.throwIfAborted();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob(["<!doctype html>", doc.documentElement.outerHTML], { type: "text/html" }));
      link.download = "parley-" + target + ".html";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      setStatus("idle");
    } catch {
      if (!controller.signal.aborted) setStatus("failed");
    }
  }

  return <button className="link" disabled={status === "busy"} onClick={download}>
    {status === "failed" ? t("Try again") : t("Download offline")} · {phrases.length} {status === "busy" && "…"}
  </button>;
}
