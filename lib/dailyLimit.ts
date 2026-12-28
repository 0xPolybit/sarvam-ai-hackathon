export const dailyLimitMessage = "Today’s free AI limit is used up. It resets at 5:30 AM. Lessons and saved phrases still work.";

/** A 429 can also mean a short burst limit, where trying again soon does work. */
export async function hitDailyLimit(response: Response) {
  return response.status === 429 && (await response.json().catch(() => null))?.error === "daily";
}
