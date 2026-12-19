// Runs (policy, seed) pairs of a game's adapter on worker threads, for ladder.mjs. Each worker loads
// its own copy of the adapter. A game's own tools use parallelMap in parallel.cjs.
import { createRequire } from "node:module";
import { workerData } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import { loadAdapter, runOne } from "./game.mjs";

const { dispatch, inWorker, parseJobs, serve } = createRequire(import.meta.url)("./parallel.cjs");
const self = fileURLToPath(import.meta.url);
export { parseJobs };

// tasks: [{ name, seed }]; options as for runOne. onResult(index, run) is called as each one finishes.
export const runPool = (gameDir, tasks, options, jobs, onResult) => dispatch(self, { gameDir, options }, tasks, jobs, onResult);

if (inWorker() && workerData.data && workerData.data.gameDir) {
  const { gameDir, options } = workerData.data;
  const adapter = loadAdapter(gameDir);
  serve(({ name, seed }) => runOne(adapter, adapter.policies[name].make(seed), seed, options));
}
