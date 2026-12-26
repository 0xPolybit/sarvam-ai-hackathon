import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { createSarvamClient } from "../server/sarvam.ts";

const lines = [
  ["Passenger", "Excuse me, are you free?"],
  ["Driver", "Yes, I am. Where would you like to go?"],
  ["Passenger", "To the railway station, please. How much will the ride cost?"],
  ["Driver", "It will be about one hundred rupees. The station is ten minutes away."],
  ["Passenger", "That works for me. Can you drop me at the main entrance?"],
  ["Driver", "Of course. Hop in. I'll drop you near the ticket counter."],
];
const targets = ["hi-IN", "kn-IN"];
const transcriptFile = new URL("../content/conversation-transcripts.json", import.meta.url);
const audioDir = new URL("../public/audio/conversations/auto-to-station/", import.meta.url);

function ffmpeg(...args) {
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", ...args], { stdio: "inherit" });
}

async function run() {
  const [operation, jobToResume] = process.argv.slice(2);
  if (operation !== "--live" && (operation !== "--resume" || !jobToResume)) {
    console.log("Start one paid dubbing job with --live, or download an existing job with --resume <job-id>.");
    return;
  }

  const key = process.env.SARVAM_API_KEY?.trim();
  if (!key) throw Error("Set SARVAM_API_KEY before running the dubbing script.");
  async function request(path, body) {
    const response = await fetch("https://api.sarvam.ai/dubbing/" + path, {
      method: body === undefined ? "GET" : "POST",
      headers: { "api-subscription-key": key, "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: "error",
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) throw Error(`Dubbing request ${path} failed (HTTP ${response.status}).`);
    return (await response.json()).data;
  }

  const folder = await mkdtemp(join(tmpdir(), "parley-dub-"));
  try {
    let jobId = jobToResume;
    if (operation === "--live") {
      execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
      const client = createSarvamClient(key);
      // Alternate two stock voices in a single original dialogue.
      const clips = await Promise.all(lines.map(([role, line]) =>
        client.synthesize(line, "en-IN", role === "Passenger" ? "simran_en_customer" : undefined),
      ));
      const manifest = [];
      for (const [i, clip] of clips.entries()) {
        const name = `line-${i}.wav`;
        await writeFile(join(folder, "clip.wav"), clip);
        ffmpeg("-y", "-i", join(folder, "clip.wav"), "-af", "apad=pad_dur=0.55",
          "-ar", "22050", "-ac", "1", join(folder, name));
        manifest.push(`file '${name}'`);
      }
      await writeFile(join(folder, "concat.txt"), manifest.join("\n"));
      const source = join(folder, "source.wav");
      ffmpeg("-f", "concat", "-safe", "0", "-i", join(folder, "concat.txt"), "-c", "copy", source);
      const created = await request("jobs", {
        job_name: "Parley - Auto to the railway station",
        src_lang: "en-IN",
        target_langs: targets,
        num_speakers: 2,
        voice_cloning: true,
        export_options: ["audio_vocals", "srt"],
      });
      jobId = created?.job_id;
      if (!jobId || typeof created.upload_url !== "string") throw Error("Missing dubbing job ID or upload URL.");
      console.log(`Dubbing job ${jobId}. Use --resume ${jobId} if downloads time out.`);
      const upload = await fetch(created.upload_url, {
        method: "PUT",
        headers: { "content-type": "audio/wav", "x-ms-blob-type": "BlockBlob" },
        body: await readFile(source),
        signal: AbortSignal.timeout(60_000),
      });
      if (!upload.ok) throw Error(`Source upload failed (HTTP ${upload.status}).`);
      await request(`jobs/${encodeURIComponent(jobId)}/start`, {});
    }

    const job = `jobs/${encodeURIComponent(jobId)}`;
    await mkdir(audioDir, { recursive: true });
    const transcript = {};
    const pending = new Set(targets.flatMap(lang => ["audio_vocals", "srt"].map(format => `${lang}/${format}`)));
    for (let poll = 0; poll < 80 && pending.size; poll++) {
      const progress = await request(job + "/live-status");
      if (progress?.status === "failed" || progress?.status === "cancelled") throw Error("Dubbing job failed.");
      const data = await request(job + "/export-status?limit=12");
      for (const entry of data?.exports ?? []) {
        const key = `${entry.target_language}/${entry.export_type}`;
        if (!pending.has(key) || entry.status !== "completed" || !entry.download_url) continue;
        const response = await fetch(entry.download_url, { signal: AbortSignal.timeout(60_000) });
        if (!response.ok) throw Error(`Export download failed (HTTP ${response.status}).`);
        const language = entry.target_language.slice(0, 2);
        if (entry.export_type === "audio_vocals") {
          const decoded = join(folder, language + ".wav");
          await writeFile(decoded, Buffer.from(await response.arrayBuffer()));
          const output = join(folder, language + ".mp3");
          ffmpeg("-y", "-i", decoded, "-ac", "1", "-codec:a", "libmp3lame", "-b:a", "64k", output);
          await writeFile(new URL(language + ".mp3", audioDir), await readFile(output));
        } else {
          transcript[language] = (await response.text()).trim().split(/\r?\n\r?\n/)
            .map(block => block.split(/\r?\n/).slice(2).join(" ").trim()).filter(Boolean);
          if (!transcript[language].length) throw Error(`Empty subtitle export for ${language}.`);
        }
        pending.delete(key);
        console.log(`Saved ${key}.`);
      }
      if (pending.size) await delay(7500);
    }
    if (pending.size) throw Error(`Exports still pending. Resume job ${jobId}.`);
    await writeFile(transcriptFile, JSON.stringify(transcript, null, 2) + "\n");
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
