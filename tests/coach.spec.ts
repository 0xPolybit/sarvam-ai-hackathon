import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const sampleWav = readFileSync(
  new URL("../public/sounds/correct.wav", import.meta.url),
);

test("coach shows compact translation and explanation cards and restores history", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("parley", "hi"));
  const translation = {
    kind: "translation",
    text: "ಬಾಡಿಗೆ ಎಷ್ಟು?",
    pronunciation: "Baadige eshtu?",
    language: "kn",
  };
  const explanation = {
    kind: "answer",
    text: "Use ನಮಸ್ಕಾರ to greet a driver politely.",
    words: [{ text: "ನಮಸ್ಕಾರ", pronunciation: "namaskara" }],
  };
  const spoken: unknown[] = [];
  await page.route("**/api/speak", (route) => {
    spoken.push(route.request().postDataJSON());
    return route.fulfill({
      status: 200,
      contentType: "audio/wav",
      body: sampleWav,
    });
  });
  await page.route("**/api/coach", (route) => {
    const { history, home, target } = route.request().postDataJSON();
    expect([home, target]).toEqual(["hi", "kn"]);
    const last = history.at(-1)?.text ?? "";
    return route.fulfill({
      json: {
        reply:
          history.length === 1
            ? translation
            : last === "How do I greet a driver politely?"
              ? explanation
              : null,
      },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Coach", exact: true }).click();
  const input = page.getByRole("textbox", { name: "Ask about a phrase" });
  const send = page.getByRole("button", { name: "Send", exact: true });
  const log = page.getByRole("log");
  await expect(send).toBeDisabled();
  await page.getByRole("button", { name: /Translate/ }).click();
  await send.click();
  await expect(
    log.getByText("ಬಾಡಿಗೆ ಎಷ್ಟು?", { exact: true }),
  ).toBeVisible();
  await expect(log.getByText("Baadige eshtu?", { exact: true })).toBeVisible();
  await log.getByRole("button", { name: "Listen: ಬಾಡಿಗೆ ಎಷ್ಟು?" }).click();
  await expect.poll(() => spoken.length).toBe(1);
  expect(spoken[0]).toEqual({ text: "ಬಾಡಿಗೆ ಎಷ್ಟು?", language: "kn" });

  await page.reload();
  await page.getByRole("button", { name: "Coach", exact: true }).click();
  await expect(
    page.getByText("ಬಾಡಿಗೆ ಎಷ್ಟು?", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Baadige eshtu?", { exact: true })).toBeVisible();

  await input.fill("How do I greet a driver politely?");
  await send.click();
  const word = log.locator(".coach-word");
  await expect(word).toContainText("ನಮಸ್ಕಾರ");
  await expect(word).toContainText("namaskara");
  await expect(log.locator(".coach-explanation")).toContainText(
    "to greet a driver politely.",
  );
  await log.getByRole("button", { name: "Listen: ನಮಸ್ಕಾರ" }).click();
  await expect.poll(() => spoken.length).toBe(2);
  expect(spoken[1]).toEqual({ text: "ನಮಸ್ಕಾರ", language: "kn" });

  await input.fill("Give me a stock tip");
  await send.click();
  await expect(
    page.getByText(/I can help with everyday phrases/),
  ).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "New chat" }).click();
  await expect(
    page.getByText("ಬಾಡಿಗೆ ಎಷ್ಟು?", { exact: true }),
  ).toHaveCount(0);
});
