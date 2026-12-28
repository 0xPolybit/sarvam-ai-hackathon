import assert from "node:assert/strict";
import test from "node:test";
import { languageOrder, cities } from "../content/languages.ts";
import { missions } from "../lib/firstDay.ts";
import { replyHint } from "../lib/street.ts";
import { createSarvamClient } from "../server/sarvam.ts";
import { streetReply } from "../server/street.ts";

const turn = (reply, line = "ನೂರು ರೂಪಾಯಿ") => ({ line, reply });

test("English, other scripts, and parroted lines cannot reach a street goal", () => {
  assert.equal(replyHint([], "kn"), null);
  assert.equal(replyHint([turn("Can you make it cheaper please")], "kn"), "language");
  assert.equal(replyHint([turn("थोड़ा कम कीजिए")], "kn"), "language");
  assert.equal(replyHint([turn("ನೂರು ರೂಪಾಯಿ!")], "kn"), "repeat");
  assert.equal(replyHint([turn("ಕಡಿಮೆ ಮಾಡಿ"), turn("ಕಡಿಮೆ ಮಾಡಿ.", "ಆಗಲ್ಲ")], "kn"), "repeat");
});

test("romanized, code-mixed, short, and numeric replies are left to the judge", () => {
  for (const reply of ["Swalpa kammi maadi", "ಒಂದು coffee please", "MG Road hogi", "150", "ಸರಿ"])
    assert.equal(replyHint([turn(reply)], "kn"), null, reply);
  assert.equal(replyHint([turn("ಹೌದು"), turn("ಹೌದು", "ಖಾರ ಬೇಕಾ?")], "kn"), null);
  assert.equal(replyHint([turn("थोड़ा कम कीजिए", "سو روپے")], "ur"), null);
  for (const target of languageOrder)
    assert.equal(replyHint([turn(cities[target].morning.native, "150")], target), null, target);
});

function fixture({ better = { phrase: "missing the rest" }, choice = "met", probability = 0.9, prism = 200, speakers = [] } = {}) {
  const calls = [];
  const client = createSarvamClient("fixture-key", async (url, request) => {
    const body = JSON.parse(request.body);
    if (body.questions?.speaker) {
      const speaker = speakers.shift() ?? "character";
      if (speaker === "down") return new Response("", { status: 503 });
      return Response.json({ answers: { speaker: { type: "choice", choice: speaker, probabilities: { [speaker]: 0.9 } } } });
    }
    if (url.endsWith("systemone")) {
      calls.push({ kind: "prism", state: body.state });
      if (prism !== 200) return new Response("", { status: prism });
      return Response.json({ answers: { goal: { type: "choice", choice, probabilities: { [choice]: probability } } } });
    }
    const input = JSON.parse(body.messages[1].content);
    if (!("status" in input)) {
      if (!better) return new Response("", { status: 503 });
      return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify(better) } }] });
    }
    calls.push({ kind: "chat", ...input });
    return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify({
      line: "ಸರಿ", meaning: "Okay", feedback: "", outcome: "success",
    }) } }] });
  });
  const run = (turns, extra) => streetReply(client, {
    name: "Local market", goal: "Agree on a price", person: "the vendor", target: "kn", language: "en", turns, ...extra,
  });
  return { calls, run };
}

test("only a confident Prism decision earns success, whatever the character claims", async () => {
  for (const [options, outcome] of [
    [{}, "success"],
    [{ probability: 0.5 }, "continue"],
    [{ choice: "partial" }, "continue"],
    [{ choice: "missed" }, "continue"],
  ]) {
    const { calls, run } = fixture(options);
    const reply = await run([turn("Swalpa kammi maadi")], { earlier: "MG Road" });
    assert.equal(reply.outcome, outcome);
    assert.equal(reply.better, null);
    assert.deepEqual(calls.map((call) => call.kind), ["prism", "chat"]);
    assert.equal(calls[1].status, outcome);
    assert.equal(calls[1].earlier, "MG Road");
  }
});

test("the opening and hinted replies never ask for a decision", async () => {
  const { calls, run } = fixture();
  const opening = await run([]);
  assert.equal(opening.outcome, "continue");
  assert.equal(opening.roman, "Sari");
  const reply = await run([turn("lower price please")]);
  assert.equal(reply.outcome, "continue");
  assert.equal(reply.hint, "language");
  assert.deepEqual(calls.map((call) => call.kind), ["chat", "chat"]);
});

test("only drivers are told a fare and destination", async () => {
  const { calls, run } = fixture();
  await run([]);
  await run([], { fare: missions.fare.fare });
  assert.equal("fare" in calls[0] || "destination" in calls[0], false);
  assert.deepEqual(calls[1].fare, { opening: 250, lowest: 170 });
  assert.equal(calls[1].destination, cities.kn.place);
});

test("a suggestion that repeats the learner's own words is dropped", async () => {
  const better = { phrase: "ಸ್ವಲ್ಪ ಕಮ್ಮಿ ಮಾಡಿ.", roman: "x", meaning: "Please lower it a little" };
  assert.equal((await fixture({ better }).run([turn("ಸ್ವಲ್ಪ ಕಮ್ಮಿ ಮಾಡಿ")])).better, null);
  assert.deepEqual((await fixture({ better }).run([turn("ಕಮ್ಮಿ ಮಾಡಿ")])).better, { ...better, roman: "Swalpa kammi maadi." });
  const failed = await fixture({ better: null }).run([turn("ಕಮ್ಮಿ ಮಾಡಿ")]);
  assert.deepEqual([failed.line, failed.better], ["ಸರಿ", null]);
});

test("a line that speaks for the learner is written once more", async () => {
  const { calls, run } = fixture({ speakers: ["learner"] });
  assert.equal((await run([])).line, "ಸರಿ");
  assert.deepEqual(calls.map((call) => call.rejected), [undefined, "ಸರಿ"]);
  assert.equal(calls[0].you, "the vendor");
  const down = fixture({ speakers: ["down"] });
  assert.equal((await down.run([])).line, "ಸರಿ");
  assert.equal(down.calls.length, 1);
});

test("a failed decision rejects instead of awarding or costing a turn", async () => {
  await assert.rejects(fixture({ prism: 429 }).run([turn("ಕಡಿಮೆ ಮಾಡಿ")]), /429/);
});
