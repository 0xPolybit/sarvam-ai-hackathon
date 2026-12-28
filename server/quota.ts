import { accounts } from "./accounts";

const limits = {
  conversation: [5, 25], photo: [2, 10], voice: [15, 60],
  lesson: [2, 10], playback: [60, 180],
} as const;

export async function withinQuota(request: Request, category: keyof typeof limits) {
  const service = accounts();
  if (!service) return true;
  const { auth, db } = service;
  const session = await auth.api.getSession({ headers: request.headers });
  const day = new Date().toISOString().slice(0, 10);
  const identity = session ? "user:" + session.user.id : "guest:" + request.headers.get("cf-connecting-ip");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(
    JSON.stringify([process.env.BETTER_AUTH_SECRET, day, identity]),
  ));
  const subject = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, "0")).join("");
  const limit = limits[category][session ? 1 : 0];
  const row = await db.prepare(`INSERT INTO usage(day, subject, category, calls) VALUES (?, ?, ?, 1)
    ON CONFLICT(day, subject, category) DO UPDATE SET calls=calls+1 WHERE calls < ? RETURNING calls`)
    .bind(day, subject, category, limit).first<{ calls: number }>();
  if (row?.calls === 1) await db.prepare("DELETE FROM usage WHERE day < ?").bind(day).run();
  return !!row;
}
