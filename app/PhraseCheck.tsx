import { useState } from "react";
import type { LanguageCode } from "../content/languages";
import type { translate } from "../content/ui";
import { Listen } from "./Listen";

export type PrepPhrase = { native: string; roman: string; meaning: string };

/** Works from saved recordings alone, so a mission can be finished when live conversation is down. */
export function PhraseCheck({ phrases, pool, target, say, t, onDone }: {
  phrases: PrepPhrase[];
  pool: PrepPhrase[];
  target: LanguageCode;
  say: (src: string) => void;
  t: (label: Parameters<typeof translate>[1], values?: Parameters<typeof translate>[2]) => string;
  onDone: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState("");
  const answer = phrases[index];
  const others = pool.filter((phrase) =>
    phrase.native !== answer.native && phrase.meaning !== answer.meaning).slice(index, index + 2);
  const options = [...others.slice(0, index % 3), answer, ...others.slice(index % 3)];

  return (
    <div className="ticket-quiz">
      <h3>{t("Which phrase means “{meaning}”?", { meaning: answer.meaning })}</h3>
      {options.map((option) => (
        <div className="say-row" key={option.native}>
          <button type="button" className="key say" data-wrong={wrong === option.native} onClick={() => {
            if (option !== answer) return setWrong(option.native);
            setWrong("");
            if (index + 1 < phrases.length) setIndex(index + 1);
            else onDone();
          }}>
            <strong data-spoken={option.native} lang={target} dir="auto">{option.native}</strong>
            <span data-spoken={option.native}>{option.roman}</span>
          </button>
          <Listen language={target} text={option.native} label={t("Listen") + ": " + option.roman} onPlay={say} />
        </div>
      ))}
      {wrong && <p role="status">{t("Try again")}</p>}
    </div>
  );
}
