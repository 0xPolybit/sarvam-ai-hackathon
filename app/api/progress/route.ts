import { accounts } from "../../../server/accounts";
import { readJson } from "../../../server/body";
import { cleanValue, mergeProgress, syncable, type Snapshot } from "../../../lib/sync";
import { apiPassed } from "../../../lib/entry";

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "private, no-store" } });

async function handle(request: Request) {
  const write = request.method === "POST";
  if (write && (request.headers.get("origin") !== process.env.NEXT_PUBLIC_SITE_URL ||
      !request.headers.get("content-type")?.startsWith("application/json") || !(await apiPassed(request))))
    return json(null, 403);

  const service = accounts();
  if (!service) return json({ enabled: false }, write ? 503 : 200);
  const { auth, db } = service;
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return json({ enabled: true }, write ? 401 : 200);
  const { id, name, email } = session.user;
  const user = { id, name, email };
  const local: Snapshot = {};
  if (write) {
    try {
      const body = await readJson(request, 480000);
      if (!body || body.owner !== id || !body.data || typeof body.data !== "object") return json(null, 400);
      for (const [key, item] of Object.entries(body.data) as [string, Snapshot[string]][]) {
        if (!syncable(key) || typeof item.value !== "string" || !Number.isSafeInteger(item.time)) return json(null, 400);
        local[key] = { value: cleanValue(key, item.value), time: Math.min(Date.now(), item.time) };
      }
    } catch {
      return json(null, 400);
    }
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    const row = await db.prepare("SELECT revision,data FROM progress WHERE owner=?").bind(id)
      .first<{ revision: number; data: string }>();
    const existing = JSON.parse(row?.data ?? "{}");
    if (!write) return json({ enabled: true, user, data: existing });
    let data;
    try {
      data = mergeProgress(existing, local);
    } catch {
      return json(null, 400);
    }
    const encoded = JSON.stringify(data);
    if (encoded.length > 450000) return json(null, 413);
    if (encoded !== row?.data) {
      const result = await db.prepare(`INSERT INTO progress(owner,revision,data) VALUES (?,1,?)
        ON CONFLICT(owner) DO UPDATE SET revision=revision+1,data=excluded.data WHERE revision=?`)
        .bind(id, encoded, row?.revision ?? 0).run();
      if (!result.meta.changes) continue;
    }
    return json({ user, data });
  }
  return json(null, 409);
}

export { handle as GET, handle as POST };
