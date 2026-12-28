import { accounts } from "./accounts";
import { spend, type UsageCategory } from "./usage";

export async function withinQuota(request: Request, category: UsageCategory) {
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
  return spend(db, day, subject, category);
}
