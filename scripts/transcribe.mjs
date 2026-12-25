import { openAsBlob } from "node:fs";
import { basename } from "node:path";
import { parseArgs } from "node:util";
import { createSarvamClient, speechLanguages } from "../server/sarvam.ts";

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { live: { type: "boolean" } },
  });
  const [path, code] = positionals;
  const language = speechLanguages.find((item) => item === code);
  if (positionals.length !== 2 || !language) {
    throw new Error(
      `Usage: npm run sarvam:transcribe -- <audio file> <${speechLanguages.join("|")}> [--live]`,
    );
  }

  if (!values.live) {
    console.log(
      `Dry run: one Saaras v4 transcription for ${language}. No request sent.`,
    );
  } else {
    const client = createSarvamClient(process.env.SARVAM_API_KEY ?? "");
    const clip = await openAsBlob(path);
    const transcript = await client.transcribe(
      new File([clip], basename(path)),
      language,
    );
    console.log(JSON.stringify({ language, transcript }));
  }
} catch (error) {
  console.error(
    error instanceof Error ? error.message : "Transcription failed.",
  );
  process.exitCode = 1;
}
