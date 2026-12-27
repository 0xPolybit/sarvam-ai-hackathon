import { expect, test } from "@playwright/test";

const better = { phrase: "ಸ್ವಲ್ಪ ಕಡಿಮೆ ಮಾಡಿ", roman: "Swalpa kadime maadi", meaning: "Please lower it a little" };

test("a better wording from a conversation returns for recall and clears once said", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem("parley-sound", "off");
  });
  await page.route("**/api/stt/retry", (route) => route.fulfill({ json: { hint: null } }));
  await page.route("**/api/stt", (route) => route.fulfill({ json: { transcript: "ಸ್ವಲ್ಪ ಕಡಿಮೆ ಮಾಡಿ" } }));
  await page.route("**/api/situation", (route) => {
    const { turns } = route.request().postDataJSON();
    return route.fulfill({ json: { reply: {
      line: "ನೂರು", meaning: "A hundred.", feedback: turns.length ? "Add a verb." : "",
      better: turns.length ? better : null, outcome: "continue",
    } } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Chapters", exact: true }).click();
  await page.getByRole("button", { name: "Street Challenge", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("textbox", { name: "Answer" }).fill("ಕಡಿಮೆ");
  await dialog.getByRole("button", { name: "Send", exact: true }).click();
  await expect(dialog.getByText(better.roman)).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "My phrases", exact: true }).click();
  const list = page.getByRole("region", { name: "Phrases to revisit" });
  await expect(list.getByText("You said: ಕಡಿಮೆ")).toBeVisible();
  await list.getByRole("button", { name: "Say from memory" }).click();
  await expect(list.getByText(better.phrase)).toHaveCount(0);
  await list.getByRole("textbox", { name: "Answer" }).fill("Namaskara");
  await list.getByRole("button", { name: "Check answer" }).click();
  await expect(list.getByText("Try again")).toBeVisible();
  await list.getByRole("button", { name: "Tap to speak" }).click();
  await list.getByRole("button", { name: "Tap to stop" }).click();
  await expect(list.getByText("Nice work!")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "My phrases", exact: true }).click();
  await expect(page.getByRole("region", { name: "Phrases to revisit" })).toHaveCount(0);
});
