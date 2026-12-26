import assert from "node:assert/strict";
import test from "node:test";
import { createSarvamClient } from "../server/sarvam.ts";

test("transcription uses the documented form and server-side key", async () => {
  const clip = new File(["fixture"], "clip.wav", { type: "audio/wav" });
  const client = createSarvamClient("fixture-key", async (url, request) => {
    assert.equal(url, "https://api.sarvam.ai/speech-to-text");
    assert.equal(request.method, "POST");
    assert.equal(request.headers.get("api-subscription-key"), "fixture-key");
    assert.equal(request.headers.has("content-type"), false);
    assert.equal(request.body.get("file").name, "clip.wav");
    assert.equal(await request.body.get("file").text(), "fixture");
    assert.equal(request.body.get("model"), "saaras:v4");
    assert.equal(request.body.get("mode"), "transcribe");
    assert.equal(request.body.get("language_code"), "bn-IN");
    return Response.json({ transcript: " নমস্কার " });
  });
  assert.equal(await client.transcribe(clip, "bn-IN"), "নমস্কার");
});

test("transcription strips codec parameters from browser recording MIME types", async () => {
  const clip = new File(["fixture"], "answer.webm", {
    type: "audio/webm;codecs=opus",
  });
  const client = createSarvamClient("fixture-key", async (url, request) => {
    const file = request.body.get("file");
    assert.equal(file.name, "answer.webm");
    assert.equal(file.type, "audio/webm");
    assert.equal(await file.text(), "fixture");
    return Response.json({ transcript: "ನಮಸ್ಕಾರ" });
  });
  assert.equal(await client.transcribe(clip, "kn-IN"), "ನಮಸ್ಕಾರ");
});

test("Dictate submits a clip in code-mixed mode and returns the finished text", async () => {
  const clip = new File(["fixture"], "draft.webm", { type: "audio/webm" });
  const client = createSarvamClient("fixture-key", async (url, request) => {
    assert.equal(url, "https://api.sarvam.ai/v2/dictate");
    assert.equal(request.headers.get("api-subscription-key"), "fixture-key");
    assert.equal(request.body.get("file"), clip);
    assert.equal(request.body.get("language_code"), "or-IN");
    assert.equal(request.body.get("mode"), "codemix");
    assert.deepEqual(JSON.parse(request.body.get("style")), { preset: "clean" });
    return Response.json({ transcript: "raw transcript", text: " Clean draft. " });
  });
  assert.equal(await client.dictate(clip, "or-IN"), "Clean draft.");
});

test("transliteration uses the requested language pair", async () => {
  const client = createSarvamClient("fixture-key", async (url, request) => {
    assert.equal(url, "https://api.sarvam.ai/transliterate");
    assert.equal(request.method, "POST");
    assert.equal(request.headers.get("api-subscription-key"), "fixture-key");
    assert.deepEqual(JSON.parse(request.body), {
      input: "ಬಾಡಿಗೆ ಎಷ್ಟು?",
      source_language_code: "kn-IN",
      target_language_code: "en-IN",
    });
    return Response.json({ transliterated_text: " Baadige eshtu? " });
  });
  assert.equal(
    await client.transliterate(" ಬಾಡಿಗೆ ಎಷ್ಟು? ", "kn-IN", "en-IN"),
    "Baadige eshtu?",
  );
});

test("speech synthesis decodes the WAV response", async () => {
  const wav = Buffer.from("524946462400000057415645", "hex");
  const client = createSarvamClient("fixture-key", async (url, request) => {
    assert.equal(url, "https://api.sarvam.ai/text-to-speech");
    assert.equal(request.headers.get("content-type"), "application/json");
    assert.deepEqual(JSON.parse(request.body), {
      text: "ನಮಸ್ಕಾರ",
      language_code: "kn-IN",
      model: "bulbul:v4-flash",
      output_audio_codec: "wav",
    });
    return Response.json({ audios: [wav.toString("base64")] });
  });
  assert.deepEqual(await client.synthesize(" ನಮಸ್ಕಾರ ", "kn-IN"), wav);
});

test("speech synthesis can select a language voice", async () => {
  const wav = Buffer.from("524946462400000057415645", "hex");
  const client = createSarvamClient("fixture-key", async (url, request) => {
    assert.equal(url, "https://api.sarvam.ai/text-to-speech");
    assert.deepEqual(JSON.parse(request.body), {
      text: "नमस्ते",
      language_code: "hi-IN",
      model: "bulbul:v4-flash",
      output_audio_codec: "wav",
      speaker: "simran_hi_conversation",
    });
    return Response.json({ audios: [wav.toString("base64")] });
  });
  assert.deepEqual(
    await client.synthesize("नमस्ते", "hi-IN", "simran_hi_conversation"),
    wav,
  );
});

test("invalid input, provider failures, and malformed replies are handled", async () => {
  assert.throws(() => createSarvamClient(" "), /SARVAM_API_KEY/);
  const rejected = createSarvamClient("fixture-key", async () => {
    assert.fail("Invalid inputs must never reach the provider");
  });
  await assert.rejects(
    rejected.transcribe(new File([], "clip.wav"), "hi-IN"),
    /2 MiB/,
  );
  await assert.rejects(rejected.synthesize("", "hi-IN"), /characters/);

  const limited = createSarvamClient(
    "fixture-key",
    async () => new Response("sensitive upstream details", { status: 429 }),
  );
  await assert.rejects(limited.synthesize("नमस्ते", "hi-IN"), {
    message: "Sarvam text-to-speech returned HTTP 429.",
  });

  const malformed = createSarvamClient("fixture-key", async () =>
    Response.json({}),
  );
  await assert.rejects(
    malformed.transcribe(new File(["fixture"], "clip.wav"), "hi-IN"),
    /invalid transcription/,
  );
  await assert.rejects(malformed.synthesize("नमस्ते", "hi-IN"), /invalid WAV/);
});

test("Prism only returns supported, confident speech retry hints", async () => {
  for (const [choice, probability, expectedHint] of [
    ["same", 0.9, "same"],
    ["different", 0.84, "different"],
    ["same", 0.55, null],
    ["unclear", 0.98, null],
    ["invented", 0.99, null],
  ]) {
    const client = createSarvamClient("fixture-key", async (url, request) => {
      assert.equal(url, "https://api.sarvam.ai/v2/systemone");
      const body = JSON.parse(request.body);
      assert.equal(body.model, "sarvam-prism");
      assert.deepEqual(body.state, { transcript: "ಹಲೋ", expected: "ನಮಸ್ಕಾರ", meaning: "Hello" });
      assert.equal(body.questions.intent.type, "choice");
      return Response.json({ answers: { intent: { type: "choice", choice, probabilities: { [choice]: probability } } } });
    });
    assert.equal(await client.speechRetry("ಹಲೋ", "ನಮಸ್ಕಾರ", "Hello"), expectedHint);
  }
});
