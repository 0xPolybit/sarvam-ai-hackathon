import assert from "node:assert/strict";
import test from "node:test";
import { languageOrder, cities } from "../content/languages.ts";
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

function fixture({ choice = "met", probability = 0.9, prism = 200 } = {}) {
  const calls = [];
  const client = createSarvamClient("fixture-key", async (url, request) => {
    const body = JSON.parse(request.body);
    if (url.endsWith("systemone")) {
      calls.push({ kind: "prism", state: body.state });
      if (prism !== 200) return new Response("", { status: prism });
      return Response.json({ answers: { goal: { type: "choice", choice, probabilities: { [choice]: probability } } } });
    }
    calls.push({ kind: "chat", ...JSON.parse(body.messages[1].content) });
    return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify({
      line: "ಸರಿ", meaning: "Okay", feedback: "", outcome: "success", better: { phrase: "missing the rest" },
    }) } }] });
  });
  const run = (turns, extra) => streetReply(client, {
    name: "Local market", goal: "Agree on a price", target: "kn", language: "en", turns, ...extra,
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
  assert.equal((await run([])).outcome, "continue");
  const reply = await run([turn("lower price please")]);
  assert.equal(reply.outcome, "continue");
  assert.equal(reply.hint, "language");
  assert.deepEqual(calls.map((call) => call.kind), ["chat", "chat"]);
});

test("a failed decision rejects instead of awarding or costing a turn", async () => {
  await assert.rejects(fixture({ prism: 429 }).run([turn("ಕಡಿಮೆ ಮಾಡಿ")]), /429/);
});
