export const browserStorage = {
  // Keep the current session usable when privacy settings or storage limits block writes.
  getItem(key: string): string | null {
    if (pending.has(key)) return pending.get(key) ?? null;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
      pending.delete(key);
    } catch {
      pending.set(key, value);
    }
  },
  removeItem(key: string) {
    try {
      localStorage.removeItem(key);
      pending.delete(key);
    } catch {
      pending.set(key, null);
    }
  },
};

const pending = new Map<string, string | null>();
