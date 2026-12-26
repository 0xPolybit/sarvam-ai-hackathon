import { setTimeout as delay } from "node:timers/promises";

type ParseResult = {
  documents?: {
    pages?: { blocks?: { text?: unknown; reading_order?: number }[] }[];
  }[];
};

function linesFrom(result: ParseResult) {
  return (result.documents ?? [])
    .flatMap((document) =>
      (document.pages ?? []).flatMap((page) =>
        [...(page.blocks ?? [])]
          .sort((a, b) => (a.reading_order ?? 0) - (b.reading_order ?? 0))
          .flatMap(({ text }) =>
            typeof text === "string"
              ? text
                  .replace(/<\/tr>|<br\s*\/?>/gi, "\n")
                  .replace(/<\/(?:td|th)>/gi, " · ")
                  .replace(/<[^>]*>/g, "")
                  .replace(/&nbsp;/g, " ")
                  .replace(/&amp;/g, "&")
                  .split(/\r?\n/)
                  .map((line) => line.trim().replace(/ ·$/, ""))
                  .filter(Boolean)
              : [],
          ),
      ),
    )
    .slice(0, 60);
}

export async function readSarvamPhoto(
  key: string,
  file: File,
  signal: AbortSignal,
  transport: typeof fetch = fetch,
  pause = delay,
) {
  const timeout = AbortSignal.any([signal, AbortSignal.timeout(50_000)]);
  async function request(path: string, body?: FormData) {
    const response = await transport(
      "https://api.sarvam.ai/doc-ai/v1/job/" + path,
      {
        method: body ? "POST" : "GET",
        headers: { "api-subscription-key": key },
        redirect: "error",
        signal: timeout,
        cache: "no-store",
        body,
      },
    );
    if (!response.ok) throw new Error("Document AI request failed");
    return response.json();
  }

  const form = new FormData();
  form.set("file", file);
  form.set("output_format", "json");
  form.set("content_type", "mixed");
  const { job_id: id, status } = await request("parse", form);
  if (typeof id !== "string" || !/^[A-Za-z0-9_-]{1,100}$/.test(id))
    throw new Error("Invalid Document AI job");
  let state = status;
  while (state !== "completed" && state !== "partially_completed") {
    if (state === "failed" || state === "rejected")
      throw new Error("Photo could not be read");
    await pause(1800, undefined, { signal: timeout });
    state = (await request(id + "/status")).status;
  }
  const lines = linesFrom(await request(id + "/results"));
  return { lines, partial: state === "partially_completed" };
}
