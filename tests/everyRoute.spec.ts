import { expect, test } from "@playwright/test";
import { languageOrder, routeKey, suggestions } from "../content/languages";

for (const home of languageOrder)
  test(`every city offered to ${home} speakers opens its lesson and first day`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    for (const target of suggestions[home]) {
      const route = routeKey(home, target);
      await page.evaluate(({ route, home }) => {
        localStorage.clear();
        localStorage.setItem("parley", route);
        localStorage.setItem("parley-app-language", home);
        localStorage.setItem("parley-sound", "off");
      }, { route, home });
      await page.reload();
      await expect(page.locator("html"), route).toHaveAttribute("lang", home);
      await expect(page.locator("html"), route).toHaveAttribute("dir", home === "ur" ? "rtl" : "ltr");
      await page.locator(".dock .primary").click();
      await expect(page.locator(`[lang="${target}"]`).first(), route).toBeVisible();

      await page.reload();
      await page.locator(".day-card").click();
      await page.locator(".dock .primary").click();
      const dialog = page.getByRole("dialog");
      await expect(dialog.locator(".prep-phrases")).toContainText(/\S/);
      await expect(dialog.locator(`[lang="${target}"]`).first(), route).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
    }
    expect(errors).toEqual([]);
  });
