#!/usr/bin/env node
'use strict';
// Sensitivity panel for the field's marked fallbacks (C8, C9): how much do
// a neighbour's hunger (fieldStores.js needFamine and needHungry, what moves a
// hand to your catch) and
// the loot take rates (lootClaims.js takeRate) move a run? Each arm scales
// all three; nothing else changes. One harness per child process.
//
//   node scripts/field-rates-panel.js run --seeds 31401-31416 --days 90 --policies playloop,capable --par 2 --out DIR
//   node scripts/field-rates-panel.js report DIR
//
// The goal seeds (5001-5016) are refused.
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const ARMS = { x0: 0, x1: 1, x2: 2 };
// The theft odds and the seen odds are gone (w5 2026-12-27): who takes a catch
// and who sees you are read off the ground. Panels run before that date scaled
// theftNear and seen; do not set their numbers beside these.
const BASE = { needFamine: 0.75, needHungry: 0.5 };

async function one(seed, policyName, days, arm) {
  const { loadGame, setupGame, quietLog, runDays } = require('./sim-harness.js');
  const pm = require(path.join(__dirname, 'policies', policyName + '.js'));
  const policy = pm[policyName] || pm;
  const k = ARMS[arm];
  const { Game: G } = await loadGame({ seed });
  const ev = G.data.earlyVariety = Object.assign({}, G.data.earlyVariety || {});
  ev.snares = { needFamine: BASE.needFamine * k, needHungry: BASE.needHungry * k };
  const loot = JSON.parse(JSON.stringify(ev.loot || { classes: {} }));
  for (const c of Object.values(loot.classes || {})) if (c && c.takeRate != null) c.takeRate *= k;
  ev.loot = loot;
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const d0 = G.state.scholar.day;
  await quietLog(() => runDays(G, policy, { days }));
  const s = G.state.scholar, v = G.state.village || {};
  const alive = (v.roster || []).filter(id => id !== G.villagerId && !((G.getPerson && G.getPerson(id)) || {}).dead).length;
  const S = G.snareLedger ? G.snareLedger() : {};
  const L = G.lootLedger ? G.lootLedger() : {};
  const trust = (G.state.otherVillages || []).map(o => o.trust || 0);
  const pg = G.progState ? G.progState() : {};
  return {
    seed, policy: policyName, arm, days, played: s.day - d0,
    lost: !!G.villageLost || ((!!G.over && !G.won) || (s.health || 0) <= 0), won: !!G.won, alive,
    tableDone: !!pg.tableDone, tablePath: pg.tablePath || ((G.tableState && G.tableState()) || {}).path || null,
    stolenFromUs: S.stolenFromUs || 0, stolenByUs: S.stolenByUs || 0, seen: S.seen || 0, mine: S.mine || 0,
    taken: (L.taken || []).length, got: (L.got || []).length,
    trustMean: trust.length ? trust.reduce((a, b) => a + b, 0) / trust.length : null,
  };
}

function parseSeeds(x) {
  const out = [];
  for (const part of String(x).split(',')) { const [a, b] = part.split('-').map(Number); for (let s = a; s <= (b || a); s++) out.push(s); }
  if (out.some(s => s >= 5001 && s <= 5016)) throw Error('goal seeds are not for this');
  return out;
}

async function run(a) {
  const seeds = parseSeeds(a.seeds || '31401-31416'), days = +(a.days || 90), par = Math.min(2, +(a.par || 2));
  const pols = String(a.policies || 'playloop,capable').split(',');
  fs.mkdirSync(a.out, { recursive: true });
  const file = path.join(a.out, 'results.jsonl');
  const done = new Set(fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => { const r = JSON.parse(l); return [r.policy, r.arm, r.seed].join('|'); }) : []);
  const jobs = [];
  for (const s of seeds) for (const p of pols) for (const arm of Object.keys(ARMS)) if (!done.has([p, arm, s].join('|'))) jobs.push([s, p, arm]);
  let i = 0;
  const w = async () => {
    while (i < jobs.length) {
      const [s, p, arm] = jobs[i++];
      const txt = await new Promise(res => {
        const c = spawn(process.execPath, [__filename, 'one', String(s), p, String(days), arm], { cwd: path.join(__dirname, '..') });
        let o = ''; c.stdout.on('data', d => { o += d; }); c.on('close', () => res(o));
      });
      const line = txt.split('\n').filter(l => l.startsWith('{')).pop();
      fs.appendFileSync(file, (line || JSON.stringify({ seed: s, policy: p, arm, error: 1 })) + '\n');
    }
  };
  await Promise.all(Array.from({ length: par }, w));
  report(a.out);
}

function report(dir) {
  const rows = fs.readFileSync(path.join(dir, 'results.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(r => !r.error);
  const mean = (xs, f) => xs.length ? +(xs.reduce((a, r) => a + (f(r) || 0), 0) / xs.length).toFixed(2) : null;
  const out = {};
  for (const r of rows) ((out[r.policy] = out[r.policy] || {})[r.arm] = out[r.policy][r.arm] || []).push(r);
  const table = {};
  for (const p of Object.keys(out)) for (const arm of Object.keys(ARMS)) {
    const xs = out[p][arm] || [];
    (table[p] = table[p] || {})[arm] = {
      n: xs.length, lost: xs.filter(r => r.lost).length, won: xs.filter(r => r.won).length, tables: xs.filter(r => r.tableDone).length, played: mean(xs, r => r.played), alive: mean(xs, r => r.alive),
      stolenFromUs: mean(xs, r => r.stolenFromUs), stolenByUs: mean(xs, r => r.stolenByUs), seen: mean(xs, r => r.seen),
      taken: mean(xs, r => r.taken), got: mean(xs, r => r.got), trustMean: mean(xs, r => r.trustMean),
    };
  }
  console.log(JSON.stringify(table, null, 1));
  return table;
}

const [cmd, ...rest] = process.argv.slice(2);
const a = {};
for (let k = 0; k < rest.length; k++) if (rest[k].startsWith('--')) a[rest[k].slice(2)] = rest[++k];
if (cmd === 'one') one(+rest[0], rest[1], +rest[2], rest[3]).then(r => { process.stdout.write(JSON.stringify(r) + '\n'); process.exit(0); }, e => { console.error(e); process.exit(1); });
else if (cmd === 'run') run(a).catch(e => { console.error(e); process.exit(1); });
else if (cmd === 'report') report(rest[0]);
else console.log('usage: run --seeds A-B --days N --policies a,b --par 2 --out DIR | report DIR');
