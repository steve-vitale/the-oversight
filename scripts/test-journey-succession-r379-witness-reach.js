// Proof: journey-succession r379 — witness-variant reach
// (r368 metric-review blank #1: REL-WITNESS positive arm 0/3 qualifying
// draws, witness sittings named the dead 3/3, variant servings 0).
// Mechanism: the witness lines live only in the mourning opener pool
// (t2gen_lately) as 2 of 11 single-name templates (9 generic + 2
// witness; less when bond/veteran variants also join), 2 of 6
// multi-name. Follow-up mourning pools carry no relationship variant.
// Pick is uniform (convoPick), acute window 3 days — most witness
// speakers get one ~18% draw, so relationship-specific grief is
// structurally inaudible for the thinnest-supply arm.
// Fix: relationship-variant lines carry majority weight in the
// mourning opener pool when their gate holds (each variant enters
// the pool 3x); generics stay reachable; no-relationship speakers
// keep today's pool exactly.
// Cases: wit-single (share + serve rate), wit-multi, bond-single
// (same weighting), stranger control (pool unchanged, no variants),
// wit-bond (both gates, witness still reachable).
// Usage: node scripts/test-journey-succession-r379-witness-reach.js [case]
'use strict';
const { execFileSync } = require('child_process');
const CASE = process.argv[2] || 'all';
const CASES = ['wit-single', 'wit-multi', 'bond-single', 'stranger', 'wit-bond'];
const WIT = ['I was there when {mname} fell', 'I saw {mname} go down'];
const BOND = ['was my person at this fire', 'Really knew them'];
const isWit = l => WIT.some(f => String(l).includes(f));
const isBond = l => BOND.some(f => String(l).includes(f));

async function runCase(mode) {
  const { loadGame, setupGame } = require('./sim-harness.js');
  const { Game } = await loadGame({ seed: 37901, mode: 'succession-r379-witness-reach-proof', fullTelemetry: true });
  await setupGame(Game);
  const v = Game.state.village || {};
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  const results = [];
  const ok = (label, cond, detail) => results.push([label, !!cond, String(detail == null ? '' : detail)]);
  ok(mode + ': roster >= 3', roster.length >= 3, 'roster=' + roster.length);
  if (roster.length < 3) { console.log('FAIL roster too small'); process.exit(1); }
  const speaker = roster[0];
  const deadId = roster[1];
  const dead2Id = roster[2];
  Game.state.scholar.day = 50;
  // Fresh person corpse(s): the lately-mourning supply. Witnesses carry
  // the speaker only in wit cases; bond staged via bond store if present.
  v.grief = 2;
  Game.state.corpses = Game.state.corpses || [];
  const corpse = (id, witnesses) => ({ kind: 'person', villagerId: id, name: 'Dead ' + id, dayDied: 50, cause: 'monster', witnesses });
  if (mode === 'wit-multi') Game.state.corpses.push(corpse(dead2Id, []), corpse(deadId, [speaker]));
  else Game.state.corpses.push(corpse(deadId, mode.startsWith('wit') ? [speaker] : []));
  if (mode === 'bond-single' || mode === 'wit-bond') {
    // bondGet reads the bond store; stage a close bond speaker<->dead.
    v.bonds = v.bonds || {};
    v.bonds[Game.bondKey(speaker, deadId)] = { v: 40, depth: 1, day: 50, dayGain: 0 };
    const rel0 = Game.t2MournRel(speaker, { deadId, witnesses: mode === 'wit-bond' ? [speaker] : [] });
    ok(mode + ': bondClose premise', rel0.bondClose === true, JSON.stringify(rel0));
  }
  const ev = Game.t2LatelyEvent(speaker);
  ok(mode + ': mourning event premise', ev && ev.kind === 'mourning', JSON.stringify(ev && ev.kind));
  const pool = Game.t2gen_lately(speaker);
  const witN = pool.filter(isWit).length;
  const bondN = pool.filter(isBond).length;
  console.log(mode + ' pool=' + pool.length + ' wit=' + witN + ' bond=' + bondN);
  // Serve rate: 300 fresh draws through the real pick, ledger reset
  // each draw (one-draw-per-speaker is the wild shape).
  let witServes = 0, bondServes = 0;
  for (let i = 0; i < 300; i++) {
    const c = Game.convoGet(speaker);
    c.said = {}; c.saidKeyOrder = [];
    const line = Game.convoPick(speaker, 't2:lately', pool.slice());
    if (isWit(line)) witServes++;
    if (isBond(line)) bondServes++;
  }
  console.log(mode + ' serves/300 wit=' + witServes + ' bond=' + bondServes);
  if (mode === 'wit-single') {
    ok('wit-single: witness share >= 1/3 of pool', witN / pool.length >= 1 / 3, witN + '/' + pool.length);
    ok('wit-single: witness serve rate >= 1/3', witServes / 300 >= 1 / 3, witServes + '/300');
    ok('wit-single: generics still reachable', witServes < 290, witServes + '/300');
  }
  if (mode === 'wit-multi') {
    ok('wit-multi: witness share >= 1/2 of pool', witN / pool.length >= 1 / 2, witN + '/' + pool.length);
    ok('wit-multi: witness serve rate >= 1/2', witServes / 300 >= 1 / 2, witServes + '/300');
  }
  if (mode === 'bond-single') {
    ok('bond-single: bond share >= 1/3 of pool', bondN / pool.length >= 1 / 3, bondN + '/' + pool.length);
    ok('bond-single: bond serve rate >= 1/3', bondServes / 300 >= 1 / 3, bondServes + '/300');
    ok('bond-single: no witness lines without witness gate', witN === 0, 'wit=' + witN);
  }
  if (mode === 'stranger') {
    ok('stranger: pool is exactly the 9 generics', pool.length === 9, 'pool=' + pool.length);
    ok('stranger: no variant lines', witN === 0 && bondN === 0, 'wit=' + witN + ' bond=' + bondN);
  }
  if (mode === 'wit-bond') {
    ok('wit-bond: witness lines present', witN > 0, 'wit=' + witN);
    ok('wit-bond: witness serve rate >= 1/5', witServes / 300 >= 1 / 5, witServes + '/300');
    ok('wit-bond: bond serve rate >= 1/5', bondServes / 300 >= 1 / 5, bondServes + '/300');
  }
  let fails = 0;
  for (const [label, pass, detail] of results) {
    console.log((pass ? 'PASS ' : 'FAIL ') + label + ' (' + detail + ')');
    if (!pass) fails++;
  }
  console.log(mode + ': ' + (fails ? fails + ' FAIL' : 'ALL PASS'));
  process.exit(fails ? 1 : 0);
}

if (CASE === 'all') {
  let bad = 0;
  for (const c of CASES) {
    try { execFileSync(process.execPath, [__filename, c], { stdio: 'inherit' }); }
    catch (e) { bad++; }
  }
  console.log(bad ? 'PROOF RED: ' + bad + ' case(s) failing' : 'PROOF GREEN: all cases pass');
  process.exit(bad ? 1 : 0);
} else {
  runCase(CASE).catch(e => { console.error(e); process.exit(1); });
}
