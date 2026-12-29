import { expect, test, type Page } from "@playwright/test";

const phrases = ["ಒಂದು ಕಾಫಿ ಕೊಡಿ", "ಸಕ್ಕರೆ ಕಡಿಮೆ", "ಎಷ್ಟು ಆಯ್ತು?"].map((phrase, index) => ({
  phrase, roman: `Roman ${index}`, meaning: `Meaning ${index}`,
}));

async function openExample(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem("parley-sound", "off");
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Chapters", exact: true }).click();
  // The home screen has the same button and stays up until the transition ends.
  await expect(page.getByRole("heading", { name: "Learn from what you see" })).toBeVisible();
  await page.getByRole("button", { name: "Read a photo" }).click();
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("button", { name: "Read text" }).click();
}

test("an example photo is read, explained, practised, and saved for revision", async ({ page }) => {
  await page.route("**/api/read-photo", (route) => {
    expect(route.request().headers()["content-type"]).toBe("image/png");
    expect(route.request().postDataBuffer()?.subarray(1, 4).toString()).toBe("PNG");
    return route.fulfill({ json: { lines: ["ಕಾಫಿ ₹25"], partial: false } });
  });
  await page.route("**/api/photo-lesson", (route) => {
    expect(route.request().postDataJSON()).toEqual({ lines: ["ಕಾಫಿ ₹25"], target: "kn", language: "en" });
    return route.fulfill({ json: { lesson: {
      items: [{ text: "ಕಾಫಿ ₹25", meaning: "Coffee, 25 rupees" }], phrases, place: "Café counter", goal: "Order a coffee",
    } } });
  });
  await page.route("**/api/situation", (route) => {
    const { scene, turns } = route.request().postDataJSON();
    expect(scene).toEqual({ name: "Café counter", goal: "Order a coffee" });
    return route.fulfill({ json: { reply: {
      line: "ಸರಿ", meaning: turns.length ? "Coming up!" : "What would you like?", feedback: "", outcome: turns.length ? "success" : "continue",
    } } });
  });
  await openExample(page);
  const dialog = page.getByRole("dialog");
  // Coach's stylesheet once loaded only with its tab, which left this dialog unstyled.
  await expect(dialog.getByRole("checkbox").first()).toHaveCSS("width", "20px");
  await dialog.getByRole("button", { name: "Practise this" }).click();
  await expect(dialog.getByText("Coffee, 25 rupees")).toBeVisible();
  expect(await dialog.evaluate((element) => element.scrollTop)).toBe(0);
  await dialog.getByRole("button", { name: "Start talking" }).click();
  await dialog.getByRole("textbox", { name: "Answer" }).fill("ಒಂದು ಕಾಫಿ ಕೊಡಿ");
  await dialog.getByRole("button", { name: "Send", exact: true }).click();
  await expect(dialog.getByText("Nice work!")).toBeVisible();
  await expect(dialog.locator(".mission-summary")).toContainText("Replies you gave · 1");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "My phrases", exact: true }).click();
  await expect(page.locator(".revisits li")).toHaveCount(3);
});

test("the lesson uses only selected corrected lines and can be reopened without a photo", async ({ page }) => {
  await page.route("**/api/read-photo", route => route.fulfill({ json: { lines: ["Tea", "Coffee"] } }));
  await page.route("**/api/photo-lesson", route => {
    expect(route.request().postDataJSON().lines).toEqual(["Tea ₹20"]);
    return route.fulfill({ json: { lesson: {
      items: [{ text: "Tea ₹20", meaning: "Tea" }], phrases, place: "Counter", goal: "Order tea",
    } } });
  });
  await openExample(page);
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("checkbox").last().uncheck();
  await dialog.getByText("Edit text").first().click();
  await dialog.getByRole("textbox").fill("Tea ₹20");
  await dialog.getByText("Practise this").click();
  await dialog.getByText("Save lesson").click();
  await expect(dialog.getByRole("button", { name: "Lesson saved" })).toBeDisabled();
  await dialog.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Read a photo" }).click();
  await dialog.getByRole("button", { name: /Counter/ }).click();
  await expect(dialog.getByText("What it says")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Lesson saved" })).toBeDisabled();
});

test("an example still shows its text, and says so, when photo reading is down", async ({ page }) => {
  await page.route("**/api/read-photo", (route) => route.fulfill({ status: 502, json: { error: true } }));
  await page.route("**/api/photo-lesson", (route) => route.fulfill({ status: 502, json: { error: true } }));
  await openExample(page);
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("so this uses the example’s saved text")).toBeVisible();
  await expect(dialog.getByText("ಕಾಫಿ ₹25")).toBeVisible();
  await dialog.getByRole("button", { name: "Practise this" }).click();
  await expect(dialog.getByRole("alert")).toHaveText("Couldn’t make a lesson. Try again.");
  await expect(dialog.getByRole("button", { name: "Practise this" })).toBeEnabled();
});
