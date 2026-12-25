import type { ReactNode } from "react";

/** A phrase on a ride ticket: city stub, perforation, phrase. */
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
        <h2 lang={language}>{native}</h2>
        <strong>{roman}</strong>
        <p lang={meaningLanguage}>{meaning}</p>
        {children}
      </div>
    </article>
  );
}
