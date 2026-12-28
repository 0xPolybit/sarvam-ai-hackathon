
import { expect, test } from "@playwright/test";

test("the city guide filters Bengaluru places and links to reviews", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("parley", "hi"));
  await page.goto("/");
  await page.getByRole("button", { name: "Chapters", exact: true }).click();
  const guide = page.getByRole("region", { name: "City guide" });
  await expect(guide.getByRole("article")).toHaveCount(3);
  await guide.getByRole("button", { name: "Local food" }).click();
  await expect(guide.getByRole("heading", { name: "Mavalli Tiffin Rooms" })).toBeVisible();
  await expect(guide.getByRole("article")).toHaveCount(2);
  await expect(guide.getByRole("link", { name: "Map and reviews" }))
    .toHaveAttribute("href", /google\.com\/maps\/search\/\?api=1&query=Mavalli\+Tiffin\+Rooms.*Bengaluru/);
  const recipe = guide.getByRole("article").filter({ has: page.getByRole("heading", { name: "Masala dosa" }) });
  await expect(recipe.getByRole("img")).toBeVisible();
  await expect.poll(() => recipe.getByRole("img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await recipe.getByText("View recipe", { exact: true }).click();
  await expect(recipe.getByRole("heading", { name: "Ingredients" })).toBeVisible();
  await expect(recipe.getByRole("heading", { name: "Method" })).toBeVisible();
  await guide.getByRole("button", { name: "Architecture" }).click();
  await expect(guide.getByRole("heading", { name: "Masala dosa" })).toHaveCount(0);
  await expect(guide.getByRole("heading", { name: "Bangalore Palace" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Street Challenge", exact: true })).toBeVisible();
});

test("in-app ratings load on request and keep the Maps link on failure", async ({ page }) => {
  let palaceAttempts = 0;
  await page.addInitScript(() => localStorage.setItem("parley", "hi"));
  await page.route("**/api/culture-rating?*", (route) => {
    const place = new URL(route.request().url()).searchParams.get("place");
    if (place === "lalbagh") return route.fulfill({ json: { rating: 4.6, count: 120 } });
    if (++palaceAttempts === 1) return route.fulfill({ status: 502 });
    return route.fulfill({ json: { rating: 4.2, count: 75 } });
  });
  await page.goto("/");
  const chapters = page.getByRole("button", { name: "Chapters", exact: true });
  await expect(chapters).toBeVisible();
  await page.evaluate(() => { document.documentElement.dataset.placeRatings = "enabled"; });
  await chapters.click();
  const garden = page.getByRole("article").filter({ hasText: "Lalbagh Botanical Garden" });
  await garden.getByRole("button", { name: "Show Google rating" }).click();
  await expect(garden.getByRole("status")).toContainText("4.6/5");
  await expect(garden.getByRole("status")).toContainText("Google Maps");
  const palace = page.getByRole("article").filter({ hasText: "Bangalore Palace" });
  await palace.getByRole("button", { name: "Show Google rating" }).click();
  await expect(palace.getByRole("status")).toHaveText("Rating unavailable here");
  await expect(palace.getByRole("link", { name: "Map and reviews" })).toBeVisible();
  await palace.getByRole("button", { name: "Try again" }).click();
  await expect(palace.getByRole("status")).toContainText("4.2/5");
});
