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
  children?: ReactNode;
}) {
  return (
    <article className="ticket">
      <div className="ticket-stub">
        <span>{city}</span>
        <span>
          {code} {String(number).padStart(2, "0")}
        </span>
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
