import { randomUUID } from "node:crypto";
import { access, mkdir, open, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { chapterMeaningLabel, chapters, chapterStops } from "../content/chapters.ts";
import { cities, languageOrder, suggestions } from "../content/languages.ts";
import { translate } from "../content/ui.ts";
import { normalizePhrase, routeEntries } from "./audio-catalog.mjs";

const audioRoot = new URL("../public/audio/", import.meta.url);
const agentInstructions = new URL("../docs/cowork-review-agent.md", import.meta.url);
const base = "https://chat.sarvamclaw.sarvam.ai";

async function audioInfo(target, phrase, manifest, root) {
  const file = manifest[target]?.[normalizePhrase(phrase)];
  if (!file) return { status: "missing manifest entry" };
  if (!/^[a-f0-9]{12}\.wav$/.test(file)) return { status: "invalid manifest filename" };
  const relative = `${target}/${file}`;
  let handle;
  try {
    handle = await open(new URL(relative, root), "r");
    const header = Buffer.alloc(12);
    await handle.read(header, 0, header.length, 0);
    const { size } = await handle.stat();
    const available = size > 44 && header.toString("ascii", 0, 4) === "RIFF" &&
      header.toString("ascii", 8, 12) === "WAVE";
    return { status: available ? "available" : "invalid WAV file", path: "public/audio/" + relative };
  } catch (error) {
    return {
      status: error.code === "ENOENT" ? "missing file" : "unreadable file",
      path: "public/audio/" + relative,
    };
  } finally {
    await handle?.close();
  }
}

export async function coursePacket({ home, target, chapter }, { manifest, root = audioRoot } = {}) {
  if (!languageOrder.includes(home) || !suggestions[home].includes(target))
    throw new Error("Choose a supported home-to-target route.");
  if (!Object.hasOwn(chapters, chapter)) throw new Error("Choose a valid chapter name.");
  manifest ??= JSON.parse(await readFile(new URL("../content/audio.json", import.meta.url), "utf8"));
  const city = cities[target];
  const selected = [];
  if (chapter === "Getting around") {
    for (const [index, phrase] of routeEntries(target).entries()) {
      const fill = (text) => text.replaceAll("{place}", city.place);
      const bridge = phrase.bridge?.[home]?.en ?? phrase.bridge?.en;
      const item = {
        id: `ride-${index + 1}`,
        phrase: phrase.native,
        romanization: phrase.roman,
        meaning: fill(phrase.meaning.en),
        ...(phrase.meaning[home] ? { homeMeaning: fill(phrase.meaning[home]) } : {}),
        ...(bridge ? { note: fill(bridge) } : {}),
      };
      selected.push(item);
      if (phrase.native.includes(city.script)) {
        selected.push({
          id: item.id + "-solo",
          phrase: phrase.native.replaceAll(city.script, city.replacement),
          romanization: phrase.roman.replaceAll(city.place, city.rematch),
          meaning: item.meaning.replaceAll(city.place, city.rematch),
        });
      }
    }
  }

  for (const [index, entry] of chapterStops(target, chapter).entries()) {
    const id = `chapter-${index + 1}`;
    selected.push({
      id,
      topic: entry.category,
      phrase: entry.phrase,
      romanization: entry.roman,
      meaning: entry.meaning?.en ?? chapterMeaningLabel(entry.category),
      homeMeaning: entry.meaning?.[home] ?? translate(home, chapterMeaningLabel(entry.category)),
      note: entry.note.en,
      ...(entry.source ? { source: entry.source } : {}),
    });
    if (entry.reply) selected.push({
      id: id + "-reply",
      topic: entry.category,
      phrase: entry.reply,
      ...(entry.replyRoman ? { romanization: entry.replyRoman } : {}),
      respondsTo: id,
    });
  }
  const entries = await Promise.all(selected.map(async (entry) => ({
    ...entry,
    audio: await audioInfo(target, entry.phrase, manifest, root),
  })));
  const inventory = entries.reduce((counts, entry) => {
    counts[entry.audio.status] = (counts[entry.audio.status] ?? 0) + 1;
    return counts;
  }, {});
  return {
    schemaVersion: 1,
    route: { home: cities[home].name, target: city.name, city: city.city, homeCode: home, targetCode: target },
    chapter,
    inventory,
    entries,
  };
}

export async function runCourseReview({ key, agent, packet, wait = sleep, transport = fetch }) {
  if (!key?.trim()) throw new Error("Set SARVAM_API_KEY before running a Cowork review.");
  if (!/^[\w-]{1,160}$/.test(agent)) throw new Error("Provide a valid Cowork agent ID.");

  async function request(path, body) {
    const response = await transport(base + path, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: "Bearer " + key.trim(),
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`Cowork request failed (HTTP ${response.status}). Verify the key has access to the agent.`);
    return response.json();
  }

  // Cowork agents use a regular chat session without a managed-agent version.
  const { id } = await request("/v1/conversations", { agentId: agent });
  if (typeof id !== "string" || !id) throw new Error("Cowork returned no session ID.");
  const instructions = await readFile(agentInstructions, "utf8");
  const { responseId } = await request("/v1/responses", {
    id,
    stream: false,
    message: {
      id: randomUUID(),
      role: "user",
      parts: [{ type: "text", text: instructions + "\n\nCourse packet:\n" + JSON.stringify(packet) }],
    },
  });
  if (typeof responseId !== "string" || !responseId) throw new Error("Cowork returned no response ID.");
  const turn = `/v1/conversations/${encodeURIComponent(id)}/responses/${encodeURIComponent(responseId)}`;

  for (let attempt = 0; attempt < 60; attempt++) {
    const { status } = await request(turn + "/status");
    if (status === "completed") {
      const { output } = await request(turn);
      const report = output?.filter(item => item.role === "assistant")
        .flatMap(item => item.parts ?? [])
        .filter(part => part.type === "text" && typeof part.text === "string")
        .map(part => part.text).join("\n").trim();
      if (!report) throw new Error("Cowork completed without a text review sheet.");
      return report;
    }
    if (!["in_progress", "queued"].includes(status))
      throw new Error(`Cowork review did not complete. Check session ${id} in Cowork.`);
    await wait(2500);
  }
  throw new Error(`Cowork review is still running. Check session ${id} in Cowork.`);
}

async function main() {
  const { values } = parseArgs({ options: {
    home: { type: "string", default: "bn" },
    target: { type: "string", default: "hi" },
    chapter: { type: "string", default: "Getting around" },
    out: { type: "string" },
    agent: { type: "string" },
    help: { type: "boolean" },
  } });
  if (values.help) {
    console.log("review:course [--home bn] [--target hi] [--chapter 'Getting around'] [--out file] [--agent CoworkAgentId]");
    return;
  }
  if (values.out) {
    const exists = await access(values.out).then(() => true, (error) => {
      if (error.code !== "ENOENT") throw error;
      return false;
    });
    if (exists) throw new Error("Choose an output file that does not already exist.");
  }
  const packet = await coursePacket(values);
  const result = values.agent
    ? await runCourseReview({ key: process.env.SARVAM_API_KEY, agent: values.agent, packet })
    : JSON.stringify(packet, null, 2);
  if (values.out) {
    await mkdir(dirname(values.out), { recursive: true });
    await writeFile(values.out, result + "\n", { flag: "wx" });
    console.log(`Saved ${values.out}`);
  } else {
    console.log(result);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
