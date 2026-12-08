#!/usr/bin/env node
// Checks that a game slice carries the records AGENTS.md asks for before a completion
// report is written. It checks that things exist, not that the game is good.
//
//   node tools/check-done.mjs <game-dir> [--stage slice|finished] [--track arcade|feature] [--snapshots dir]
//
// --stage slice (default): the first playable version, before the user decides to finish it.
// --stage finished: after the refinement loop; also needs the revision log.
// --track feature: also needs PITCHES.md, DESIGN.md and CRITIQUE.md, and when finished HANDOFF.md and
// CONTENT_AUTHORING.md (AGENTS.md, "Tracks").
//
// MISSING items fail the check. ABSENT items are optional evidence: say in the README why
// each is absent, or produce it.
//
// The newest snapshot is the build handed over for play. It must carry the review kit, and at
// level replay its rules must not call engine-dependent Math in step.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadAdapter, parseArgs } from "./lib/game.mjs";
import { engineMathInRules, kitStatus } from "./lib/review-kit.mjs";

const args = parseArgs(process.argv.slice(2));
const gameDir = args._[0];
const stage = args.stage || "slice";
const track = args.track || "arcade";
if (!gameDir || !["slice", "finished"].includes(stage) || !["arcade", "feature"].includes(track)) {
  console.error("usage: check-done.mjs <game-dir> [--stage slice|finished] [--track arcade|feature] [--snapshots dir]");
  process.exit(2);
}
const dir = path.resolve(gameDir);
const slug = path.basename(dir);
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const snapshots = path.resolve(args.snapshots || path.join(repo, "tmp", "snapshots"), slug);
const read = (f) => (existsSync(path.join(dir, f)) ? readFileSync(path.join(dir, f), "utf8") : null);

const missing = [];
const absent = [];
const ok = [];
const need = (cond, label) => (cond ? ok : missing).push(label);
const want = (cond, label) => (cond ? ok : absent).push(label);

need(existsSync(path.join(dir, "index.html")), "index.html");

// Contents are not checked by keyword: these files may be written in any language and
// under any headings. Existence is checked here; the reminders at the end list the rest.
const readme = read("README.md");
need(readme !== null && readme.trim().length > 0, "README.md");

// The revision log belongs to finishing; a slice has no revisions yet.
const history = read("REVISION_HISTORY.md");
if (stage === "finished") need(history !== null && history.trim().length > 0, "REVISION_HISTORY.md");

// The feature track's documents (templates/feature/).
const filled = (f) => { const t = read(f); return t !== null && t.trim().length > 0; };
if (track === "feature") {
  need(filled("PITCHES.md"), "PITCHES.md with the person's choice (templates/feature/PITCHES.md)");
  need(filled("DESIGN.md"), "DESIGN.md (templates/feature/DESIGN.md)");
  need(filled("CRITIQUE.md"), "CRITIQUE.md with at least one critique round (AGENTS.md, \"Self-critique\")");
  if (stage === "finished") {
    need(filled("HANDOFF.md"), "HANDOFF.md (templates/feature/HANDOFF.md)");
    need(filled("CONTENT_AUTHORING.md"), "CONTENT_AUTHORING.md (templates/feature/CONTENT_AUTHORING.md)");
  }
}

const snaps = existsSync(snapshots) ? readdirSync(snapshots).filter((n) => /^\d+-/.test(n)) : [];
need(snaps.length > 0, `a snapshot of the first playable build under ${path.relative(repo, snapshots)}`);

// Optional evidence. AGENTS.md does not prescribe how a game is tested or measured.
const pkg = read("package.json");
const hasTests = (pkg !== null && /"test"\s*:/.test(pkg)) || existsSync(path.join(dir, "tests")) || existsSync(path.join(dir, "test"));
want(hasTests, "a test entry point (a package.json test script, or a tests/ directory)");
want(existsSync(path.join(dir, "tests", "adapter.cjs")), "tests/adapter.cjs (simulated players through tools/ladder.mjs)");
const ladder = path.join(dir, "reports", "ladder.json");
if (existsSync(ladder)) {
  const newest = ["core.js", "bots.js", "main.js"]
    .map((f) => path.join(dir, f))
    .filter(existsSync)
    .reduce((t, f) => Math.max(t, statSync(f).mtimeMs), 0);
  want(statSync(ladder).mtimeMs >= newest, "reports/ladder.json newer than the game's source");
} else want(false, "reports/ladder.json");
want(existsSync(path.join(dir, "evidence", "shots", "frames.json")), "evidence/shots/frames.json (tools/shots.mjs)");
want(readme !== null && /RUN v1/.test(readme + (read("main.js") || "") + (read("core.js") || "")), "end-of-run summary line (RUN v1 ...)");

// The newest snapshot, the build handed over for play, carries the review kit.
let handed = null;
const latest = [...snaps].sort().at(-1);
if (latest) {
  const snapDir = path.join(snapshots, latest);
  const kit = kitStatus(snapDir);
  need(kit.present, `the review kit in the newest snapshot ${latest} (tools/review-kit.mjs)${kit.problems.length ? `: ${kit.problems.join("; ")}` : ""}`);
  if (kit.present) {
    handed = `${latest}: ${kit.level || "(not declared)"}`;
    if (kit.level === "replay" && existsSync(path.join(snapDir, "tests", "adapter.cjs"))) {
      const used = Object.keys(engineMathInRules(loadAdapter(snapDir), { seeds: [1], maxTicks: 1800 }));
      need(!used.length, `rules of ${latest} free of engine-dependent Math in step (they call ${used.map((f) => `Math.${f}`).join(", ")}; see tools/README.md, "Review kit")`);
    }
  }
}

console.log(`checked ${slug} as ${stage}${track === "feature" ? " (feature track)" : ""}: ${ok.length} present`);
const kit = kitStatus(dir);
console.log(`REVIEW  working copy: kit ${kit.present ? `PRESENT at level ${kit.level || "(not declared)"}${kit.current ? "" : "; the copy differs from tools/review/review.js"}` : "ABSENT"}`);
if (handed) console.log(`REVIEW  newest snapshot: ${handed}`);
for (const m of missing) console.log(`MISSING ${m}`);
for (const a of absent) console.log(`ABSENT  ${a}`);
console.log(missing.length ? `${missing.length} missing, ${absent.length} absent` : `nothing missing; ${absent.length} optional item(s) absent`);
console.log("REMIND  read these yourself; the tool does not check wording:");
console.log("REMIND  README covers every item in AGENTS.md's README list, and explains each ABSENT item above");
if (stage === "finished") {
  console.log("REMIND  REVISION_HISTORY states the intent, what was not adopted, what was never measured, and whether difficulty is calibrated (and on which build)");
} else {
  console.log("REMIND  the completion report lists the structural weaknesses that remain, and does not rate how promising the slice is");
}
if (track === "feature") {
  console.log("REMIND  PITCHES.md records the person's choice; DESIGN.md gives the pillar, the hook and its search, the look, both cores with the sensation's target figures, the content plan and the taste check; the report gives the figures against those targets");
  console.log("REMIND  CRITIQUE.md records a decision on every finding of every round, a structural change tried for each structural finding raised twice, the frames beside the three games' screenshots, and the questions left for the author");
}
process.exit(missing.length ? 1 : 0);
