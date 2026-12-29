// test-fires-between.js — what passes between fires (R6/R7, Steve 2026-12-29:
// "Rivals need to play the game like any other village." / "Rivalry should be
// a product of fate for villages who happen to be near eachother with
// conflicting needs or personalities etc. not pre programmed conflict.").
//
// Proves, on the shared kit:
//   1. one drive, any fire: toward Haven it is the raid drive unchanged;
//      toward a village it reads that village (known, allied, its regard,
//      its people lost, the larder gap) from the same parts
//   2. a demand asks what closes the greed gap down to greedGapDays
//   3. at the top of the resolve a stronger fire driven by greed demands; a
//      hungry one raids (rivals.js _rivalPairsDaily)
//   4. the demanded answer through their own standing: pay when they
//      cannot stand, refuse when they can, ask allies who think better of
//      them (who then stand with them in the raid that follows)
//   5. a raid between fires: who comes against who stands, the spoils the
//      unmet carry, the front that falls; each side remembers
//   6. the raided raid back, through their own drive
//   7. working near another fire teaches them it is there; a take on its
//      own ground costs its regard; Haven's fire is learned the same way (R11)
//   8. toward Haven, the top of the warning ladder sends an envoy instead
//      of the raid when the drive says ask
//   9. the road is read from those deeds; old slights fade
//  10. the game's own day runs it
//
// Run: node scripts/godpath/test-fires-between.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-fires-between');

(async () => {
  const G = await K.load({ seed: 64303 });
  K.newRun(G);
  const S = G.state;
  const RA = G.data.migration.raids, RC = G.data.migration.rivals;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct);
  for (const o of ovs) G._villageEnsure(o);
  const [A, B, Cv] = ovs;
  const day = () => (S.scholar || {}).day || 0;
  const per = o => Math.max(1, o.population | 0) * 2000;
  const kv = G.villageKnowsVillage;
  let knows = {};
  G.villageKnowsVillage = function (a, b) { return knows[a + '>' + b] != null ? knows[a + '>' + b] : kv.call(this, a, b); };
  const know = (a, b, v) => { knows[a.id + '>' + b.id] = v !== false; };
  const temper = (o, t) => { o.roster.forEach(p => { p.temperament = t; if ((p.age | 0) < 18 || (p.age | 0) > 60) p.age = 30; }); if (o.inner) delete o.inner.mind; o.faces = null; G.ensureFaces(o); o.faces.leaderTemper = t; };
  const reset = () => {
    delete S.rivals; knows = {};
    for (const o of ovs) { o.regard = {}; o.lostTo = {}; o.allies = []; o.famine = false; o.pantryKcal = per(o) * 2; o.population = Math.max(o.population | 0, 6); }
    temper(A, 'bold'); temper(B, 'cautious'); temper(Cv, 'steady');
    for (const x of ovs) for (const y of ovs) if (x !== y) know(x, y, false);
  };

  T.section('1. one drive, any fire');
  reset();
  const toH = G.villageDriveToward(A, 'haven'), rd = G.villageRaidDrive(A);
  T.ok('toward Haven it is the raid drive, part for part', JSON.stringify(toH) === JSON.stringify(rd), JSON.stringify([toH, rd]));
  T.ok('CONTROL: a fire it does not know draws nothing', G.villageDriveToward(A, B).checked === 'unknown' && G.villageDriveToward(A, B).push === 0);
  know(A, B);
  A.famine = true; A.inner = A.inner || {}; A.inner.famineDays = 0;
  let dr = G.villageDriveToward(A, B);
  T.ok('known: its own hunger drives it toward the other', dr.checked == null && dr.parts.hunger === RA.hunger && dr.push > 0, JSON.stringify(dr));
  A.famine = false;
  T.ok('fed, with nothing between them, nothing drives it', G.villageDriveToward(A, B).push === 0);
  G._nudgeRegard(A.id, B.id, -50, 'test');
  dr = G.villageDriveToward(A, B);
  T.ok('its regard of that fire is the grudge (regard -50: half the grudge)', Math.abs(dr.parts.grudge - RA.grudge * 0.5) < 1e-9, JSON.stringify(dr.parts));
  A.lostTo = { [B.id]: 3 };
  T.ok('and the people it lost to it weigh it, as Haven\'s killings do', Math.abs(G.villageDriveToward(A, B).parts.grudge - RA.grudge * 0.5 * 2) < 1e-9);
  A.allies = [B.id];
  T.ok('CONTROL: an ally is not looked at that way', G.villageDriveToward(A, B).checked === 'allied');
  A.allies = [];

  T.section('2. a demand asks what closes the gap');
  reset(); know(A, B);
  A.pantryKcal = per(A) * 1; B.pantryKcal = per(B) * 20;
  dr = G.villageDriveToward(A, B);
  const aAfter = (A.pantryKcal + dr.want) / per(A), bAfter = (B.pantryKcal - dr.want) / per(B);
  T.ok('greed reads the larder gap past greedGapDays', dr.parts.greed > 0 && dr.want > 0, JSON.stringify(dr));
  T.ok('the demand leaves the gap at greedGapDays: their want met, the rest kept', Math.abs(bAfter - aAfter - RA.greedGapDays) < 0.01, JSON.stringify({ aAfter, bAfter }));
  T.ok('CONTROL: no gap past greedGapDays, nothing to ask', G.villageDemandKcal(per(A) * 3, A.population, per(B) * 7, B.population) === 0);

  T.section('3. at the top of the resolve: ask, or take');
  const runTo = (base, what) => { for (let d = 0; d < 80; d++) { if (what) what(); G._rivalPairsDaily(ovs, base + d); const hit = G.rivalsState().log.find(l => l.day >= base && l.by === A.id && /^(raid|demand-)/.test(l.kind)); if (hit) return hit; } return null; };
  reset(); know(A, B);
  // Greed at its fullest is near the line for the boldest; a small grudge
  // (one refused demand's worth and more) carries it over, greed still leading.
  G._nudgeRegard(A.id, B.id, -40, 'test');
  let act = runTo(1000, () => { A.pantryKcal = per(A) * 1; B.pantryKcal = per(B) * 30; });
  T.ok('a stronger fire driven by greed sends a demand, not spears', act && /^demand-/.test(act.kind), JSON.stringify({ act, dr: G.villageDriveToward(A, B), pair: G.rivalsState().pairs }));
  reset(); know(A, B);
  act = runTo(2000, () => { A.famine = true; A.pantryKcal = 0; B.pantryKcal = per(B) * 4; });
  T.ok('CONTROL: a starving fire, hunger leading, raids', act && act.kind === 'raid', JSON.stringify(act));

  T.section('4. the demanded answer through their own standing');
  reset();
  B.pantryKcal = 50000;
  let s = { intent: 0, lastRaid: -999, paid: 0 };
  T.ok('cannot stand against those who would come: it pays', G._pairDemand(A, B, 4000, s, day(), ovs) === 'pay' && B.pantryKcal === 46000);
  T.ok('paying: the demander thinks better of it, it thinks worse of the demander', G.villageRegard(A.id, B.id) === RC.paidOpinion && G.villageRegard(B.id, A.id) === -RC.paidOpinion);
  reset();
  temper(B, 'bold');
  s = { intent: 0, lastRaid: -999, paid: 0 };
  T.ok('can stand: it refuses', G._pairDemand(A, B, 4000, s, day(), ovs) === 'refuse');
  T.ok('a refusal is an insult: the demander\'s resolve gains refuseIntent and its regard falls', s.intent === RC.refuseIntent && G.villageRegard(A.id, B.id) === -RC.refuseOpinion);
  reset();
  B.allies = [Cv.id]; Cv.allies = [B.id]; know(Cv, A); temper(Cv, 'bold');
  G._nudgeRegard(Cv.id, B.id, 10, 'test');
  s = { intent: 0, lastRaid: -999, paid: 0 };
  T.ok('too weak alone, it asks an ally who thinks better of it; together they stand and refuse', G._pairDemand(A, B, 4000, s, day(), ovs) === 'ally' && s.helpers && s.helpers[0] === Cv.id, JSON.stringify(s));
  G.rivalsState().pairs = { [A.id + '>' + B.id]: s };
  const stoodAlone = G.villageRaidParty(B).length;
  const res = G.villageRaidsVillage(A, B);
  T.ok('the ally\'s people stand with it when the raid comes', res.stood === stoodAlone + G.villageRaidParty(Cv).length && res.helpers[0] === Cv.id, JSON.stringify(res));
  T.ok('and the ally remembers who came', G.villageRegard(Cv.id, A.id) === RC.raidedOpinion);
  reset();
  B.allies = [Cv.id]; Cv.allies = [B.id]; know(Cv, A); temper(Cv, 'bold');
  G._nudgeRegard(Cv.id, A.id, 20, 'test');
  B.pantryKcal = 100;
  s = { intent: 0, lastRaid: -999, paid: 0 };
  T.ok('CONTROL: an ally that thinks better of the demander does not come; with nothing to pay, it refuses alone', G._pairDemand(A, B, 4000, s, day(), ovs) === 'refuse' && !s.helpers);

  T.section('5. a raid between fires');
  reset();
  B.pantryKcal = 100000; A.pantryKcal = 0;
  const came = G.villageRaidParty(A, { target: B }).length, stood = G.villageRaidParty(B).length;
  const bp = B.population, ap = A.population;
  const r5 = G.villageRaidsVillage(A, B);
  T.ok('the raiders no defender meets carry spoilsCarry each home', came > stood && r5.loot === (came - stood) * RA.spoilsCarry && A.pantryKcal === r5.loot, JSON.stringify({ came, stood, r5 }));
  T.ok('outnumbered, the defence loses its front', r5.died === 1 && B.population === bp - 1 && A.population === ap && B.lostTo[A.id] === 1);
  T.ok('the raided think raidedOpinion worse of the raider', G.villageRegard(B.id, A.id) === RC.raidedOpinion);
  reset();
  temper(B, 'bold'); temper(A, 'cautious');
  const r5b = G.villageRaidsVillage(A, B);
  T.ok('CONTROL: met two to one, the raiders carry nothing and lose their front', r5b.loot === 0 && r5b.raiderDied === 1 && r5b.died === 0, JSON.stringify(r5b));

  T.section('6. the raided raid back, through their own drive');
  reset(); know(B, A); temper(B, 'bold');
  T.ok('CONTROL: before anything passes between them, nothing drives it', G.villageDriveToward(B, A).push === 0);
  G.villageRaidsVillage(A, B);
  T.ok('raided, its regard is a grudge toward the raider', G.villageDriveToward(B, A).parts.grudge > 0);
  // Prepared: the raider's bold are away; who would stand there is few.
  temper(A, 'cautious');
  // The raid emptied its stores: hungry and wronged.
  const back = (() => { for (let d = 0; d < 120; d++) { B.famine = true; B.pantryKcal = 0; G._rivalPairsDaily(ovs, 3000 + d); const h = G.rivalsState().log.find(l => l.day >= 3000 && l.by === B.id && l.village === A.id && l.kind === 'raid'); if (h) return h; } return null; })();
  T.ok('and in its own time, hungry and wronged, it comes for the raider', !!back && back.why.grudge > 0, JSON.stringify({ back, dr: G.villageDriveToward(B, A) }));

  T.section('7. near another fire');
  reset();
  const near = ovs.find(o => o !== A);
  const keep = [near.x, near.y];
  near.x = A.x + 1; near.y = A.y;
  for (const o of ovs) if (o !== A && o !== near) { o.x = 0; o.y = 8; }
  delete knows[A.id + '>' + near.id];
  const m = G.villageLoreOf('village:' + A.id); delete m[near.id];
  T.ok('CONTROL: not known before', !G.villageKnowsVillage(A.id, near.id));
  G.rivalStrip(A, 40);
  T.ok('working within sightReach of its fire, they see its smoke: seen-nearby', G.villageKnowsVillage(A.id, near.id) && (G.villageLoreEntry('village:' + A.id, near.id) || {}).how === 'seen-nearby');
  T.ok('a take on its own ground costs its regard (strainRegard a take)', G.villageRegard(near.id, A.id) <= -RC.strainRegard, String(G.villageRegard(near.id, A.id)));
  near.x = keep[0]; near.y = keep[1];

  T.section('7b. near Haven\'s fire (R11: Haven is learned the same way)');
  {
    const keepA = [A.x, A.y];
    A.x = 4; A.y = 7;
    const snapT = []; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t) snapT.push([t, t.stock]); }
    const setOnly = (sx, sy) => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.type !== 'haven') t.stock = (x === sx && y === sy) ? 5 : 0; } };
    const lh = G.villageLoreOf('village:' + A.id); delete lh.haven;
    setOnly(4, 8);
    G.rivalStrip(A, 1);
    T.ok('CONTROL: working their ground three tiles from Haven, they do not see it', !G.villageKnowsVillage(A.id, 'haven'));
    setOnly(4, 6);
    G.rivalStrip(A, 1);
    T.ok('working within sightReach of Haven\'s fire, they see its smoke: seen-nearby', G.villageKnowsVillage(A.id, 'haven') && (G.villageLoreEntry('village:' + A.id, 'haven') || {}).how === 'seen-nearby');
    for (const [t, st] of snapT) t.stock = st;
    A.x = keepA[0]; A.y = keepA[1];
  }

  T.section('8. toward Haven: asked before taken');
  reset();
  G.rivalsState();
  const R0 = G.raidState();
  const st = { intent: RA.raidAt, stage: 2, stageDay: day() - 10, lastRaid: -999 };
  R0.villages[A.id] = st;
  const v0 = R0.log.villageRaids | 0;
  S.pendingRaidDefense = null;
  G._raidStep('v', A.id, st, day(), { name: A.name, party: 5, drive: { demands: true, want: 2500, parts: { greed: 1 } } });
  T.ok('the drive says ask: an envoy with its want, no raid', G.rivalDemands().some(q => q.villageId === A.id && q.kcal === 2500) && (R0.log.villageRaids | 0) === v0 && !S.pendingRaidDefense);
  const st2 = { intent: RA.raidAt, stage: 2, stageDay: day() - 10, lastRaid: -999 };
  R0.villages[B.id] = st2;
  G._raidStep('v', B.id, st2, day(), { name: B.name, party: 5, drive: { demands: false, want: 0, parts: { hunger: 1 } } });
  T.ok('CONTROL: the drive says take: the raid comes', (R0.log.villageRaids | 0) === v0 + 1);
  S.pendingRaidDefense = null;

  T.section('9. the road is read from its deeds; old slights fade');
  reset();
  T.ok('nothing done: no road', G.rivalRoad(A).road === null);
  B.pantryKcal = 50000;
  G._pairDemand(A, B, 3000, { intent: 0, lastRaid: -999, paid: 0 }, day(), ovs);
  T.ok('a demand paid to it: domination', G.rivalRoad(A).road === 'domination', JSON.stringify(G.rivalRoad(A)));
  G._rivalDeed(A, 'raid'); G._rivalDeed(A, 'raid');
  T.ok('more raids since: chaos', G.rivalRoad(A).road === 'chaos');
  G._nudgeRegard(B.id, A.id, -10, 'test');
  const was = G.villageRegard(B.id, A.id);
  G._rivalPairsDaily(ovs, 7 * 1000);
  T.ok('a week turns: an old slight fades by regardFade', G.villageRegard(B.id, A.id) === was + RC.regardFade, was + ' -> ' + G.villageRegard(B.id, A.id));

  T.section('10. the game\'s own day runs it');
  let ran = 0;
  const pd = G._rivalPairsDaily;
  G._rivalPairsDaily = function () { ran++; return pd.apply(this, arguments); };
  await (K.quietDay ? K.quietDay(G) : G.endDay());
  G._rivalPairsDaily = pd;
  T.ok('endDay runs every fire\'s look at every fire', ran === 1);

  G.villageKnowsVillage = kv;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
