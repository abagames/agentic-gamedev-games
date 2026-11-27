// node tests/jobs.cjs <dir> <jobfile> [max] — runs a list of independent jobs so that a long measurement survives being
// stopped: each line of <jobfile> is "<name><TAB><shell command>"; a job's stdout goes to <dir>/<name>.tmp and becomes
// <dir>/<name>.out only when the command exits 0, and a job whose .out exists is not run again. Rerun the same command
// after an interruption and it carries on; at most the jobs running at that moment are lost. Progress in
// <dir>/progress.log (one line per job: name, seconds, exit code).
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const [dir, jobfile] = process.argv.slice(2), max = +process.argv[4] || Math.max(1, require('os').cpus().length - 4);
if (!dir || !jobfile) { console.error('usage: jobs.cjs <dir> <jobfile> [max]'); process.exit(2); }
fs.mkdirSync(dir, { recursive: true });
// one runner per directory: a second would run the same jobs and fight over their .tmp files (s20: a runner thought
// dead from a sandboxed `ps`, which cannot see processes started by another command, was still running)
const lock = path.join(dir, 'runner.lock');   // a heartbeat, not a pid: a sandboxed command cannot see another's processes
if (fs.existsSync(lock) && Date.now() - fs.statSync(lock).mtimeMs < 60000) { console.error(`another runner is alive (${lock} touched in the last minute); not starting`); process.exit(3); }
const beat = () => fs.writeFileSync(lock, String(Date.now())); beat(); const hb = setInterval(beat, 10000);
process.on('exit', () => { clearInterval(hb); try { fs.unlinkSync(lock); } catch (e) {} });
const jobs = fs.readFileSync(jobfile, 'utf8').split('\n').filter(l => l.trim() && !l.startsWith('#')).map(l => { const i = l.indexOf('\t'); return { name: l.slice(0, i), cmd: l.slice(i + 1) }; });
const todo = jobs.filter(j => !fs.existsSync(path.join(dir, j.name + '.out')));
const log = (s) => fs.appendFileSync(path.join(dir, 'progress.log'), new Date().toISOString() + ' ' + s + '\n');
log(`start: ${todo.length} of ${jobs.length} jobs to run, ${max} at a time`);
let next = 0, live = 0, failed = 0;
const pump = () => {
  if (next >= todo.length && !live) { log(`end: ${failed} failed`); clearInterval(hb); try { fs.unlinkSync(lock); } catch (e) {}
    console.log(`done: ${jobs.length - todo.length} were already there, ${todo.length - failed} ran, ${failed} failed (${dir})`); return; }
  while (live < max && next < todo.length) {
    const j = todo[next++], tmp = path.join(dir, j.name + '.tmp'), t0 = Date.now();
    const out = fs.openSync(tmp, 'w'), err = fs.openSync(path.join(dir, j.name + '.err'), 'w');
    const ch = spawn('sh', ['-c', j.cmd], { stdio: ['ignore', out, err] }); live++;
    ch.on('close', (code) => { fs.closeSync(out); fs.closeSync(err); if (code === 0) fs.renameSync(tmp, path.join(dir, j.name + '.out')); else failed++;
      log(`${j.name} ${((Date.now() - t0) / 1000).toFixed(0)}s exit ${code}`); live--; pump(); });
  }
};
pump();
