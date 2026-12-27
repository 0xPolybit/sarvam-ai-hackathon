import { useRef, useState } from "react";
import type { AppLanguage, translate } from "../content/ui";
import type { LanguageCode } from "../content/languages";
import { browserStorage } from "../lib/browserStorage";
import { dailyStreetStop, streetDay, streetStops, type StreetStop } from "../lib/street";
import { Conversation } from "./Conversation";

export function StreetChallenge({ stop, target, language, routeKey, sound, t, onEarn }: {
  stop: StreetStop;
  target: LanguageCode;
  language: AppLanguage;
  routeKey: string;
  sound: boolean;
  t: (
    label: Parameters<typeof translate>[1],
    values?: Parameters<typeof translate>[2],
  ) => string;
  onEarn?: () => void;
}) {
  const place = streetStops[stop];
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="key primary" onClick={() => {
        dialog.current?.showModal();
        setOpen(true);
      }}>{t("Street Challenge")}</button>
      <dialog className="ticket-dialog" ref={dialog} onClose={() => setOpen(false)} aria-label={t("Street Challenge")}>
        {open && (
          <>
            <div className="ticket-dialog-head">
              <h2>{t(place.name)}</h2>
              <button type="button" className="key" onClick={() => dialog.current?.close()}>{t("Close")}</button>
            </div>
            <p><strong>{t("Your goal")}</strong> · {t(place.goal)}</p>
            <Conversation scene={{ stop }} vehicle={place.vehicle} mood={place.mood}
              {...{ target, language, routeKey, sound, t }}
              success={<p role="status">{t("Street ticket earned!")}</p>}
              onSuccess={() => {
                const day = streetDay();
                browserStorage.setItem(`${routeKey}-street-${stop}`, day);
                if (dailyStreetStop(day) === stop) browserStorage.setItem(`${routeKey}-street-day-${day}`, "1");
                onEarn?.();
              }} />
          </>
        )}
      </dialog>
    </>
  );
}
