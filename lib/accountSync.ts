import { localKey, useStorageOwner } from "./browserStorage";
import { cleanValue, mergeProgress, syncable, type Snapshot } from "./sync";

export type Learner = { id: string; name: string; email: string };

function snapshot(prefix: string): Snapshot {
  const data: Snapshot = {};
  for (const full of Object.keys(localStorage)) {
    if (!full.startsWith(prefix)) continue;
    const key = full.slice(prefix.length);
    if (!syncable(key)) continue;
    const value = localStorage.getItem(full);
    if (value === null) continue;
    try {
      data[key] = { value: cleanValue(key, value), time: Number(localStorage.getItem(prefix + "time:" + key)) || 1 };
    } catch {
      // A malformed old progress record should not prevent the other routes from syncing.
    }
  }
  return data;
}

function apply(data: Snapshot) {
  for (const [key, item] of Object.entries(data)) {
    if (!syncable(key)) continue;
    if (key.endsWith("-first-day")) {
      const local = JSON.parse(localStorage.getItem(localKey(key)) ?? "{}");
      const missions = JSON.parse(item.value);
      for (const id of Object.keys(missions)) missions[id].last = local[id]?.last ?? "";
      localStorage.setItem(localKey(key), JSON.stringify(missions));
    } else {
      localStorage.setItem(localKey(key), item.value);
    }
    localStorage.setItem(localKey("time:" + key), String(item.time));
  }
}

export function restoreLearner(user: Learner, data: Snapshot) {
  useStorageOwner(user.id);
  let merged = mergeProgress(data, snapshot(localKey("")));
  const choice = sessionStorage.getItem("parley-import");
  if (choice === "route" && !merged.parley) {
    const guest = snapshot("");
    for (const key of ["parley", "parley-app-language", "parley-known-languages"])
      if (guest[key]) merged[key] = guest[key];
  }
  if (choice === "yes") {
    const guest = snapshot("");
    merged = mergeProgress(merged, guest);
    for (const [key, item] of Object.entries(guest)) {
      if (key.endsWith("-stars") && data[key]) {
        merged[key] = { time: Date.now(), value: JSON.stringify([...new Set([
          ...JSON.parse(data[key].value), ...JSON.parse(item.value),
        ])]) };
      }
    }
  }
  apply(merged);
  sessionStorage.removeItem("parley-import");
}

export async function syncLearner(owner: string) {
  const prefix = localKey("");
  const data = snapshot(prefix);
  const response = await fetch("/api/progress", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ owner, data }), signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error("Sync failed");
  const result = await response.json();
  if (result.user.id !== owner || prefix !== localKey("")) return;
  apply(mergeProgress(result.data, snapshot(prefix)));
}

export function clearLearner() {
  const prefix = localKey("");
  if (prefix) {
    for (const key of Object.keys(localStorage))
      if (key.startsWith(prefix)) localStorage.removeItem(key);
  }
  useStorageOwner("");
}
