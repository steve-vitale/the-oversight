// node drive.js root rootId outDir par policies(comma) arm [seedsFrom=confirm]
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const [root, rootId, outDir, par, pols, arm] = [process.argv[2], process.argv[3], process.argv[4], Number(process.argv[5] || 3), (process.argv[6] || 'capable').split(','), process.argv[7] || 'none'];
const seeds = process.argv[8] ? process.argv[8].split(',').map(Number) : JSON.parse(fs.readFileSync(path.join(root, 'scripts/goals.json'), 'utf8')).confirm.seeds;
fs.mkdirSync(outDir, { recursive: true });
const jobs = []; for (const s of seeds) for (const p of pols) jobs.push([p, s]);
let next = 0, done = 0; const t0 = Date.now();
function one([pol, seed]) { return new Promise(res => {
  const out = path.join(outDir, `${pol}-${arm}-${seed}-${process.env.DAYS || 200}${process.env.TAG ? '-' + process.env.TAG : ''}.json`);
  if (fs.existsSync(out)) return res();
  const env = Object.assign({}, process.env, { ROOT: root, ROOT_ID: rootId, SEED: String(seed), POLICY: pol, DAYS: process.env.DAYS || '200', TP_ARM: arm, OUT: out, SIM_LANDING: 'varied', TMP: 'D:/owtmp/w5', TEMP: 'D:/owtmp/w5' });
  const c = spawn(process.execPath, [path.join(__dirname, 'tp.js')], { cwd: root, env, stdio: ['ignore', 'ignore', 'pipe'] });
  let err = ''; c.stderr.on('data', d => { err = (err + d).slice(-4000); });
  c.on('close', code => { done++; if (code !== 0) console.log(pol, seed, 'exit', code, err.split('\n').slice(-4).join(' | ')); if (done % 8 === 0) console.log(done + '/' + jobs.length, Math.round((Date.now() - t0) / 1000) + 's'); res(); });
}); }
(async () => { await Promise.all(Array.from({ length: par }, async () => { while (next < jobs.length) await one(jobs[next++]); })); console.log('drive done', Math.round((Date.now() - t0) / 1000) + 's'); })();
