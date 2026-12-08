#!/usr/bin/env node
// Draws reference cores for an open-ended feature-track assignment (AGENTS.md, "Tracks").
//
//   node tools/pick-references.mjs [--kinds play,sensation] [--file references.csv] [--json]
//
// By default one play core and one sensation core are drawn from references.csv. Each line
// printed gives the core, the pleasure it is known for, where to study it, and how an agent can
// verify it. The study column names genres and games to research, not games to copy: take
// mechanics and techniques only.
//
// verify is the least an agent needs to tell whether the core works (AGENTS.md, "Scale and
// verification"): numbers (figures from the rules), frames (still captures), motion (moving play
// or handling feel), audio (hearing and latency), hours (pleasure that emerges over long play or
// from an autonomous world). motion, audio and hours call for a feel probe handed to the person.

import { readFile } from "node:fs/promises";
import { randomInt } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
let kinds = ["play", "sensation"];
let file = resolve(root, "references.csv");
let format = "text";

for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--kinds") {
    kinds = String(args[++i] ?? "").split(",").map((k) => k.trim()).filter(Boolean);
  } else if (args[i] === "--file") {
    file = resolve(args[++i]);
  } else if (args[i] === "--json") {
    format = "json";
  } else if (args[i] === "--help" || args[i] === "-h") {
    console.log("Usage: node tools/pick-references.mjs [--kinds play,sensation] [--file references.csv] [--json]");
    process.exit(0);
  } else {
    console.error(`Unknown argument: ${args[i]}`);
    process.exit(2);
  }
}

if (!kinds.length) {
  console.error("--kinds needs at least one kind");
  process.exit(2);
}

const lines = (await readFile(file, "utf8")).split(/\r?\n/u).filter((l) => l.trim());
const header = lines.shift().split(",").map((h) => h.trim());
const want = ["kind", "core", "pleasure", "study", "verify"];
const verifies = ["numbers", "frames", "motion", "audio", "hours"];
if (want.some((h, i) => header[i] !== h)) {
  console.error(`${file}: the header must be ${want.join(",")}`);
  process.exit(2);
}
const rows = lines.map((line, n) => {
  const cells = line.split(",").map((c) => c.trim());
  if (cells.length !== want.length || cells.some((c) => !c)) {
    console.error(`${file}: line ${n + 2} must have ${want.length} non-empty fields without commas inside them`);
    process.exit(2);
  }
  if (cells[3].split(";").filter((x) => x.trim()).length < 2) {
    console.error(`${file}: line ${n + 2}: study must name at least two sources, separated by ";" (a row is a pleasure, not one game's system)`);
    process.exit(2);
  }
  if (!verifies.includes(cells[4])) {
    console.error(`${file}: line ${n + 2}: verify must be one of ${verifies.join(", ")}`);
    process.exit(2);
  }
  return Object.fromEntries(want.map((h, i) => [h, cells[i]]));
});

// One draw per requested kind, without replacement within a kind.
const pools = new Map();
for (const r of rows) pools.set(r.kind, [...(pools.get(r.kind) || []), r]);
const picked = [];
for (const kind of kinds) {
  const pool = pools.get(kind) || [];
  const left = pool.filter((r) => !picked.includes(r));
  if (!left.length) {
    console.error(`${file}: no ${kind} core left to draw (known kinds: ${[...pools.keys()].join(", ")})`);
    process.exit(2);
  }
  picked.push(left[randomInt(left.length)]);
}

if (format === "json") console.log(JSON.stringify(picked));
else {
  for (const r of picked) console.log(`${r.kind}: ${r.core}\n  pleasure: ${r.pleasure}\n  study: ${r.study}\n  verify: ${r.verify}`);
  const probe = picked.filter((r) => ["motion", "audio", "hours"].includes(r.verify));
  if (probe.length) console.log(`feel probe required (${probe.map((r) => r.verify).join(", ")}): AGENTS.md, "Scale and verification"`);
}
