import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("parley", "hi"));
  await page.goto("/");
  await page.getByRole("button", { name: "Quick phrases" }).click();
});

test("a revealed phrase can be retried immediately without losing the prompt", async ({ page }) => {
  const dialog = page.getByRole("dialog");
  await dialog.getByText(/Daily review/).click();
  await dialog.getByText("Show the phrase").click();
  await dialog.getByText("Back", { exact: true }).click();
  await dialog.getByRole("button", { name: "Try again · 1" }).click();
  await dialog.getByLabel("Answer").fill("Namaskara");
  await dialog.getByText("Check answer").click();
  await dialog.getByText("Continue").click();
  await expect(dialog.getByText("Nice work!")).toBeVisible();
});

test("someone can decline an advance without speaking or signing in", async ({ page }) => {
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Saying no", exact: true }).click();
  await expect(dialog.locator(".phrase-open")).toHaveCount(4);
  await dialog.locator(".phrase-open").filter({ hasText: "leave me alone" }).click();
  await dialog.getByRole("button", { name: "Show the phrase", exact: true }).click();
  await expect(dialog.locator(".rescue-display strong")).toHaveText("ದಯವಿಟ್ಟು ನನ್ನನ್ನು ಒಂಟಿಯಾಗಿ ಬಿಡಿ.");
});

test("spoken words follow the recording in both scripts and clear on stop", async ({ page }) => {
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("searchbox").fill("Swalpa kammi");
  await dialog.locator(".phrase-open").first().click();
  await page.evaluate(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      this.playbackRate = 0.5;
      return play.call(this);
    };
  });
  const words = () => page.evaluate(() =>
    Array.from(CSS.highlights.get("spoken-word") ?? [], range => range.toString()));
  await dialog.locator(".show-phrase .listen").click();
  await expect.poll(words, { intervals: [30] }).toEqual(["ಸ್ವಲ್ಪ", "Swalpa"]);
  await expect.poll(words, { intervals: [30] }).toEqual(["ಕಮ್ಮಿ", "kammi"]);
  await expect.poll(words, { intervals: [30] }).toEqual(["ಮಾಡಿ", "maadi"]);
  await expect.poll(words).toEqual([]);
  await dialog.locator(".show-phrase .listen").click();
  await expect.poll(words).toHaveLength(2);
  await dialog.getByRole("button", { name: "Back", exact: true }).click();
  await expect.poll(words).toEqual([]);
});

test("generated speech highlights text and pronunciation without a catalog entry", async ({ page }) => {
  await page.route("**/api/speak", route => route.fulfill({
    path: "public/audio/kn/605532315d88.wav", contentType: "audio/wav",
  }));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Saying no", exact: true }).click();
  await dialog.locator(".phrase-open").first().click();
  await dialog.locator(".show-phrase .listen").click();
  const count = () => page.evaluate(() => CSS.highlights.get("spoken-word")?.size ?? 0);
  await expect.poll(count).toBe(2);
  await expect.poll(count).toBe(0);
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
  await dialog.getByRole("button", { name: "Show the phrase", exact: true }).click();
  await expect(dialog.locator(".rescue-display strong")).toHaveText("ನಮಸ್ಕಾರ");
  await dialog.getByRole("button", { name: "Back", exact: true }).click();
  await expect(dialog.locator(".show-phrase")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Quick phrases" }).click();
  await expect(dialog.locator(".recent-phrases")).toContainText("Namaskara");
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

test("a preferred mission can be started without completing the previous stops", async ({ page }) => {
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: /Your first day/ }).click();
  await page.getByText("Choose a mission").click();
  await page.getByRole("button", { name: "College" }).click();
  await expect(page.locator(".day-stops button").first()).toContainText("Reach your room");
  await page.getByRole("button", { name: "Order a dish and say how you like it", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("Order breakfast");
});

test("street mode sends a challenge, keeps hints optional and saves a local line", async ({ page }) => {
  await page.route("**/api/speak", route => route.abort());
  await page.route("**/api/situation", route => {
    const body = route.request().postDataJSON();
    if (body.turns.length) expect(body.challenge).toBe(true);
    return route.fulfill({ json: { reply: {
      line: "ಹೇಗಿದ್ದೀರಿ?", meaning: "How are you?", roman: "Hegiddiri?", clue: "Say how you feel.",
      outcome: body.turns.length ? "success" : "continue", feedback: "",
    } } });
  });
  const dialog = page.getByRole("dialog");
  await dialog.locator(".phrase-open").first().click();
  await dialog.getByText("Practise this").click();
  await dialog.getByText("Street level").click();
  await expect(dialog.getByText("How are you?")).not.toBeVisible();
  await dialog.getByText("Hint", { exact: true }).click();
  await expect(dialog.getByText("Say how you feel.")).toBeVisible();
  await dialog.getByText("Save phrase").click();
  await dialog.getByLabel("Answer").fill("ಚೆನ್ನಾಗಿದ್ದೇನೆ");
  await dialog.getByRole("button", { name: "Send" }).click();
  await expect(dialog.getByText("Continue")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("parley-hi-revisit"))).toContain("Hegiddiri?");
});

test("free text becomes a reusable translated phrase", async ({ page }) => {
  await page.route("**/api/coach", route => route.fulfill({ json: {
    reply: { kind: "translation", language: "kn", text: "ನೀರು ಬೇಕು", pronunciation: "Neeru beku" },
  } }));
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("searchbox").fill("I need water");
  await dialog.getByRole("button", { name: /Ask Coach/ }).click();
  await expect(dialog.locator(".show-phrase")).toContainText("ನೀರು ಬೇಕು");
  await dialog.getByText("Save phrase").click();
  await expect(dialog.getByRole("button", { name: "Saved for revision", exact: true })).toBeDisabled();
  await expect(dialog.locator(".show-phrase")).toContainText("ನೀರು ಬೇಕು");
  await dialog.getByRole("button", { name: "Back", exact: true }).click();
  await expect(dialog.locator(".phrase-open").filter({ hasText: "Neeru beku" })).toHaveCount(1);
});
