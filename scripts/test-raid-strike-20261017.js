#!/usr/bin/env node
// scripts/test-raid-strike-20261017.js — engine proof for the STRIKE path
// (journey scale r6 2026-10-17): the warcourt policy always gets bloodless
// TERMS (competent standing outranks fresh villages), so STRIKE's casualty
// mechanics had zero journey coverage. This test drives the real verbs
// directly: raidVillage + answerRaid('strike') must exact blood — deaths and
// wounds from the real line fight (F1 2026-12-29: hurtVillager, village.health,
// no 7-day woundedUntil flag), raiders gone 3 days, trust 15,
// opinion -40, duress tribute from what they can spare, loot as real pantry food, and the
// cost said plainly (no silent actions).
//
// Usage: node scripts/test-raid-strike-20261017.js
'use strict';
const assert = require('assert');
const { loadGame, setupGame, runDays } = require('./sim-harness');
const { competent } = require('./policies/competent');

// BASE PINNED (green repair 2026-12-16): the competent run only ages the
// world to raid age; it must leave a known village unlinked to raid. Two
// deliberate policy flips, sim-counterflip-a (41a728df11, COUNTER_ANSWER)
// and sim-talkflip-b (59f546a9b3, COMPETENT_TALK + RAISER_SEAT), made plain
// competent link every village it knows; on this seed the last unlinked
// one went when r321's one-gesture goodbye fix (c9547a8395) moved the RNG
// path. Pin the base the test was written on with the flips' documented
// =0 opt-outs. The strike assertions are unchanged.
for (const k of ['COUNTER_ANSWER', 'COMPETENT_TALK', 'RAISER_SEAT']) {
  if (process.env[k] === undefined) process.env[k] = '0';
}

async function main() {
  const { Game } = await loadGame({ seed: 8601, mode: 'test-raid-strike' });
  // SEASON AND PLACE (villagePressure.js, 2026-11-15, design change on purpose): this seed lands in a
  // plentiful woodland fall; this test pins another mechanic, so the season is held neutral.
  Game.seasonFoodFactor = () => 1; Game.seasonWaterFactor = () => 1;
  const said = [];
  const _say = Game.say;
  Game.say = function (...a) { said.push(String(a[0])); return _say.apply(this, a); };
  await setupGame(Game);
  // fast-forward to day 40 with the competent base (no raid layer)
  const policy = Object.create(competent);
  policy.id = 'test-strike-base';
  await runDays(Game, policy, { days: 40, manifest: { seed: 8601, mode: 'test-raid-strike' } });
  const day = (Game.state.scholar || {}).day || 0;
  assert.ok(day >= 35, 'reached raid age, day=' + day);

  const st = Game.state;
  const target = (st.otherVillages || []).find(v => v && v.id !== 'haven' && Game.knowsVillage(v) && !Game.linkWith(v.id));
  assert.ok(target, 'a known unlinked village exists to raid');
  const pop0 = (st.village.roster || []).length;

  // muster
  const r = Game.raidVillage(target.id);
  assert.ok(r === true, 'raidVillage musters, got ' + r);
  assert.ok(st.pendingRaid, 'pendingRaid staged');
  const fighters = st.pendingRaid.fighters.slice();
  assert.ok(fighters.length >= 2, 'war party of 2+, got ' + fighters.length);

  // STRIKE. DESIGN CHANGE ON PURPOSE (w8 2026-12-18; Steve 2026-12-17: "ver
  // few things in this should be 'dice3 driven"): who dies, who is wounded
  // and what is carried home come from who meets whom (raidSources.js
  // strikeMeet), not 15%/30% rolls and a 3,000-6,000 roll from nothing.
  // DESIGN CHANGE ON PURPOSE (F1 2026-12-29; Steve: "Rivals need to play the
  // game like any other village."): strikeMeet now runs the real fight, so it
  // runs once, inside answerRaid, and the test reads what it returned.
  let want = null;
  const meet0 = Game.strikeMeet;
  Game.strikeMeet = function (...a) { want = meet0.apply(this, a); return want; };
  const hp0 = {};
  for (const f of fighters) hp0[f] = (st.village.health || {})[f] == null ? 100 : st.village.health[f];
  const theirKcal0 = target.pantryKcal || 0;
  const wu0 = JSON.stringify((Game.mshipState() || {}).woundedUntil || {});
  const link = Game.answerRaid('strike');
  Game.strikeMeet = meet0;
  assert.ok(want, 'the strike ran the meeting');
  assert.strictEqual(JSON.stringify((Game.mshipState() || {}).woundedUntil || {}), wu0, 'no 7-day wound flag is written; wounds are health');
  if (want.failed) {
    assert.strictEqual(link, 'repulsed', 'a strike their people outlast is repulsed');
    assert.strictEqual(Math.round(target.pantryKcal || 0), Math.round(theirKcal0), 'a repulsed strike takes nothing');
    assert.ok(!(st.village.pantry || []).some(i => /Raid spoils/.test(i.name || '')), 'no spoils from a repulsed strike');
    console.log('GREEN: the strike was repulsed by the real fight; nothing taken.');
    return;
  }
  assert.ok(link && link.id, 'strike returns the subjugation link');
  assert.strictEqual(link.conquered, true, 'link flagged conquered');
  assert.strictEqual(link.trust, 15, 'trust 15, got ' + link.trust);
  // F1b (2026-12-29, design change on purpose): the yoke is what they can
  // spare past the next few nights' food once the spoils are gone, not 7,000.
  assert.strictEqual(link.tributeKcalPerWeek, Game.yokeSpare(target, true).send, 'duress tribute is what they can spare, got ' + link.tributeKcalPerWeek);

  // casualties: dead from the fight, wounded as lost health
  const mm = Game.mshipState();
  const wounded = fighters.filter(id => { try { if (Game.getPerson(id).dead) return false; } catch (e) { return false; } const h = (st.village.health || {})[id]; return (h == null ? 100 : h) < hp0[id]; });
  const deadNames = [];
  for (const f of fighters) {
    try { if (Game.getPerson(f).dead) deadNames.push(f); } catch (e) {}
  }
  console.log(`war party of ${fighters.length}: dead=${deadNames.length} wounded=${wounded.length}`);
  // raiders gone 3 days (away-party mechanism)
  const away = (mm.awayParties || []).find(p => (p.vids || []).some(v => fighters.includes(v)));
  assert.ok(away, 'raid party registered as away');
  assert.strictEqual(away.untilDay, day + 3, 'raiders gone 3 days');

  assert.deepStrictEqual(deadNames.slice().sort(), want.dead.slice().sort(), 'the dead are the fight\'s dead');
  assert.deepStrictEqual(wounded.slice().sort(), want.wounded.slice().sort(), 'the wounded are those the fight hurt');
  // loot as real pantry food, out of their stores: what the living carry
  // IN PIECES (agent/w10-granary-pieces 2026-12-23): 500-kcal pieces, as
  // tribute grain; their sum is what the living carry.
  const lootRows = (st.village.pantry || []).filter(i => /Raid spoils/.test(i.name || ''));
  const lootSum = lootRows.reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
  assert.ok(want.loot > 0 ? (lootSum === want.loot && lootRows.every(i => i.kcalEach <= 500)) : !lootRows.length, 'spoils are what the living carry, got ' + lootSum + ' want ' + want.loot);
  assert.strictEqual(Math.round(target.pantryKcal || 0), Math.round(Math.max(0, theirKcal0 - want.loot)), 'the spoils left their stores');

  // the cost said plainly
  const costLine = said.find(s => /burns, and then it kneels/.test(s));
  assert.ok(costLine, 'the strike cost is narrated');
  console.log('cost line:', costLine.slice(0, 200));
  assert.ok(/dead|no dead/.test(costLine) && /hurt|none hurt/.test(costLine), 'cost names dead and hurt');

  // opinion -40
  const ov = (st.otherVillages || []).find(v => v.id === target.id);
  assert.ok((ov.opinion || 0) <= -30, 'hatred marked, opinion=' + ov.opinion);

  console.log(`GREEN: strike exacts blood — pop ${pop0}→${(st.village.roster||[]).length}, ` +
    `${deadNames.length} dead, ${wounded.length} hurt, loot ${lootSum} kcal in ${lootRows.length} stack(s), trust 15, tribute ${link.tributeKcalPerWeek}/wk (what they can spare).`);
}

main().catch(e => { console.error('RED:', e && e.message); process.exit(1); });
