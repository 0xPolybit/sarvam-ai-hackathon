
import { useState } from "react";
import { chapterStops, type Chapter } from "../content/chapters";
import type { LanguageCode } from "../content/languages";
import type { AppLanguage, translate } from "../content/ui";
import { streetStops, type StreetStop } from "../lib/street";
import { Listen } from "./Listen";
import { Pom } from "./Pom";
import { StreetChallenge } from "./StreetChallenge";

const vocabulary: Record<StreetStop, { chapter: Chapter; indices: number[] }> = {
  chai: { chapter: "Customs", indices: [5, 1] },
  market: { chapter: "Local sayings", indices: [3, 8] },
  station: { chapter: "Getting around", indices: [6, 7] },
  restaurant: { chapter: "Customs", indices: [8, 1] },
};

export function ExploreCity({ city, target, language, routeKey, sound, say, t }: {
  city: string;
  target: LanguageCode;
  language: AppLanguage;
  routeKey: string;
  sound: boolean;
  say: (src: string) => void;
  t: (label: Parameters<typeof translate>[1], values?: Parameters<typeof translate>[2]) => string;
}) {
  const [stop, setStop] = useState<StreetStop>("market");
  const place = streetStops[stop];
  const prep = vocabulary[stop];
  const entries = chapterStops(target, prep.chapter);

  return (
    <section className="city-explore" aria-labelledby="explore-title">
      <h2 id="explore-title">{t("Explore the City")}</h2>
      <p>{city}</p>
      <div className="city-stops" role="group" aria-label={t("Explore the City")}>
        {(Object.keys(streetStops) as StreetStop[]).map((key) => {
          const destination = streetStops[key];
          return (
            <button className="key city-stop" type="button" key={key} aria-pressed={key === stop}
              onClick={() => setStop(key)}>
              <Pom vehicle={destination.vehicle} mood={destination.mood} size={48} />
              <span>{t(destination.name)}</span>
            </button>
          );
        })}
      </div>
      <div className="city-stop-detail" aria-live="polite">
        <h3>{t(place.name)}</h3>
        <p>{t(place.goal)}</p>
        <details>
          <summary>{t("Phrases to try")}</summary>
          <ul>
            {prep.indices.map((index) => {
              const entry = entries[index];
              return (
                <li key={index}>
                  <div>
                    <strong data-spoken={entry.phrase} lang={target} dir="auto">{entry.phrase}</strong>
                    <span data-spoken={entry.phrase} dir="auto">{entry.roman}</span>
                    <span>{entry.meaning?.[language] ?? (entry.meaning ? entry.meaning.en : t(entry.category))}</span>
                  </div>
                  <Listen language={target} text={entry.phrase} label={t("Listen") + " " + entry.roman} onPlay={say} />
                </li>
              );
            })}
          </ul>
        </details>
        <StreetChallenge key={stop} stop={stop} target={target} language={language}
          routeKey={routeKey} sound={sound} t={t} />
      </div>
    </section>
  );
}
