// node fuelpanel.js <outBase> <seedLo> <seedHi> <days> <policies,comma> TAG=ROOT...  (3 at once)
const { spawn } = require('child_process'); const fs = require('fs'); const path = require('path');
const [OUTB, LO, HI, DAYS, POLS, ...roots] = process.argv.slice(2);
const jobs = [];
for (const r of roots) { const [tag, ROOT] = r.split('='); const OUT = path.join(OUTB, tag); fs.mkdirSync(OUT, { recursive: true });
  for (const pol of POLS.split(',')) for (let s = +LO; s <= +HI; s++) jobs.push({ ROOT, SEED: s, POLICY: pol, OUT: path.join(OUT, `${pol}-${s}.json`) }); }
let next = 0, done = 0; const N = jobs.length;
function go() { if (next >= N) return; const j = jobs[next++];
  if (fs.existsSync(j.OUT)) { done++; console.log(`${done}/${N} (cached)`); go(); if (done === N) console.log('ALLDONE'); return; }
  const p = spawn(process.execPath, [path.join(__dirname, 'fireprobe.js')], { env: Object.assign({}, process.env, { ROOT: j.ROOT, SEED: String(j.SEED), POLICY: j.POLICY, DAYS: DAYS, OUT: j.OUT }), stdio: ['ignore', 'pipe', 'pipe'] });
  let o = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d);
  p.on('exit', c => { done++; console.log(`${done}/${N} ${c ? 'EXIT ' + c + ' ' + o.slice(-300) : o.trim().split('\n').pop()}`); if (done === N) console.log('ALLDONE'); go(); }); }
for (let i = 0; i < 3; i++) go();
