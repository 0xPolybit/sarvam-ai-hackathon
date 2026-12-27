import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("parley", "hi"));
  await page.goto("/");
  await page.getByRole("button", { name: "Quick phrases" }).click();
});

test("find, star, show and download a recorded phrase without a remote dependency", async ({ page }) => {
  const dialog = page.getByRole("dialog");
  const search = dialog.getByRole("searchbox");
  for (const query of ["Hello", "ನಮಸ್ಕಾರ", "Namaskara"]) {
    await search.fill(query);
    await expect(dialog.locator(".phrase-open").first()).toContainText("ನಮಸ್ಕಾರ");
  }
  await dialog.locator("article .icon").first().click();
  await search.clear();
  await dialog.getByRole("button", { name: "★ Favourites" }).click();
  await expect(dialog.locator("article")).toHaveCount(1);
  const pending = page.waitForEvent("download");
  await dialog.getByText(/Download offline/).click();
  const html = await readFile(await (await pending).path(), "utf8");
  expect(html).toContain("data:audio/");
  expect(html).not.toContain("http://");
  await dialog.locator(".phrase-open").click();
  await expect(dialog.locator(".show-phrase")).toContainText("ನಮಸ್ಕಾರ");
  await page.reload();
  await page.getByRole("button", { name: "Quick phrases" }).click();
  await expect(dialog.locator("article .icon").first()).toHaveAttribute("aria-pressed", "true");
});

test("review remembers a correct answer and a skill check only scores completed attempts", async ({ page }) => {
  const dialog = page.getByRole("dialog");
  await dialog.getByText(/Daily review/).click();
  await dialog.getByLabel("Answer").fill("Namaskara");
  await dialog.getByText("Check answer").click();
  await expect(dialog.getByText("Continue")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("parley-hi-reviews"))).toContain("ನಮಸ್ಕಾರ");
  await dialog.getByText("Back", { exact: true }).click();
  await dialog.getByRole("button", { name: "Skill check", exact: true }).click();
  await dialog.getByRole("button", { name: /Skill check/ }).click();
  for (let i = 0; i < 5; i++) await dialog.getByText("Show the phrase").click();
  await expect(dialog.getByText("First attempt · 0/5")).toBeVisible();
});

test("free text becomes a reusable translated phrase", async ({ page }) => {
  await page.route("**/api/coach", route => route.fulfill({ json: {
    reply: { kind: "translation", language: "kn", text: "ನೀರು ಬೇಕು", pronunciation: "Neeru beku" },
  } }));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("searchbox").fill("I need water");
  await dialog.getByRole("button", { name: /Ask Coach/ }).click();
  await expect(dialog.locator(".show-phrase")).toContainText("ನೀರು ಬೇಕು");
  await dialog.getByText("Save lesson").click();
  await expect(dialog.locator(".phrase-open").filter({ hasText: "Neeru beku" })).toHaveCount(1);
});
