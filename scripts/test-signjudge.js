#!/usr/bin/env node
// test-signjudge.js — what witnesses saw counts (w13, lead 2026-12-24).
// B1: a Producer sign carries what the witnesses saw, and a party walks
//     to it only if it judges it can win with what is known.
// B2: someone who fled a kind of beast hopeless today does not join a
//     fight with it again today, unless it comes to Haven.
// B3: someone below the line nobody sets out under turns for home.
'use strict';
const { loadGame, setupGame, quietLog } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }

const CASES = ['homeward', 'fledkind', 'signseen', 'signjudge', 'heard'];
const which = process.argv[2];
if (!which) {
  const { spawnSync } = require('child_process');
  let p = 0, f = 0;
  for (const c of CASES) {
    const r = spawnSync(process.execPath, [__filename, c], { encoding: 'utf8' });
    const out = (r.stdout || '') + (r.stderr || '');
    out.split('\n').filter(l => /^  (ok|FAIL)/.test(l)).forEach(l => console.log(l));
    const m = /signjudge: (\d+) passed, (\d+) failed/.exec(out);
    if (m) { p += +m[1]; f += +m[2]; } else { f++; console.log('  FAIL case ' + c + ' did not report\n' + out.slice(-800)); }
  }
  console.log(`\nsignjudge: ${p} passed, ${f} failed`);
  process.exit(f ? 1 : 0);
}

async function fresh(seed) {
  const { Game } = await loadGame({ seed, mode: 'signjudge', landing: 'varied' });
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village; v.health = v.health || {};
  const ppl = (v.roster || []).filter(id => id !== Game.villagerId && !(Game.vpOf(id) || {}).dead);
  for (const id of ppl) { v.health[id] = 100; try { Game.npcNeeds(id).fear = 20; } catch (e) { console.warn('fear', e.message); } }
  return { Game, ppl, v };
}
const home = v => ({ hx: v.px != null ? v.px : 4, hy: v.py != null ? v.py : 4 });
// Read through guards so the failing control fails on the claims, not on a missing name.
const line = G => (typeof G.fitToRangeHp === 'function' ? G.fitToRangeHp() : 70);
const fledToday = (G, id, mid) => typeof G.fledKindToday === 'function' && G.fledKindToday(id, mid);
const noteFled = (G, mid, ids) => { if (typeof G.noteFledKind === 'function') G.noteFledKind(mid, ids); };

(async () => {
  const seed = 75901;
  if (which === 'homeward') {
    const { Game, ppl, v } = await fresh(seed);
    const { hx, hy } = home(v);
    const [hurt, well] = ppl;
    for (const id of [hurt, well]) Game.startExpedition(id, hx, hy, false, { tx: Math.min(8, hx + 3), ty: hy, duration: 40 });
    const st = Game.agencyState();
    ok(st.exped[hurt] && st.exped[well], 'both set out');
    for (let i = 0; i < 2; i++) { Game.expeditionLeg(hurt, hx, hy, false); Game.expeditionLeg(well, hx, hy, false); }
    v.health[hurt] = line(Game) - 1;
    v.health[well] = line(Game);
    Game.expeditionLeg(hurt, hx, hy, false); Game.expeditionLeg(well, hx, hy, false);
    ok(st.exped[hurt] && st.exped[hurt].homeward && st.exped[hurt].tx === hx && st.exped[hurt].ty === hy, 'below the line out there, they turn for home');
    ok(st.exped[well] && !st.exped[well].homeward, 'at the line they keep going (the same line as setting out)');
    let legs = 0;
    while (st.exped[hurt] && legs < 12) { Game.expeditionLeg(hurt, hx, hy, false); legs++; }
    ok(!st.exped[hurt] && !((v.away || {})[hurt]), 'they reach Haven and the trip ends (' + legs + ' legs)');
    ok(typeof Game.fitToRangeHp === 'function' && Game.fitToRangeHp() === 70, 'the line is the one villagerHealCheck keeps');
  }
  if (which === 'fledkind') {
    const { Game, ppl, v } = await fresh(seed);
    const { hx, hy } = home(v);
    const mdef = Game.data.monsters.find(m => m.id === 'rerun');
    const [lead, fled, other] = ppl;
    noteFled(Game, 'rerun', [fled]);
    ok(fledToday(Game, fled, 'rerun') && !fledToday(Game, fled, 'editor') && !fledToday(Game, other, 'rerun'), 'who fled what is kept for that person and that kind');
    for (const id of [lead, fled, other]) Game.npcSetNode(id, Math.min(8, hx + 2), hy);
    const r1 = Game.fieldFight(lead, mdef, null, { allies: 2, allyVids: [fled, other], allyFromStart: true, expedition: true });
    ok(r1.allyVid !== fled && r1.ally2Vid !== fled && r1.fledKindStayed === 1, 'away from Haven, the one who fled it today stays out of the fight');
    ok(r1.allyVid === other, 'the other one still answers');
    Game.state.village.health[fled] = 100;
    for (const id of [lead, fled, other]) { Game.state.village.health[id] = 100; Game.npcSetNode(id, hx, hy); }
    const r2 = Game.fieldFight(lead, mdef, null, { allies: 2, allyVids: [fled, other], allyFromStart: true, cornered: true });
    ok(r2.allyVid === fled || r2.ally2Vid === fled, 'when it comes to Haven, they fight');
    Game.state.scholar.day += 1;
    ok(typeof Game.fledKindToday === 'function' && !Game.fledKindToday(fled, 'rerun'), 'the next day it no longer holds');
    // A real hopeless flight marks everyone who left it.
    const { Game: G2, ppl: p2, v: v2 } = await fresh(seed);
    const h2 = home(v2);
    for (const id of p2.slice(0, 3)) G2.npcSetNode(id, Math.min(8, h2.hx + 2), h2.hy);
    let marked = 0, fleds = 0;
    // A natural hopeless flight is rare on some trees (a lead can fall in round 2
    // first), so look through up to 40 fights for one; the claim is unchanged.
    for (let t = 0; t < 40 && !fleds; t++) {
      for (const id of p2.slice(0, 3)) G2.state.village.health[id] = 100;
      const r = G2.fieldFight(p2[0], mdef, null, { allies: 2, allyVids: p2.slice(1, 3), allyFromStart: true, expedition: true });
      if (r.outcome === 'vFlee' && r.fleeHopeless) { fleds++; marked = p2.slice(0, 3).filter(id => fledToday(G2, id, 'rerun')).length; }
      else G2._fledKind = {};
    }
    ok(fleds > 0, 'the setup found a natural hopeless flight in 40 fights (' + fleds + '); without one the next claim is untested');
    ok(fleds > 0 && marked >= 1, 'a party that fled it hopeless is marked (' + marked + ' of 3, ' + fleds + ' hopeless flights)');
  }
  if (which === 'signseen') {
    const { Game, ppl, v } = await fresh(seed);
    const { hx, hy } = home(v);
    const mdef = Game.data.monsters.find(m => m.id === 'rerun');
    for (const id of ppl.slice(0, 3)) Game.npcSetNode(id, Math.min(8, hx + 2), hy);
    v.meetSigns = [];
    const r = Game.fieldFight(ppl[0], mdef, null, { allies: 2, allyVids: ppl.slice(1, 3), allyFromStart: true, expedition: true });
    const s = (v.meetSigns || []).find(x => x.mid === 'rerun');
    ok(!!s, 'a Producer fight leaves a sign (' + r.outcome + ')');
    const seen = (s || {}).seen || {};
    ok(seen.n === 1 + [r.allyVid, r.ally2Vid, r.ally3Vid].filter(Boolean).length && seen.rounds === r.rounds && seen.dealt === r.mDealt, 'the sign carries who fought, for how long and what they took off it (' + [seen.n, seen.rounds, r.rounds, seen.dealt, r.mDealt] + ')');
    ok(seen.hardest === (r.hardestSeen | 0) && seen.hardest > 0, 'and the hardest blow seen (' + seen.hardest + ')');
    ok(seen.outcome === r.outcome && seen.fled === (r.outcome === 'vFlee' && !!r.fleeHopeless), 'and how it ended');
    ok(seen.taken > 0 && seen.died >= 0, 'and what it did to them (' + seen.taken + ' taken, ' + seen.died + ' died)');
  }
  if (which === 'signjudge') {
    const { Game, ppl, v } = await fresh(seed);
    const { hx, hy } = home(v);
    const [a, b, c, d] = ppl;
    v.winPlan = v.winPlan || {};
    v.winPlan[a] = Object.assign(v.winPlan[a] || {}, { w5seek: true, needWave: 5, stage: 'party' });
    const day = Game.state.scholar.day;
    const base = { mid: 'rerun', x: Math.min(8, hx + 2), y: hy, day, source: b, kind: 'met' };
    // Every sign walk is a deed walk to be seen: the question is whether
    // they can get away again, by what the witnesses saw.
    // Four met it and three of them died: most who met it did not come home.
    const hard = { n: 4, rounds: 3, dealt: 360, mHpLeft: 940, taken: 260, hardest: 35, died: 3, fled: true, outcome: 'vFlee' };
    v.meetSigns = [Object.assign({}, base, { seen: hard })];
    const aim2 = Game.winPlanMeetAim(a, hx, hy, [a, b]);
    ok(!(aim2 && aim2.sign), 'nobody walks to be seen by what most who met it did not come home from (' + JSON.stringify(aim2) + ')');
    // Four met it, could not win, fled it hopeless, and three came home: a
    // walk to be seen still goes, though no party could win it.
    const lost = Object.assign({}, hard, { taken: 120, died: 1 });
    v.meetSigns = [Object.assign({}, base, { seen: lost })];
    const aim3 = Game.winPlanMeetAim(a, hx, hy, [a, b]);
    ok(aim3 && aim3.sign && aim3.sign.mid === 'rerun', 'a fight nobody could win but most came home from is still walked to be seen');
    const soft = Object.assign({}, hard, { taken: 12, hardest: 8, died: 0, fled: false, outcome: 'mFlee' });
    v.meetSigns = [Object.assign({}, base, { seen: soft })];
    const aim4 = Game.winPlanMeetAim(a, hx, hy, [a, b, c, d]);
    ok(aim4 && aim4.sign && aim4.sign.mid === 'rerun', 'everyone came home: the party goes');
    const big = Object.assign({}, soft, { hardest: 40 });
    v.meetSigns = [Object.assign({}, base, { seen: big })];
    v.health[c] = 39;
    const aimBlow = Game.winPlanMeetAim(a, hx, hy, [a, b, c, d]);
    ok(!(aimBlow && aimBlow.sign), 'a party member a blow like the hardest seen would drop before they could leave keeps the party off it');
    v.health[c] = 100;
    // A sign with no fight seen: nothing known argues against it.
    v.meetSigns = [Object.assign({}, base, { kind: 'evaded' })];
    const aimU = Game.winPlanMeetAim(a, hx, hy, [a, b]);
    ok(aimU && aimU.sign, 'with nothing seen of a kind, first contact is how it is learned');
    // ...unless another sign of that kind carries a fight.
    v.meetSigns = [Object.assign({}, base, { kind: 'evaded', day }), Object.assign({}, base, { day: day - 1, x: hx, y: Math.min(8, hy + 2), seen: hard })];
    const aimK = Game.winPlanMeetAim(a, hx, hy, [a, b]);
    ok(!(aimK && aimK.sign), 'the fight seen of that kind elsewhere counts');
    // A judged-off sign does not block a winnable one.
    v.meetSigns = [Object.assign({}, base, { seen: hard }), { mid: 'editor', x: hx, y: Math.min(8, hy + 1), day: day - 1, source: c, kind: 'met' }];
    const aimN = Game.winPlanMeetAim(a, hx, hy, [a, b]);
    ok(aimN && aimN.sign && aimN.sign.mid === 'editor', 'past a sign they cannot take, they walk the next (' + ((aimN || {}).sign || {}).mid + ')');
    // Few accounts. One meeting where two of three came home is most.
    const twoOfThree = { n: 3, rounds: 2, dealt: 100, mHpLeft: 1200, taken: 90, hardest: 30, died: 1, fled: true, outcome: 'vFlee' };
    v.meetSigns = [Object.assign({}, base, { seen: twoOfThree })];
    const aimT = Game.winPlanMeetAim(a, hx, hy, [a, b]);
    ok(aimT && aimT.sign, 'one meeting where two of three came home: they go');
    // One bad meeting does not close the kind: every fresh account counts together.
    const good = { n: 3, rounds: 2, dealt: 100, mHpLeft: 1200, taken: 30, hardest: 20, died: 0, fled: false, outcome: 'mFlee' };
    v.meetSigns = [Object.assign({}, base, { seen: hard }), Object.assign({}, base, { day: day - 2, x: hx, y: Math.min(8, hy + 2), source: c, seen: good })];
    const aimP = Game.winPlanMeetAim(a, hx, hy, [a, b]);
    ok(aimP && aimP.sign, 'a bad meeting weighed with a good one of that kind: they go (' + ((aimP || {}).sign || {}).day + ')');
    // ...and a bad account no older than a sign closes the kind only that long.
    v.meetSigns = [Object.assign({}, base, { kind: 'evaded', day }), Object.assign({}, base, { day: day - 15, x: hx, y: Math.min(8, hy + 2), seen: hard })];
    const aimOld = Game.winPlanMeetAim(a, hx, hy, [a, b]);
    ok(aimOld && aimOld.sign && aimOld.sign.day === day, 'an account older than a sign no longer closes the kind');
    // The blow closes it only while someone is that hurt.
    v.meetSigns = [Object.assign({}, base, { seen: big })];
    v.health[c] = 39;
    ok(!(Game.winPlanMeetAim(a, hx, hy, [a, b, c, d]) || {}).sign, 'hurt within the blow: they wait');
    v.health[c] = 100;
    ok((Game.winPlanMeetAim(a, hx, hy, [a, b, c, d]) || {}).sign, 'healed past it: they go');
    // A party not on a Producer errand is untouched.
    delete v.winPlan[a].w5seek;
    ok(Game.winPlanMeetAim(a, hx, hy, [a, b]) === null, 'no deed party, no aim (as before)');
  }
  if (which === 'heard') {
    // What a party can know: told at Haven, or lived by one of them.
    const { Game, ppl, v } = await fresh(seed);
    const { hx, hy } = home(v);
    const [a, b, c, d] = ppl;
    v.winPlan = v.winPlan || {};
    v.winPlan[a] = Object.assign(v.winPlan[a] || {}, { w5seek: true, needWave: 5, stage: 'party' });
    const hard = { n: 4, rounds: 3, dealt: 360, mHpLeft: 940, taken: 260, hardest: 35, died: 3, fled: true, outcome: 'vFlee' };
    const day = Game.state.scholar.day;
    v.meetSigns = [];
    // b meets it out there and is still out there.
    Game.startExpedition(b, hx, hy, false, { tx: Math.min(8, hx + 3), ty: hy, duration: 40 });
    Game.npcSetNode(b, Math.min(8, hx + 3), hy);
    const out = !!(Game.agencyState().exped || {})[b];
    Game.winPlanNoteSighting('rerun', b, 'met', [], hard);
    const sgB = (v.meetSigns || []).find(x => x.source === b);
    ok(out && sgB && sgB.told === false, 'a sign whose teller is still out there is not yet told (' + (sgB && sgB.told) + ')');
    // d saw one without a fight and is home: that sign is told.
    Game.npcSetNode(d, Math.min(8, hx + 1), hy);
    Game.winPlanNoteSighting('rerun', d, 'evaded', []);
    const sgD = (v.meetSigns || []).find(x => x.source === d);
    if (sgD) { sgD.x = Math.min(8, hx + 1); sgD.y = hy; }
    ok(sgD && sgD.told !== false, 'a sign told by someone at Haven is told');
    const aim1 = Game.winPlanMeetAim(a, hx, hy, [a, c]);
    ok(aim1 && aim1.sign && aim1.sign.source === d, 'an account nobody has brought home does not stop the walk (' + JSON.stringify((aim1 || {}).sign || null) + ')');
    const aim2 = Game.winPlanMeetAim(a, hx, hy, [a, b]);
    ok(!(aim2 && aim2.sign), 'one who lived it is in the party: they know');
    // b comes home from the expedition and tells it.
    Game.expeditionReturn(b, false);
    ok(sgB.told === true, 'home again, the teller tells it');
    const aim3 = Game.winPlanMeetAim(a, hx, hy, [a, c]);
    ok(!(aim3 && aim3.sign), 'told at Haven, everyone knows it');
    // Any trip home tells: one back from a day's foraging tells too.
    v.away = v.away || {};
    v.away[c] = { nx: Math.min(8, hx + 2), ny: hy, purpose: 'forage', sinceDay: day, sincePart: (Game.dayPart | 0) - 4, duration: 1 };
    Game.npcSetNode(c, Math.min(8, hx + 2), hy);
    Game.winPlanNoteSighting('rerun', c, 'met', [], hard);
    const sgC = (v.meetSigns || []).find(x => x.source === c);
    const toldBefore = sgC && sgC.told;
    Game.npcNodeTravel();
    ok(toldBefore === false && !(v.away || {})[c] && sgC.told === true, 'back from a forage, the teller tells it (' + toldBefore + ' -> ' + (sgC && sgC.told) + ')');
    // The bearer out on the map tells it on walking back into Haven.
    Game.map.px = Math.min(8, hx + 3); Game.map.py = hy;
    Game.winPlanNoteSighting('rerun', Game.villagerId, 'met', [], hard);
    const sgP = (v.meetSigns || []).find(x => x.source === Game.villagerId);
    const pBefore = sgP && sgP.told;
    try { Game.returnToVillage(); } catch (e) { console.warn('return', e.message); }
    ok(pBefore === false && sgP.told === true, 'the bearer tells it on coming home (' + pBefore + ' -> ' + (sgP && sgP.told) + ')');
    // A teller who dies on the way home tells nobody.
    const { Game: G2, ppl: p2, v: v2 } = await fresh(seed);
    const h2 = home(v2);
    v2.winPlan = v2.winPlan || {};
    v2.winPlan[p2[0]] = Object.assign(v2.winPlan[p2[0]] || {}, { w5seek: true, needWave: 5, stage: 'party' });
    v2.meetSigns = [];
    G2.startExpedition(p2[1], h2.hx, h2.hy, false, { tx: Math.min(8, h2.hx + 3), ty: h2.hy, duration: 40 });
    G2.npcSetNode(p2[1], Math.min(8, h2.hx + 3), h2.hy);
    G2.winPlanNoteSighting('rerun', p2[1], 'met', [], hard);
    const sg2 = (v2.meetSigns || []).find(x => x.source === p2[1]);
    G2.npcSetNode(p2[3], Math.min(8, h2.hx + 1), h2.hy);
    G2.winPlanNoteSighting('rerun', p2[3], 'evaded', []);
    try { (G2.vpOf(p2[1]) || {}).dead = true; } catch (e) { console.warn('dead', e.message); }
    ok((typeof G2.winPlanTellerHome === 'function' ? G2.winPlanTellerHome(p2[1]) : 0) === 0 && sg2 && sg2.told === false, 'a teller who died out there tells nobody');
    const aim4 = G2.winPlanMeetAim(p2[0], h2.hx, h2.hy, [p2[0], p2[2]]);
    ok(aim4 && aim4.sign && aim4.sign.source === p2[3], 'and the walk is judged without it');
    // The sign itself: a party aims only at a sign it could know of.
    const { Game: G3, ppl: p3, v: v3 } = await fresh(seed);
    const h3 = home(v3);
    v3.winPlan = v3.winPlan || {};
    v3.winPlan[p3[0]] = Object.assign(v3.winPlan[p3[0]] || {}, { w5seek: true, needWave: 5, stage: 'party' });
    v3.meetSigns = [];
    const good = { n: 3, rounds: 2, dealt: 100, mHpLeft: 1200, taken: 30, hardest: 20, died: 0, fled: false, outcome: 'mFlee' };
    G3.startExpedition(p3[1], h3.hx, h3.hy, false, { tx: Math.min(8, h3.hx + 3), ty: h3.hy, duration: 40 });
    G3.npcSetNode(p3[1], Math.min(8, h3.hx + 3), h3.hy);
    G3.winPlanNoteSighting('rerun', p3[1], 'met', [], good);
    const s3 = (v3.meetSigns || []).find(x => x.source === p3[1]);
    ok(s3 && s3.told === false && !((G3.winPlanMeetAim(p3[0], h3.hx, h3.hy, [p3[0], p3[2]]) || {}).sign), 'a sign only someone still out there has seen is not aimed at from Haven');
    const aimIn = G3.winPlanMeetAim(p3[0], h3.hx, h3.hy, [p3[0], p3[1]]);
    ok(aimIn && aimIn.sign && aimIn.sign.source === p3[1], 'the one who saw it, in the party, leads them to it');
    G3.expeditionReturn(p3[1], false);
    const aimT = G3.winPlanMeetAim(p3[0], h3.hx, h3.hy, [p3[0], p3[2]]);
    ok(aimT && aimT.sign && aimT.sign.source === p3[1], 'once told at Haven, anyone can walk to it');
  }
  console.log(`\nsignjudge: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e.stack); process.exit(1); });
