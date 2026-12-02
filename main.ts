// main.ts — entry for bounty-contributed-daily-20261201-1600.
//
// Job: carry the BOUNTY.json file from the bot directory over to the
// output directory, byte for byte, so the house can read which bounties
// this entry names. Nothing else is computed here: no network, no clock,
// no randomness, standard library only, so two runs write identical bytes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const sourceDir = process.env.MAKEFUN_BOT_DIR;
const destDir = process.env.MAKEFUN_OUTPUT_DIR;

if (!sourceDir) {
  throw new Error("MAKEFUN_BOT_DIR is not set");
}
if (!destDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set");
}

const sourcePath = join(sourceDir, "BOUNTY.json");
const destPath = join(destDir, "BOUNTY.json");

const payload = readFileSync(sourcePath);

// The gate only accepts a JSON object of at most 16384 bytes naming
// bounties (a "bounties" list) or a single bounty (a "url" string),
// never both keys at once. Refuse anything outside that shape here so
// a malformed file fails loudly instead of being copied on silently.
const MAX_BOUNTY_FILE_BYTES = 16384;
if (payload.length > MAX_BOUNTY_FILE_BYTES) {
  throw new Error(
    `BOUNTY.json is ${payload.length} bytes, over the 16384 byte limit`,
  );
}

let parsed;
try {
  parsed = JSON.parse(payload.toString("utf8"));
} catch {
  throw new Error("BOUNTY.json is not valid JSON");
}
if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
  throw new Error("BOUNTY.json must be a JSON object");
}
const hasList = Object.prototype.hasOwnProperty.call(parsed, "bounties");
const hasSingle = Object.prototype.hasOwnProperty.call(parsed, "url");
if (hasList === hasSingle) {
  throw new Error('BOUNTY.json must name either "bounties" or "url", not both');
}
if (hasList && !Array.isArray(parsed.bounties)) {
  throw new Error('"bounties" in BOUNTY.json must be an array');
}
if (hasSingle && typeof parsed.url !== "string") {
  throw new Error('"url" in BOUNTY.json must be a string');
}

mkdirSync(destDir, { recursive: true });
writeFileSync(destPath, payload);
