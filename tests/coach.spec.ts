import { expect, test } from "@playwright/test";

test("coach restores browser history and displays scoped refusals", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("parley", "hi"));
  await page.route("**/api/coach", (route) => {
    const { history, home, target } = route.request().postDataJSON();
    expect([home, target]).toEqual(["hi", "kn"]);
    return route.fulfill({
      json: { reply: history.length === 1 ? "ಬಾಡಿಗೆ ಎಷ್ಟು?" : null },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Coach", exact: true }).click();
  const input = page.getByRole("textbox", { name: "Ask about a phrase" });
  const send = page.getByRole("button", { name: "Send", exact: true });
  await expect(send).toBeDisabled();
  await page.getByRole("button", { name: /Translate/ }).click();
  await send.click();
  await expect(page.getByText("ಬಾಡಿಗೆ ಎಷ್ಟು?", { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Coach", exact: true }).click();
  await expect(page.getByText("ಬಾಡಿಗೆ ಎಷ್ಟು?", { exact: true })).toBeVisible();
  await input.fill("Give me a stock tip");
  await send.click();
  await expect(
    page.getByText(/I can help with everyday phrases/),
  ).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "New chat" }).click();
  await expect(page.getByText("ಬಾಡಿಗೆ ಎಷ್ಟು?", { exact: true })).toHaveCount(0);
});
