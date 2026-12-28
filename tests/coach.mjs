import assert from "node:assert/strict";
import test from "node:test";
import { answerCoach } from "../server/coach.ts";
import { createSarvamClient } from "../server/sarvam.ts";

const fare = {
  text: "ಬಾಡಿಗೆ ಎಷ್ಟು?",
  phrase: "How much is the fare?",
  source: "en",
  language: "kn",
};

function history(text) {
  return [{ role: "user", text }];
}

for (const [intent, question, output, pronunciation] of [
  ["translation", "How much is the fare?", fare, "Baadige eshtu?"],
  ["meaning", "What does ನಮಸ್ಕಾರ mean?",
    { text: "ನಮಸ್ಕಾರ", language: "kn", gloss: "A polite greeting meaning hello." }, "Namaskaara"],
  ["reply", "What should I say back when a driver says ನಮಸ್ಕಾರ?",
    { text: "ನಮಸ್ಕಾರ", language: "kn", gloss: "Hello." }, "Namaskaara"],
]) {
  test(`Coach uses Prism to route ${intent} requests and 105B to answer`, async () => {
    const endpoints = [];
    const client = createSarvamClient("test-key", async (url, request) => {
      const path = new URL(url).pathname;
      const body = JSON.parse(request.body);
      endpoints.push(path);
      if (path === "/v2/systemone") {
        assert.equal(body.model, "sarvam-prism");
        assert.equal(body.questions.intent.type, "choice");
        assert.deepEqual(Object.keys(body.questions.intent.criteria), ["translation", "meaning", "reply", "unrelated"]);
        assert.equal(JSON.parse(body.state).history.at(-1).text, question);
        return Response.json({ answers: { intent: { type: "choice", choice: intent } } });
      }
      if (path === "/v2/chat/completions") {
        assert.equal(body.model, "sarvam-105b");
        const content = endpoints.length === 2 ? JSON.stringify(output) : "ALLOW";
        return Response.json({ choices: [{ finish_reason: "stop", message: { content } }] });
      }
      assert.fail(`Unexpected call to ${path}`);
    });
    assert.deepEqual(await answerCoach(client, history(question), "hi", "kn", "en"), {
      kind: intent,
      text: output.text,
      language: "kn",
      pronunciation,
      ...(output.gloss ? { gloss: output.gloss } : {}),
    });
    assert.deepEqual(endpoints, ["/v2/systemone", "/v2/chat/completions", "/v2/chat/completions"]);
  });
}

test("translation falls back to Mayura using only the copied phrase", async () => {
  const replies = [JSON.stringify({ ...fare, text: "" }), "ALLOW"];
  const result = await answerCoach({
    coachIntent: async () => "translation",
    chat: async () => replies.shift(),
    translate: async (...args) => {
      assert.deepEqual(args, [fare.phrase, "en-IN", "kn-IN"]);
      return fare.text;
    },
  }, history("Translate How much is the fare?"), "hi", "kn", "en");
  assert.equal(result.text, fare.text);
});

test("Coach refuses unrelated requests and withholds rejected or invalid drafts", async () => {
  for (const [intent, replies] of [
    ["unrelated", []],
    ["meaning", ['{"refuse":true}']],
    ["reply", ['{"text":"Fake answer","language":"kn","gloss":"Fake meaning."}', "REFUSE"]],
    ["translation", [JSON.stringify({ ...fare, phrase: "invented phrase" })]],
  ]) {
    const result = await answerCoach({
      coachIntent: async () => intent,
      chat: async () => {
        assert.ok(replies.length);
        return replies.shift();
      },
      translate: async () => assert.fail("Rejected text reached translation"),
    }, history("Give me a stock tip"), "hi", "kn", "en");
    assert.equal(result, null);
    assert.equal(replies.length, 0);
  }
});

test("explicit English translation uses the copied phrase and still requires review", async () => {
  const translated = "ಧನ್ಯವಾದಗಳು";
  for (const decision of ["ALLOW", "REFUSE"]) {
    const result = await answerCoach({
      coachIntent: async () => assert.fail("Explicit requests need no intent model"),
      translate: async (...args) => {
        assert.deepEqual(args, ["thank you", "en-IN", "kn-IN"]);
        return translated;
      },
      chat: async (prompt, input) => {
        assert.match(prompt, /Independently check BOTH/);
        assert.equal(JSON.parse(input).candidate.text, translated);
        return decision;
      },
    }, history("How do I say “thank you” in Kannada?"), "hi", "kn", "en");
    assert.deepEqual(result, decision === "ALLOW" ? {
      kind: "translation", text: translated, pronunciation: "Dhanyavaadagalu", language: "kn",
    } : null);
  }
});

test("Urdu is spelled from a word-for-word Devanagari copy", async () => {
  const urdu = JSON.stringify({ text: "شکریہ", language: "ur", phrase: "thank you", source: "en" });
  for (const [copy, language, pronunciation] of [["शुक्रिया", "en", "Shukriyaa"], ["शुक्रिया", "hi", "शुक्रिया"], ["Shukriya means thanks", "en", ""], ["धन्यवाद", "en", ""]]) {
    const replies = [urdu, "ALLOW", JSON.stringify({ devanagari: "شکریہ" }), JSON.stringify({ devanagari: copy })];
    const result = await answerCoach({
      coachIntent: async () => "translation",
      chat: async () => replies.shift(),
    }, history("thank you"), "hi", "ur", language);
    assert.equal(result.pronunciation, pronunciation);
  }
});
