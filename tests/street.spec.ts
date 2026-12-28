
import { expect, test } from "@playwright/test";

test("Street Challenge reacts to an open reply and saves a ticket", async ({ page }) => {
  const finishFirstAttempt = Promise.withResolvers<void>();
  let attempts = 0;
  await page.addInitScript(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem("parley-sound", "off");
  });
  await page.route("**/api/situation", async (route) => {
    const body = route.request().postDataJSON();
    expect(body.action).toBe("street");
    expect(body.stop).toBe("market");
    if (body.turns.length) {
      expect(body.turns).toHaveLength(1);
      expect(body.turns[0].reply).toBe("ಸ್ವಲ್ಪ ಕಡಿಮೆ ಮಾಡಿ");
      if (++attempts === 1) {
        await finishFirstAttempt.promise;
        return route.fulfill({ status: 502 });
      }
    }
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
  const answer = dialog.getByRole("textbox", { name: "Answer" });
  const send = dialog.getByRole("button", { name: "Send", exact: true });
  await answer.fill("ಸ್ವಲ್ಪ ಕಡಿಮೆ ಮಾಡಿ");
  await send.click();
  try {
    await expect(dialog.locator('.coach-message[data-role="user"]')).toHaveText("ಸ್ವಲ್ಪ ಕಡಿಮೆ ಮಾಡಿ");
    await expect(dialog.getByRole("status")).toHaveText("Checking…");
    await expect(send).toBeDisabled();
    await expect(dialog.locator(".turn-history")).toHaveCount(0);
  } finally {
    finishFirstAttempt.resolve();
  }
  await expect(dialog.getByRole("alert")).toBeVisible();
  await expect(answer).toHaveValue("ಸ್ವಲ್ಪ ಕಡಿಮೆ ಮಾಡಿ");
  await send.click();
  await expect(dialog.getByText("Street ticket earned!")).toBeVisible();
  await dialog.getByText("Conversation history (1)").click();
  await expect(dialog.locator(".turn-history")).toContainText("ಇದು ನೂರು ರೂಪಾಯಿ.");
  await expect(dialog.locator(".turn-history")).toContainText("ಸ್ವಲ್ಪ ಕಡಿಮೆ ಮಾಡಿ");
  expect(await page.evaluate(() => localStorage.getItem("parley-hi-street-market"))).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

test("Street Challenge keeps typing and recording separate", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("parley", "hi"));
  await page.route("**/api/speak", route => route.abort());
  await page.route("**/api/stt", route => route.abort());
  await page.route("**/api/situation", route => route.fulfill({ json: { reply: {
    line: "ಸರಿ?", meaning: "Okay?", feedback: "", outcome: "continue",
  } } }));
  await page.goto("/");
  await page.getByRole("button", { name: "Chapters", exact: true }).click();
  await page.getByRole("button", { name: "Street Challenge", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Street Challenge" });
  const answer = dialog.getByRole("textbox");
  await answer.fill("ಸರಿ");
  await dialog.locator(".voice-button").click();
  await expect(answer).toBeDisabled();
  await expect(dialog.getByRole("button", { name: "Send", exact: true })).toBeDisabled();
  await dialog.getByRole("button", { name: "Tap to stop" }).click();
  await expect(answer).toBeEnabled();
  await expect(answer).toHaveValue("ಸರಿ");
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

test("Passport shows chapter stamps and keeps a daily streak after reload", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem("parley-sound", "off");
    localStorage.setItem("parley-hi-Customs", JSON.stringify({ completed: Array.from({ length: 12 }, (_, i) => i) }));
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    localStorage.setItem("parley-hi-street-day-" + yesterday.toLocaleDateString("sv-SE"), "1");
  });
  await page.route("**/api/situation", (route) => {
    const { turns } = route.request().postDataJSON();
    return route.fulfill({ json: { reply: {
      line: "ಸರಿ!", meaning: "All right!", feedback: turns.length ? "A clear reply." : "",
      outcome: turns.length ? "success" : "continue",
    } } });
  });
  await page.goto("/");
  const openPassport = async () => {
    await page.getByRole("button", { name: "My phrases", exact: true }).click();
    await page.getByText("Parley Passport", { exact: true }).click();
  };
  await openPassport();
  await expect(page.getByText("Chapter stamps · 1/4")).toBeVisible();
  await expect(page.getByText("Daily streak · 1")).toBeVisible();
  await page.getByRole("button", { name: "Street Challenge", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Street Challenge" });
  await dialog.getByRole("textbox", { name: "Answer" }).fill("ಧನ್ಯವಾದಗಳು");
  await dialog.getByRole("button", { name: "Send", exact: true }).click();
  await expect(dialog.getByText("Street ticket earned!")).toBeVisible();
  await page.reload();
  await openPassport();
  await expect(page.getByText("Street tickets · 1/4")).toBeVisible();
  await expect(page.getByText("Daily streak · 2")).toBeVisible();
  await expect(page.getByText("Daily challenge complete", { exact: true })).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download passport card" }).click();
  expect((await download).suggestedFilename()).toBe("parley-passport.png");
});

test("a challenge that runs out of turns explains why, offers wording, and restarts without a ticket", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem("parley-sound", "off");
  });
  await page.route("**/api/situation", (route) => {
    const { turns } = route.request().postDataJSON();
    return route.fulfill({ json: { reply: {
      line: "ಏನು?", meaning: turns.length ? "Sorry, what?" : "A hundred rupees.", feedback: "",
      hint: turns.length ? "language" : null,
      better: turns.length ? { phrase: "ಸ್ವಲ್ಪ ಕಡಿಮೆ ಮಾಡಿ", roman: "Swalpa kadime maadi", meaning: "Please lower it a little" } : null,
      outcome: "continue",
    } } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Chapters", exact: true }).click();
  await page.getByRole("button", { name: "Street Challenge", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Street Challenge" });
  await expect(dialog.getByText("A hundred rupees.")).toBeVisible();
  for (let turn = 0; turn < 4; turn++) {
    await dialog.getByRole("textbox", { name: "Answer" }).fill(`cheaper please ${turn}`);
    await dialog.getByRole("button", { name: "Send", exact: true }).click();
    await expect(dialog.getByText(`Conversation history (${turn + 1})`)).toBeVisible();
    await expect(dialog.getByText("Reply in Kannada to reach the goal.")).toBeVisible();
    await expect(dialog.locator(".coach-message[data-role=user]:visible")).toHaveText(`cheaper please ${turn}`);
  }
  await expect(dialog.getByText("Conversation history (4)")).toBeVisible();
  await expect(dialog.getByText("Swalpa kadime maadi")).toBeVisible();
  await expect(dialog.getByRole("textbox")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Try again" }).click();
  await expect(dialog.getByText("A hundred rupees.")).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "Answer" })).toBeVisible();
  await expect(dialog.locator(".turn-history")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("parley-hi-street-market"))).toBeNull();
});
