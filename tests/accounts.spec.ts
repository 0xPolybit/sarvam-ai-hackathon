import { test, expect } from "@playwright/test";

test("guests can read policies and credits without account services", async ({ page }) => {
  await page.route("**/api/progress", route => route.fulfill({ json: { enabled: false } }));
  await page.addInitScript(() => localStorage.setItem("parley", "hi"));
  await page.goto("/");
  await page.getByRole("button", { name: "Profile", exact: true }).click();
  for (const [path, title] of [["privacy", "Privacy Policy"], ["terms", "Terms of Service"], ["credits", "Credits"]]) {
    const popup = page.waitForEvent("popup");
    await page.locator(`a[href="/${path}"]`).click();
    const tab = await popup;
    await expect(tab.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(tab.locator("footer a")).toHaveCount(3);
    expect(await tab.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await tab.close();
  }
});

test("the name greeting offers Google or guest and guest keeps the selected route", async ({ page }) => {
  await page.route("**/api/progress", route => route.fulfill({ json: { enabled: true } }));
  await page.addInitScript(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem("parley-onboarding", JSON.stringify({
      stage: "name", home: "hi", target: "kn", name: "Meera", nameDone: true,
    }));
  });
  await page.goto("/");
  await expect(page.locator(".name-card")).toContainText("Meera");
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await expect(page.getByText("Getting around", { exact: true }).first()).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("parley-onboarding"))).toBeNull();
  await page.getByRole("button", { name: "Profile" }).click();
  await expect(page.getByRole("heading", { name: "Meera" })).toBeVisible();
  await expect(page.getByText("Guest", { exact: true })).toBeVisible();
  const settings = page.locator(".profile-course dl");
  expect(await settings.evaluate(list => list.clientWidth / list.parentElement!.clientWidth)).toBeGreaterThan(0.8);
  await page.getByRole("combobox", { name: "Minutes" }).selectOption("10");
  expect(await page.evaluate(() => localStorage.getItem("parley-hi-minutes"))).toBe("10");
  const avatar = () => page.evaluate(() => localStorage.getItem("parley-avatar"));
  await expect.poll(avatar).not.toBeNull();
  const first = await avatar();
  await page.getByRole("button", { name: "Shuffle picture" }).click();
  await expect.poll(avatar).not.toBe(first);
  const shuffled = await avatar();
  await page.getByRole("button", { name: "Change app language" }).click();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Profile" })).toBeVisible();
  expect(await avatar()).toBe(shuffled);
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
});

test("account sync imports opted-in guest data and never sends private material", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem("parley-hi-stars", '["guest"]');
    localStorage.setItem("parley-hi-first-day", '{"auto":{"last":"private","talked":true,"replies":1}}');
    localStorage.setItem("parley-coach-hi-kn-en", "private");
    sessionStorage.setItem("parley-import", "yes");
  });
  const user = { id: "test", name: "Meera", email: "m@example.com" };
  await page.route("**/api/progress", route => {
    const data = route.request().method() === "POST" ? route.request().postDataJSON().data :
      { "parley-hi-stars": { time: 4, value: '["cloud"]' } };
    return route.fulfill({ json: { enabled: true, user, data } });
  });
  const saved = page.waitForRequest(req => req.method() === "POST" && req.url().endsWith("/api/progress"));
  await page.goto("/");
  const body = (await saved).postDataJSON();
  expect(body.owner).toBe("test");
  expect(JSON.stringify(body)).not.toContain("private");
  expect(JSON.parse(body.data["parley-hi-stars"].value)).toEqual(["cloud", "guest"]);
  expect(await page.evaluate(() => localStorage.getItem("parley-hi-stars"))).toBe('["guest"]');
  await page.getByRole("button", { name: "Profile", exact: true }).click();
  await expect(page.getByText(user.email)).toBeVisible();
});
