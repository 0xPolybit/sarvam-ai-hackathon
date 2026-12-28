import type { ReactNode } from "react";
import { Listen } from "./Listen";

export function Ticket({
  city,
  code,
  number,
  language,
  native,
  roman,
  meaning,
  meaningLanguage,
  action,
  onSay,
  listenLabel,
  children,
}: {
  city: string;
  code: string;
  number: number;
  language: string;
  native: string;
  roman: string;
  meaning: string;
  meaningLanguage: string;
  action?: ReactNode;
  onSay?: (src: string) => void;
  listenLabel?: string;
  children?: ReactNode;
}) {
  return (
    <article className="ticket">
      <div className="ticket-stub" data-action={Boolean(action)}>
        <span>{city}</span>
        <span>
          {code} {String(number).padStart(2, "0")}
        </span>
        {action}
      </div>
      <div className="ticket-tear">
        <span />
        <span />
      </div>
      <div className="ticket-body">
        <div className="ticket-phrase">
          <h2 lang={language} data-spoken={native}>{native}</h2>
          {onSay && listenLabel && (
            <Listen
              language={language}
              text={native}
              label={listenLabel}
              onPlay={onSay}
            />
          )}
        </div>
        <strong data-spoken={native}>{roman}</strong>
        <p lang={meaningLanguage}>{meaning}</p>
        {children}
      </div>
    </article>
  );
}
