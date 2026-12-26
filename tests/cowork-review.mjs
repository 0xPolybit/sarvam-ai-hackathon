import assert from "node:assert/strict";
import test from "node:test";
import { coursePacket, runCourseReview } from "../scripts/review-course.mjs";

const route = { home: "bn", target: "hi", chapter: "Getting around" };

test("Cowork packet includes course phrases, solo variants, and verified audio", async () => {
  const packet = await coursePacket(route);
  assert.equal(packet.route.target, "Hindi");
  assert.equal(packet.chapter, "Getting around");
  assert.equal(packet.inventory.available, packet.entries.length);
  assert.ok(packet.entries.some(({ id }) => id === "ride-2-solo"));
  assert.ok(packet.entries.some(({ id }) => id.startsWith("chapter-")));
  assert.equal(new Set(packet.entries.map(({ id }) => id)).size, packet.entries.length);
  assert.ok(packet.entries.every(({ phrase }) => phrase.trim()));
  assert.ok(packet.entries.every(({ meaning }) => !meaning?.includes("{place}")));
  await assert.rejects(coursePacket({ ...route, home: "hi" }), /supported/);
});

test("Cowork packet distinguishes absent manifest entries from missing files", async () => {
  const absent = await coursePacket(route, { manifest: {} });
  assert.equal(absent.inventory["missing manifest entry"], absent.entries.length);
  const phrase = absent.entries[0].phrase;
  const missing = await coursePacket(route, {
    manifest: { hi: { [phrase]: "000000000000.wav" } },
  });
  assert.equal(missing.entries[0].audio.status, "missing file");
});

test("Cowork runner sends a public review packet and collects the finished report", async () => {
  const packet = await coursePacket(route);
  const responses = [
    ["/v1/conversations", { id: "review-session" }],
    ["/v1/responses", { responseId: "review-turn" }],
    ["/v1/conversations/review-session/responses/review-turn/status", { status: "in_progress" }],
    ["/v1/conversations/review-session/responses/review-turn/status", { status: "completed" }],
    ["/v1/conversations/review-session/responses/review-turn", {
      output: [
        { role: "user", parts: [{ type: "text", text: "Input packet" }] },
        { role: "assistant", parts: [{ type: "text", text: "# Getting around review" }] },
      ],
    }],
  ];
  const result = await runCourseReview({
    key: "test-key",
    agent: "cowork-reviewer",
    packet,
    wait: async () => {},
    transport: async (url, init) => {
      const [expectedPath, response] = responses.shift();
      assert.equal(url, "https://chat.sarvamclaw.sarvam.ai" + expectedPath);
      assert.equal(init.headers.Authorization, "Bearer test-key");
      assert.equal(init.headers["X-Panja-Origin"], undefined);
      if (expectedPath === "/v1/conversations") {
        assert.deepEqual(JSON.parse(init.body), { agentId: "cowork-reviewer" });
      }
      if (expectedPath === "/v1/responses") {
        const body = JSON.parse(init.body);
        assert.equal(body.stream, false);
        const input = body.message.parts[0].text;
        assert.match(input, /Do not edit course files/);
        assert.deepEqual(JSON.parse(input.split("Course packet:\n")[1]), packet);
      }
      return Response.json(response);
    },
  });
  assert.equal(result, "# Getting around review");
  assert.equal(responses.length, 0);
});
