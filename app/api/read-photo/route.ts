import { withinQuota } from "../../../server/quota";
import { apiPassed } from "../../../lib/entry";
import { maxPhotoBytes, photoTypes } from "../../../lib/readPhoto";
import { readSarvamPhoto } from "../../../server/document";

export const maxDuration = 60;
let windowStart = 0;
let jobs = 0;

export async function POST(request: Request) {
  const error = (status: number) => Response.json({ error: true }, { status });
  if (!(await apiPassed(request))) return error(403);
  if (request.headers.get("sec-fetch-site") === "cross-site") return error(403);
  const type = request.headers.get("content-type");
  if (type !== photoTypes[0] && type !== photoTypes[1]) return error(415);
  if (Number(request.headers.get("content-length")) > maxPhotoBytes)
    return error(413);
  const key = process.env.SARVAM_API_KEY?.trim();
  if (!key) return error(503);
  const reader = request.body?.getReader();
  if (!reader) return error(400);

  try {
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxPhotoBytes) {
        await reader.cancel();
        return error(413);
      }
      chunks.push(value);
    }
    const data = new Uint8Array(Buffer.concat(chunks));
    const signature =
      type === "image/png"
        ? [137, 80, 78, 71, 13, 10, 26, 10]
        : [255, 216, 255];
    if (!signature.every((byte, index) => data[index] === byte))
      return error(415);
    if (Date.now() - windowStart >= 60_000) {
      windowStart = Date.now();
      jobs = 0;
    }
    if (jobs >= 10) return error(429);
    jobs++;
    if (!(await withinQuota(request, "photo"))) return Response.json({ error: "daily" }, { status: 429 });
    const result = await readSarvamPhoto(
      key,
      new File([data], type === "image/png" ? "photo.png" : "photo.jpg", {
        type,
      }),
      request.signal,
    );
    return Response.json(result, { headers: { "cache-control": "no-store" } });
  } catch (cause) {
    return error(
      cause instanceof Error && cause.name === "TimeoutError" ? 504 : 502,
    );
  }
}
