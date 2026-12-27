
import { expect, test } from "@playwright/test";

test("Street Challenge reacts to an open reply and saves a ticket", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem("parley-sound", "off");
  });
  await page.route("**/api/situation", (route) => {
    const body = route.request().postDataJSON();
    expect(body.action).toBe("street");
    expect(body.stop).toBe("market");
    if (body.turns.length) expect(body.turns[0].reply).toBe("ಸ್ವಲ್ಪ ಕಡಿಮೆ ಮಾಡಿ");
    return route.fulfill({ json: { reply: {
      line: body.turns.length ? "ಸರಿ!" : "ಇದು ನೂರು ರೂಪಾಯಿ.",
      meaning: body.turns.length ? "All right!" : "This costs one hundred rupees.",
      feedback: body.turns.length ? "Good use of a polite request." : "",
      outcome: body.turns.length ? "success" : "continue",
    } } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Chapters", exact: true }).click();
  await page.getByRole("button", { name: "Street Challenge", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Street Challenge" });
  await expect(dialog.getByText("This costs one hundred rupees.")).toBeVisible();
  await dialog.getByRole("textbox", { name: "Answer" }).fill("ಸ್ವಲ್ಪ ಕಡಿಮೆ ಮಾಡಿ");
  await dialog.getByRole("button", { name: "Send", exact: true }).click();
  await expect(dialog.getByText("Street ticket earned!")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("parley-hi-street-market"))).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

test("Explore switches the destination and opens its own challenge", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("parley", "hi"));
  await page.route("**/api/situation", (route) => {
    expect(route.request().postDataJSON().stop).toBe("station");
    return route.fulfill({ json: { reply: {
      line: "ಟಿಕೆಟ್ ಇದೆಯೇ?", meaning: "Do you have a ticket?", feedback: "", outcome: "continue",
    } } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Chapters", exact: true }).click();
  await page.getByRole("button", { name: "Railway station", exact: true }).click();
  await expect(page.getByRole("button", { name: "Railway station", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByText("Phrases to try", { exact: true }).click();
  await expect(page.locator(".city-stop-detail li")).toHaveCount(2);
  await page.getByRole("button", { name: "Street Challenge", exact: true }).click();
  await expect(page.getByText("Do you have a ticket?")).toBeVisible();
});
