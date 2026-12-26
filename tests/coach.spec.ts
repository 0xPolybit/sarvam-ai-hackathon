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
  await expect(log.getByText("ಬಾಡಿಗೆ ಎಷ್ಟು?", { exact: true })).toBeVisible();
  await expect(log.getByText("Baadige eshtu?", { exact: true })).toBeVisible();
  await log.getByRole("button", { name: "Listen: ಬಾಡಿಗೆ ಎಷ್ಟು?" }).click();
  await expect.poll(() => spoken.length).toBe(1);
  expect(spoken[0]).toEqual({ text: "ಬಾಡಿಗೆ ಎಷ್ಟು?", language: "kn" });

  await page.reload();
  await page.getByRole("button", { name: "Coach", exact: true }).click();
  await expect(page.getByText("ಬಾಡಿಗೆ ಎಷ್ಟು?", { exact: true })).toBeVisible();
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
  await expect(page.getByText("ಬಾಡಿಗೆ ಎಷ್ಟು?", { exact: true })).toHaveCount(0);
});

test("Coach reads a photo and inserts a selected line without sending it", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("parley", "hi"));
  let uploads = 0;
  let messages = 0;
  await page.route("**/api/read-photo", (route) => {
    uploads++;
    expect(route.request().headers()["content-type"]).toBe("image/png");
    return route.fulfill({
      json: { lines: ["ಚಹಾ ₹20", "ನೀರು ₹10"], partial: false },
    });
  });
  await page.route("**/api/coach", (route) => {
    messages++;
    return route.fulfill({ json: { reply: "This says tea costs ₹20." } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Coach", exact: true }).click();
  await page.getByRole("button", { name: "Read a photo" }).click();
  const modal = page.getByRole("dialog");
  await modal.getByLabel("Choose a photo").setInputFiles({
    name: "menu.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==",
      "base64",
    ),
  });
  await expect(
    modal.getByRole("img", { name: "Selected photo" }),
  ).toBeVisible();
  await modal.getByRole("button", { name: "Read text", exact: true }).click();
  await expect(modal.getByText("ಚಹಾ ₹20")).toBeVisible();
  await expect(modal.getByText("ನೀರು ₹10")).toBeVisible();
  await modal.getByRole("button", { name: "Ask Coach" }).first().click();
  await expect(page.getByRole("textbox")).toHaveValue(
    "What does this text mean? “ಚಹಾ ₹20”",
  );
  expect(uploads).toBe(1);
  expect(messages).toBe(0);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.getByText("This says tea costs ₹20.")).toBeVisible();
});
