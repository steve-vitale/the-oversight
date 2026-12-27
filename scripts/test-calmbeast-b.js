#!/usr/bin/env node
// test-calmbeast-b.js — proof for the calm_beast bar tap (no target).
// Design change (w12 2026-12-27): Calm reaches animals on the hunt by their
// state and never a person; there is nothing to calm in a fight. The old
// premise (the tap calms a live hostile person) is gone. What this still
// guards, the bar tap with no target:
//   C1 a live hostile person in a fight: not offered, a tap (no target or
//      aimed at the person) is refused and the fight goes on.
//   M1 a monster only, N1 no foe: refused the same way.
//   A1 on the hunt, a frightened deer in front: the no-target tap settles it
//      (it grazes, no longer watching you), the fight-free beat is paid.
//   A2 the same deer starving: refused, the deer unchanged, nothing paid.
// Mode: run <outfile> — dumps JSON rows, prints one line each.
// Exit 0 pass, 1 failure, 2 crash.
// Seeds: env SEEDS, default 9981..9988.
'use strict';
const fs = require('fs');
const path = require('path');
const { loadGame, setupGame } = require('./sim-harness');

const SEEDS = (process.env.SEEDS || '9981,9982,9983,9984,9985,9986,9987,9988')
  .split(',').map((s) => parseInt(s.trim(), 10)).filter(Boolean);

async function base(seed) {
  const { Game } = await loadGame({ seed, mode: 'calmbeast-b', fullTelemetry: false });
  await setupGame(Game);
  const s = Game.state.scholar;
  const abs = (s.abilities || []);
  if (!abs.some((a) => (a.id || a) === 'animal_ken')) abs.push({ id: 'animal_ken', level: 1 });
  s.abilities = abs;
  try { s.kcal = Math.max(s.kcal || 0, 5000); s.health = Math.max(s.health || 0, 100); } catch (e) {}
  try { Game.state.scholar.dayTicks = 100; Game.state.scholar.actionClock = 0; Game.dayPart = 0; } catch (e) {}
  return Game;
}
function scaffold(Game, foes) {
  const fighters = [
    { key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, alive: true, fled: false, acted: false, mx: 4, my: 4 },
  ];
  for (const f of foes) fighters.push(f);
  Game.tbfight = { id: 'calmbeast-fight', over: false, round: 1, fighters,
    order: fighters.map((f) => f.key), turnIdx: 0 };
}
const HOSTILE = () => ({ key: 'h_x', kind: 'hostile', name: 'Hostile villager', hp: 80, maxHp: 80, alive: true, fled: false, mx: 5, my: 4 });
const MONSTER = () => ({ key: 'm_0', kind: 'monster', monsterId: 'test-beast', name: 'Test Beast', hp: 80, maxHp: 80, alive: true, fled: false, mx: 5, my: 4 });

function calmRow(Game) {
  const list = Game.activatableAbilities() || [];
  const r = list.find((x) => x.id === 'animal_ken.calm_beast');
  return r ? { available: !!r.available, why: (r.why == null ? null : String(r.why)) } : null;
}
function tap(Game) {
  const lines = [];
  const origSay = Game.say;
  Game.say = function (t) { lines.push(String(t)); try { return origSay.call(Game, t); } catch (e) { return undefined; } };
  let ret = null;
  try { ret = Game.activateAbility('animal_ken.calm_beast'); }
  catch (e) { lines.push('TAP-THREW: ' + (e && e.message)); }
  finally { Game.say = origSay; }
  // tbEnd('calmed') clears Game.tbfight, so "fight over" is null OR over.
  let over = null;
  try { over = !Game.tbfight || !!Game.tbfight.over; } catch (e) {}
  return { ret: ret === undefined ? null : !!ret, lines, fightOver: over };
}

function cost(Game) { const s = Game.state.scholar; return { day: s.day, dayTicks: s.dayTicks, kcal: s.kcal }; }
function huntTap(Game, hunger) {
  const s = Game.state.scholar;
  Game.tbfight = null; s.mx = 4; s.my = 4;
  s.animal = { id: 'white_tailed_deer', mx: 6, my: 4, aware: 0.8, stamina: 3, pstate: 'wary', edgeTurns: 0, wild: true, hunger };
  const row = calmRow(Game), c0 = cost(Game);
  const t = tap(Game);
  const a = s.animal, c1 = cost(Game);
  return { row, tap: t, animal: a ? { pstate: a.pstate, aware: a.aware } : null, paid: JSON.stringify(c0) !== JSON.stringify(c1) };
}

async function collect(seed) {
  const out = [];
  // C1: live hostile — row + no-target tap + explicit-target control.
  {
    const Game = await base(seed);
    scaffold(Game, [HOSTILE()]);
    const row = calmRow(Game);
    const tapNoTarget = tap(Game);
    Game.tbfight = null;
    scaffold(Game, [HOSTILE()]);
    const tapExplicit = (() => {
      const lines = [];
      const origSay = Game.say;
      Game.say = function (t) { lines.push(String(t)); try { return origSay.call(Game, t); } catch (e) {} };
      let ret = null;
      try { ret = Game.activateAbility('animal_ken.calm_beast', 'h_x'); }
      catch (e) { lines.push('TAP-THREW: ' + (e && e.message)); }
      finally { Game.say = origSay; }
      let over = null;
      try { over = !Game.tbfight || !!Game.tbfight.over; } catch (e) {}
      return { ret: ret === undefined ? null : !!ret, lines, fightOver: over };
    })();
    Game.tbfight = null;
    out.push({ seed, scenario: 'C1-hostile', row, tapNoTarget, tapExplicit });
  }
  // Guard M1: monster only.
  {
    const Game = await base(seed);
    scaffold(Game, [MONSTER()]);
    const row = calmRow(Game);
    const tapNoTarget = tap(Game);
    Game.tbfight = null;
    out.push({ seed, scenario: 'M1-monster-only', row, tapNoTarget });
  }
  // Guard N1: no foe.
  {
    const Game = await base(seed);
    scaffold(Game, []);
    const row = calmRow(Game);
    const tapNoTarget = tap(Game);
    Game.tbfight = null;
    out.push({ seed, scenario: 'N1-no-foe', row, tapNoTarget });
  }
  // A1/A2: on the hunt, out of any fight.
  {
    const Game = await base(seed);
    out.push(Object.assign({ seed, scenario: 'A1-hunt-afraid' }, huntTap(Game, 50)));
  }
  {
    const Game = await base(seed);
    out.push(Object.assign({ seed, scenario: 'A2-hunt-starving' }, huntTap(Game, 85)));
  }
  return out;
}

(async () => {
  const mode = process.argv[2];
  const outfile = process.argv[3];
  if (mode !== 'run' || !outfile) { console.error('usage: test-calmbeast-b.js run <outfile>'); process.exit(2); }
  const all = [], failures = [];
  const fail = (r, m) => failures.push(`seed=${r.seed} ${r.scenario}: ${m}`);
  for (const seed of SEEDS) {
    const rows = await collect(seed);
    for (const r of rows) {
      all.push(r);
      if (/^A/.test(r.scenario)) {
        console.log(`seed=${seed} ${r.scenario} row=${JSON.stringify(r.row)} tapRet=${r.tap.ret} animal=${JSON.stringify(r.animal)} paid=${r.paid} tap=${r.tap.lines.join(' | ').slice(0, 160)}`);
        if (r.scenario === 'A1-hunt-afraid') {
          if (!r.row || r.row.available !== true) fail(r, 'Calm should be offered beside a frightened animal');
          if (r.tap.ret !== true || !r.animal || r.animal.pstate !== 'graze' || r.animal.aware > 0.1) fail(r, 'the no-target tap should settle the frightened deer where it stands');
        } else {
          if (!r.row || r.row.available !== false || !/too hungry/.test(r.row.why || '')) fail(r, "Calm should be shown refused with 'too hungry'");
          if (r.tap.ret === true || !r.animal || r.animal.pstate !== 'wary' || r.animal.aware !== 0.8 || r.paid) fail(r, 'a starving deer must not settle and the tap must cost nothing');
        }
        continue;
      }
      if (r.row && r.row.available) fail(r, 'Calm is offered in a fight: there is nothing to calm there');
      if (r.tapNoTarget.ret === true || r.tapNoTarget.fightOver === true) fail(r, `the no-target tap ended the fight or succeeded (ret=${r.tapNoTarget.ret} over=${r.tapNoTarget.fightOver})`);
      if (r.tapExplicit && (r.tapExplicit.ret === true || r.tapExplicit.fightOver === true)) fail(r, 'the tap aimed at the person calmed them: Calm never reaches a person');
      const attempt = r.tapNoTarget.lines.join(' | ').slice(0, 160);
      console.log(`seed=${seed} ${r.scenario} rowAvailable=${r.row ? r.row.available : 'MISSING'} why=${r.row ? JSON.stringify(r.row.why) : 'null'} tapRet=${r.tapNoTarget.ret} fightOver=${r.tapNoTarget.fightOver} tap=${attempt}`);
      if (r.tapExplicit) console.log(`seed=${seed} ${r.scenario} explicitTapRet=${r.tapExplicit.ret} fightOver=${r.tapExplicit.fightOver} tap=${r.tapExplicit.lines.join(' | ').slice(0, 160)}`);
    }
  }
  fs.mkdirSync(path.dirname(outfile), { recursive: true });
  fs.writeFileSync(outfile, JSON.stringify(all, null, 2) + '\n');
  console.log('dumped ' + all.length + ' rows to ' + outfile);
  if (failures.length) { console.log('FAILURES (' + failures.length + '):'); for (const f of failures) console.log('  - ' + f); process.exit(1); }
  console.log('PASS: ' + all.length + ' rows: never a person, never in a fight, a frightened animal settles, a starving one does not');
})().catch((e) => { console.error('CRASH: ' + (e && (e.stack || e.message))); process.exit(2); });
