#!/usr/bin/env node
/**
 * Sync www/cloud-content.json daily[] into public/dashboard-data.js DAILY_REFLECTIONS.
 *
 * Usage:
 *   node scripts/sync-cloud-to-public.mjs
 *   npm run sync:cloud
 *
 * Rules:
 * - Cloud items with lang "all" or matching a locale expand into trilingual entries when possible.
 * - Existing DAILY_REFLECTIONS are replaced only by cloud daily items when --replace is passed;
 *   by default cloud items are prepended (newest first) and de-duplicated by id.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dir = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dir, "..");
const cloudPath = resolve(root, "www/cloud-content.json");
const dataPath = resolve(root, "public/dashboard-data.js");
const replace = process.argv.includes("--replace");

if (!existsSync(cloudPath)) {
  console.error("Missing", cloudPath);
  process.exit(1);
}
if (!existsSync(dataPath)) {
  console.error("Missing", dataPath);
  process.exit(1);
}

const cloud = JSON.parse(readFileSync(cloudPath, "utf8"));
const daily = Array.isArray(cloud.daily) ? cloud.daily : [];

function pick(obj, lang, fallback = "") {
  if (obj == null) return fallback;
  if (typeof obj === "string") return obj;
  return obj[lang] || obj.en || obj.ro || obj.de || fallback;
}

/** Normalize a cloud daily item into the public dashboard shape */
function normalize(item) {
  const lang = item.lang || "all";
  const id = String(item.id || `cloud-${Date.now()}`);
  const refVal = item.ref || "";
  const titleVal = item.title || "";
  const bodyVal = item.body || "";
  const promptVal = item.prompt || item.verse || "";
  const verseVal = item.verse || "";

  const makeTri = (val) => {
    if (val && typeof val === "object" && (val.en || val.ro || val.de)) {
      return {
        en: val.en || val.ro || val.de || "",
        ro: val.ro || val.en || val.de || "",
        de: val.de || val.en || val.ro || "",
      };
    }
    const s = String(val || "");
    return { en: s, ro: s, de: s };
  };

  const bodyTri = makeTri(bodyVal);
  const verseTri = makeTri(verseVal);
  for (const k of ["en", "ro", "de"]) {
    if (verseTri[k] && !bodyTri[k].includes(verseTri[k])) {
      bodyTri[k] = `${bodyTri[k]}\n\n“${verseTri[k]}”`.trim();
    }
  }

  return {
    id,
    ref: makeTri(refVal),
    title: makeTri(titleVal),
    body: bodyTri,
    prompt: makeTri(promptVal),
    _lang: lang,
    _source: "cloud",
  };
}

const normalized = daily.map(normalize);
const dataSrc = readFileSync(dataPath, "utf8");
const start = dataSrc.indexOf("export const DAILY_REFLECTIONS = [");
const end = dataSrc.indexOf("export const PLANS = [");
if (start < 0 || end < 0) {
  console.error("Could not locate DAILY_REFLECTIONS block in dashboard-data.js");
  process.exit(1);
}

function parseExistingIds(block) {
  const ids = new Set();
  for (const m of block.matchAll(/id:\s*"([^"]+)"/g)) ids.add(m[1]);
  return ids;
}

const existingBlock = dataSrc.slice(start, end);
const existingIds = parseExistingIds(existingBlock);

function emitEntry(n) {
  const esc = (s) =>
    String(s || "")
      .replace(/\\/g, "\\\\")
      .replace(/"/g, '\\"')
      .replace(/\n/g, "\\n");
  return `  {
    id: "${esc(n.id)}",
    ref: { en: "${esc(n.ref.en)}", ro: "${esc(n.ref.ro)}", de: "${esc(n.ref.de)}" },
    title: {
      en: "${esc(n.title.en)}",
      ro: "${esc(n.title.ro)}",
      de: "${esc(n.title.de)}"
    },
    body: {
      en: "${esc(n.body.en)}",
      ro: "${esc(n.body.ro)}",
      de: "${esc(n.body.de)}"
    },
    prompt: {
      en: "${esc(n.prompt.en)}",
      ro: "${esc(n.prompt.ro)}",
      de: "${esc(n.prompt.de)}"
    }
  }`;
}

let newEntries = normalized.filter((n) => replace || !existingIds.has(n.id));
if (!newEntries.length && !replace) {
  console.log("Nothing to sync (all cloud daily ids already present). Use --replace to overwrite.");
  process.exit(0);
}

let block;
if (replace) {
  block =
    "export const DAILY_REFLECTIONS = [\n" +
    normalized.map(emitEntry).join(",\n") +
    "\n];\n\n";
} else {
  // Prepend cloud entries, keep the rest of the existing array body
  const open = "export const DAILY_REFLECTIONS = [";
  const innerStart = existingBlock.indexOf("[") + 1;
  const inner = existingBlock.slice(innerStart).replace(/^\s*/, "").replace(/\];\s*$/, "");
  const prepend = newEntries.map(emitEntry).join(",\n");
  block =
    open +
    "\n" +
    prepend +
    (prepend && inner.trim() ? ",\n" : "") +
    inner.trim() +
    "\n];\n\n";
}

const out = dataSrc.slice(0, start) + block + dataSrc.slice(end);
writeFileSync(dataPath, out);
console.log(
  `Synced ${newEntries.length} cloud daily item(s) → public/dashboard-data.js` +
    (replace ? " (full replace)" : " (prepend)")
);
console.log(`cloud updatedAt: ${cloud.updatedAt || "n/a"}`);
