import { expect, test } from "@playwright/test";
import { appLanguages } from "../content/ui";

test("every tab change animates, with one Pom carried between screens", async ({ page }) => {
  const skipped: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("view-transition-name")) skipped.push(message.text());
  });
  await page.addInitScript(() => localStorage.setItem("parley", "hi"));
  await page.goto("/");
  for (const tab of ["Chapters", "Coach", "My phrases", "Profile", "Learn"]) {
    await page.getByRole("navigation").getByRole("button", { name: tab, exact: true }).click();
    await expect(page.locator("nav [aria-current]")).toHaveAccessibleName(tab);
    await page.waitForFunction(() => !document.getAnimations().some(
      (animation) => (animation.effect as KeyframeEffect)?.pseudoElement?.startsWith("::view-transition")));
    expect(await page.locator(".pom").evaluateAll((poms) =>
      poms.filter((pom) => getComputedStyle(pom).viewTransitionName === "pom").length), tab).toBeLessThanOrEqual(1);
  }
  expect(skipped).toEqual([]);
});

test("tab labels stay on one line in every app language at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  for (const language of appLanguages) {
    await page.evaluate((language) => {
      localStorage.setItem("parley", "hi");
      localStorage.setItem("parley-app-language", language);
    }, language);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await page.evaluate(() => document.fonts.ready);
    const nav = await page.locator("nav").evaluate((nav) => ({
      fits: nav.scrollWidth <= nav.clientWidth,
      labels: [...nav.querySelectorAll("button")].map((button) => {
        const range = document.createRange();
        range.selectNodeContents(button.lastChild!);
        return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
      }),
    }));
    expect(nav, language).toEqual({ fits: true, labels: [1, 1, 1, 1, 1] });
  }
});

test("an unknown address leads back to Parley", async ({ page }) => {
  expect((await page.goto("/no-such-stop"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Wrong turn" })).toBeVisible();
  await page.getByRole("link", { name: "Back to Parley" }).click();
  await expect(page).toHaveURL("/");
});
