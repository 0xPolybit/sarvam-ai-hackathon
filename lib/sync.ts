export type Snapshot = Record<string, { value: string; time: number }>;

const route = /^parley-(?:hi|bn|(?:hi|bn|ta|te|kn|gu|ml|ur|mr|or)-(?:hi|bn|ta|te|kn|gu|ml|ur|mr|or))-(.+)$/;
const chapter = /^(Getting around|Family relations|Customs|Local sayings)$/;

export function syncable(key: string) {
  if (["parley", "parley-known-languages", "parley-app-language", "parley-sound", "parley-avatar"].includes(key)) return true;
  const suffix = route.exec(key)?.[1] ?? "";
  return chapter.test(suffix) || /^(active|minutes|purpose|stars|reviews|first-day|check-[a-z]{2}(-latest)?|street-(market|station|restaurant|tea|chai)|(?:practice|street-day)-\d{4}-\d{2}-\d{2})$/.test(suffix);
}

export function cleanValue(key: string, value: string) {
  if (!key.endsWith("-first-day")) return value;
  const data = JSON.parse(value);
  return JSON.stringify(Object.fromEntries(Object.entries(data).map(([k, item]: [string, any]) =>
    [k, { talked: item.talked === true, replies: Number(item.replies) || 0, last: "" }])));
}

export function mergeProgress(remote: Snapshot, local: Snapshot): Snapshot {
  const result = { ...remote };
  for (const [key, incoming] of Object.entries(local)) {
    if (!syncable(key)) continue;
    const old = result[key];
    const latest = !old || incoming.time >= old.time ? incoming : old;
    result[key] = latest;
    if (!old || old.value === incoming.value) continue;
    const suffix = route.exec(key)?.[1] ?? "";
    if (chapter.test(suffix) || suffix === "first-day" || suffix === "reviews") {
      const a = JSON.parse(latest === old ? incoming.value : old.value);
      const b = JSON.parse(latest.value);
      if (chapter.test(suffix)) {
        for (const field of ["completed", "punched"])
          b[field] = [...new Set([...(a[field] ?? []), ...(b[field] ?? [])])].sort((x: number, y: number) => x - y);
        b.earnedAt = { ...a.earnedAt, ...b.earnedAt };
      } else if (suffix === "first-day") {
        for (const [id, mission] of Object.entries(a) as [string, { talked: boolean }][])
          if (!b[id] || (!b[id].talked && mission.talked)) b[id] = mission;
      } else {
        const items = new Map<string, { last: number }>(a);
        for (const [phrase, review] of b)
          if (!items.has(phrase) || items.get(phrase)!.last <= review.last) items.set(phrase, review);
        result[key] = { value: JSON.stringify([...items]), time: latest.time };
        continue;
      }
      result[key] = { value: JSON.stringify(b), time: latest.time };
    }
  }
  return result;
}
