import assert from "node:assert/strict";
import test from "node:test";
import { hear } from "../server/hear.ts";
import { createSarvamClient } from "../server/sarvam.ts";

const clip = new File(["fixture"], "clip.wav", { type: "audio/wav" });

async function listen(target, detected, expected) {
  const asked = [];
  const client = createSarvamClient("fixture-key", async (_url, request) => {
    const language = request.body.get("language_code");
    asked.push(language);
    if (language !== "unknown") return Response.json({ transcript: expected });
    if (!detected) return new Response("", { status: 503 });
    const [language_code, language_probability, transcript] = detected;
    return Response.json({ transcript, language_code, language_probability });
  });
  return { said: await hear(client, clip, target), asked };
}

test("an answer in the lesson language needs one request", async () => {
  assert.deepEqual(await listen("kn", ["kn-IN", 0.97, "ಸ್ವಲ್ಪ ಕಮ್ಮಿ ಮಾಡಿ"]), { said: "ಸ್ವಲ್ಪ ಕಮ್ಮಿ ಮಾಡಿ", asked: ["unknown"] });
  assert.deepEqual((await listen("or", ["od-IN", 0.97, "ନମସ୍କାର"])).asked, ["unknown"]);
});

test("spoken Hindi is not accepted as its Kannada translation", async () => {
  for (const [hindi, kannada] of [
    ["थोड़ा कम कीजिए।", "ಸ್ವಲ್ಪ ಕಮ್ಮಿ ಮಾಡಿ."],
    ["बस स्टॉप कहाँ है?", "ಬಸ್ ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ?"],
    ["किराया कितना है?", "ಬಾಡಿಗೆ ಎಷ್ಟು?"],
    ["ठीक है", "ಸರಿ"],
  ])
    assert.equal((await listen("kn", ["hi-IN", 0.95, hindi], kannada)).said, hindi);
});

test("an accented or shared phrase keeps the lesson-language transcript", async () => {
  for (const [misheard, kannada] of [
    ["स्वल्प कम्मी माडी", "ಸ್ವಲ್ಪ ಕಮ್ಮಿ ಮಾಡಿ"],
    ["नमस्कार", "ನಮಸ್ಕಾರ"],
    ["सरी", "ಸರಿ"],
    ["मीटर हाकी", "ಮೀಟರ್ ಹಾಕಿ"],
  ])
    assert.equal((await listen("kn", ["hi-IN", 0.95, misheard], kannada)).said, kannada);
});

test("an English sentence is not accepted as its translation, but loanwords are", async () => {
  assert.equal((await listen("kn", ["en-IN", 0.95, "Please lower the price."], "ದಯವಿಟ್ಟು ಬೆಲೆ ಕಮ್ಮಿ ಮಾಡಿ")).said, "Please lower the price.");
  assert.equal((await listen("kn", ["en-IN", 0.95, "Please lower the price."], "ಪ್ಲೀಸ್ ಲೋವರ್ ದ ಪ್ರೈಸ್.")).said, "Please lower the price.");
  for (const [english, kannada] of [["Okay.", "ಓಕೆ"], ["MG Road", "ಎಂ ಜಿ ರೋಡ್"], ["Meter hockey", "ಮೀಟರ್ ಹಾಕಿ"]])
    assert.equal((await listen("kn", ["en-IN", 0.95, english], kannada)).said, kannada);
});

test("unsure or failed detection changes nothing", async () => {
  const hindi = "थोड़ा कम कीजिए।";
  for (const detected of [["hi-IN", 0.5, hindi], ["en-IN", 0.99, "MG Road"], [null, null, hindi], ["hi-IN", 0.99, ""], null])
    assert.equal((await listen("kn", detected, "ಸರಿ")).said, "ಸರಿ");
  assert.equal((await listen("ur", ["hi-IN", 0.99, hindi], "تھوڑا کم کیجیے")).said, "تھوڑا کم کیجیے");
});
