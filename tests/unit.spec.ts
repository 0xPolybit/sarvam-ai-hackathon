import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import course from "../content/course.json" with { type: "json" };
import { translate } from "../content/ui.ts";

import delhi from "../content/delhi.json" with { type: "json" };
import kolkata from "../content/kolkata.json" with { type: "json" };

const sampleWav = readFileSync(
  new URL("../public/sounds/correct.wav", import.meta.url),
);
const nextTranscript = new WeakMap<Page, string>();

test.beforeEach(async ({ page }) => {
  await page.route("**/api/stt/retry", (route) => route.fulfill({ json: { hint: null } }));
  await page.route("**/api/say", (route) =>
    route.fulfill({
      status: 200,
      contentType: "audio/wav",
      body: sampleWav,
    }),
  );
  await page.route("**/api/stt", (route) =>
    route.fulfill({
      json: { transcript: nextTranscript.get(page) ?? "" },
    }),
  );
});

async function speak(page: Page, transcript: string) {
  nextTranscript.set(page, transcript);
  const button = page.locator(".voice-button:visible").first();
  const response = page.waitForResponse((res) => res.url().endsWith("/api/stt"));
  await button.click();
  await expect(button).toHaveAttribute("data-state", "recording");
  await button.click();
  await response;
}

async function typeAnswer(page: Page, text: string) {
  const input = page.locator("#answer input");
  await input.fill(text);
  await input.press("Enter");
}

async function answerListening(page: Page, roman: string) {
  await page.locator(".listening-exercise button").getByText(roman, { exact: true }).click();
}

async function finishOnboarding(page: Page, name = "Aarav") {
  const roman = await page.locator(".ticket strong").innerText();
  await page.locator(".dock .primary").click();
  await page.locator(".step .key").first().click();
  for (const word of roman.split(" "))
    await page.locator(".chunks").getByRole("button", { name: word, exact: true }).click();
  await page.locator(".name-step input").waitFor();
  await page.locator(".name-step input").fill(name);
  await page.locator(".dock .primary").click();
  await page.locator(".name-card").waitFor();
  await page.locator(".dock .primary").click();
  await expect(page.locator(".stop").first()).toBeVisible();
}

async function chooseOneKnownLanguage(page: Page, name: string) {
  const options = page.locator(".language-grid");
  await expect(options).toBeVisible();
  const selected = options.getByRole("button", { pressed: true });
  while (await selected.count()) {
    await selected.first().click();
  }
  await options.getByRole("button", { name }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
}

test("onboarding and practice work when browser storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("Storage blocked", "SecurityError"); },
    });
  });
  await page.goto("/");
  await chooseOneKnownLanguage(page, "Hindi");
  await page.getByText("for Bengaluru").click();
  await finishOnboarding(page);
  await page.getByRole("button", { name: "Sound", exact: true }).click();
  await expect(page.getByRole("button", { name: "Sound", exact: true })).toHaveAttribute("aria-pressed", "false");
  await page.locator(".primary").click();
  await expect(page.getByRole("heading", { name: "Meet the phrase" })).toBeVisible();
});

for (const lang of ["bn", "hi"] as const)
  for (const other of [true, false])
    test(
      lang + (other ? " reciprocal" : " Kannada") + " full unit",
      async ({ page }) => {
        test.setTimeout(90_000);
        const hindi = lang === "bn";
        const city = other ? (hindi ? "Delhi" : "Kolkata") : "Bengaluru";
        const entries = other
          ? hindi
            ? delhi
            : kolkata
          : course.map((p) => ({ ...p, bridge: p.bridge[lang] }));
        const place = other ? (hindi ? "Saket" : "Park Street") : "MG Road";
        const items = entries.map((p) => ({
          ...p,
          meaning: p.meaning.en.replace("{place}", place),
          bridge: p.bridge.en,
        }));
        await page.goto("/");
        const click = (name: string) =>
          page.getByRole("button", { name, exact: true }).click();
        const submit = async (text: string) => {
          await speak(page, text);
        };
        await chooseOneKnownLanguage(page, hindi ? "Bengali" : "Hindi");
        await page.getByText(city).click();
        await finishOnboarding(page);
        await page.locator(".primary").click();
        for (const [i, p] of items.slice(0, 5).entries()) {
          await expect(page.locator("main.lesson .pom")).toHaveAttribute("data-vehicle", "auto");
          await page.locator(".primary").click();
          await expect(page.getByText(p.bridge)).toBeVisible();
          await expect(page.locator("main.lesson .pom")).toHaveAttribute("data-vehicle", "taxi");
          await expect(page.locator("h1")).toHaveCount(1);
          await page.locator(".primary").click();
          await click(items[(i + 1) % 5].meaning);
          await expect(page.getByRole("status")).toContainText("Try again");
          await expect(page.locator("main.lesson .pom")).toHaveAttribute("data-vehicle", "toto");
          await expect(page.locator('[data-wrong="true"]')).toHaveText(
            items[(i + 1) % 5].meaning,
          );
          await expect(page.locator('[data-wrong="true"]')).toHaveCSS(
            "background-color",
            "rgb(255, 235, 226)",
          );
          await expect(page.locator("main.lesson .pom")).toHaveAttribute(
            "data-mood",
            "oops",
          );
          await click(p.meaning);
          await expect(
            page.getByRole("heading", { name: "Put it together" }),
          ).toBeVisible();
          await expect(page.locator("main.lesson .pom")).toHaveAttribute("data-vehicle", "bus");
          for (const part of other
            ? i === 0
              ? hindi
                ? ["Nama", "ste"]
                : ["Nomo", "shkar"]
              : p.roman.split(" ")
            : [
                ["Nama", "skara"],
                ["MG", "Road", "-ge"],
                ["Meter", "haaki"],
                ["Esh", "tu?"],
                ["Swalpa", "kammi", "maadi"],
              ][i])
            await click(part);
          await typeAnswer(page, p.native);
          if (i > 0)
            await expect(
              page.getByRole("heading", { name: items[i - 1].meaning }),
            ).toBeVisible();
          await submit(items[Math.max(0, i - 1)].roman);
          if (i === 0) {
            await submit("oops");
            await expect(page.getByRole("status")).toContainText("Starts with");
            await submit("oops");
            await expect(page.getByRole("status")).toContainText(p.roman);
          }
          await submit(p.roman);
          await answerListening(page, p.roman);
          await click("I used this today");
          await page.locator(".primary").click();
          if (i === 2) {
            await expect(page.locator("h1")).toHaveText("Test 1");
            for (let q = 1; q <= 3; q++) {
              await expect(page.getByRole("progressbar")).toHaveAttribute(
                "aria-valuenow",
                String(q),
              );
              const prompt = await page.locator(".step h2").innerText();
              const answer = items
                .slice(0, 3)
                .find((item) => item.meaning === prompt)!.roman;
              if (q === 1) await typeAnswer(page, answer);
              else await submit(answer);
            }
            await expect(page.locator(".reward")).toContainText(
              "3/3 first tries",
            );
            await page.locator(".primary").click();
          }
        }
        await expect(page.locator(".ticket strong")).toHaveText(items[5].roman);
        // Resume at the two ride milestones with the earlier tickets preserved.
        await page.evaluate(() => {
          const key =
            "parley-" + localStorage.getItem("parley") + "-Getting around";
          const saved = JSON.parse(localStorage.getItem(key)!);
          saved.completed = Array.from({ length: 20 }, (_, i) => i);
          localStorage.setItem(key, JSON.stringify(saved));
        });
        await page.reload();
        await page.locator(".primary").click();
        for (const p of items.slice(0, 6))
          await page
            .getByRole("button", { name: p.roman + " " + p.meaning })
            .click();
        await expect(page.locator("article")).toContainText("₹210");
        await page.locator(".primary").click();
        await typeAnswer(page, "hello");
        await expect(page.locator(".road")).toHaveCSS(
          "animation-play-state",
          "paused",
        );
        await expect(page.getByRole("status")).not.toContainText(
          items[0].roman,
        );
        for (const [j, p] of items.slice(0, 6).entries()) {
          const text = other
            ? p.native
                .replace("साकेत", "रोहिणी")
                .replace("পার্ক স্ট্রিট", "গড়িয়াহাট")
            : p.roman.replace("MG Road", "Brigade Road");
          if (j === 0) await typeAnswer(page, text);
          else await submit(text);
        }
        await expect(page.locator("article")).toContainText("₹170");
        await page.reload();
        await click("My phrases");
        for (const item of items.slice(0, 5)) {
          await click(item.native);
          await expect(page.getByRole("dialog")).toContainText(
            "Used in " + city,
          );
          await expect(page.getByRole("dialog")).toContainText("Earned ");
          await click("Close");
        }
        await expect(page.getByText(items[1].native)).toBeVisible();
        await click("Learn");
        await expect(page.getByText("Best 4/5")).toBeVisible();
        await expect(
          page.evaluate(() => document.body.scrollWidth),
        ).resolves.toBe(360);
        await click("Change route");
        await chooseOneKnownLanguage(page, hindi === other ? "Bengali" : "Hindi");
        await page.getByText("for Bengaluru").click();
        await expect(page.locator(".primary")).toContainText("Start");
      },
    );
test("first launch teaches a fare phrase without typing, greets by name, and saves progress", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const said: unknown[] = [];
  await page.unroute("**/api/say");
  await page.route("**/api/say", async (route) => {
    said.push(route.request().postDataJSON());
    await route.fulfill({
      status: 200,
      contentType: "audio/wav",
      body: sampleWav,
    });
  });
  await page.goto("/");
  await chooseOneKnownLanguage(page, "Telugu");
  await page.getByText("for Chennai", { exact: true }).click();

  await expect(page.locator("h1")).toHaveText("Your first phrase");
  await expect(page.locator(".ticket h2")).toHaveText("கொஞ்சம் குறைக்கவும்");
  await expect(page.locator(".ticket strong")).toHaveText("Konjam kuraikkavum");
  await expect(page.locator(".ticket .listen")).toBeVisible();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("parley-onboarding")!).stage,
    ),
  ).toBe("sample");

  await page.reload();
  await expect(page.locator("h1")).toHaveText("Your first phrase");
  await page.locator(".dock .primary").click();
  await expect(page.locator("h1")).toHaveText("What does it mean?");
  await page.locator(".step .key").nth(1).click();
  await expect(page.getByRole("status")).toContainText("Try again");
  await page.locator(".step .key").first().click();
  await expect(page.locator("h1")).toHaveText("Put it together");
  await expect(page.locator(".content h2")).toHaveText("Please lower it a little");
  await page.getByRole("button", { name: "kuraikkavum", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Next piece: Konjam");
  await page.getByRole("button", { name: "Konjam", exact: true }).click();
  await page.getByRole("button", { name: "kuraikkavum", exact: true }).click();

  await expect(page.locator(".name-step input")).toBeVisible();
  await page.locator(".name-step input").fill("Meera");
  await page.getByRole("button", { name: "Say it back", exact: true }).click();
  await expect(page.locator(".name-card")).toContainText("Meera");
  expect(said).toEqual([{ name: "Meera", language: "en" }]);
  await expect(page.locator("h1")).toContainText("Nice to meet you, Meera!");

  await page.reload();
  await expect(page.locator("h1")).toContainText("Nice to meet you, Meera!");
  await expect(page.locator(".name-card")).toContainText("Meera");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Getting around");
  expect(
    await page.evaluate(() => ({
      onboarding: localStorage.getItem("parley-onboarding"),
      name: localStorage.getItem("parley-name"),
      route: localStorage.getItem("parley"),
      profile: JSON.parse(localStorage.getItem("parley-profile")!),
    })),
  ).toEqual({
    onboarding: null,
    name: "Meera",
    route: "te-ta",
    profile: {
      name: "Meera",
      home: "te",
      appLanguage: "en",
      target: "ta",
      sample: "கொஞ்சம் குறைக்கவும்",
      sampleCompletedAt: expect.any(String),
    },
  });

  await page.reload();
  await expect(page.locator("h1")).toHaveText("Getting around");

  await page.getByRole("button", { name: "Change route" }).click();
  await chooseOneKnownLanguage(page, "Hindi");
  await page.getByText("for Kolkata", { exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Getting around");
});

test("launch screen covers the entry check and leaves when it passes", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/entry", async (route) => {
    await held;
    await route.fulfill({ json: { required: false, passed: true, siteKey: null } });
  });
  await page.goto("/");
  await expect(page.locator(".launch .logo")).toHaveText("parley");
  await expect(page.locator(".launch p")).toHaveText("POWERED BY");
  await expect.poll(() => page.locator(".launch p img").evaluate((logo: HTMLImageElement) => logo.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator(".language-grid")).toHaveCount(0);
  release();
  await expect(page.locator(".language-grid")).toBeVisible();
  await expect(page.locator(".launch")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Learn to talk like a local in your next Indian city");
  await chooseOneKnownLanguage(page, "Bengali");
  await expect(page.locator(".launch")).toHaveCount(0);
});

test("entry status failures stay on the welcome screen and can be retried", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/entry", (route) =>
    ++calls === 1
      ? route.fulfill({ status: 503 })
      : route.fulfill({ json: { required: false, passed: true, siteKey: null } }),
  );
  await page.goto("/");
  await expect(page.getByRole("status")).toContainText("Couldn’t check access.");
  await expect(page.locator(".language-grid")).toHaveCount(0);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator(".language-grid")).toBeVisible();
});

test("entry gate verifies a Turnstile check before opening the app", async ({ page }) => {
  await page.route("**/api/entry", (route) =>
    route.fulfill({
      json: { required: true, passed: false, siteKey: "test-site-key" },
    }),
  );
  let posted: unknown;
  await page.route("**/api/entry/verify", (route) => {
    posted = route.request().postDataJSON();
    return route.fulfill({ json: { ok: true } });
  });
  await page.route(
    /https:\/\/challenges\.cloudflare\.com\/turnstile\/v0\/api\.js.*/,
    (route) =>
      route.fulfill({
        contentType: "application/javascript",
        body: `window.turnstile={
          render(el,o){
            el.dataset.rendered="true";
            window.__entry={action:o.action,sitekey:o.sitekey};
            window.__pass=function(){o.callback("test-token")};
            return "w1";
          },
          reset:function(){},
          remove:function(){}
        };`,
      }),
  );

  await page.goto("/");
  await expect(page.locator(".entry-gate .logo")).toHaveText("parley");
  await expect(page.locator(".entry-check")).toHaveAttribute("data-rendered", "true");
  await expect(page.locator(".language-grid")).toHaveCount(0);
  await page.evaluate(() => (window as any).__pass());
  await expect(page.locator(".language-grid")).toBeVisible();
  await expect(page.locator(".entry-gate")).toHaveCount(0);
  expect(posted).toEqual({ token: "test-token" });
  expect(await page.evaluate(() => (window as any).__entry)).toEqual({
    action: "parley_entry",
    sitekey: "test-site-key",
  });
});

test("a local situation guides assembly and returns for spoken recall with a hint", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("parley", "hi"));
  await page.route("**/api/speak", route => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Chapters" }).click();
  await page.locator(".chapter-card").nth(1).click();
  await page.locator(".stop").first().click();
  await page.locator(".primary").click();
  await page.locator(".primary").click();
  await page.getByRole("button", { name: "Please make room", exact: true }).click();
  const cue = page.locator(".lesson-scene");
  await expect(cue).toContainText("ಇಲ್ಲಿ ಸ್ವಲ್ಪ ಜಾಗ ಇದೆ.");
  await cue.getByRole("button").click();
  await expect(cue.getByRole("button", { name: "Audio unavailable" })).toBeVisible();
  for (const word of ["Swalpa", "adjust", "maadi"]) {
    await page.getByRole("button", { name: word, exact: true }).click();
  }
  await typeAnswer(page, "Swalpa adjust maadi");
  await speak(page, "Swalpa adjust maadi");
  await expect(page.getByRole("heading", { name: "Which phrase fits?" })).toBeVisible();
  await expect(cue).toContainText("ಇಲ್ಲಿ ಸ್ವಲ್ಪ ಜಾಗ ಇದೆ.");
  await page.getByText("Hint", { exact: true }).click();
  await expect(page.locator(".local-tip")).toContainText("Please make room");
  await speak(page, "Swalpa adjust maadi");
  await answerListening(page, "Swalpa adjust maadi");
  await expect(page.locator(".reward")).toBeVisible();
});

test("each chapter has its own animated route scene", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("parley", "hi"));
  await page.reload();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const [i, selector] of [
    ".sign-right",
    ".hello-bubble",
    ".wave",
    ".steam",
  ].entries()) {
    await page.locator("nav button").nth(1).click();
    await page.locator(".chapter-card").nth(i).click();
    const subject = page.locator(".chapter-scene " + selector).first();
    await expect(subject).toBeVisible();
    await expect(subject).not.toHaveCSS("animation-name", "none");
    await expect(page.locator(".logo, .cab")).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(subject).toHaveCSS("animation-name", "none");
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
  await page.locator("nav button").nth(1).click();
  await expect(page.locator(".chapter-library button")).toHaveCount(4);
});

test("motion respects system preference", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("parley", "hi"));
  await page.reload();
  await expect(page.locator(".sign-right")).toHaveCSS(
    "animation-name",
    "point",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".sign-right")).toHaveCSS("animation-name", "none");
  await page.locator(".primary").click();
  await expect(page.locator(".ticket")).toHaveCSS("animation-name", "none");
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});
test("the driver's discount responds to the chosen phrase", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem(
      "parley-hi-Getting around",
      JSON.stringify({ completed: Array.from({ length: 20 }, (_, i) => i) }),
    );
  });
  for (const [choice, drop] of [
    [4, 40],
    [6, 20],
  ]) {
    await page.reload();
    await page.locator(".primary").click();
    for (const n of [0, 1, 2, 3, choice])
      await page
        .getByRole("button", {
          name:
            course[n].roman +
            " " +
            course[n].meaning.en.replace("{place}", "MG Road"),
        })
        .click();
    await expect(page.locator(".speech")).toContainText("₹" + drop);
    await expect(page.locator("article strong")).toHaveText("₹" + (250 - drop));
  }
});
test("tyres roll with the road and stay grounded through a suspension cycle", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  for (const route of ["hi", "hi-bn"]) {
    await page.evaluate((value) => {
      localStorage.setItem("parley", value);
      localStorage.setItem(
        "parley-" + value + "-Getting around",
        JSON.stringify({ completed: Array.from({ length: 20 }, (_, i) => i) }),
      );
    }, route);
    await page.reload();
    await page.locator(".primary").click();
    await page.locator(".cab").waitFor();
    const samples = await page.locator(".scene").evaluate((svg) => {
      const road = svg.querySelector(".road")!;
      const speed =
        road
          .getAttribute("stroke-dasharray")!
          .split(" ")
          .map(Number)
          .reduce((a, b) => a + b, 0) /
        parseFloat(getComputedStyle(road).animationDuration);
      const cab = svg.querySelector(".cab")!.getAnimations()[0];
      return Array.from(svg.querySelectorAll(".wheel"), (wheel) => {
        const tyre = wheel.parentElement!.querySelector("circle")!;
        const bottom = () =>
          tyre.getBoundingClientRect().bottom - svg.getBoundingClientRect().top;
        cab.pause();
        cab.currentTime = 0;
        const initial = bottom();
        cab.currentTime = Number(cab.effect!.getTiming().duration) * 0.16;
        return {
          initial,
          after: bottom(),
          travel: speed * parseFloat(getComputedStyle(wheel).animationDuration),
          circumference: 2 * Math.PI * tyre.r.baseVal.value,
        };
      });
    });
    expect(samples).toHaveLength(2);
    for (const sample of samples) {
      expect(sample.travel).toBeCloseTo(sample.circumference, 2);
      expect(sample.after).toBeCloseTo(sample.initial);
    }
  }
});

test("reviews an older missed phrase and accepts its alternate spelling", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem(
      "parley-hi",
      JSON.stringify({ done: 2, punched: [], score: 0, pending: [0] }),
    );
  });
  await page.reload();
  await page.locator(".primary").click();
  await page.locator(".primary").click();
  await page.locator(".primary").click();
  const choose = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await choose(course[2].meaning.en);
  await choose(course[0].roman);
  await expect(page.getByRole("status")).toContainText("Next piece: Meter");
  await choose("Meter");
  await choose("haaki");
  await typeAnswer(page, "Meter haki");
  await expect(
    page.getByRole("heading", { name: course[0].meaning.en }),
  ).toBeVisible();
  await speak(page, "Namaskaara");
  await speak(page, "Meter haaki");
  await answerListening(page, "Meter haaki");
  await expect(page.locator(".reward")).toBeVisible();
  await page.reload();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("parley-hi-Getting around")!).pending,
    ),
  ).toEqual([2]);
});
test("a small typo in a typed module answer gets a close-answer hint", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("parley", "bn"));
  await page.reload();
  await page.getByRole("button", { name: "Chapters" }).click();
  await page.locator(".chapter-card").nth(2).click();
  await page.locator(".stop").first().click();
  await page.locator(".primary").click();
  await page.locator(".primary").click();
  await page.getByRole("button", { name: "Mum and Dad", exact: true }).click();
  for (const word of ["Amma", "mattu", "appa"])
    await page.getByRole("button", { name: word, exact: true }).click();
  await typeAnswer(page, "Amma matu appa");
  await expect(page.getByRole("status")).toContainText(
    "So close! Check your spelling.",
  );
  await typeAnswer(page, "Amma mattu appa");
  await expect(page.locator(".voice-button:visible")).toBeVisible();
});
test("interface language is separate from course explanations and the saved route", async ({
  page,
}) => {
  await page.goto("/");
  await chooseOneKnownLanguage(page, "Bengali");
  await page.getByText("for Bengaluru").click();
  await finishOnboarding(page);
  await expect(page.getByRole("button", { name: "Change app language" })).toHaveCount(0);
  await page.getByRole("button", { name: "Change route" }).click();
  await page.getByRole("button", { name: "Change app language" }).click();
  await page.getByRole("button", { name: "हिन्दी", exact: true }).click();
  await page.getByRole("button", { name: /^शुरू करें/ }).click();
  await expect(
    page.getByRole("heading", { name: "वाक्यांश से परिचय" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /आगे बढ़ें/ }).click();
  await expect(page.getByText(course[0].bridge.bn.hi)).toHaveAttribute(
    "lang",
    "hi",
  );
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");
  await page.getByRole("button", { name: "रास्ता बदलें" }).click();
  await page.getByRole("button", { name: /ऐप की भाषा बदलें/ }).click();
  await page.getByRole("button", { name: "বাংলা", exact: true }).click();
  await expect(page.getByRole("heading", { name: "চলাফেরা" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.getByRole("button", { name: /^শুরু করুন:/ })).toBeVisible();
});

test("Hindi home shows Hindi once and offers English", async ({ page }) => {
  await page.goto("/");
  await chooseOneKnownLanguage(page, "Hindi");
  await page.getByText("for Bengaluru").click();
  await finishOnboarding(page);
  await expect(page.getByRole("button", { name: "Change app language" })).toHaveCount(0);
  await page.getByRole("button", { name: "Change route" }).click();
  await page.getByRole("button", { name: "Change app language" }).click();
  await expect(page.locator("section button")).toHaveCount(2);
  await expect(
    page.getByRole("button", { name: "हिन्दी", exact: true }),
  ).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: "English", exact: true }),
  ).toBeVisible();
});

test("new language routes open their road and play phrase audio", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      this.addEventListener(
        "playing",
        () => {
          document.title = this.src;
        },
        { once: true },
      );
      return play.call(this);
    };
  });
  await page.goto("/");
  const routes = [
    ["hi-mr", "mr", "नमस्कार"],
    ["te-ta", "ta", "வணக்கம்"],
    ["ta-te", "te", "నమస్కారం"],
    ["mr-gu", "gu", "નમસ્તે"],
    ["gu-ur", "ur", "سلام"],
    ["te-or", "or", "ନମସ୍କାର"],
    ["ta-ml", "ml", "നമസ്കാരം"],
    ["ur-hi", "hi", "नमस्ते"],
    ["bn-or", "or", "ନମସ୍କାର"],
    ["hi-ur", "ur", "سلام"],
    ["or-bn", "bn", "নমস্কার"],
    ["kn-te", "te", "నమస్కారం"],
    ["ml-kn", "kn", "ನಮಸ್ಕಾರ"],
  ] as const;
  for (const [route, target, first] of routes) {
    await page.evaluate(
      ({ route }) => {
        localStorage.setItem("parley", route);
        localStorage.removeItem("parley-app-language");
        document.title = "";
      },
      { route },
    );
    await page.reload();
    await expect(page.locator("h1")).toHaveText("Getting around");
    await expect(page.locator(".stop")).toHaveCount(22);
    await page.locator(".stop").first().click();
    await expect(page.locator("main.lesson .ticket h2")).toHaveText(first);
    await expect(page.locator(".ticket .listen")).toBeVisible();
    await expect(page).toHaveTitle(
      new RegExp(`/audio/${target}/[a-f0-9]{12}\\.wav$`),
    );
  }
});

test("ten home languages suggest matching learning routes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".language-grid button")).toHaveCount(10);
  for (const name of [
    "Hindi",
    "Bengali",
    "Marathi",
    "Telugu",
    "Tamil",
    "Gujarati",
    "Urdu",
    "Kannada",
    "Odia",
    "Malayalam",
  ])
    await expect(
      page.locator(".language-grid button", { hasText: name }),
    ).toHaveCount(1);

  await chooseOneKnownLanguage(page, "Telugu");
  await expect(page.locator("section.sheet .choice")).toHaveCount(5);
  for (const city of [
    "Delhi",
    "Chennai",
    "Bengaluru",
    "Mumbai",
    "Bhubaneswar",
  ])
    await expect(page.getByText(`for ${city}`, { exact: true })).toBeVisible();
  await page.getByText("for Chennai", { exact: true }).click();
  await finishOnboarding(page);
  await expect(page.locator("h1")).toHaveText("Getting around");
  await expect(page.locator(".stop")).toHaveCount(22);
  await page.locator(".stop").first().click();
  await expect(page.locator("main.lesson .ticket h2")).toHaveText("வணக்கம்");
  await expect(page.locator(".ticket .listen")).toBeVisible();
  await page.getByRole("button", { name: "Back to lessons" }).click();

  await page.getByRole("button", { name: "Change route" }).click();
  await chooseOneKnownLanguage(page, "Hindi");
  await expect(page.locator("section.sheet .choice")).toHaveCount(4);
  for (const city of ["Lucknow", "Mumbai", "Kolkata", "Bengaluru"])
    await expect(page.getByText(`for ${city}`, { exact: true })).toBeVisible();
  await page.getByText("for Mumbai", { exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Getting around");
  await page.locator(".stop").first().click();
  await expect(page.locator("main.lesson .ticket h2")).toHaveText("नमस्कार");
});

test("three known languages persist and combine their route suggestions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const languages = page.locator(".language-grid");
  const next = page.getByRole("button", { name: "Continue", exact: true });
  await expect(next).toBeDisabled();

  for (const name of ["Telugu", "Hindi", "Tamil"]) {
    await languages.getByRole("button", { name }).click();
  }
  const bengali = languages.getByRole("button", { name: "Bengali" });
  await expect(bengali).toBeDisabled();
  await languages.getByRole("button", { name: "Tamil" }).click();
  await expect(bengali).toBeEnabled();
  await languages.getByRole("button", { name: "Tamil" }).click();
  await page.reload();
  await expect(languages.getByRole("button", { pressed: true })).toHaveCount(3);

  await next.click();
  await page.reload();
  await expect(page.getByText("for Bengaluru", { exact: true })).toHaveCount(1);
  for (const city of ["Delhi", "Chennai", "Hyderabad"]) {
    await expect(page.getByText(`for ${city}`, { exact: true })).toHaveCount(0);
  }

  await page.getByText("for Lucknow", { exact: true }).click();
  await finishOnboarding(page);
  expect(await page.evaluate(() => localStorage.getItem("parley"))).toBe("hi-ur");
  await page.getByRole("button", { name: "Change route" }).click();
  await expect(languages.getByRole("button", { pressed: true })).toHaveCount(3);
});

test("route selection can be canceled without changing saved languages", async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem("parley", "hi"); });
  await page.goto("/");
  await page.getByRole("button", { name: "My phrases", exact: true }).click();
  await page.getByRole("button", { name: "Change route" }).click();
  const choices = page.locator(".language-grid");
  await choices.getByRole("button", { name: /Bengali/ }).click();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByRole("heading", { name: "My phrases" })).toBeVisible();
  await page.getByRole("button", { name: "Change route" }).click();
  await expect(choices.getByRole("button", { name: /Hindi/ })).toHaveAttribute("aria-pressed", "true");
  await expect(choices.getByRole("button", { name: /Bengali/ })).toHaveAttribute("aria-pressed", "false");
});

test("a saved app language step resumes at route selection in that language", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    if (localStorage.getItem("parley-onboarding")) return;
    localStorage.setItem("parley-app-language", "ta");
    localStorage.setItem("parley-onboarding", JSON.stringify({
      stage: "interface", home: "ta",
    }));
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: translate("ta", "Which language do you want to learn?") })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "ta");
  await page.locator(".sheet .choice", { hasText: "Hyderabad" }).click();
  await expect(page.getByRole("heading", { name: translate("ta", "Your first phrase") })).toBeVisible();
  await page.getByRole("button", { name: translate("ta", "Back"), exact: true }).click();
  await page.getByRole("button", { name: translate("ta", "Back"), exact: true }).click();
  await page.reload();
  await expect(page.getByRole("heading", { name: translate("ta", "Which languages do you already know?") })).toBeVisible();
});

for (const [route, lessons, locales] of [
  [
    "bn",
    course.map((p) => ({ ...p, bridge: p.bridge.bn })),
    ["en", "hi", "bn"],
  ],
  ["hi", course.map((p) => ({ ...p, bridge: p.bridge.hi })), ["en", "hi"]],
  ["bn-hi", delhi, ["en", "hi", "bn"]],
  ["hi-bn", kolkata, ["en", "hi"]],
] as const) {
  for (const locale of locales) {
    test(`all lesson explanations follow ${locale} on ${route}`, async ({
      page,
    }) => {
      await page.goto("/");
      await page.evaluate(
        ({ route, locale }) => {
          localStorage.setItem("parley", route);
          localStorage.setItem("parley-app-language", locale);
          localStorage.setItem(
            "parley-" + route,
            JSON.stringify({ done: 7, score: 0, punched: [] }),
          );
        },
        { route, locale },
      );
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      const place =
        route === "bn-hi"
          ? "Saket"
          : route === "hi-bn"
            ? "Park Street"
            : "MG Road";
      for (let index = 0; index < 5; index++) {
        await page
          .locator(".stop")
          .nth(index + Math.floor(index / 3))
          .click();
        await expect(page.locator(".ticket p")).toHaveText(
          lessons[index].meaning[locale].replace("{place}", place),
        );
        await page.locator(".primary").click();
        await expect(page.locator(".bridge")).toHaveAttribute("lang", locale);
        await expect(page.locator(".bridge")).toHaveText(
          lessons[index].bridge[locale],
        );
        await page.locator("header button:not(.sound-toggle)").click();
      }
    });
  }
}

for (const [route, locale, label, firstPhrase] of [
  ["bn", "en", "Chapters", "ಸ್ವಲ್ಪ ಅಡ್ಜಸ್ಟ್ ಮಾಡಿ"],
  ["hi", "hi", "अध्याय", "ಸ್ವಲ್ಪ ಅಡ್ಜಸ್ಟ್ ಮಾಡಿ"],
  ["bn-hi", "bn", "অধ্যায়", "भैया, ज़रा सुनिए।"],
  ["hi-bn", "en", "Chapters", "আড্ডা"],
]) {
  test(`chapter roads and lessons on ${route}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(
      ({ route, locale }) => {
        localStorage.setItem("parley", route);
        localStorage.setItem("parley-app-language", locale);
      },
      { route, locale },
    );
    await page.reload();
    const tabs = page.locator("nav button");
    const cards = page.locator(".chapter-card");
    for (const i of [0, 2, 3, 1]) {
      await page.getByRole("button", { name: label }).click();
      await expect(cards).toHaveCount(4);
      await cards.nth(i).click();
      await expect(tabs.first()).toHaveAttribute("aria-current", "page");
      await expect(page.locator(".stop")).toHaveCount(i === 0 ? 22 : 12);
      await expect(page.locator(".stop:disabled")).toHaveCount(
        i === 0 ? 21 : 11,
      );
      for (const n of i === 0 ? [3, 7, 11, 15, 19] : [3, 7, 11])
        await expect(
          page.locator(".stop").nth(n).locator(".stop-test"),
        ).toBeVisible();
    }
    await page.reload();
    await page.locator(".stop").first().click();
    await expect(page.locator("main.lesson .ticket h2")).toHaveText(
      firstPhrase,
    );
    await expect(page.getByRole("progressbar")).toHaveAttribute(
      "aria-valuemax",
      "8",
    );
    await page.locator("header button:not(.sound-toggle)").click();
    await tabs.nth(1).click();
    await expect(cards.nth(1)).toContainText("0%");
    await expect(page.locator(".chapter-library button")).toHaveCount(4);
  });
}

test("Hindi voice ride plays driver replies and completes a spoken ride", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("parley", "bn-hi");
    localStorage.setItem("parley-bn-hi-Getting around", JSON.stringify({ completed: [20] }));
  });
  const expected = [
    { spoken: "रेलवे स्टेशन जाना है", line: "रेलवे स्टेशन तक डेढ़ सौ रुपये लगेंगे।", phase: 1 },
    { spoken: "कुछ कम कर दीजिए", line: "ठीक है, एक सौ बीस रुपये। चलें?", phase: 2 },
    { spoken: "हाँ चलिए", line: "ठीक है, स्टेशन के मुख्य दरवाज़े पर छोड़ दूँगा।", phase: 3 },
  ];
  const audio: string[] = [];
  await page.route("**/api/speak", (route) => {
    const { text, language } = route.request().postDataJSON();
    expect(language).toBe("hi");
    audio.push(text);
    return route.fulfill({ contentType: "audio/wav", body: sampleWav });
  });
  let current = 0;
  await page.route("**/api/voice-ride", (route) => {
    const { phase, transcript } = route.request().postDataJSON();
    expect(phase).toBe(current);
    expect(transcript).toBe(expected[current].spoken);
    const { line, phase: next } = expected[current++];
    return route.fulfill({ json: { line, phase: next } });
  });

  await page.goto("/");
  const open = page.getByRole("button", { name: "Practice a voice ride", exact: true });
  await open.click();
  const dialog = page.getByRole("dialog", { name: "Practice a voice ride" });
  await expect(dialog.locator(".voice-button")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Start practice" }).click();
  await expect(dialog.getByText("नमस्ते! आपको कहाँ जाना है?")).toBeVisible();
  for (const turn of expected) {
    await speak(page, turn.spoken);
    await expect(dialog.getByText(turn.line, { exact: true })).toBeVisible();
  }
  await expect(dialog.getByRole("status")).toHaveText("Ride complete!");
  await expect(dialog.locator(".voice-button")).toHaveCount(0);
  await expect.poll(() => audio.length).toBe(4);
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(open).toBeFocused();
  expect(await page.evaluate(() => JSON.parse(
    localStorage.getItem("parley-bn-hi-Getting around")!,
  ).completed)).toEqual([20]);
});

test("Getting around offers a local dubbed conversation before the first test", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [route, target, station] of [
    ["hi", "kn", "ರೈಲ್ವೇ ಸ್ಟೇಷನ್"],
    ["bn-hi", "hi", "रेलवे स्टेशन"],
  ]) {
    await page.goto("/");
    await page.evaluate((route) => {
      localStorage.setItem("parley", route);
      localStorage.setItem(`parley-${route}-Getting around`, JSON.stringify({ completed: [0, 1, 2] }));
    }, route);
    await page.reload();
    await page.getByRole("button", { name: "Listen to a conversation", exact: true }).click();

    const dialog = page.getByRole("dialog", { name: "Listen to a conversation" });
    const audio = dialog.locator("audio");
    await expect(audio).toHaveAttribute("src", `/audio/conversations/auto-to-station/${target}.mp3`);
    await expect.poll(() => audio.evaluate((element: HTMLAudioElement) => element.duration)).toBeGreaterThan(15);
    await audio.evaluate((element: HTMLAudioElement) => element.play());
    const playingClip = await audio.elementHandle();
    await dialog.getByText("Read transcript", { exact: true }).click();
    await expect(dialog.locator(".auto-transcript")).toContainText(station);

    await dialog.getByRole("button", { name: "The market", exact: true }).click();
    await expect(dialog.getByRole("status")).toHaveText("Try again");
    await dialog.getByRole("button", { name: "The railway station", exact: true }).click();
    await expect(dialog.getByRole("status")).toHaveText("Correct");
    await dialog.getByRole("button", { name: "Start the test", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Test 1", exact: true })).toBeVisible();
    await expect(dialog).toHaveCount(0);
    expect(await playingClip!.evaluate((element: HTMLAudioElement) => element.paused)).toBe(true);
    await playingClip!.dispose();
  }
});

test("audio and speech skips advance exercises without first-try credit", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem("parley-hi-Getting around", JSON.stringify({
      completed: Array.from({ length: 21 }, (_, i) => i),
      pending: [0],
    }));
  });
  await page.reload();
  const skipSpeech = page.getByRole("button", { name: "I can't speak", exact: true });
  const skipAudio = page.getByRole("button", { name: "I can't hear", exact: true });

  await page.locator(".stop").first().click();
  await expect(skipAudio).toHaveCount(0);
  await page.locator(".primary").click();
  await page.locator(".primary").click();
  await page.getByRole("button", { name: "Hello", exact: true }).click();
  await page.getByRole("button", { name: "Nama", exact: true }).click();
  await page.getByRole("button", { name: "skara", exact: true }).click();
  await expect(skipSpeech).toHaveCount(0);
  await typeAnswer(page, course[0].roman);
  let speechRequests = 0;
  page.on("request", (request) => {
    if (request.url().endsWith("/api/stt")) speechRequests++;
  });
  await page.locator(".voice-button").click();
  await expect(page.locator(".voice-button")).toHaveAttribute("data-state", "recording");
  await skipSpeech.click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "7");
  await skipSpeech.click();
  await expect(page.getByRole("heading", { name: "What did you hear?" })).toBeVisible();
  await skipAudio.click();
  await expect(page.locator(".reward")).toContainText("Ticket earned!");
  expect(await page.evaluate(() => JSON.parse(
    localStorage.getItem("parley-hi-Getting around")!,
  ).pending)).toEqual([0]);

  await page.getByRole("button", { name: "Learn", exact: true }).click();
  await page.locator(".stop").nth(3).click();
  await expect(skipSpeech).toHaveCount(0);
  const prompt = await page.locator(".step h2").innerText();
  await typeAnswer(page, course.find(({ meaning }) =>
    meaning.en.replace("{place}", "MG Road") === prompt,
  )!.roman);
  await skipSpeech.click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "3");
  await skipSpeech.click();
  await expect(page.locator(".reward")).toContainText("1/3 first tries");

  await page.getByRole("button", { name: "Learn", exact: true }).click();
  await page.locator(".stop").last().click();
  await expect(skipSpeech).toHaveCount(0);
  await typeAnswer(page, course[0].roman);
  for (let step = 2; step <= 6; step++) {
    await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", String(step));
    await skipSpeech.click();
  }
  await expect(page.locator(".reward")).toContainText("1/5 first tries");
  expect(speechRequests).toBe(0);
  const completed = await page.evaluate(() => JSON.parse(
    localStorage.getItem("parley-hi-Getting around")!,
  ).completed);
  expect(completed).toContain(21);
});

test("three complete lessons unlock a recall test and save chapter progress", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (document.querySelector(".listening-exercise") && this.src.includes("/audio/")) {
        document.body.dataset.listeningAudio = this.src;
      }
      return play.call(this);
    };
  });
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("parley", "bn"));
  await page.reload();
  await page.getByRole("button", { name: "Chapters" }).click();
  await page.locator(".chapter-card").nth(2).click();
  await page.locator(".stop").first().click();
  const expected = [
    ["Mum and Dad", "Amma mattu appa"],
    ["Older sister", "Akka"],
    ["Older brother", "Anna"],
  ];
  const submit = async (text: string) => {
    await speak(page, text);
  };
  for (const [i, [meaning, roman]] of expected.entries()) {
    await page.locator(".primary").click();
    await page.locator(".primary").click();
    await page.getByRole("button", { name: meaning, exact: true }).click();
    for (const word of i === 0
      ? roman.split(" ")
      : [roman.slice(0, 2), roman.slice(2)]) {
      await page.getByRole("button", { name: word, exact: true }).click();
    }
    await typeAnswer(page, roman);
    await submit(expected[Math.max(i - 1, 0)][1]);
    await submit(roman);
    if (i === 0) {
      await expect(page.getByRole("heading", { name: "What did you hear?" })).toBeVisible();
      await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuemax", "8");
      await expect(page.locator(".step h2, .step .ticket, .voice-button")).toHaveCount(0);
      await expect(page.locator("body")).toHaveAttribute("data-listening-audio", /\/audio\/kn\/.+\.wav$/);
      const audio = await page.locator("body").getAttribute("data-listening-audio");
      await page.getByRole("button", { name: "Sound", exact: true }).click();
      await page.evaluate(() => { delete document.body.dataset.listeningAudio; });
      await page.getByRole("button", { name: "Listen", exact: true }).click();
      await expect(page.locator("body")).toHaveAttribute("data-listening-audio", audio!);
      const options = page.locator(".listening-exercise .key:not(.listening-play)");
      await expect(options).toHaveCount(3);
      await options.filter({ hasNotText: roman }).first().click();
      await expect(page.locator(".dock [role=status]")).toHaveText("Try again");
      await page.getByRole("button", { name: "Sound", exact: true }).click();
    }
    await answerListening(page, roman);
    await expect(page.locator(".reward")).toBeVisible();
    if (i === 0) {
      await page.getByRole("button", { name: "Learn" }).click();
      await expect(page.locator(".stop").first()).toHaveAttribute(
        "data-state",
        "done",
      );
      await expect(page.locator(".stop").nth(1)).toHaveAttribute(
        "aria-current",
        "step",
      );
    }
    await page.locator(".primary").click();
  }
  await expect(page.locator("h1")).toHaveText("Test 1");
  await expect(page.locator(".ticket")).toHaveCount(0);
  await typeAnswer(page, "wrong");
  await expect(page.getByRole("status")).toContainText("Try again");
  const seen = new Set();
  for (let i = 0; i < 3; i++) {
    await expect(page.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      String(i + 1),
    );
    const prompt = await page.locator(".step h2").innerText();
    seen.add(prompt);
    const answer = expected.find(([meaning]) => meaning === prompt)![1];
    if (i === 0) await typeAnswer(page, answer);
    else await submit(answer);
  }
  expect(seen.size).toBe(3);
  await expect(page.locator(".reward")).toContainText("2/3 first tries");
  await page.getByRole("button", { name: "Learn" }).click();
  await expect(page.locator(".stop").nth(3)).toHaveAttribute(
    "data-state",
    "done",
  );
  await page.reload();
  await expect(page.locator(".stop").nth(4)).toHaveAttribute(
    "aria-current",
    "step",
  );
  await page.getByRole("button", { name: "Chapters" }).click();
  await expect(page.locator(".chapter-card").nth(2)).toContainText("33%");
  await expect(page.locator(".chapter-card").first()).toContainText("0%");
  await page.locator(".chapter-card").first().click();
  await expect(page.locator(".stop").first()).toHaveAttribute(
    "aria-current",
    "step",
  );
});

test("the map opens at the current stop", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem("parley-hi", JSON.stringify({ done: 5 }));
  });
  await page.reload();
  await expect(page.locator(".stop[aria-current=step]")).toBeInViewport({
    ratio: 1,
  });
});

test("a right answer is confirmed before the next step", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("parley", "hi"));
  await page.reload();
  await page.locator(".primary").click();
  await page.locator(".primary").click();
  await page.locator(".primary").click();
  const answer = page.getByRole("button", { name: "Hello", exact: true });
  await answer.click();
  await expect(answer).toHaveAttribute("data-right", "true");
  await expect(answer).toBeDisabled();
  await expect(page.locator(".pom")).toHaveAttribute("data-mood", "cheer");
  // Leaving during the pause must not pull the learner back in.
  await page.getByRole("button", { name: "Back to lessons" }).click();
  await page.clock.runFor(1000);
  await expect(page.locator(".map")).toBeVisible();
});

test("Pom drives on after a finished stop", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("parley", "hi"));
  await page.reload();
  await page.getByRole("button", { name: "Chapters" }).click();
  await page.locator(".chapter-card").first().click();
  await page.getByRole("button", { name: "Chapters" }).click();
  await page.evaluate(() =>
    localStorage.setItem("parley-hi", JSON.stringify({ done: 1 })),
  );
  await page.locator(".chapter-card").first().click();
  const pom = page.locator(".map-pom");
  await expect
    .poll(() => pom.evaluate((el) => el.getAnimations().length))
    .toBe(1);
  await expect
    .poll(() => pom.evaluate((el) => el.getAnimations().length))
    .toBe(0);
});

test("Getting around merges both previous roads without skipping tests", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem(
      "parley-hi",
      JSON.stringify({ done: 7, score: 4, punched: [0] }),
    );
    localStorage.setItem(
      "parley-hi-Getting around",
      JSON.stringify({ done: 4, punched: [1] }),
    );
  });
  await page.reload();
  await expect(page.locator("h1")).toHaveText("Getting around");
  await expect(page.locator(".stop[data-state=done]")).toHaveCount(11);
  await expect(page.locator(".stop[aria-current]")).toContainText("Test 1");
  await expect(page.locator(".stop").last()).toContainText("Best 4/5");
  await page.getByRole("button", { name: "My phrases" }).click();
  await expect(page.locator(".ticket-mini")).toHaveCount(8);
  await page.locator(".ticket-mini").first().click();
  await expect(page.getByRole("dialog").locator(".stamp")).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText(
    "Earned date unavailable",
  );
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Chapters" }).click();
  await expect(page.locator(".chapter-card").first()).toContainText("50%");
});

test("sound follows practice actions and remembers mute across reloads", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("parley", "hi");
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      this.addEventListener(
        "playing",
        () => {
          const played = ((window as unknown as { played?: string[] }).played ??=
            []);
          played.push(this.src);
        },
        { once: true },
      );
      return play.call(this);
    };
  });
  await page.goto("/");
  const sound = page.getByRole("button", { name: "Sound" });
  const played = () =>
    page.evaluate(
      () => (window as unknown as { played?: string[] }).played ?? [],
    );
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await page.locator(".primary").click();
  await expect
    .poll(played)
    .toEqual(expect.arrayContaining([expect.stringMatching(/piece\.wav$/)]));
  await expect
    .poll(played)
    .toEqual(
      expect.arrayContaining([expect.stringMatching(/\/audio\/kn\/.*\.wav$/)]),
    );
  await page.locator(".primary").click();
  await page.locator(".primary").click();
  await page
    .locator(".step .key")
    .filter({ hasNotText: "Hello" })
    .first()
    .click();
  await expect
    .poll(played)
    .toEqual(expect.arrayContaining([expect.stringMatching(/retry\.wav$/)]));
  await page.getByRole("button", { name: "Hello", exact: true }).click();
  await expect
    .poll(played)
    .toEqual(expect.arrayContaining([expect.stringMatching(/correct\.wav$/)]));
  await sound.click();
  await page.reload();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await page.locator(".primary").click();
  await page.locator(".primary").click();
  await page.waitForTimeout(350);
  expect(await played()).toEqual([]);
  await sound.click();
  await page.evaluate(() => {
    HTMLMediaElement.prototype.play = () =>
      Promise.reject(new DOMException("Blocked", "NotAllowedError"));
  });
  await page.locator(".primary").click();
  await page.getByRole("button", { name: "Hello", exact: true }).click();
  await expect(page.locator(".tray")).toBeVisible();
});

test("phrase recordings play on tickets, lessons, rides, and review", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      this.addEventListener(
        "playing",
        () => {
          document.title = this.src;
        },
        { once: true },
      );
      return play.call(this);
    };
  });
  await page.goto("/");
  const listen = async (label: string, language: string) => {
    await page.evaluate(() => {
      document.title = "";
    });
    await page.getByRole("button", { name: "Listen: " + label }).click();
    await expect(page).toHaveTitle(
      new RegExp(`/audio/${language}/[a-f0-9]{12}\\.wav$`),
    );
  };

  await page.evaluate(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem(
      "parley-hi-Getting around",
      JSON.stringify({ completed: [0, 1, 2] }),
    );
  });
  await page.reload();
  await page.getByRole("button", { name: "My phrases" }).click();
  await page.locator(".ticket-mini").first().click();
  await expect(page).toHaveTitle(/\/audio\/kn\/[a-f0-9]{12}\.wav$/);
  await listen("Namaskara", "kn");
  await page.keyboard.press("Escape");

  // Clear the title first, so a match proves the recording played again.
  await page.evaluate(() => { document.title = ""; });
  await page.locator(".ticket-mini").first().click();
  await expect(page).toHaveTitle(/\/audio\/kn\/[a-f0-9]{12}\.wav$/);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Learn" }).click();
  await page.evaluate(() => {
    document.title = "";
  });
  await page.locator(".stop").first().click();
  await expect(page).toHaveTitle(/\/audio\/kn\/[a-f0-9]{12}\.wav$/);
  await listen("Namaskara", "kn");
  await page.locator(".primary").click();
  await page.evaluate(() => {
    document.title = "";
  });
  await page.locator(".primary").click();
  await expect(page).toHaveTitle(/\/audio\/kn\/[a-f0-9]{12}\.wav$/);
  await listen("Namaskara", "kn");

  await page.getByRole("button", { name: "Back to lessons" }).click();
  await page.evaluate(() =>
    localStorage.setItem(
      "parley-hi-Getting around",
      JSON.stringify({ completed: Array.from({ length: 20 }, (_, i) => i) }),
    ),
  );
  await page.reload();
  await page.locator(".primary").click();
  await expect(page.locator(".say-row .listen")).toHaveCount(3);
  await listen("Namaskara", "kn");

  for (const [route, roman, language] of [
    ["bn-hi", delhi[0].roman, "hi"],
    ["hi-bn", kolkata[0].roman, "bn"],
  ] as const) {
    await page.evaluate(
      ({ route }) => {
        localStorage.setItem("parley", route);
        localStorage.setItem(
          "parley-" + route + "-Getting around",
          JSON.stringify({ completed: [0] }),
        );
        localStorage.setItem(
          "parley-" + route + "-Local sayings",
          JSON.stringify({ completed: [0] }),
        );
      },
      { route },
    );
    await page.reload();
    await page.getByRole("button", { name: "My phrases" }).click();
    await page.locator(".ticket-mini").first().click();
    await listen(roman, language);
    await page.keyboard.press("Escape");
    await page.evaluate(() => { Math.random = () => 0.25; });
    await page.getByRole("button", { name: "Start practice" }).click();
    await page.getByRole("button", { name: "Show answer" }).click();
    await expect(page).toHaveTitle(
      new RegExp(`/audio/${language}/[a-f0-9]{12}\\.wav$`),
    );
    await page.evaluate(() => {
      document.title = "";
    });
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Listen: " + roman })
      .click();
    await expect(page).toHaveTitle(
      new RegExp(`/audio/${language}/[a-f0-9]{12}\\.wav$`),
    );
    await page.keyboard.press("Escape");
  }
});

test("ticket revision samples up to four unique earned phrases", async ({
  page,
}) => {
  await page.goto("/");
  for (const count of [1, 5]) {
    await page.evaluate((count) => {
      localStorage.setItem("parley", "hi");
      localStorage.setItem("parley-hi", JSON.stringify({ done: count }));
    }, count);
    await page.reload();
    await page.getByRole("button", { name: "My phrases" }).click();
    const tiles = page.locator(".ticket-mini");
    await expect(tiles).toHaveCount(count);
    await expect(tiles.first()).toHaveText(course[0].native);
    await tiles.first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText(course[0].meaning.en);
    await page.keyboard.press("Escape");
    await expect(tiles.first()).toBeFocused();

    await page.evaluate(() => { Math.random = () => 0.25; });
    await page.getByRole("button", { name: "Start practice" }).click();
    const prompts = new Set<string>();
    const total = Math.min(4, count);
    for (let i = 0; i < total; i++) {
      const prompt = await dialog.locator("h3").innerText();
      prompts.add(prompt);
      const phrase = course
        .slice(0, count)
        .find(
          (item) => item.meaning.en.replace("{place}", "MG Road") === prompt,
        )!;
      if (i === 0) {
        await expect(dialog.getByRole("textbox")).toBeFocused();
        await dialog.getByRole("textbox").fill(phrase.roman);
        await dialog.getByRole("button", { name: "Check answer" }).click();
      } else {
        await expect(dialog.locator(".voice-button")).toBeFocused();
        await speak(page, phrase.roman);
      }
      await expect(dialog.getByRole("status")).toContainText("Correct");
      await expect(
        dialog.getByRole("button", { name: "Continue" }),
      ).toBeFocused();
      await page.keyboard.press("Enter");
    }
    expect(prompts.size).toBe(total);
    await expect(dialog.getByRole("status")).toHaveText(
      `${total} of ${total} correct`,
    );
  }
});

test("damaged ticket data preserves valid earned milestones", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem("parley-hi-Getting around", JSON.stringify({
      completed: [0, 0, -1, 999], earnedAt: { 0: "invalid" }, pending: {}, punched: null,
    }));
  });
  await page.goto("/");
  await page.getByRole("button", { name: "My phrases" }).click();
  await expect(page.locator(".ticket-mini")).toHaveCount(1);
  await page.locator(".ticket-mini").click();
  await expect(page.getByText("Earned date unavailable")).toBeVisible();
});

test("a malformed chapter save leaves the route and other chapters available", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem("parley-hi-Getting around", "{");
    localStorage.setItem(
      "parley-hi-Local sayings",
      JSON.stringify({ completed: [0] }),
    );
  });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Getting around", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Chapters" }).click();
  await expect(page.locator(".chapter-card").nth(1)).toContainText("8%");
});

test("Marathi learners get home-language cues and a named destination", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("parley", "mr-hi");
    localStorage.setItem("parley-app-language", "hi");
    localStorage.setItem("parley-mr-hi-Getting around", JSON.stringify({ completed: [0, 1, 2] }));
  });
  await page.goto("/");
  await page.locator(".stop").nth(3).click();
  await expect(page.locator(".step h2")).toHaveAttribute("lang", "mr");
  await page.reload();
  await page.locator(".stop").nth(1).click();
  await page.locator(".primary").click();
  await expect(page.locator(".bridge")).toContainText("Saket");
  await expect(page.locator(".bridge")).not.toContainText("{place}");
});

test("Delhi recall uses Bengali cues when the interface is Hindi", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("parley", "bn-hi");
    localStorage.setItem("parley-app-language", "hi");
    localStorage.setItem(
      "parley-bn-hi-Getting around",
      JSON.stringify({ completed: [0, 1, 2] }),
    );
  });
  await page.goto("/");
  await page.locator(".stop").nth(3).click();
  await expect(page.getByRole("heading", { name: "परीक्षा 1" })).toBeVisible();
  const prompt = page.locator(".step h2");
  await expect(prompt).toHaveAttribute("lang", "bn");
  await expect(prompt).toHaveText(/নমস্কার|সাকেত|Saket|মিটার/);
  for (let i = 0; i < 2; i++) {
    await typeAnswer(page, "wrong");
    await expect(page.getByRole("status")).toHaveText("फिर कोशिश करें");
  }
});

test("a confident Prism hint appears only after a spoken answer misses", async ({ page }) => {
  let hintCalls = 0;
  await page.route("**/api/stt/retry", (route) => {
    hintCalls++;
    expect(route.request().postDataJSON()).toMatchObject({ transcript: "Goodbye" });
    return route.fulfill({ json: { hint: "different" } });
  });
  await page.addInitScript(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem("parley-hi-Getting around", JSON.stringify({ completed: [0, 1, 2] }));
  });
  await page.goto("/");
  await page.locator(".stop").nth(3).click();
  const prompts = new Map(course.slice(0, 3).map(item => [
    item.meaning.en.replace("{place}", "MG Road"), item.roman,
  ]));
  await expect(page.locator(".step h2")).toBeVisible();
  await typeAnswer(page, prompts.get(await page.locator(".step h2").innerText())!);
  await expect(page.locator(".voice-button")).toBeVisible();
  await speak(page, "Goodbye");
  await expect(page.getByText(/That means something different/)).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
  await speak(page, prompts.get(await page.locator(".step h2").innerText())!);
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "3");
  expect(hintCalls).toBe(1);
});

test("ticket roleplay uses earned phrases and grades one typed and one spoken reply", async ({ page }) => {
  const finishTypedGrade = Promise.withResolvers<void>();
  await page.addInitScript(() => {
    localStorage.setItem("parley", "hi");
    localStorage.setItem("parley-hi-Getting around", JSON.stringify({ completed: [0] }));
  });
  const requests: unknown[] = [];
  await page.route("**/api/situation", async route => {
    const body = route.request().postDataJSON();
    requests.push(body);
    if (body.action === "start") {
      expect(body.phrase).toBe(course[0].native);
      return route.fulfill({ json: { situation: {
        title: "At the market", setup: "Greet a seller before asking for help.", goal: "Get the seller’s attention politely.",
        turns: [{ line: "ಹೇಳಿ?", meaning: "Yes?" }, { line: "ಏನು ಬೇಕು?", meaning: "What do you need?" }],
      } } });
    }
    if (body.reply === "Namaskara") await finishTypedGrade.promise;
    return route.fulfill({ json: { grade: "met" } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "My phrases" }).click();
  await page.evaluate(() => { Math.random = () => 0.75; });
  await page.getByRole("button", { name: "Start practice" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("At the market");
  await dialog.getByRole("textbox", { name: "Answer" }).fill("Namaskara");
  await dialog.getByRole("button", { name: "Send", exact: true }).click();
  try {
    await expect(dialog.locator('.coach-message[data-role="user"]')).toHaveText("Namaskara");
    await expect(dialog).toContainText("Convince meter · 0%");
  } finally {
    finishTypedGrade.resolve();
  }
  await expect(dialog).toContainText("Convince meter · 50%");
  await dialog.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(dialog.getByRole("textbox")).toHaveCount(0);
  await speak(page, "ದಯವಿಟ್ಟು ಸಹಾಯ ಮಾಡಿ");
  await expect(dialog).toContainText("Convince meter · 100%");
  await dialog.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(dialog).toContainText("Situation complete");
  expect(requests).toHaveLength(3);

  await dialog.getByRole("button", { name: "Close", exact: true }).last().click();
  await page.clock.install();
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(dialog).toContainText("At the market");
  await page.clock.fastForward(120_500);
  await expect(dialog).toContainText("Time’s up");
  await expect(dialog.getByRole("textbox")).toHaveCount(0);
  expect(requests).toHaveLength(4);

  await dialog.getByRole("button", { name: "Close", exact: true }).last().click();
  await page.route("**/api/situation", route => route.fulfill({ status: 503 }));
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(dialog.getByRole("heading", { name: "Quick quiz" })).toBeVisible();
  await expect(dialog).toContainText("Situation unavailable. Let’s review words.");
});

test("the interface language can be chosen before onboarding and survives a reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Change app language" }).click();
  await expect(page.locator(".sheet .choice")).toHaveCount(11);
  await page.getByRole("button", { name: "ଓଡ଼ିଆ", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/ଭାରତୀୟ ସହରରେ/);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "or");
  await page.locator(".language-grid button", { hasText: "ଓଡ଼ିଆ" }).click();
  await page.locator(".dock .primary").click();
  await expect(page.locator(".sheet .choice").first()).toBeVisible();
});
