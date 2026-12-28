import { expect, test, type Page } from "@playwright/test";

const save = "parley-hi-first-day";

async function openDay(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /Your first day in Bengaluru/ }).click();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem("parley-sound", "off");
  });
});

test("a first day connects five conversations, remembers them, and stamps the passport", async ({ page }) => {
  const seen: { stop: string; earlier: string }[] = [];
  await page.route("**/api/situation", (route) => {
    const { stop, turns, earlier } = route.request().postDataJSON();
    if (turns.length) seen.push({ stop, earlier });
    return route.fulfill({ json: { reply: {
      line: "ಸರಿ", meaning: turns.length ? "All right!" : "Yes?", feedback: "", outcome: turns.length ? "success" : "continue",
    } } });
  });
  await openDay(page);
  await expect(page.locator(".day-stops button:enabled")).toHaveCount(1);
  await page.locator(".dock .primary").click();
  const dialog = page.getByRole("dialog");
  for (const [index, name] of ["Railway station", "Find an auto", "Settle the fare", "Order breakfast", "Reach your room"].entries()) {
    await expect(dialog.getByRole("heading", { name })).toBeVisible();
    await dialog.getByRole("button", { name: "Start talking" }).click();
    await dialog.getByRole("textbox", { name: "Answer" }).fill(`ಉತ್ತರ ${index}`);
    await dialog.getByRole("button", { name: "Send", exact: true }).click();
    await expect(dialog.getByText("All right!")).toBeVisible();
    if (index === 1) {
      await page.reload();
      await page.getByRole("button", { name: /Your first day in Bengaluru/ }).click();
      await expect(page.locator(".day-stops button:enabled")).toHaveCount(3);
      await page.locator(".dock .primary").click();
    } else {
      await dialog.getByRole("button", { name: /^Continue/ }).click();
    }
  }
  expect(seen.map((call) => call.stop)).toEqual(["arrive", "auto", "fare", "breakfast", "room"]);
  expect(seen.map((call) => call.earlier)).toEqual(["", "ಉತ್ತರ 0", "ಉತ್ತರ 1", "ಉತ್ತರ 2", "ಉತ್ತರ 3"]);
  await expect(page.getByRole("heading", { name: "You got through your first day in Bengaluru!" })).toBeVisible();
  await expect(page.locator(".day-summary dd")).toHaveText(["5/5", "5", "0"]);
  await page.getByRole("button", { name: "Back to lessons" }).last().click();
  await page.getByRole("button", { name: "My phrases", exact: true }).click();
  await page.getByText("Parley Passport", { exact: true }).click();
  await expect(page.getByText("First day complete")).toBeVisible();
});

test("a mission can be finished with saved phrases when live conversation is down", async ({ page }) => {
  await page.route("**/api/situation", (route) => route.fulfill({ status: 503, json: { error: true } }));
  await openDay(page);
  await page.locator(".dock .primary").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Start talking" }).click();
  await expect(dialog.getByRole("alert")).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), save)).toBeNull();
  await dialog.getByRole("button", { name: "Practise the phrases instead" }).click();
  await dialog.getByRole("button", { name: /Neravaagi hogi/ }).first().click();
  await expect(dialog.getByText("Try again")).toBeVisible();
  await dialog.locator(".say", { hasText: "Nildaana ellide?" }).click();
  await dialog.locator(".say", { hasText: "Eshtu doora?" }).click();
  await expect(dialog.getByText("Nice work!")).toBeVisible();
  expect(JSON.parse(await page.evaluate((key) => localStorage.getItem(key) ?? "{}", save)).arrive)
    .toEqual({ talked: false, replies: 0, last: "" });
  await dialog.getByRole("button", { name: /^Continue: Find an auto/ }).click();
  await expect(dialog.getByRole("heading", { name: "Find an auto" })).toBeVisible();
});

test("damaged first-day progress starts over instead of breaking the page", async ({ page }) => {
  await page.addInitScript((key) => localStorage.setItem(key, '{"arrive":5,"room":'), save);
  await openDay(page);
  await expect(page.locator(".day-stops button:enabled")).toHaveCount(1);
});

test("reaching the daily limit says when it resets and still offers the phrases", async ({ page }) => {
  await page.route("**/api/situation", (route) => route.fulfill({ status: 429, json: { error: "daily" } }));
  await openDay(page);
  await page.locator(".dock .primary").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Start talking" }).click();
  await expect(dialog.getByRole("alert")).toContainText("It resets at 5:30 AM");
  await expect(dialog.getByRole("button", { name: "Try again" })).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: "Practise the phrases instead" })).toBeVisible();
});

test("new learners get one yellow key, and it moves to lessons once the day has started", async ({ page }) => {
  const yellow = "rgb(255, 196, 46)";
  await page.goto("/");
  const card = page.locator(".day-card");
  const lesson = page.locator(".dock .primary");
  await expect(card).toHaveCSS("background-color", yellow);
  await expect(lesson).not.toHaveCSS("background-color", yellow);
  await page.evaluate((key) => localStorage.setItem(key, JSON.stringify({ arrive: { talked: true, replies: 1, last: "" } })), save);
  await page.reload();
  await expect(lesson).toHaveCSS("background-color", yellow);
  await expect(card).not.toHaveCSS("background-color", yellow);
});
