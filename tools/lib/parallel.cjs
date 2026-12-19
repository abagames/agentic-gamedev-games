// Spreads independent jobs (a seed, or { seed, variant, ... }) over worker threads.
//
// For a game's own measuring tool:
//
//   const { parallelMap } = require('../../../tools/lib/parallel.cjs');
//   parallelMap(__filename, seeds, (seed) => ({ ...figures of one run... })).then((results) => {
//     // results are in the order of the jobs, whatever order they finished in: add up and print here
//   });
//
// Each worker runs the tool's file again from the top to get the function, so print and write files
// only inside `then`, and call parallelMap once per tool (put variants in the jobs). A job and its
// result are copied between threads: plain data only. Nothing may carry over from one job to the next.
// JOBS=<n> in the environment, or { jobs: n }, sets the number of workers; 1 runs in this process.
const { availableParallelism } = require('node:os');
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');

const DEFAULT_JOBS = Math.min(6, availableParallelism());

function parseJobs(value) {
  if (value === undefined || value === '') return DEFAULT_JOBS;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) throw new Error(`jobs must be a whole number of 1 or more (got "${value}")`);
  return n;
}

// Starts workers on `file`, which must call serve(fn) there; onResult(index, result) as each job
// finishes. Rejects on the first error.
function dispatch(file, data, items, jobs, onResult) {
  return new Promise((resolve, reject) => {
    const workers = [];
    let next = 0;
    let left = items.length;
    let settled = false;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      Promise.all(workers.map((w) => w.terminate())).then(() => (error ? reject(error) : resolve()));
    };
    if (!left) return finish();
    const feed = (w) => {
      if (next < items.length) { w.postMessage({ index: next, item: items[next] }); next++; }
    };
    for (let i = 0; i < Math.min(jobs, items.length); i++) {
      const w = new Worker(file, { workerData: { parallel: true, data }, argv: process.argv.slice(2) });
      workers.push(w);
      w.on('message', ({ index, result }) => {
        if (settled) return;
        try { onResult(index, result); } catch (e) { return finish(e); }
        if (--left === 0) finish();
        else feed(w);
      });
      w.on('error', finish);
      w.on('exit', (code) => finish(new Error(`a worker stopped early (exit ${code})`)));
      feed(w);
    }
  });
}

const inWorker = () => !isMainThread && !!workerData && workerData.parallel === true;
const serve = (fn) => parentPort.on('message', async ({ index, item }) => {
  parentPort.postMessage({ index, result: await fn(item) });
});

let called = false;
function parallelMap(file, items, fn, options = {}) {
  if (inWorker()) { serve(fn); return new Promise(() => {}); } // only the main thread goes on to `then`
  if (called) return Promise.reject(new Error('parallelMap: call it once per tool; put the variants in the jobs'));
  called = true;
  return (async () => {
    const jobs = parseJobs(options.jobs === undefined ? process.env.JOBS : options.jobs);
    const results = new Array(items.length);
    if (jobs === 1) for (let i = 0; i < items.length; i++) results[i] = await fn(items[i]);
    else await dispatch(file, null, items, jobs, (index, result) => { results[index] = result; });
    return results;
  })();
}

module.exports = { DEFAULT_JOBS, parseJobs, dispatch, serve, inWorker, parallelMap };
