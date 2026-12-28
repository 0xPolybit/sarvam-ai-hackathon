import { useState } from "react";
import type { LanguageCode } from "../content/languages";
import type { translate } from "../content/ui";
import { matchesAnswer, matchesSpeech } from "../lib/learning";
import { recordReview } from "../lib/review";
import { readRevisits, removeRevisit, type Revisit } from "../lib/revisit";
import type { SoundEffect } from "../lib/useParley";
import { SpeakText } from "./Listen";
import { VoiceAnswer } from "./VoiceAnswer";

type T = (label: Parameters<typeof translate>[1], values?: Parameters<typeof translate>[2]) => string;

export function Revisits({ target, routeKey, say, play, t }: {
  target: LanguageCode;
  routeKey: string;
  say: (src: string) => void;
  play: (effect: SoundEffect) => void;
  t: T;
}) {
  const [items, setItems] = useState(() => readRevisits(routeKey));
  const [practising, setPractising] = useState("");
  const [praise, setPraise] = useState(false);
  if (!items.length && !praise) return null;

  function finish(item: Revisit) {
    recordReview(routeKey, item.phrase, true);
    play("correct");
    setItems(removeRevisit(routeKey, item.phrase));
    setPractising("");
    setPraise(true);
  }

  return (
    <section className="revisits" aria-labelledby="revisits-title">
      <h2 id="revisits-title">{t("Phrases to revisit")}</h2>
      {praise && <p role="status">{t("Nice work!")}</p>}
      <ul>
        {items.map((item) => item.phrase === practising ? (
          <li key={item.phrase}>
            <Recall item={item} target={target} t={t} onRight={() => finish(item)}
              onMiss={() => play("retry")} onShow={() => setPractising("")} />
          </li>
        ) : (
          <li key={item.phrase}>
            <div className="revisit-phrase">
              <div>
                <strong lang={target} dir="auto" data-spoken={item.phrase}>{item.phrase}</strong>
                <span dir="auto" data-spoken={item.phrase}>{item.roman}</span>
                <span dir="auto">{item.meaning}</span>
              </div>
              <SpeakText language={target} text={item.phrase} label={t("Listen") + ": " + item.roman}
                unavailable={t("Audio unavailable")} onPlay={say} />
            </div>
            {item.said && <p>{t("You said")}: <span lang={target} dir="auto">{item.said}</span></p>}
            {item.tip && <p dir="auto">{item.tip}</p>}
            <button type="button" className="key" onClick={() => {
              setPractising(item.phrase);
              setPraise(false);
            }}>{t("Say from memory")}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Recall({ item, target, t, onRight, onMiss, onShow }: {
  item: Revisit;
  target: LanguageCode;
  t: T;
  onRight: () => void;
  onMiss: () => void;
  onShow: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [missed, setMissed] = useState(false);
  const phrase = { native: item.phrase, roman: item.roman };

  function check(right: boolean) {
    setMissed(!right);
    if (right) onRight();
    else onMiss();
    return right;
  }

  return (
    <div className="conversation ticket-quiz">
      <h3 dir="auto">{item.meaning}</h3>
      <VoiceAnswer language={target} t={t} retryGoal={{ native: item.phrase, meaning: item.meaning }}
        onResult={(transcript) => check(matchesSpeech(transcript, phrase))} />
      <form onSubmit={(event) => {
        event.preventDefault();
        check(matchesAnswer(draft, phrase));
      }}>
        <input value={draft} maxLength={300} dir="auto" aria-label={t("Answer")} aria-invalid={missed}
          onChange={(event) => {
            setDraft(event.target.value);
            setMissed(false);
          }} />
        <button className="key" disabled={!draft.trim()}>{t("Check answer")}</button>
      </form>
      {missed && <p role="status">{t("Try again")}</p>}
      <button type="button" className="link" onClick={onShow}>{t("Show the phrase")}</button>
    </div>
  );
}
