import assert from "node:assert/strict";
import test from "node:test";
import { readSarvamPhoto } from "../server/document.ts";

test("Document AI uploads once, polls, and reads ordered plain-text blocks", async () => {
  const requests = [];
  const result = await readSarvamPhoto(
    "test-key",
    new File(["photo"], "menu.png", { type: "image/png" }),
    new AbortController().signal,
    async (url, options) => {
      requests.push(url.split("/").at(-1));
      assert.equal(options.headers["api-subscription-key"], "test-key");
      if (url.endsWith("/parse")) {
        assert.equal(options.method, "POST");
        assert.equal(options.body.get("file").name, "menu.png");
        assert.equal(options.body.get("content_type"), "mixed");
        return Response.json({ job_id: "task-1", status: "pending" });
      }
      if (url.endsWith("/status"))
        return Response.json({ status: "partially_completed" });
      return Response.json({
        documents: [
          {
            pages: [
              {
                blocks: [
                  {
                    reading_order: 2,
                    text: "<table><tr><td>ಚಹಾ</td><td>₹20</td></tr></table>",
                  },
                  { reading_order: 1, text: "Menu" },
                ],
              },
            ],
          },
        ],
      });
    },
    async () => {},
  );
  assert.deepEqual(requests, ["parse", "status", "results"]);
  assert.deepEqual(result, { lines: ["Menu", "ಚಹಾ · ₹20"], partial: true });
});

test("Document AI rejects unexpected job identifiers before polling", async () => {
  await assert.rejects(
    readSarvamPhoto(
      "test-key",
      new File(["photo"], "menu.jpg"),
      new AbortController().signal,
      async () =>
        Response.json({ job_id: "https://example.com", status: "pending" }),
    ),
    /Invalid Document AI job/,
  );
});
