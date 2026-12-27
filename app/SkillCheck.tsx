import { useState } from "react";
import type { AppLanguage, translate } from "../content/ui";
import type { LanguageCode } from "../content/languages";
import { browserStorage } from "../lib/browserStorage";
import type { PrepPhrase } from "./PhraseCheck";
import { Recall } from "./Revisits";

export function SkillCheck({ ride, target, language, routeKey, t }: {
  ride: PrepPhrase[];
  target: LanguageCode;
  language: AppLanguage;
  routeKey: string;
  t: (label: Parameters<typeof translate>[1]) => string;
}) {
  const key = routeKey + "-check-" + language;
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [running, setRunning] = useState(false);
  const prompts = [0, 1, 2, 4, 6].map(index => ride[index]);
  const current = prompts[answers.length];
  const first = browserStorage.getItem(key);
  const recent = browserStorage.getItem(key + "-latest");

  function mark(right: boolean) {
    const next = [...answers, right];
    setAnswers(next);
    if (next.length === prompts.length) {
      const score = String(next.filter(Boolean).length);
      if (first === null) browserStorage.setItem(key, score);
      browserStorage.setItem(key + "-latest", score);
      setRunning(false);
    }
  }

  if (running) return <>
    <h3>{t("Skill check")} · {answers.length + 1}/{prompts.length}</h3>
    <Recall key={answers.length} item={{ ...current, phrase: current.native }} target={target} t={t}
      onRight={() => mark(true)} onMiss={() => mark(false)} onShow={() => mark(false)} />
    <button className="link" onClick={() => { setRunning(false); setAnswers([]); }}>{t("Back")}</button>
  </>;

  return <>
    {first !== null && <div role="status">
      <p>{t("First attempt")} · {first}/5</p>
      <p>{t("Latest attempt")} · {recent}/5</p>
    </div>}
    {answers.map((right, i) => <p key={i}>{right ? "✓" : "○"} {prompts[i].meaning} · <bdi>{prompts[i].native}</bdi></p>)}
    <button className="key" onClick={() => { setAnswers([]); setRunning(true); }}>{t("Skill check")} · 5</button>
  </>;
}
