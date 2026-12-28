import { useState } from "react";
import { readFirstDay } from "../lib/firstDay";
import { chapters } from "../content/chapters";
import type { translate } from "../content/ui";
import { browserStorage, localKey } from "../lib/browserStorage";

export function ProgressFile({ routeKey, t }: {
  routeKey: string;
  t: (label: Parameters<typeof translate>[1]) => string;
}) {
  const [failed, setFailed] = useState(false);
  const keys = [...Object.keys(chapters), "stars", "reviews", "first-day", "minutes"];
  function download() {
    const progress = Object.fromEntries(keys.map(key => [key, browserStorage.getItem(routeKey + "-" + key)]));
    const day = readFirstDay(routeKey);
    for (const result of Object.values(day)) result.last = "";
    progress["first-day"] = JSON.stringify(day);
    const file = new Blob([JSON.stringify({ version: 1, routeKey, progress })], { type: "application/json" });
    const link = document.createElement("a");
    link.download = routeKey + ".json";
    link.href = URL.createObjectURL(file);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }

  async function restore(file: File) {
    try {
      if (file.size > 500000) throw Error();
      const data = JSON.parse(await file.text());
      if (data.version !== 1 || data.routeKey !== routeKey) throw Error();
      const changes = new Map<string, string>();
      for (const key of keys) {
        const value = data.progress[key];
        if (value === null) continue;
        if (typeof value !== "string") throw Error();
        const parsed = JSON.parse(value);
        if (key === "stars" || key === "reviews") {
          if (!Array.isArray(parsed)) throw Error();
        } else if (key === "minutes") {
          if (![5, 10, 15].includes(parsed)) throw Error();
        } else if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw Error();
        changes.set(routeKey + "-" + key, value);
      }
      if (!changes.size) throw Error();
      if (!window.confirm(t("Replace saved progress for this route?"))) return;
      for (const [key, value] of changes) {
        browserStorage.setItem(key, value);
        if (localStorage.getItem(localKey(key)) !== value) throw Error();
      }
      location.reload();
    } catch {
      setFailed(true);
    }
  }

  return <div className="ticket-quiz">
    <button className="key" onClick={download}>{t("Export progress")}</button>
    <label className="key coach-file">{t("Import progress")}
      <input type="file" accept=".json" onChange={event => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (file) void restore(file);
      }} />
    </label>
    {failed && <p role="alert">{t("Try again")}</p>}
  </div>;
}
