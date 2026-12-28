import { withinQuota } from "../../../server/quota";
import { spokenNameGreeting } from "../../../content/greetings";
import { appLanguages, type AppLanguage } from "../../../content/ui";
import { apiPassed } from "../../../lib/entry";
import { createSarvamClient, type SpeechLanguage } from "../../../server/sarvam";

export const maxDuration = 30;
let windowStart = 0;
let calls = 0;

const voices: Record<
  AppLanguage,
  { code: SpeechLanguage; speaker: string }
> = {
  en: { code: "en-IN", speaker: "simran_en_customer" },
  hi: { code: "hi-IN", speaker: "simran_hi_conversation" },
  bn: { code: "bn-IN", speaker: "roopa_bn_conversational" },
  mr: { code: "mr-IN", speaker: "ishita_mr_conversational" },
  te: { code: "te-IN", speaker: "kavitha_te_conversation" },
  ta: { code: "ta-IN", speaker: "meenakshi_ta_narration" },
  gu: { code: "gu-IN", speaker: "pooja_gu_conversational" },
  ur: { code: "hi-IN", speaker: "simran_hi_conversation" },
  kn: { code: "kn-IN", speaker: "chaitra_kn_conversation" },
  or: { code: "od-IN", speaker: "subhashree_or_customer" },
  ml: { code: "ml-IN", speaker: "anagha_ml_companion" },
};

export async function POST(request: Request) {
  if (!(await apiPassed(request)))
    return Response.json({ error: "Verification required." }, { status: 403 });
  if (request.headers.get("sec-fetch-site") === "cross-site")
    return Response.json({ error: "Forbidden." }, { status: 403 });
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return Response.json({ error: "Unsupported media type." }, { status: 415 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const { name, language } = (body ?? {}) as {
    name?: unknown;
    language?: unknown;
  };
  if (typeof name !== "string" || !appLanguages.includes(language as AppLanguage))
    return Response.json({ error: "Provide a name and language." }, { status: 400 });

  const clean = name
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 50);
  if (!clean)
    return Response.json({ error: "Provide a name." }, { status: 400 });

  const key = process.env.SARVAM_API_KEY ?? "";
  if (!key.trim())
    return Response.json({ error: "Speech is not configured." }, { status: 503 });
  if (Date.now() - windowStart >= 60_000) {
    windowStart = Date.now();
    calls = 0;
  }
  if (calls >= 20)
    return Response.json({ error: "Too many requests." }, { status: 429 });
  calls++;
  if (!(await withinQuota(request, "playback"))) return Response.json({ error: "daily" }, { status: 429 });

  try {
    const voice = voices[language as AppLanguage];
    const audio = await createSarvamClient(key).synthesize(
      spokenNameGreeting(language as AppLanguage, clean),
      voice.code,
      voice.speaker,
    );
    return new Response(new Uint8Array(audio), {
      status: 200,
      headers: {
        "content-type": "audio/wav",
        "cache-control": "no-store",
      },
    });
  } catch {
    return Response.json({ error: "Speech is unavailable." }, { status: 502 });
  }
}
