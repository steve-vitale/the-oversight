#!/usr/bin/env node
// test-strike-real-fight.js (F1, 2026-12-29). Steve: "Rivals need to play the
// game like any other village. You keep describing cheap mechanics instead of
// a living world competing against you." Haven's strike on a village (and the
// plunder, which shares strikeMeet) is the real line fight, the one a raid on
// Haven is fought with (villageAgency _raidLineFight, fieldFight per foe):
//   1. the hurt are those whose health fell in it; no week-long flag is written
//      (membership woundedUntil); the wounds mend as any wound does;
//   2. who died, died in it, as a raid, and lies at the fire they struck;
//      the living walk home (their own place is kept);
//   3. if their people outlast Haven's line the strike is repulsed: no yoke,
//      no spoils, their stores untouched;
//   4. otherwise the spoils are what the living carry, out of their stores.
// Failing controls, the same checks against the cheap ways: a tally that
// names the hurt without a blow fails (1); a strike that never takes its
// fighters to the village leaves the body at Haven and fails (2).
// Usage: node scripts/test-strike-real-fight.js [seed]
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 64301;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const v = G.state.village;
  v.health = v.health || {};
  const hav = G.havenNodeXY();
  const ovs = (G.state.otherVillages || []).filter(o => o && !o.extinct && o.x != null && !(o.x === hav.x && o.y === hav.y));
  ok('scene: a village to strike', ovs.length > 0, J(ovs.length));
  const tv = ovs[0];
  if (!Array.isArray(tv.roster) || !tv.roster.length) G.genVillageRoster(tv);
  const keep = tv.roster.slice(), keepAlive = keep.map(p => p.alive);
  const setTemper = (t) => { tv.roster.forEach(p => { p.temperament = t; }); if (tv.inner) delete tv.inner.mind; tv.faces = null; };
  const reset = (t, pantry) => {
    tv.roster = keep.slice(); keep.forEach((p, i) => { p.alive = keepAlive[i]; });
    setTemper(t); tv.extinct = false; tv.population = 50; tv.pantryKcal = pantry; tv.disarray = null;
  };
  const living = () => G.npcIds().filter(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead && (v.roster || []).includes(id));
  const causes = [];
  const rd0 = G.registerDeath;
  G.registerDeath = function (o) { causes.push(o && o.cause); return rd0.apply(this, arguments); };
  const corpseOf = (vid) => (G.corpses() || []).find(c => c.villagerId === vid);

  // One strike, through answerRaid, read back.
  function strike(temper, n, weakLast) {
    reset(temper, 100000);
    const link = G.linkWith && G.linkWith(tv.id);
    if (link && G.breakLink) G.breakLink(link.id, 'test');
    const us = living().slice(0, n);
    us.forEach(id => { v.health[id] = 100; delete (v.nodePos || {})[id]; });
    if (weakLast) v.health[us[us.length - 1]] = 1;
    const hp0 = {}, place0 = {};
    for (const id of us) { hp0[id] = v.health[id]; place0[id] = J(G.npcNode(id)); }
    const wu0 = J(G.mshipState().woundedUntil || {});
    const theirKcal0 = tv.pantryKcal;
    causes.length = 0;
    let meet = null;
    const m0 = G.strikeMeet;
    G.strikeMeet = function () { meet = m0.apply(this, arguments); return meet; };
    G.state.pendingRaid = { target: tv.id, fighters: us.slice(), day: G.state.scholar.day || 0 };
    let r;
    try { r = G.answerRaid('strike'); } finally { G.strikeMeet = m0; }
    return { us, hp0, place0, wu0, theirKcal0, meet, r };
  }
  const healthReal = (x) => {
    const hurt = x.us.filter(id => !(G.getPerson(id) || {}).dead && (v.health[id] == null ? 100 : v.health[id]) < x.hp0[id]);
    return x.meet && J(hurt.slice().sort()) === J((x.meet.wounded || []).slice().sort()) && J(G.mshipState().woundedUntil || {}) === x.wu0
      && (x.meet.wounded || []).every(id => (v.health[id] == null ? 100 : v.health[id]) < x.hp0[id]);
  };
  const deathsReal = (x) => {
    const dead = x.us.filter(id => (G.getPerson(id) || {}).dead);
    const lie = dead.every(id => { const c = corpseOf(id); return c && c.node && c.node.x === tv.x && c.node.y === tv.y; });
    const home = x.us.filter(id => dead.indexOf(id) < 0).every(id => J(G.npcNode(id)) === x.place0[id]);
    return x.meet && J(dead.slice().sort()) === J((x.meet.dead || []).slice().sort()) && causes.filter(c => c === 'raid').length === dead.length && lie && home;
  };
  const spoilsReal = (x) => {
    if (!x.meet) return false;
    if (x.meet.failed) return x.r === 'repulsed' && tv.pantryKcal === x.theirKcal0 && x.meet.loot === 0;
    return x.r && x.r.id && tv.pantryKcal === x.theirKcal0 - x.meet.loot;
  };

  // The real strikes: a bold village stands everyone grown, a gentle one few.
  let sawDeath = false, sawHurt = false, sawRepulsed = false, sawTaken = false;
  for (let i = 0; i < 6; i++) {
    const x = strike(i % 2 ? 'gentle' : 'bold', 4, i % 2 === 0);
    if (!x.meet) { ok('strike ' + i + ': the meeting ran', false); continue; }
    ok('strike ' + i + ': the hurt are those the fight hurt, health not a flag', healthReal(x), J({ w: x.meet.wounded, hp: x.us.map(id => v.health[id]) }));
    ok('strike ' + i + ': the dead died in the fight as a raid and lie at the fire; the living kept their place', deathsReal(x), J({ d: x.meet.dead, causes }));
    ok('strike ' + i + ': repulsed takes nothing; a won strike takes what the living carry', spoilsReal(x), J({ failed: x.meet.failed, loot: x.meet.loot, r: typeof x.r }));
    sawDeath = sawDeath || x.meet.dead.length > 0; sawHurt = sawHurt || x.meet.wounded.length > 0;
    sawRepulsed = sawRepulsed || !!x.meet.failed; sawTaken = sawTaken || !x.meet.failed;
  }
  ok('the strikes covered a death and a wound', sawDeath && sawHurt, J({ sawDeath, sawHurt }));
  ok('the strikes covered a repulse and a conquest', sawRepulsed && sawTaken, J({ sawRepulsed, sawTaken }));

  // CONTROL 1: a tally that names the hurt without a blow (the old headcount).
  const lf0 = G._raidLineFight;
  G._raidLineFight = function (ov, foes, muster) { return { dead: [], wounded: muster.slice(), fled: [], theirDead: 0, theirFled: 0, fallenFoes: [], standing: 0, left: muster.length }; };
  const c1 = strike('gentle', 3, false);
  G._raidLineFight = lf0;
  ok('control: a headcount tally with no blows fails the health check', !healthReal(c1), J(c1.meet && c1.meet.wounded));
  // CONTROL 2: the fighters never go to the village; a death lies at Haven.
  const set0 = G.npcSetNode;
  G.npcSetNode = function () {};
  let c2 = null;
  for (let i = 0; i < 4 && !(c2 && c2.meet && c2.meet.dead.length); i++) c2 = strike('bold', 4, true);
  G.npcSetNode = set0;
  ok('control: scene, a death with the fighters left at home', !!(c2 && c2.meet && c2.meet.dead.length), J(c2 && c2.meet && c2.meet.dead));
  ok('control: a strike that never reaches the village fails the body check', !(c2 && deathsReal(c2)));

  G.registerDeath = rd0;
  tv.roster = keep.slice(); keep.forEach((p, i) => { p.alive = keepAlive[i]; });
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
