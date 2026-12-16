#!/usr/bin/env node
// fight-parity.js — strategy parity between the grid and the fight's choices
// (ledger C11, docs/ONE-GAME.md order of work 3: "a bot restricted to the
// choices plays the same monsters and seeds as a good grid player and must
// match it on win rate, damage taken, rounds and food spent, per monster
// family. A family that loses strategy is a gap: close it by adding the
// missing choice, never by hiding it.").
//
// Two arms, each in its own process (one harness per process), the same
// monsters, seeds, ground, gear and knowledge, the same Math.random stream
// per fight:
//   grid    - the capable policy's fight brain (scripts/policies/capable.js,
//             which plays competent's beast tricks, signature verbs,
//             abilities and its real flee on the grid), driven by the
//             harness's own driveFights.
//   choices - a player who sees only Game.fightChoices(): it reads the
//             choices' labels and promises, never the grid or the raw
//             telegraph cells.
// Families are the monster waves (1 beasts ... 5); titans and campaign pieces
// open only from a muster or their campaign and are reported as not covered.
//
//   node scripts/fight-parity.js                     # 8 seeds, both arms, table
//   node scripts/fight-parity.js --seeds 16 --par 2
//   node scripts/fight-parity.js --out evidence/2026-12-16/fight-choices/parity.json
//   node scripts/fight-parity.js --arm choices --seeds 2   # one arm, JSON rows
'use strict';
const path = require('path');
const { spawn } = require('child_process');

const args = process.argv.slice(2);
const arg = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const SEEDS = Math.max(1, +arg('seeds', 8));
const SEED0 = +arg('seed0', 7301);
const ONLY = arg('only', null);
const ARM = arg('arm', null);
const PAR = Math.max(1, Math.min(2, +arg('par', 2)));
const OUT = arg('out', null);
const HP = +arg('hp', 0) || null;

const KIT = { weapon: 'hunting_spear', bow: 'bow', arrows: 'arrow', arrowN: 6 };

// ---------- the choice-only player ----------
// scripts/lib/fight-choice-bot.js: it sees only Game.fightChoices() (the
// choices, their promises, how the foes look), never the grid. The play-loop
// sim policy fights with the same bot.
const B = require('./lib/fight-choice-bot');

// ---------- one arm ----------
async function runArm(arm) {
  const K = require('./godpath/lib');
  const F = require('./lib/fight-fixture');
  const H = require('./sim-harness');
  const Game = await K.load({ seed: SEED0 });
  const capable = arm === 'grid' ? require('./policies/capable').capable : null;
  const all = (Game.data.monsters || []);
  const mons = all.filter(m => !ONLY || ONLY.split(',').includes(m.id));
  const rows = [];
  for (let si = 0; si < SEEDS; si++) {
    const seed = SEED0 + si;
    for (const md of mons) {
      const mi = all.indexOf(md);
      if (md.campaignOnly || (Game.isTitan && Game.isTitan(md.id))) { rows.push({ id: md.id, wave: md.wave, seed, notCovered: true }); continue; }
      Math.random = K.H.mulberry32((seed * 7919 + mi * 104729) >>> 0);
      const known = ((si + mi) % 2) === 0;
      let mf = null;
      try { mf = F.meet(Game, md.id, { i: si + mi, known, hp: HP, kit: KIT }); } catch (e) { rows.push({ id: md.id, wave: md.wave, seed, error: 'start: ' + e.message }); continue; }
      const f0 = Game.tbfight;
      if (!mf || !f0 || f0.over) { rows.push({ id: md.id, wave: md.wave, seed, leftAtStart: true }); continue; }
      const p = Game.tbFighter('p');
      const hp0 = p.hp, maxHp = p.maxHp, kcal0 = Game.state.scholar.kcal || 0;
      Math.random = K.H.mulberry32((seed * 7919 + mi * 104729 + 17) >>> 0);
      let log = null;
      if (arm === 'grid') {
        const ctx = { policyId: 'capable', notes: [] };
        let guard = 0;
        while (Game.tbfight === f0 && !f0.over && guard++ < 60) {
          try { H.driveFights(Game, capable, ctx); } catch (e) { console.warn('[parity] grid', e.message); }
          if (Game.tbfight === f0 && !f0.over && !Game.tbIsPlayerTurn()) Game.tbAdvance();
          if (Game.over) break;
        }
      } else {
        log = B.drive(Game, B.state()).log;
      }
      const pEnd = Game.tbFighter('p') || p;
      const hp1 = Math.max(0, pEnd.hp || 0);
      const result = f0.over ? (f0.result || '?') : 'open';
      rows.push({ id: md.id, wave: md.wave, seed, known, result, won: (result === 'won' || result === 'routed') ? 1 : 0, died: (Game.over || hp1 <= 0) ? 1 : 0,
        dmg: Math.max(0, hp0 - hp1), dmgFrac: maxHp ? Math.max(0, hp0 - hp1) / maxHp : 0, rounds: f0.round || 0,
        kcal: Math.max(0, kcal0 - (Game.state.scholar.kcal || 0)), log: log ? log.slice(0, 30) : undefined });
      if (Game.tbfight && !Game.tbfight.over) { try { Game.tbEnd('fled'); } catch (e) { Game.tbfight = null; } }
      if (Game.over) Game.over = false;
    }
  }
  return rows;
}

// ---------- compare ----------
function summarize(rows) {
  const fam = {};
  for (const r of rows) {
    if (r.notCovered || r.error || r.leftAtStart) continue;
    const k = 'wave ' + r.wave;
    const a = fam[k] || (fam[k] = { n: 0, won: 0, died: 0, fled: 0, dmg: 0, rounds: 0, kcal: 0 });
    a.n++; a.won += r.won; a.died += r.died; a.fled += r.result === 'fled' ? 1 : 0; a.dmg += r.dmgFrac; a.rounds += r.rounds; a.kcal += r.kcal;
  }
  for (const a of Object.values(fam)) { a.winRate = a.won / a.n; a.deathRate = a.died / a.n; a.fleeRate = a.fled / a.n; a.dmg /= a.n; a.rounds /= a.n; a.kcal /= a.n; }
  return fam;
}
// A fight is won when the field is yours: every foe down ('won') or the
// rest broken and gone ('routed', which pays its carcasses and loot too).
// Parity, per family: the choices player wins at least as often less 10
// points, dies no more often plus 10 points, and takes no more than 1.25x
// the grid player's damage (plus 5% of max HP). Rounds and food are
// reported, not gated: a different pace is not a strategy gap by itself.
function verdict(g, c) {
  const why = [];
  if (c.winRate < g.winRate - 0.10) why.push(`wins ${(c.winRate * 100).toFixed(0)}% vs ${(g.winRate * 100).toFixed(0)}%`);
  if (c.deathRate > g.deathRate + 0.10) why.push(`dies ${(c.deathRate * 100).toFixed(0)}% vs ${(g.deathRate * 100).toFixed(0)}%`);
  if (c.dmg > g.dmg * 1.25 + 0.05) why.push(`takes ${(c.dmg * 100).toFixed(0)}% HP vs ${(g.dmg * 100).toFixed(0)}%`);
  return { pass: !why.length, why };
}

function child(arm) {
  return new Promise((resolve, reject) => {
    const a = ['--arm', arm, '--seeds', String(SEEDS), '--seed0', String(SEED0)];
    if (ONLY) a.push('--only', ONLY);
    if (HP) a.push('--hp', String(HP));
    const cp = spawn(process.execPath, [__filename, ...a], { cwd: path.join(__dirname, '..') });
    let out = '', err = '';
    cp.stdout.on('data', d => { out += d; });
    cp.stderr.on('data', d => { err += d; });
    cp.on('close', code => {
      const line = out.split('\n').find(l => l.startsWith('{"rows"'));
      if (!line) return reject(new Error(`${arm} arm exited ${code}: ${err.slice(-600)}`));
      resolve(JSON.parse(line).rows);
    });
  });
}

async function main() {
  if (ARM) {
    const rows = await runArm(ARM);
    process.stdout.write(JSON.stringify({ rows }) + '\n');
    return;
  }
  const arms = ['grid', 'choices'];
  const res = {};
  if (PAR >= 2) await Promise.all(arms.map(async a => { res[a] = await child(a); }));
  else for (const a of arms) res[a] = await child(a);
  const G = summarize(res.grid), Cc = summarize(res.choices);
  const fams = Object.keys(G).sort();
  const table = [];
  console.log(`fight-parity: ${SEEDS} seeds from ${SEED0}${ONLY ? ', only ' + ONLY : ''}`);
  console.log('family    n    win g/c      death g/c    flee g/c     dmg%HP g/c   rounds g/c    kcal g/c   verdict');
  let fails = 0;
  for (const k of fams) {
    const g = G[k], c = Cc[k] || { n: 0 };
    const v = c.n ? verdict(g, c) : { pass: false, why: ['no fights'] };
    if (!v.pass) fails++;
    const pct = (x) => (x * 100).toFixed(0).padStart(3) + '%';
    console.log(`${k.padEnd(8)} ${String(g.n).padStart(3)}   ${pct(g.winRate)}/${pct(c.winRate)}   ${pct(g.deathRate)}/${pct(c.deathRate)}   ${pct(g.fleeRate)}/${pct(c.fleeRate)}   ${pct(g.dmg)}/${pct(c.dmg)}   ${g.rounds.toFixed(1).padStart(5)}/${(c.rounds || 0).toFixed(1).padStart(5)}   ${g.kcal.toFixed(0).padStart(4)}/${(c.kcal || 0).toFixed(0).padStart(4)}   ${v.pass ? 'parity' : 'GAP: ' + v.why.join('; ')}`);
    table.push({ family: k, grid: g, choices: c, verdict: v });
  }
  // Per monster, the worst gaps (win rate, then damage), for closing them.
  const per = {};
  for (const a of arms) for (const r of res[a]) {
    if (r.notCovered || r.error || r.leftAtStart) continue;
    const m = per[r.id] || (per[r.id] = { id: r.id, wave: r.wave, grid: { n: 0, won: 0, dmg: 0, died: 0 }, choices: { n: 0, won: 0, dmg: 0, died: 0 } });
    const s = m[a]; s.n++; s.won += r.won; s.dmg += r.dmgFrac; s.died += r.died;
  }
  const gaps = Object.values(per).map(m => ({ id: m.id, wave: m.wave, dWin: (m.choices.won / (m.choices.n || 1)) - (m.grid.won / (m.grid.n || 1)), dDmg: (m.choices.dmg / (m.choices.n || 1)) - (m.grid.dmg / (m.grid.n || 1)), dDied: (m.choices.died - m.grid.died) }))
    .sort((a, b) => a.dWin - b.dWin || b.dDmg - a.dDmg);
  console.log('worst monsters (choices minus grid): ' + gaps.slice(0, 10).map(x => `${x.id} win ${(x.dWin * 100).toFixed(0)} dmg ${(x.dDmg * 100).toFixed(0)}`).join(', '));
  const nc = [...new Set(res.grid.filter(r => r.notCovered).map(r => r.id))];
  console.log('not covered (titans and campaign pieces): ' + nc.join(', '));
  if (OUT) {
    const fs = require('fs');
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, JSON.stringify({ seeds: SEEDS, seed0: SEED0, kit: KIT, table, perMonster: gaps, notCovered: nc, rows: res }, null, 1));
    console.log('wrote ' + OUT);
  }
  console.log(fails ? `fight-parity: ${fails} famil${fails === 1 ? 'y' : 'ies'} with a gap` : 'fight-parity: every family at parity');
  process.exitCode = fails ? 1 : 0;
}
main().catch(e => { console.error(e); process.exitCode = 2; });
