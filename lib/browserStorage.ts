import { syncable } from "./sync.ts";

let prefix = "";
export function useStorageOwner(owner: string) {
  prefix = owner ? "learner:" + owner + ":" : "";
}

export function localKey(key: string) {
  return prefix + key;
}

export const browserStorage = {
  // Keep the current session usable when privacy settings or storage limits block writes.
  getItem(key: string): string | null {
    key = localKey(key);
    if (pending.has(key)) return pending.get(key) ?? null;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string) {
    try {
      localStorage.setItem(localKey(key), value);
      pending.delete(localKey(key));
      if (prefix && syncable(key)) {
        localStorage.setItem(localKey("time:" + key), String(Date.now()));
        window.dispatchEvent(new Event("parley-save"));
      }
    } catch {
      pending.set(localKey(key), value);
    }
  },
  removeItem(key: string) {
    key = localKey(key);
    try {
      localStorage.removeItem(key);
      pending.delete(key);
    } catch {
      pending.set(key, null);
    }
  },
};

const pending = new Map<string, string | null>();
