import type { D1Database } from "@cloudflare/workers-types";

/** Daily calls for one signed-in learner, or for everyone sharing a guest network. */
const limits = { conversation: 40, photo: 10, voice: 120, lesson: 10, playback: 240 } as const;
/** All learners together get this many times one allowance, so a busy day can't drain the Sarvam credits. */
const siteMultiple = 10;

export type UsageCategory = keyof typeof limits;

export async function spend(db: D1Database, day: string, subject: string, category: UsageCategory) {
  const count = (who: string, limit: number) =>
    db.prepare(`INSERT INTO usage(day, subject, category, calls) VALUES (?, ?, ?, 1)
    ON CONFLICT(day, subject, category) DO UPDATE SET calls=calls+1 WHERE calls < ? RETURNING calls`)
      .bind(day, who, category, limit).first<{ calls: number }>();
  const own = await count(subject, limits[category]);
  if (own?.calls === 1) await db.prepare("DELETE FROM usage WHERE day < ?").bind(day).run();
  return !!own && !!(await count("site", limits[category] * siteMultiple));
}
