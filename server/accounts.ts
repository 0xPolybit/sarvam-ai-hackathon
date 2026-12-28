import { betterAuth } from "better-auth/minimal";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/d1";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { D1Database } from "@cloudflare/workers-types";
import { getCloudflareContext } from "@opennextjs/cloudflare";

const timestamp = () => integer({ mode: "timestamp_ms" });
const base = () => ({ id: text().primaryKey(), createdAt: timestamp(), updatedAt: timestamp() });
export const schema = {
  user: sqliteTable("user", {
    ...base(), name: text(), email: text(), emailVerified: integer({ mode: "boolean" }), image: text(),
  }),
  session: sqliteTable("session", {
    ...base(), userId: text(), token: text(), expiresAt: timestamp(), ipAddress: text(), userAgent: text(),
  }),
  account: sqliteTable("account", {
    ...base(), userId: text(), accountId: text(), providerId: text(), accessToken: text(), refreshToken: text(),
    idToken: text(), accessTokenExpiresAt: timestamp(), refreshTokenExpiresAt: timestamp(), scope: text(), password: text(),
  }),
  verification: sqliteTable("verification", {
    ...base(), identifier: text(), value: text(), expiresAt: timestamp(),
  }),
};

export function accounts() {
  const secret = process.env.BETTER_AUTH_SECRET;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!secret || !clientId || !clientSecret) return null;
  const { DB } = getCloudflareContext().env as CloudflareEnv & { DB: D1Database };
  if (!DB) return null;
  const auth = betterAuth({
    baseURL: process.env.NEXT_PUBLIC_SITE_URL,
    secret,
    database: drizzleAdapter(drizzle(DB), { provider: "sqlite", schema }),
    socialProviders: { google: { clientId, clientSecret, prompt: "select_account" } },
    user: { deleteUser: { enabled: true } },
    account: { encryptOAuthTokens: true },
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
  });
  return { auth, db: DB };
}
