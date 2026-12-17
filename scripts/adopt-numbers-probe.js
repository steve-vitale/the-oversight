#!/usr/bin/env node
// adopt-numbers-probe.js: the measures behind the adoption numbers
// (migration.json scatter: givingMean, generousAt, hungryDays, wellFedDays,
// bringDays, skillLevel; coordinator 2026-12-16: "set the adoption numbers
// by simulation", on non-goal seeds). Adoption goes through people
// (coordinator decision 2026-12-16): the receiving haven's temperament,
// trust and spare food decide; a hungry haven takes you in if you bring food
// or a skill it lacks. So the numbers should say what is true of the havens
// and parties the game makes:
//   - giving: every neighbour's character (minds.js vaCharacter), as met;
//   - food: every neighbour's days of food, day by day, and whether it
//     starves (a far-sim day ending with an empty pot) in the days after;
//     the far sim (catchUpSim) is run on every neighbour each day to watch
//     it, which draws the shared RNG in a different order than play does:
//     this probe measures neighbours, not the home run;
//   - parties: on days 15..75, the party a rout would make (the bearer and
//     scatterCompanions()), their best level in the tracks a haven of the
//     land lacks (combat, craft, social, strange), the food they could carry
//     (scatter.carryKcal each) and the bearer's pack.
// Child: SEED, DAYS (90), POLICY (capable), OUT. Panel:
//   node scripts/adopt-numbers-probe.js --panel --from 61001 --n 16 --par 2 --raw <dir> [--out summary.json]
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

async function child({ seed, days, policyName }) {
  const { loadGame, setupGame, quietLog, runDays } = require('./sim-harness.js');
  const pmod = require(path.join(__dirname, 'policies', policyName + '.js'));
  const policy = pmod[policyName] || pmod;
  const { Game: G } = await loadGame({ seed, fullTelemetry: false });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const giving = {}, food = {}, parties = [];
  const LACKED = ['combat', 'craft', 'social', 'strange'];
  const endDay = G.endDay;
  G.endDay = function () {
    const r = endDay.apply(this, arguments);
    try {
      const day = (G.state.scholar || {}).day || 0;
      for (const ov of (G.state.otherVillages || [])) {
        if (!ov || ov.extinct || !(ov.population > 0)) continue;
        try { G.catchUpSim(ov); } catch (e) { console.warn('[adopt-numbers] catch up', e && e.message); continue; }
        if (giving[ov.id] == null) { try { const ch = G.vaCharacter(ov); giving[ov.id] = ch ? ch.giving : null; } catch (e) { console.warn('[adopt-numbers] character', e && e.message); } }
        const f = food[ov.id] = food[ov.id] || [];
        const pop = Math.max(1, ov.population | 0);
        f.push([day, +((Math.max(0, ov.pantryKcal || 0)) / (pop * 2000)).toFixed(3), (ov.pantryKcal || 0) <= 0 ? 1 : 0, ov.famine ? 1 : 0, pop]);
      }
      if (day % 15 === 0 && !(G.scatterActive && G.scatterActive())) {
        const v = G.state.village || {};
        const comp = G.scatterCompanions ? G.scatterCompanions() : [];
        const members = [G.villagerId].concat(comp);
        const best = members.map(id => {
          let b = 0;
          for (const tr of LACKED) {
            let lvl = 0;
            if (id === G.villagerId) { const row = (G.trackSummary ? G.trackSummary() : []).find(x => x && x.track === tr); lvl = row ? row.level : 0; }
            else lvl = G.villagerTrackLevel((((v.npcXp || {})[id]) || {})[tr] || 0);
            b = Math.max(b, lvl);
          }
          return b;
        });
        let pantry = 0, pack = 0;
        try { pantry = Math.round(G.pantryKcalLive(v)); } catch (e) { console.warn('[adopt-numbers] pantry', e && e.message); }
        try { pack = Math.round(G.playerPackKcal()); } catch (e) { console.warn('[adopt-numbers] pack', e && e.message); }
        parties.push({ day, size: members.length, best, pantry, pack });
      }
    } catch (e) { console.warn('[adopt-numbers] day', e && e.message); }
    return r;
  };
  await quietLog(() => runDays(G, policy, { days }));
  return { seed, day: (G.state.scholar || {}).day, over: !!G.over, giving, food, parties };
}

function pct(xs, p) { const s = xs.slice().sort((a, b) => a - b); if (!s.length) return null; const i = (s.length - 1) * p; const lo = Math.floor(i), hi = Math.ceil(i); return +(s[lo] + (s[hi] - s[lo]) * (i - lo)).toFixed(3); }

function summarise(raw, from, n) {
  const giving = [], rows = [], parties = [];
  for (let s = from; s < from + n; s++) {
    const f = path.join(raw, `a-${s}.json`);
    if (!fs.existsSync(f)) continue;
    const r = JSON.parse(fs.readFileSync(f, 'utf8'));
    for (const k in r.giving) if (typeof r.giving[k] === 'number') giving.push(r.giving[k]);
    for (const k in r.food) {
      const f2 = r.food[k];
      for (let i = 0; i < f2.length; i++) {
        const [day, d, empty, famine] = f2[i];
        const within = h => { for (let j = i + 1; j < f2.length && f2[j][0] <= day + h; j++) if (f2[j][2]) return 1; return 0; };
        const seen = h => f2.length && f2[f2.length - 1][0] >= day + h;
        rows.push({ d, empty, famine, s7: seen(7) ? within(7) : null, s30: seen(30) ? within(30) : null });
      }
    }
    for (const p of r.parties) parties.push(p);
  }
  // starving within 7 / 30 days, by days of food in quarter-day bands
  const bands = {};
  for (const x of rows) {
    const b = Math.min(4, Math.floor(x.d * 4) / 4).toFixed(2);
    const B = bands[b] = bands[b] || { n: 0, empty: 0, n7: 0, s7: 0, n30: 0, s30: 0 };
    B.n++; B.empty += x.empty;
    if (x.s7 != null) { B.n7++; B.s7 += x.s7; }
    if (x.s30 != null) { B.n30++; B.s30 += x.s30; }
  }
  const byDays = Object.fromEntries(Object.keys(bands).sort((a, b) => a - b).map(b => { const B = bands[b]; return [b, { samples: B.n, starve7: B.n7 ? +(B.s7 / B.n7).toFixed(3) : null, starve30: B.n30 ? +(B.s30 / B.n30).toFixed(3) : null }]; }));
  const partyByDay = {};
  for (const p of parties) {
    const P = partyByDay[p.day] = partyByDay[p.day] || { n: 0, best: [], carry: [], pack: [] };
    P.n++; P.best.push(Math.max(...p.best)); P.carry.push(Math.min(p.pantry, 1200 * p.size)); P.pack.push(p.pack);
  }
  return {
    giving: { n: giving.length, mean: giving.length ? +(giving.reduce((a, b) => a + b, 0) / giving.length).toFixed(3) : null, p25: pct(giving, 0.25), p50: pct(giving, 0.5), p75: pct(giving, 0.75), p90: pct(giving, 0.9) },
    food: { neighbourDays: rows.length, byDays },
    parties: Object.fromEntries(Object.entries(partyByDay).map(([d, P]) => [d, { n: P.n, bestLevelP50: pct(P.best, 0.5), bestLevelP25: pct(P.best, 0.25), bestLevelP75: pct(P.best, 0.75), levels: P.best.slice().sort((a, b) => a - b), carryP50: pct(P.carry, 0.5), packP50: pct(P.pack, 0.5), packP75: pct(P.pack, 0.75) }])),
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  if (args.indexOf('--panel') >= 0) {
    const from = Number(opt('--from', 61001)), n = Number(opt('--n', 16)), par = Math.min(2, Number(opt('--par', 2)));
    const raw = opt('--raw', null), out = opt('--out', null), days = opt('--days', '90');
    if (!raw) { console.error('need --raw <dir>'); process.exit(2); }
    if (from <= 5016 && from + n > 5001) { console.error('goal seeds are not for this'); process.exit(2); }
    fs.mkdirSync(raw, { recursive: true });
    const jobs = []; for (let s = from; s < from + n; s++) jobs.push(s);
    let i = 0;
    const one = s => new Promise(res => {
      const f = path.join(raw, `a-${s}.json`);
      if (fs.existsSync(f) && fs.statSync(f).size > 0) return res();
      const err = fs.openSync(path.join(raw, `e-${s}.txt`), 'w');
      const c = spawn(process.execPath, [__filename], { env: Object.assign({}, process.env, { SEED: String(s), DAYS: days, OUT: f }), stdio: ['ignore', 'ignore', err] });
      c.on('exit', code => { fs.closeSync(err); if (code) console.warn(`[adopt-numbers] ${s} exit ${code}`); res(); });
    });
    const worker = async () => { while (i < jobs.length) await one(jobs[i++]); };
    Promise.all(Array.from({ length: par }, worker)).then(() => {
      const sum = Object.assign({ from, n, days: Number(days), policy: process.env.POLICY || 'capable' }, summarise(raw, from, n));
      const s = JSON.stringify(sum, null, 1);
      if (out) fs.writeFileSync(out, s); else process.stdout.write(s + '\n');
    });
  } else {
    child({ seed: Number(process.env.SEED || 61001), days: Number(process.env.DAYS || 90), policyName: process.env.POLICY || 'capable' })
      .then(r => { const s = JSON.stringify(r); if (process.env.OUT) fs.writeFileSync(process.env.OUT, s); else process.stdout.write(s + '\n'); })
      .catch(e => { console.error(e && e.stack || e); process.exit(1); });
  }
}
module.exports = { summarise };
