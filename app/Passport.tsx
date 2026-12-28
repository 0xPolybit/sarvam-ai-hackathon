
import { HugeiconsIcon } from "@hugeicons/react";
import { Passport01Icon, ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import { chapters, moduleCount, type Chapter } from "../content/chapters";
import type { LanguageCode } from "../content/languages";
import type { AppLanguage, translate } from "../content/ui";
import { browserStorage } from "../lib/browserStorage";
import { firstDayDone, readFirstDay } from "../lib/firstDay";
import { dailyStreetStop, streetDay, streetStops, type StreetStop } from "../lib/street";
import { reviews } from "../lib/review";
import { ProgressFile } from "./ProgressFile";
import { Pom } from "./Pom";
import { StreetChallenge } from "./StreetChallenge";

export function Passport({ city, target, language, routeKey, chapterDone, sound, t }: {
  city: string;
  target: LanguageCode;
  language: AppLanguage;
  routeKey: string;
  chapterDone: (chapter: Chapter) => number;
  sound: boolean;
  t: (label: Parameters<typeof translate>[1], values?: Parameters<typeof translate>[2]) => string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <details className="passport" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>
        <HugeiconsIcon icon={Passport01Icon} size={24} strokeWidth={2} aria-hidden="true" />
        {t("Parley Passport")}
        <HugeiconsIcon icon={ArrowDown01Icon} size={20} strokeWidth={2.5} aria-hidden="true" />
      </summary>
      {open && <PassportPages {...{ city, target, language, routeKey, chapterDone, sound, t }} />}
    </details>
  );
}

function PassportPages({ city, target, language, routeKey, chapterDone, sound, t }: Parameters<typeof Passport>[0]) {
  const [, refresh] = useState(0);
  const [exportFailed, setExportFailed] = useState(false);
  const stamps = (Object.keys(chapters) as Chapter[]).filter((chapter) => chapterDone(chapter) >= moduleCount(chapter));
  const tickets = (Object.keys(streetStops) as StreetStop[]).filter((stop) => browserStorage.getItem(`${routeKey}-street-${stop}`));
  const earnedOn = (day: string) => browserStorage.getItem(`${routeKey}-street-day-${day}`) === "1";
  const today = streetDay();
  const stop = dailyStreetStop(today);
  const complete = earnedOn(today);
  const date = new Date();
  if (!complete) date.setDate(date.getDate() - 1);
  let streak = 0;
  while (earnedOn(streetDay(date))) {
    streak++;
    date.setDate(date.getDate() - 1);
  }
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - 6 + i);
    return { date, active: earnedOn(streetDay(date)) || browserStorage.getItem(routeKey + "-practice-" + streetDay(date)) === "1" };
  });
  const achievements = [
    ...(firstDayDone(readFirstDay(routeKey)) ? ["First day complete" as const] : []),
    ...(tickets.includes("market") ? ["Bargaining Master" as const] : []),
    ...(tickets.length === Object.keys(streetStops).length ? ["Local Regular" as const] : []),
    ...(tickets.includes("station") ? ["Found My Way" as const] : []),
  ];

  async function exportCard() {
    setExportFailed(false);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 960;
      canvas.height = 540;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      context.fillStyle = "#fff0c2";
      context.fillRect(0, 0, 960, 540);
      context.fillStyle = "#075944";
      context.fillRect(0, 0, 960, 18);
      const mascot = new Image();
      mascot.src = "/icon.svg";
      await mascot.decode();
      context.drawImage(mascot, 758, 60, 132, 132);
      context.font = "bold 40px system-ui";
      context.fillText(t("Parley Passport"), 64, 106, 660);
      context.font = "bold 64px system-ui";
      context.fillText(city, 64, 198, 660);
      context.fillStyle = "#1c1c1c";
      context.font = "28px system-ui";
      context.fillText(`${t("Chapter stamps")} · ${stamps.length}    ${t("Street tickets")} · ${tickets.length}`, 64, 275, 830);
      context.fillText(`${t("Daily streak")} · ${streak}`, 64, 326, 830);
      achievements.forEach((achievement, index) => context.fillText(t(achievement), 64, 390 + index * 40, 830));
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = "parley-passport.png";
      link.click();
    } catch {
      setExportFailed(true);
    }
  }

  return (
    <div className="passport-pages">
      <div className="passport-heading">
        <h2>{city}</h2>
        <Pom size={68} mood="cheer" />
      </div>
      <div className="passport-record">
        <h3>{t("Daily review")} · {week.filter(day => day.active).length}/7</h3>
        <div className="practice-week">
          {week.map(({ date, active }) => <span key={streetDay(date)} data-active={active}
            aria-label={date.toLocaleDateString(language) + (active ? " ✓" : " —")}>
            {date.getDate()}{active && "✓"}
          </span>)}
        </div>
        <p>{t("Say from memory")} · {[...reviews(routeKey).values()].filter(r => r.level > 0).length}</p>
        <p>{t("Conversations finished")} · {Object.values(readFirstDay(routeKey)).filter(item => item.talked).length}/5</p>
      </div>
      <div className="passport-record">
        <h3>{t("Chapter stamps")} · {stamps.length}/{Object.keys(chapters).length}</h3>
        {stamps.length ? <ul>{stamps.map((chapter) => <li key={chapter}>{t(chapter)}</li>)}</ul>
          : <p>{t("Finish a chapter to earn your first stamp.")}</p>}
      </div>
      <div className="passport-record">
        <h3>{t("Street tickets")} · {tickets.length}/{Object.keys(streetStops).length}</h3>
        {tickets.length ? <ul>{tickets.map((ticket) => <li key={ticket}>{t(streetStops[ticket].name)}</li>)}</ul>
          : <p>{t("Reach a Street Challenge goal to earn a ticket.")}</p>}
        {achievements.length > 0 && <ul>{achievements.map((achievement) => <li key={achievement}>{t(achievement)}</li>)}</ul>}
      </div>
      <ProgressFile {...{ routeKey, t }} />
      <div className="passport-record">
        <h3>{t("Daily challenge")} · {t(streetStops[stop].name)}</h3>
        <p>{t("Daily streak")} · {streak}</p>
        {complete && <p>{t("Daily challenge complete")}</p>}
        <StreetChallenge key={stop} {...{ stop, target, language, routeKey, sound, t }}
          onEarn={() => refresh((count) => count + 1)} />
      </div>
      <button className="key" type="button" onClick={() => void exportCard()}>{t("Download passport card")}</button>
      {exportFailed && <p role="alert">{t("Couldn’t create the passport card.")}</p>}
    </div>
  );
}
