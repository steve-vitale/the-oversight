#!/usr/bin/env node
// titan-alone-sim.js — how hard is a titan faced alone? (Steve 2026-12-16:
// "Yes, alone is allowed"; the brief: alone, it stays brutally hard.)
//
// For each seed (one child process per seed, sequential: one harness per
// process): a fresh run on the shared kit, a bled-out region (no neighbour
// adult left, so roads.js titanAlone() is true), the titan placed next to
// Haven, and the bearer faces it at full health with the capable bot's fight
// hand (scripts/policies/capable.js fight; it flees when hurt), or with the
// harness's default striker (FIGHT=default, never flees).
// Outcome per fight: slain (the bearer won), fled, died, or open.
//
//   node scripts/titan-alone-sim.js --from 62001 --n 16 [--titan herald] [--fight capable|default] [--out file.json]
// Never goal seeds (5001-5016).
'use strict';
const path = require('path');
const fs = require('fs');
const { spawnSync } = require('child_process');

function arg(name, dflt) { const i = process.argv.indexOf('--' + name); return i >= 0 ? process.argv[i + 1] : dflt; }

async function one(seed, titan, fightHand) {
  const K = require('./godpath/lib');
  const H = require('./sim-harness');
  const G = await K.load({ seed });
  K.newRun(G);
  for (const v of G.state.otherVillages || []) { v.population = 0; v.roster = []; }
  if (!G.titanAlone()) return { seed, error: 'region not alone' };
  const v = G.state.village;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const tx = hx + 1 <= 8 ? hx + 1 : hx - 1;
  G.state.worldMonsters = (G.state.worldMonsters || []).filter(m => m && m.id !== titan);
  const def = (G.data.monsters || []).find(m => m.id === titan);
  const m = G.spawnWorldMonster(def, tx, hy, { titan: true });
  m.mx = 4; m.my = 3;
  G.map.px = tx; G.map.py = hy;
  G.state.scholar.mx = 4; G.state.scholar.my = 4;
  const pf0 = { hp: G.state.scholar.health, bearer: G.villagerId };
  const r = await H.quietLog(() => G.startCombat(titan));
  if (r === null) return { seed, error: 'refused' };
  const titanHp0 = (G.tbfight.fighters.find(x => x.kind === 'monster') || {}).hp;
  let policy = { id: 'default' };
  if (fightHand === 'capable') {
    const cap = require('./policies/capable');
    policy = cap.capable || cap;
  }
  const ctx = { notes: [] };
  await H.quietLog(() => H.driveFights(G, policy, ctx));
  const recs = ((G.state.titans || {}).outcomes || []).filter(x => x.titan === titan);
  const last = recs[recs.length - 1] || {};
  const tf = G.tbfight ? G.tbfight.fighters.find(x => x.kind === 'monster') : null;
  const wm = (G.worldMonsters() || []).find(x => x.id === titan);
  // A bearer who falls is succeeded (the mantle passes): the health read
  // afterwards is the successor's, so the bearer's death is the change of id.
  const died = !!G.over || G.villagerId !== pf0.bearer || (G.state.scholar.health || 0) <= 0;
  const outcome = died ? 'died' : last.outcome === 'slain' ? 'slain' : last.outcome === 'fled' ? 'fled' : (G.tbfight && !G.tbfight.over ? 'open' : (last.outcome || 'unknown'));
  return {
    seed, titan, fight: fightHand, outcome, rounds: G.tbfight ? G.tbfight.round : null,
    bearerHp0: pf0.hp, bearerHpEnd: died ? 0 : G.state.scholar.health, succeeded: G.villagerId !== pf0.bearer,
    titanHp0, titanHpEnd: wm ? wm.hp : (tf ? tf.hp : 0),
  };
}

if (process.env.TITAN_ALONE_CHILD) {
  one(+process.env.SEED, process.env.TITAN, process.env.FIGHT)
    .then(r => process.stdout.write('\n@@' + JSON.stringify(r) + '\n'))
    .catch(e => { process.stdout.write('\n@@' + JSON.stringify({ seed: +process.env.SEED, error: String(e && e.stack || e) }) + '\n'); });
} else {
  const from = +arg('from', 62001), n = +arg('n', 16);
  const titan = arg('titan', 'herald'), fight = arg('fight', 'capable');
  const out = arg('out', null);
  if (from <= 5016 && from + n > 5001) { console.error('refusing goal seeds 5001-5016'); process.exit(2); }
  const rows = [];
  for (let i = 0; i < n; i++) {
    const seed = from + i;
    const p = spawnSync(process.execPath, [__filename], { env: Object.assign({}, process.env, { TITAN_ALONE_CHILD: '1', SEED: String(seed), TITAN: titan, FIGHT: fight }), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    const line = String(p.stdout || '').split('\n').find(l => l.startsWith('@@'));
    const r = line ? JSON.parse(line.slice(2)) : { seed, error: 'no result: ' + String(p.stderr || '').slice(-300) };
    rows.push(r);
    console.log(JSON.stringify(r));
  }
  const by = {};
  for (const r of rows) { const k = r.error ? 'error' : r.outcome; by[k] = (by[k] || 0) + 1; }
  const ok = rows.filter(r => !r.error);
  const summary = {
    titan, fight, seeds: [from, from + n - 1], fights: ok.length, outcomes: by,
    bearerWinRate: ok.length ? +(ok.filter(r => r.outcome === 'slain').length / ok.length).toFixed(3) : null,
    deathRate: ok.length ? +(ok.filter(r => r.outcome === 'died').length / ok.length).toFixed(3) : null,
    meanTitanHpLeftFrac: ok.length ? +(ok.reduce((a, r) => a + (r.titanHp0 ? Math.max(0, r.titanHpEnd) / r.titanHp0 : 0), 0) / ok.length).toFixed(3) : null,
  };
  console.log('SUMMARY ' + JSON.stringify(summary));
  if (out) { fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify({ summary, rows }, null, 1)); }
}
