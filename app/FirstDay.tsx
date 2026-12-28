import { useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { chapterStops, type Chapter } from "../content/chapters";
import type { LanguageCode, RouteInfo } from "../content/languages";
import type { AppLanguage, translate } from "../content/ui";
import { firstDayDone, missionOrder, missions, readFirstDay, saveMission, type Mission, type MissionResult } from "../lib/firstDay";
import { browserStorage } from "../lib/browserStorage";
import { readRevisits } from "../lib/revisit";
import { Conversation } from "./Conversation";
import { Listen } from "./Listen";
import { PhraseCheck, type PrepPhrase } from "./PhraseCheck";
import { Pom } from "./Pom";

type T = (label: Parameters<typeof translate>[1], values?: Parameters<typeof translate>[2]) => string;

export function FirstDayCard({ city, routeKey, t, lead, onOpen }: {
  city: string;
  routeKey: string;
  t: T;
  /** New learners start here, so the card takes the screen's one yellow key from the dock. */
  lead: boolean;
  onOpen: () => void;
}) {
  const day = readFirstDay(routeKey);
  const done = missionOrder.filter((mission) => day[mission]).length;
  return (
    <button type="button" className="key day-card" data-lead={lead} onClick={onOpen}>
      <Pom vehicle="auto" mood={done === missionOrder.length ? "cheer" : "happy"} size={52} />
      <span>
        <strong>{t("Your first day in {city}", { city })}</strong>
        <span>{t(done ? "{done} of {total} complete" : "Start", { done, total: missionOrder.length })}</span>
      </span>
      <HugeiconsIcon className="mirror" icon={ArrowRight01Icon} strokeWidth={2.4} />
    </button>
  );
}

export function FirstDay({ route, target, language, routeKey, ride, sound, say, stopAudio, t, onExit }: {
  route: RouteInfo;
  target: LanguageCode;
  language: AppLanguage;
  routeKey: string;
  ride: PrepPhrase[];
  sound: boolean;
  say: (src: string) => void;
  stopAudio: () => void;
  t: T;
  onExit: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [day, setDay] = useState(() => readFirstDay(routeKey));
  const [mission, setMission] = useState<Mission | null>(null);
  const [stage, setStage] = useState<"prepare" | "talk" | "talked" | "check" | "checked">("prepare");
  const priorities: Record<string, Mission[]> = {
    College: ["room", "breakfast"], Work: ["auto", "room"], Travel: ["arrive", "fare"],
    "Moving here": ["room", "auto"], "Visiting family": ["breakfast", "arrive"],
  };
  const planKey = routeKey + "-purpose";
  const [purpose, setPurpose] = useState(() => browserStorage.getItem(planKey) ?? "");
  const order = [...new Set([...(Object.hasOwn(priorities, purpose) ? priorities[purpose] : []), ...missionOrder])];
  const next = order.find((item) => !day[item]);
  const finished = firstDayDone(day);
  const place = mission && missions[mission];

  function phrasesFrom(chapter: Chapter, indices: readonly number[]): PrepPhrase[] {
    const stops = chapterStops(target, chapter);
    return indices.map((index) => {
      const { phrase, roman, meaning, category } = stops[index];
      return { native: phrase, roman, meaning: meaning?.[language] ?? meaning?.en ?? t(category) };
    });
  }
  const phrases = place
    ? [...place.ride.map((index) => ride[index]), ...phrasesFrom(place.chapter[0], place.chapter[1])]
    : [];

  const tip = place?.tip && chapterStops(target, place.tip)[0];

  function open(item: Mission) {
    stopAudio();
    setMission(item);
    setStage("prepare");
    if (!dialog.current?.open) dialog.current?.showModal();
  }
  function finish(result: MissionResult) {
    if (!mission) return;
    setDay(saveMission(routeKey, mission, result));
    setStage(result.talked ? "talked" : "checked");
  }
  const previous = mission && order.slice(0, order.indexOf(mission)).reverse().find(item => day[item]?.last);
  const nextButton = (
    <button type="button" className="key primary" onClick={() => next ? open(next) : dialog.current?.close()}>
      {next ? `${t("Continue")}: ${t(missions[next].name)}` : t("Continue")}
    </button>
  );

  return (
    <>
      <section className="content day">
        {finished ? (
          <div className="day-summary">
            <Pom size={128} mood="cheer" />
            <h1>{t("You got through your first day in {city}!", { city: route.city })}</h1>
            <dl>
              <div>
                <dd>{missionOrder.filter((item) => day[item]?.talked).length}/{missionOrder.length}</dd>
                <dt>{t("Conversations finished")}</dt>
              </div>
              <div>
                <dd>{missionOrder.reduce((sum, item) => sum + (day[item]?.replies ?? 0), 0)}</dd>
                <dt>{t("Replies you gave")}</dt>
              </div>
              <div>
                <dd>{readRevisits(routeKey).length}</dd>
                <dt>{t("Phrases to revisit")}</dt>
              </div>
            </dl>
          </div>
        ) : (
          <>
            <h1>{t("Your first day in {city}", { city: route.city })}</h1>
            <p>{t("Handle five everyday moments in {language}.", { language: route.names[language] })}</p>
          </>
        )}
        <details className="local-tip">
          <summary>{t("Choose a mission")}</summary>
          <div className="play-preferences">
            {(["College", "Work", "Travel", "Moving here", "Visiting family"] as const).map(label =>
              <button key={label} className="chip" aria-pressed={purpose === label} onClick={() => {
                const choice = purpose === label ? "" : label;
                setPurpose(choice);
                browserStorage.setItem(planKey, choice);
              }}>{t(label)}</button>)}
          </div>
          <div className="ticket-quiz">
            {order.map(item => <button key={item} className="key" onClick={() => open(item)}>
              {t(missions[item].goal)}
            </button>)}
          </div>
        </details>
        <ol className="day-stops">
          {order.map((item, index) => {
            const state = day[item] ? "done" : item === next ? "now" : "locked";
            return (
              <li key={item}>
                <button type="button" disabled={state === "locked"} aria-current={state === "now" ? "step" : undefined}
                  onClick={() => open(item)}>
                  <span className="stone" data-state={state} aria-hidden="true">
                    <span className="stone-cap" />
                    <span className="stone-face">
                      {state === "done" ? <HugeiconsIcon icon={Tick02Icon} size={22} strokeWidth={3} /> : <span>{index + 1}</span>}
                    </span>
                  </span>
                  <span>
                    <strong>{t(missions[item].name)}</strong>
                    <span>{t(missions[item].goal)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
      <div className="dock">
        <button type="button" className="key primary" onClick={() => next ? open(next) : onExit()}>
          {next ? `${t(next === order[0] ? "Start" : "Continue")}: ${t(missions[next].name)}` : t("Back to lessons")}
        </button>
      </div>
      <dialog className="ticket-dialog" ref={dialog} aria-label={place ? t(place.name) : undefined}
        onClose={() => setMission(null)}>
        {mission && place && (
          <>
            <div className="ticket-dialog-head">
              <h2>{t(place.name)}</h2>
              <button type="button" className="icon" aria-label={t("Close")} onClick={() => dialog.current?.close()}>
                <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2.4} />
              </button>
            </div>
            <p><strong>{t("Your goal")}</strong>: {t(place.goal)}</p>
            {stage === "prepare" && (
              <div className="ticket-quiz">
                <h3>{t("Phrases to try")}</h3>
                <ul className="prep-phrases">
                  {phrases.map((phrase) => (
                    <li key={phrase.native}>
                      <div>
                        <strong lang={target} dir="auto" data-spoken={phrase.native}>{phrase.native}</strong>
                        <span dir="auto" data-spoken={phrase.native}>{phrase.roman}</span>
                        <span dir="auto">{phrase.meaning}</span>
                      </div>
                      <Listen language={target} text={phrase.native} label={t("Listen") + ": " + phrase.roman} onPlay={say} />
                    </li>
                  ))}
                </ul>
                {tip && (
                  <details className="local-tip">
                    <summary>{t("Local tip")}</summary>
                    <p><strong lang={target} dir="auto">{tip.phrase}</strong> <span dir="auto">{tip.roman}</span></p>
                    <p dir="auto">{tip.note[language] ?? tip.note.en}</p>
                    {tip.source && <a href={tip.source} target="_blank" rel="noreferrer">{t("Source")}</a>}
                  </details>
                )}
                <button type="button" className="key primary" onClick={() => {
                  stopAudio();
                  setStage("talk");
                }}>{t("Start talking")}</button>
              </div>
            )}
            {(stage === "talk" || stage === "talked") && (
              <Conversation key={mission} vehicle={place.vehicle} mood={place.mood}
                scene={{ stop: mission, earlier: (previous && day[previous]?.last) || "" }}
                {...{ target, language, routeKey, sound, t }}
                success={nextButton}
                failure={(
                  <button type="button" className="key" onClick={() => setStage("check")}>
                    {t("Practise the phrases instead")}
                  </button>
                )}
                onSuccess={(turns) => finish({ talked: true, replies: turns.length, last: turns.at(-1)?.reply ?? "" })} />
            )}
            {stage === "check" && (
              <PhraseCheck phrases={phrases} pool={phrasesFrom("Getting around", [5, 3, 6, 8])} {...{ target, say, t }}
                onDone={() => finish({ talked: false, replies: 0, last: "" })} />
            )}
            {stage === "checked" && (
              <div className="ticket-quiz" role="status">
                <Pom vehicle={place.vehicle} mood="cheer" size={72} />
                <p>{t("Nice work!")}</p>
                {nextButton}
              </div>
            )}
          </>
        )}
      </dialog>
    </>
  );
}
