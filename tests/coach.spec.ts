import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const sampleWav = readFileSync(
  new URL("../public/sounds/correct.wav", import.meta.url),
);

test("Coach dictation can be edited, copied, and added to an unsent message", async ({
  page,
  context,
}) => {
  await page.addInitScript(() => localStorage.setItem("parley", "hi"));
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  let recordings = 0;
  const messages: string[] = [];
  await page.route("**/api/dictate?*", (route) => {
    recordings++;
    expect(new URL(route.request().url()).searchParams.get("language")).toBe(
      "hi",
    );
    expect(route.request().headers()["content-type"]).toMatch(/^audio\//);
    expect(route.request().postDataBuffer()?.length).toBeGreaterThan(0);
    return route.fulfill({
      json: { text: "Please meet me by the main gate." },
    });
  });
  await page.route("**/api/coach", (route) => {
    messages.push(route.request().postDataJSON().history.at(-1).text);
    return route.fulfill({ json: { reply: "Here’s a polite way to say it." } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Coach", exact: true }).click();
  const composer = page.getByRole("textbox", { name: "Ask about a phrase" });
  await composer.fill("Translate this to Kannada:");
  const mic = page.getByRole("button", { name: "Say it, then edit it" });
  await mic.click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Spoken language").selectOption("hi");
  await dialog.getByRole("button", { name: "Tap to speak" }).click();
  await expect(dialog.getByText("Recording…", { exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await mic.click();
  await dialog.getByRole("button", { name: "Tap to speak" }).click();
  await dialog.getByRole("button", { name: "Tap to stop" }).click();
  const draft = dialog.getByRole("textbox", { name: "Your draft" });
  await expect(draft).toHaveValue("Please meet me by the main gate.");
  await draft.fill("Please meet me at the station.");
  await dialog.getByRole("button", { name: "Copy draft" }).click();
  await expect(dialog.getByRole("status")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "Please meet me at the station.",
  );
  await dialog.getByRole("button", { name: "Use in chat" }).click();
  const edited = "Translate this to Kannada:\nPlease meet me at the station.";
  await expect(composer).toHaveValue(edited);
  expect(recordings).toBe(1);
  expect(messages).toHaveLength(0);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.getByRole("log")).toContainText(
    "Here’s a polite way to say it.",
  );
  expect(messages).toEqual([edited]);
});

test("Coach shows translation, dictionary, and suggested reply cards and restores history", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("parley", "hi"));
  const translation = {
    kind: "translation",
    text: "ಬಾಡಿಗೆ ಎಷ್ಟು?",
    pronunciation: "Baadige eshtu?",
    language: "kn",
  };
  const meaning = {
    kind: "meaning",
    text: "ನಮಸ್ಕಾರ",
    language: "kn",
    pronunciation: "namaskara",
    gloss: "A polite greeting meaning hello.",
  };
  const suggestedReply = {
    kind: "reply",
    text: "ನಮಸ್ಕಾರ",
    language: "kn",
    pronunciation: "namaskara",
    gloss: "Hello.",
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
            : last === "What does ನಮಸ್ಕಾರ mean?"
              ? meaning
              : last === "How should I reply to a greeting?"
                ? suggestedReply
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

  await input.fill("What does ನಮಸ್ಕಾರ mean?");
  await send.click();
  const definition = log.locator('[data-kind="meaning"]');
  await expect(definition.getByText("ನಮಸ್ಕಾರ", { exact: true })).toBeVisible();
  await expect(definition.getByText("namaskara", { exact: true })).toBeVisible();
  await expect(definition.getByText("A polite greeting meaning hello.")).toBeVisible();
  await definition.getByRole("button", { name: "Save phrase" }).click();
  await expect(definition.getByRole("button", { name: "Saved for revision" })).toBeDisabled();
  await definition.getByRole("button", { name: "Listen: ನಮಸ್ಕಾರ" }).click();
  await expect.poll(() => spoken.length).toBe(2);
  expect(spoken[1]).toEqual({ text: "ನಮಸ್ಕಾರ", language: "kn" });

  await input.fill("How should I reply to a greeting?");
  await send.click();
  const reply = log.locator('[data-kind="reply"]');
  await expect(reply.getByText("ನಮಸ್ಕಾರ", { exact: true })).toBeVisible();
  await expect(reply.getByText("namaskara", { exact: true })).toBeVisible();
  await expect(reply.getByText("Hello.", { exact: true })).toBeVisible();
  await expect(reply.getByRole("button", { name: "Listen: ನಮಸ್ಕಾರ" })).toBeVisible();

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
