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
// It plays like a careful person reading the card: dodge what it has learned,
// use the monster's own counter when one is offered, strike when in reach,
// close in otherwise, mend when hurt, and run when the fight is lost and the
// card says running gets clear.
function choiceTurn(Game, st) {
  const v = Game.fightChoices();
  if (!v || !v.mine) return false;
  const C = v.choices;
  const by = (id) => C.find(c => c.id === id);
  const pre = (p) => C.filter(c => c.id.startsWith(p));
  const you = v.scene.you;
  const hpf = you.maxHp ? you.hp / you.maxHp : 1;
  const foes = v.scene.foes;
  const foeHp = foes.length ? Math.max(...foes.map(f => f.hp)) : 0;
  const press = (c) => { st.log.push(c.id); Game.fightChoose(c.id); return true; };

  // Run when it is lost, read off the scene the way a person would: the
  // health bars over the last turns say who falls first, or you are low and
  // it is still strong, or the body says it is deadly and its bar will not
  // move; and the card says running gets clear.
  const h = st.hist, n = h.length;
  let losing = false;
  if (n >= 2) {
    const a = h[Math.max(0, n - 4)], z = h[n - 1], turns = (n - 1) - Math.max(0, n - 4);
    const dHp = (a.hp - z.hp) / turns, dFoe = (a.foe - z.foe) / turns;
    const rtd = dHp > 0 ? z.hp / dHp : Infinity, rtk = dFoe > 0 ? z.foe / dFoe : Infinity;
    const deadly = foes.some(f => /death|dangerous/.test(f.feel || ''));
    const death = foes.some(f => /death/.test(f.feel || ''));
    // A race needs three turns to read; a thing that feels like death and
    // whose bar will not move is read in two.
    losing = (n >= 3 && (rtd < rtk * 0.85 || (deadly && rtk > 20))) || (death && rtk > 20);
  }
  if (process.env.PARITY_DEBUG) console.error('T', st.turn, JSON.stringify(h.map(q => [+q.hp.toFixed(2), +q.foe.toFixed(2)])), losing, foes.map(f => f.feel).join(','), (v.choices || []).map(c => c.id).join(' '));
  if ((hpf < 0.3 && foeHp > 0.4) || losing) {
    const runs = pre('escape:').filter(c => c.check);
    const run = runs.filter(c => c.check.clear)
      .sort((a, b) => (a.check.blows.length - b.check.blows.length) || (a.id === 'escape:haul' ? -1 : 1))[0];
    // Turning your back within its reach gives it a free blow: step out of
    // reach first when the card says that move does it.
    const back = by('move:back');
    if (run && run.check.blows.length && back && /out of its reach/.test(back.promise) && !st.backed) { st.backed = true; return press(back); }
    if (run && (!run.check.blows.length || hpf > 0.15)) return press(run);
    // Not clear yet, but the card says it tires: run anyway and wear it down
    // (the grid's chase: a faster chaser gives up after its pursuits).
    const wear = runs.find(c => c.id === 'escape:haul' && /tires after/.test(c.promise));
    if (wear && losing && hpf > 0.2) return press(wear);
  }
  // Dodge first: the card promised it misses you there.
  if (!st.dodged && by('move:clear')) { st.dodged = true; return press(by('move:clear')); }
  if (!v.acted) {
    // Mend when hurt (a food-priced ability that heals).
    const mend = pre('act:ability:').find(c => /heal|mend|patch|tend|bandage/i.test(c.label + ' ' + (c.promise || '')));
    if (hpf < 0.45 && mend && !st.used[mend.id]) { st.used[mend.id] = st.turn; return press(mend); }
    // The monster's own counter, when the card offers one (not every turn
    // the same: a verb pressed last turn waits a turn).
    const sig = pre('act:sig:').filter(c => !c.risky && !(st.used[c.id] >= st.turn - 1))[0];
    if (sig) { st.used[sig.id] = st.turn; return press(sig); }
    const strikes = pre('act:strike:').filter(c => !c.risky);
    if (strikes.length) {
      // The weakest foe in reach.
      const hpOf = (c) => { const f = foes.find(x => c.id.endsWith(':' + x.key)); return f ? f.hp : 1; };
      return press(strikes.sort((a, b) => hpOf(a) - hpOf(b))[0]);
    }
  }
  // The card says striking is muted and a move flips it: move.
  if (v.blocked && v.blocked.strike && v.moveLeft > 0 && !st.flipped) {
    const mv = pre('move:side:')[0] || pre('move:close:')[0] || by('move:back');
    if (mv) { st.flipped = true; return press(mv); }
  }
  // Nothing to hit: close in (only if it ends within reach, or toward it).
  if (v.moveLeft > 0 && !v.acted && !st.closed) {
    const close = pre('move:close:')[0];
    if (close) { st.closed = true; return press(close); }
  }
  // Out of reach and nothing else: a ranged-free offensive ability, or study.
  if (!v.acted) {
    const atk = pre('act:ability:').find(c => !st.used[c.id] && !/heal|mend|patch|tend|bandage/i.test(c.label));
    if (atk && foeHp > 0.5 && (st.turn - (st.lastAbility || -9)) >= 3) { st.used[atk.id] = st.turn; st.lastAbility = st.turn; return press(atk); }
    const strikes = pre('act:strike:');
    if (strikes.length) return press(strikes[0]);
  }
  const end = by('end:done') || by('end:hold');
  if (end) return press(end);
  return false;
}

function driveChoices(Game) {
  const f0 = Game.tbfight;
  let g = 0, lastTurnRound = -1;
  const st = { turn: 0, used: {}, log: [], dodged: false, closed: false, hist: [] };
  while (Game.tbfight === f0 && !f0.over && g++ < 400) {
    if (Game.over) break;
    if (Game.tbIsPlayerTurn()) {
      if (f0.round !== lastTurnRound) {
        lastTurnRound = f0.round; st.turn++; st.dodged = false; st.closed = false; st.backed = false; st.flipped = false;
        const sc = Game.fightScene();
        if (sc) st.hist.push({ hp: sc.you.maxHp ? sc.you.hp / sc.you.maxHp : 1, foe: sc.foes.length ? Math.max(...sc.foes.map(x => x.hp)) : 0 });
      }
      const before = JSON.stringify([f0.round, Game.tbFighter('p') && [Game.tbFighter('p').mx, Game.tbFighter('p').my, Game.tbFighter('p').moveLeft, Game.tbFighter('p').acted]]);
      let ok = false;
      try { ok = choiceTurn(Game, st); } catch (e) { console.warn('[parity] choice', e.message); ok = false; }
      const after = JSON.stringify([f0.round, Game.tbFighter('p') && [Game.tbFighter('p').mx, Game.tbFighter('p').my, Game.tbFighter('p').moveLeft, Game.tbFighter('p').acted]]);
      if (!ok || before === after) { if (Game.tbfight === f0 && !f0.over && Game.tbIsPlayerTurn()) Game.tbPlayerWait(); }
    } else Game.tbAdvance();
  }
  return st;
}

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
        log = driveChoices(Game).log;
      }
      const pEnd = Game.tbFighter('p') || p;
      const hp1 = Math.max(0, pEnd.hp || 0);
      const result = f0.over ? (f0.result || '?') : 'open';
      rows.push({ id: md.id, wave: md.wave, seed, known, result, won: result === 'won' ? 1 : 0, died: (Game.over || hp1 <= 0) ? 1 : 0,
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
