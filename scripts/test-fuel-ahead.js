#!/usr/bin/env node
// test-fuel-ahead.js (w9 2026-12-27, the lead's order): fuel before a
// freezing night (policies/fuel-ahead.js). Out on a freezing night with
// nothing that burns, the capable bot gathers fallen branches from a tree
// beside it, then lights and feeds its fire; with no tree, or no time, it
// cannot. With Haven's stores under two nights of wood, the bearer at home
// puts the pack's branches and logs in the stash (capable and playloop),
// and playloop's outings gather firewood at a place with trees.
// PREPARED scenes on non-goal seed 64105, labelled: the night is made
// freezing (Game.nightFreezes stubbed true), the bearer is placed on a node
// away from Haven (map.px/py), the cells beside the bearer are set (tree or
// grass), evening dayTicks 300, and the woodpile is set for the hearth.
// Usage: node scripts/test-fuel-ahead.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);

(async () => {
  const G = await K.load({ seed: 64105 });
  K.newRun(G);
  const FR = require(path.join(__dirname, 'policies', 'freezing-read.js'));
  let FA = null;
  try { FA = require(path.join(__dirname, 'policies', 'fuel-ahead.js')); } catch (e) { ok('the fuel-ahead policy exists', false, e.message); }
  const PL = require(path.join(__dirname, 'policies', 'playloop.js'));
  const s = G.state.scholar, v = G.state.village;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const freeze0 = G.nightFreezes;
  const calls = [];
  for (const k of ['gatherFallen', 'makeFire', 'feedFire', 'donateMaterial']) { const f = G[k]; G[k] = function () { calls.push(k); return f.apply(this, arguments); }; }
  G.encounterCheck = () => null; G.checkEncounter = () => null;
  const lighter = () => s.inventory.push({ itemId: 'lighter', id: 'lighter', name: 'Lighter', units: 1, kcalEach: 0, spoilDay: 9999, kg: 0.05 });
  const strip = () => { s.inventory = (s.inventory || []).filter(i => i.kind !== 'tent' && i.material !== 'branch' && (i.itemId || i.id) !== 'wood' && (i.itemId || i.id) !== 'lighter'); };
  // PREPARED: a node away from Haven, the bearer at 4,4, the ring around set
  const place = (dx, dy, tree) => {
    G.tbfight = null; G.pendingEncounter = null;
    G.map.px = hx + dx; G.map.py = hy + dy;
    try { G.reveal(G.map.px, G.map.py); } catch (e) { console.warn('reveal', e.message); }
    const d = G.genDetail(G.map.px, G.map.py);
    for (let y = 3; y <= 5; y++) for (let x = 3; x <= 5; x++) d[y][x] = 'grass';
    if (tree) d[3][5] = 'tree';
    s.mx = 4; s.my = 4; s.dayTicks = 300; s.kcal = 2500; s.hydration = 90; s.health = 80;
    strip(); G.state.fires = []; calls.length = 0;
  };
  const answer = () => { const ctx = {}; FR.answerFreezingNight(G, ctx); return { fr: ctx.freezeRead || {}, fa: ctx.fuelAhead || {} }; };
  const warnNow = () => (G.sleepPreview().warn || '');
  G.nightFreezes = () => true;

  // 1. nothing that burns, a tree beside: it gathers, lights and feeds
  place(3, 0, true); lighter();
  const r1 = answer();
  ok('with nothing to burn it gathers fallen branches from the tree beside it', calls.includes('gatherFallen') && r1.fa.fieldGathers >= 1 && r1.fa.fieldBranches >= 2, J({ calls, r1 }));
  ok('then lights a fire from them', r1.fr.fireMade === 1 && calls.indexOf('makeFire') > calls.indexOf('gatherFallen') && r1.fr.noFuel === 0, J({ calls, r1 }));

  // 1b. two branches in the pack, a tree beside: the fire takes both, and it gathers more to feed it
  place(3, 2, true); lighter(); s.inventory.push({ material: 'branch', units: 2, name: 'Branch', kcalEach: 0, spoilDay: 9999, kg: 0.5 });
  const r1b = answer();
  ok('it lights from the pack without gathering first', calls[0] === 'makeFire' && r1b.fr.fireMade === 1, J({ calls, r1b }));
  ok('and feeds it from more it gathers', r1b.fr.fed >= 1 && calls.indexOf('gatherFallen') > calls.indexOf('makeFire') && calls.lastIndexOf('feedFire') > calls.indexOf('gatherFallen'), J({ calls, r1b }));
  ok('it gathers no more than its limit in a night', r1.fa.fieldGathers <= 2 * (FA ? FA.GATHERS : 6), J(r1.fa));

  // 2. no tree beside: it cannot, and says why
  place(3, 1, false); lighter();
  const r2 = answer();
  ok('with no tree beside it, nothing is gathered and it sleeps exposed', !calls.includes('gatherFallen') && r2.fa.fieldNoDeadfall === 1 && r2.fr.noFuel === 1 && r2.fr.exposed === 1, J({ calls, r2 }));

  // 3. too late in the day for a fire: it does not gather
  place(3, -1, true); lighter(); s.dayTicks = (G.TIME && G.TIME.TICKS_PER_DAY || 512) - 60;
  const r3 = answer();
  ok('too late for a fire, it gathers nothing', !calls.includes('gatherFallen') && r3.fa.fieldNoTime === 1, J({ calls, r3 }));

  // 4. fuel in the pack already: it does not gather to light
  place(-3, 1, true); lighter(); G.addWood(3);
  const r4 = answer();
  ok('with logs in the pack it lights without gathering first', r4.fr.fireMade === 1 && calls.indexOf('makeFire') >= 0 && (calls.indexOf('gatherFallen') < 0 || calls.indexOf('gatherFallen') > calls.indexOf('makeFire')), J({ calls, r4 }));
  G.nightFreezes = freeze0;

  // 5. home, the stores under two nights of wood: the pack's fuel goes in the stash
  // PREPARED: the stash's fuel emptied, so the woodpile alone says how short the hearth is
  const noStashFuel = () => { const m = G.stashState().materials; m.wood = 0; m.branch = 0; };
  const home = () => { G.tbfight = null; G.map.px = hx; G.map.py = hy; s.insideHaven = true; strip(); noStashFuel(); calls.length = 0; };
  const stashMats = () => Object.assign({}, (v.stash || {}).materials || {});
  home(); v.wood = 0; G.addWood(2); s.inventory.push({ material: 'branch', units: 4, name: 'Branch', kcalEach: 0, spoilDay: 9999, kg: 0.5 });
  const sd5 = G.havenStoresDays(), m0 = stashMats(), logs0 = G.havenFuelLogs();
  const c5 = {};
  if (FA) FA.stashForHearth(G, c5);
  const m1 = stashMats();
  ok('the stores read short of wood (prepared)', sd5.wood != null && sd5.wood < 2, J(sd5));
  ok('the pack\'s logs and branches go in the stash for the hearth', (m1.wood || 0) - (m0.wood || 0) === 2 && (m1.branch || 0) - (m0.branch || 0) === 4 && G.woodCount() === 0 && G.havenFuelLogs() > logs0 && (c5.fuelAhead || {}).stashedLogs === 2, J({ m0, m1, fa: c5.fuelAhead }));

  // 6. plenty of wood: nothing is stashed
  home(); v.wood = 400; G.addWood(2);
  const c6 = {};
  if (FA) FA.stashForHearth(G, c6);
  ok('with wood for many nights the pack keeps its logs', G.woodCount() === 2 && !calls.includes('donateMaterial'), J({ calls, sd: G.havenStoresDays() }));

  // 7. away from Haven the stash is out of reach: nothing is pressed
  G.map.px = hx + 3; G.map.py = hy; v.wood = 0; calls.length = 0;
  const c7 = {};
  if (FA) FA.stashForHearth(G, c7);
  ok('away from Haven nothing is stashed', !calls.includes('donateMaterial') && G.woodCount() === 2, J(calls));

  // 8. playloop: home with the stores short, finishAtHome stashes the fuel
  // PREPARED: a light pack (the logs alone), so the over-half Stash does not take them first
  home(); v.wood = 0; s.inventory = []; G.addWood(3);
  const P = PL.field.surface(G), c8 = {};
  PL.fuel.finishAtHome(P, c8);
  ok('playloop home with the hearth short stashes its logs', G.woodCount() === 0 && calls.includes('donateMaterial') && (c8.fuelAhead || {}).stashedLogs === 3, J({ calls, fa: c8.fuelAhead }));

  // 9. playloop: out at a place with a tree, the hearth short: it gathers firewood
  place(2, 0, true); noStashFuel(); v.wood = 0; G.dayPart = 0;
  const c9 = {};
  const n9 = PL.fuel.hearthWood(P, c9, 2);
  ok('playloop gathers firewood at a place when the hearth is short', n9 >= 1 && calls.includes('gatherFallen') && (c9.fuelAhead || {}).outBranches >= 1, J({ n9, calls, fa: c9.fuelAhead, acts: (P.areaActions() || []).map(a => a.label) }));
  ok('and no more than its limit', n9 <= (FA ? FA.OUT_GATHERS : 6), J(n9));

  // 10. playloop: the hearth well stocked, no firewood is gathered
  place(2, 1, true); v.wood = 400; G.dayPart = 0;
  const n10 = PL.fuel.hearthWood(P, {}, 2);
  ok('playloop gathers no firewood with the hearth stocked', n10 === 0 && !calls.includes('gatherFallen'), J({ n10, calls }));

  // 11. the evenings call it: capable.daily and playloop's place work
  let cs = 0, ph = 0;
  if (FA) {
    const f0 = FA.stashForHearth, h0 = FA.hearthShort;
    FA.stashForHearth = function () { cs++; return 0; };
    FA.hearthShort = function () { ph++; return false; };
    const { capable } = require(path.join(__dirname, 'policies', 'capable.js'));
    try { capable.daily(G, {}); } catch (e) { console.warn('capable.daily', e.message); }
    place(2, -1, true); G.dayPart = 0;
    try { PL.fuel.workPlace(P, { plToday: { kind: 'explore' } }, 'explore'); } catch (e) { console.warn('workPlace', e.message); }
    FA.stashForHearth = f0; FA.hearthShort = h0;
  }
  ok('capable.daily puts fuel by for the hearth each evening', cs === 1, J(cs));
  ok('playloop\'s place work reads the hearth\'s wood', ph >= 1, J(ph));

  process.stdout.write(`\n${pass} passed, ${fail} failed\n`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
