#!/usr/bin/env node
// test-producer-known-sign.js — what the village already knows about a
// Producer counts as sign for the win plan's errand (fights lane, lead
// 2026-12-28). It goes through the same winPlanNoteSighting/meetSignNote
// path as a field contact, not a second path.
// door:    a Producer is reported at Haven's door (the muster's scouts see it
//          within reach): the seekers then range toward it. Failing control:
//          the same beast nobody reported leaves no sign and no aim.
// age:     the sign is as old as the sighting: a later sighting of the same
//          place makes it younger, never a second sign; past the sign age it
//          is cold.
// den:     an announced den is sign, and it holds while the den exists; when
//          the den is gone the sign ages from the last day it stood.
// raid:    a Producer raider at Haven's door is known there (a Haven-tile
//          sign: no direction in it, so nobody ranges on it).
// lesser:  a wave-4 kind the seat still lacks is sign like a Producer (C49);
//          once faced, it is not.
// seat:    one errand rule reads the seat's missing list (C49): the Producer
//          leg met and a wave-4 kind still lacked, the plan keeps seeking and
//          walks to the wave-4 sign, not to a Producer den; sign of a kind
//          already faced is no reason to walk; sign ground holds the sign's
//          own wave. Failing control: the same plan with the wave-4 leg met.
// sweep:   two Producers faced and a wave-4 kind still lacked, with no sign of
//          it: the blind sweep still goes out for it and says what it seeks
//          (C49: the launch reads the seat's missing list, not the Producer
//          count). Failing control: the same village short only of a crisis.
'use strict';
const { loadGame, setupGame, quietLog } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }

const CASES = ['door', 'raid', 'age', 'den', 'lesser', 'seat', 'sweep'];
const which = process.argv[2];
if (!which) {
  const { spawnSync } = require('child_process');
  let p = 0, f = 0;
  for (const c of CASES) {
    const r = spawnSync(process.execPath, [__filename, c], { encoding: 'utf8' });
    const out = (r.stdout || '') + (r.stderr || '');
    out.split('\n').filter(l => /^  (ok|FAIL)/.test(l)).forEach(l => console.log(l));
    const m = /producer-known-sign: (\d+) passed, (\d+) failed/.exec(out);
    if (m) { p += +m[1]; f += +m[2]; } else { f++; console.log('  FAIL case ' + c + ' did not report\n' + out.slice(-800)); }
  }
  console.log(`\nproducer-known-sign: ${p} passed, ${f} failed`);
  process.exit(f ? 1 : 0);
}

async function fresh(seed) {
  const { Game } = await loadGame({ seed, mode: 'producer-known-sign', landing: 'varied' });
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village; v.health = v.health || {};
  const ppl = (v.roster || []).filter(id => id !== Game.villagerId && !(Game.vpOf(id) || {}).dead);
  for (const id of ppl) v.health[id] = 100;
  // No beast on the board but the ones a case puts there.
  for (const m of (Game.worldMonsters() || []).slice()) { try { Game.removeWorldMonster(m); } catch (e) { console.warn('remove', e.message); } }
  v.meetSigns = [];
  return { Game, ppl, v, hx: v.px != null ? v.px : 4, hy: v.py != null ? v.py : 4 };
}
function seeker(Game, v, id) {
  v.winPlan = v.winPlan || {};
  v.winPlan[id] = Object.assign(v.winPlan[id] || {}, { w5seek: true, needWave: 5, stage: 'party' });
}
function place(Game, mid, x, y) {
  const m = Game.spawnWorldMonster(mid, x, y, {});
  if (m) { m.tx = x; m.ty = y; }
  return m;
}
const known = v => (v.meetSigns || []).filter(s => s && s.known);

(async () => {
  const seed = 75911;
  if (which === 'door') {
    // Control: the same Producer within reach of Haven, nobody reports it.
    const c = await fresh(seed);
    seeker(c.Game, c.v, c.ppl[0]);
    const cx = Math.min(8, c.hx + 2), cy = c.hy;
    ok(!!place(c.Game, 'cancellation', cx, cy), 'control: a Producer stands two tiles from Haven');
    const aim0 = c.Game.winPlanMeetAim(c.ppl[0], c.hx, c.hy, [c.ppl[0], c.ppl[1]]);
    ok(!(aim0 && aim0.sign) && known(c.v).length === 0, 'control: unreported, it is no sign and the seekers range blind');

    const { Game, ppl, v, hx, hy } = await fresh(seed);
    const [a, b] = ppl;
    seeker(Game, v, a);
    const x = Math.min(8, hx + 2), y = hy;
    place(Game, 'cancellation', x, y);
    Game.shelterMusterCheck();
    ok(!!v.shelterMustered, 'the scouts report it within reach and the village musters');
    const s = known(v).find(k => k.mid === 'cancellation');
    ok(!!s && s.x === x && s.y === y && s.kind === 'near-haven', 'the report is a Producer sign where it stands (' + JSON.stringify(s) + ')');
    ok(!!s && s.day === Game.state.scholar.day && s.told === true && ppl.indexOf(s.source) !== -1, 'told today by someone at Haven');
    // The beast moves off; the muster stands down; the seekers go.
    for (const m of (Game.worldMonsters() || []).slice()) Game.removeWorldMonster(m);
    Game.shelterMusterCheck();
    ok(!v.shelterMustered, 'it goes; the village stands down');
    const aim = Game.winPlanMeetAim(a, hx, hy, [a, b]);
    ok(aim && aim.sign && aim.sign.x === x && aim.sign.y === y, 'the errand aims at where it was seen (' + JSON.stringify(aim) + ')');
    for (const id of [a, b]) { try { Game.villagerGearUp(id, true); } catch (e) { console.warn('gear', e.message); } }
    const out = Game.winPlanLaunchParty(a, hx, hy, false, b, null);
    const ex = (Game.agencyState().exped || {})[a];
    ok(out && ex && ex.tx === x && ex.ty === y, 'the seekers range toward it (' + JSON.stringify(ex && { tx: ex.tx, ty: ex.ty }) + ', launch ' + out + ')');
  }
  if (which === 'raid') {
    const { Game, ppl, v, hx, hy } = await fresh(seed);
    const m = place(Game, 'cancellation', Math.min(8, hx + 3), hy);
    // The den's raid is due (raidSources decides when; this case is the door).
    Game.denRaidLaunch = () => ({ den: { name: 'cancellation' }, raiders: [m] });
    await quietLog(async () => { Game.havenRaidTick(); });
    const s = known(v).find(k => k.kind === 'door');
    ok(!!Game.aidCrisis() && !!s && s.mid === 'cancellation' && s.x === hx && s.y === hy && s.day === Game.state.scholar.day, 'the raider at the door is known there today (' + JSON.stringify(s) + ')');
    const met = (v.meetSigns || []).filter(k => k.mid === 'cancellation' && !k.known);
    ok(!s.seen && met.every(k => k.seen), 'a fight at the door is its own account, not folded into what was known (' + met.length + ' fought)');
    seeker(Game, v, ppl[0]);
    const aim = Game.winPlanMeetAim(ppl[0], hx, hy, [ppl[0], ppl[1]]);
    ok(!(aim && aim.sign && aim.sign.kind === 'door'), 'a sign on Haven itself has no direction to range on');
  }
  if (which === 'age') {
    const { Game, ppl, v, hx, hy } = await fresh(seed);
    const [a, b] = ppl;
    seeker(Game, v, a);
    const x = Math.min(8, hx + 2), y = hy;
    const m = place(Game, 'cancellation', x, y);
    const d0 = Game.state.scholar.day;
    Game.winPlanVillageKnows(m, 'near-haven');
    Game.state.scholar.day = d0 + 3;
    Game.winPlanVillageKnows(m, 'near-haven');
    const ks = known(v);
    ok(ks.length === 1 && ks[0].day === d0 + 3, 'a later sighting of the same place makes the one sign younger (' + ks.map(k => k.day) + ')');
    Game.state.scholar.day = d0 + 3 + 14;
    const aim = Game.winPlanMeetAim(a, hx, hy, [a, b]);
    ok(aim && aim.sign, 'fourteen days after the last sighting it still holds');
    Game.state.scholar.day = d0 + 3 + 15;
    const aim2 = Game.winPlanMeetAim(a, hx, hy, [a, b]);
    ok(aim2 && !aim2.sign && aim2.stale, 'a day past that it has gone cold (' + JSON.stringify(aim2) + ')');
    // A sighting given its own day keeps that day.
    v.meetSigns = [];
    Game.winPlanVillageKnows(m, 'door', { day: d0 });
    ok(known(v).length === 1 && known(v)[0].day === d0, 'the sign is as old as the sighting, not as old as the telling');
  }
  if (which === 'den') {
    const { Game, ppl, v, hx, hy } = await fresh(seed);
    const [a, b] = ppl;
    seeker(Game, v, a);
    const x = Math.min(8, hx + 3), y = Math.max(0, hy - 3);
    const m = place(Game, 'cancellation', x, y);
    const d0 = Game.state.scholar.day;
    m.claimsGround = { x, y, day: d0, key: 'hl-test' };
    Game.raidSourcesDaily();
    const s = known(v).find(k => k.kind === 'den');
    ok(!!s && s.x === x && s.y === y && s.day === d0, 'a claimed den is sign at the den (' + JSON.stringify(s) + ')');
    for (let d = 1; d <= 30; d++) { Game.state.scholar.day = d0 + d; Game.raidSourcesDaily(); }
    const aim = Game.winPlanMeetAim(a, hx, hy, [a, b]);
    ok(aim && aim.sign && aim.sign.kind === 'den' && aim.sign.x === x, 'thirty days on, the den still stands and the sign holds');
    ok(known(v).filter(k => k.kind === 'den').length === 1, 'one den, one sign');
    Game.removeWorldMonster(m);
    const last = Game.state.scholar.day;
    for (let d = 1; d <= 15; d++) { Game.state.scholar.day = last + d; Game.raidSourcesDaily(); }
    const aim2 = Game.winPlanMeetAim(a, hx, hy, [a, b]);
    ok(!(aim2 && aim2.sign), 'the den gone, its sign ages out from the last day it stood');
  }
  if (which === 'lesser') {
    const { Game, ppl, v, hx, hy } = await fresh(seed);
    seeker(Game, v, ppl[0]);
    const w4 = (Game.data.monsters || []).find(d => d.wave === 4);
    const m = place(Game, w4.id, Math.min(8, hx + 2), hy);
    Game.shelterMusterCheck();
    ok(!!v.shelterMustered, 'a wave-4 beast within reach musters the village (' + w4.id + ')');
    const s = known(v).find(k => k.mid === w4.id);
    ok(!!s && s.kind === 'near-haven', 'a wave-4 kind the seat still lacks is sign like a Producer');
    v.meetSigns = [];
    Game.deedState().wavesFaced[w4.id] = 4;
    ok(Game.winPlanVillageKnows(m, 'near-haven') === null && known(v).length === 0, 'once that kind is faced, it is not told as sign');
  }
  if (which === 'seat') {
    const MET = { w1: 4, w2: 4, w3: 3, w4: 2, w5: 1, contestsN: 3, crisesN: 2, rank: 'regional', stage: 2, foodDeeds: true, ladderPeakStage: 1 };
    // PREPARED: tableSeat stubbed on the instance as test-w5seek-first.js does
    // (the real lesserShort reads it); which kinds were faced is the real deed state.
    async function setup(w4n) {
      const { Game, ppl, v, hx, hy } = await fresh(seed);
      const [a, b] = ppl;
      Game.tableSeat = () => ({ seat: 'none', detail: Object.assign({}, MET, { w4: w4n }, w4n >= 2 ? { crisesN: 1 } : {}) });
      Game.unlockedWave = () => 5;
      Game.tableActive = () => false;
      const faced = Game.deedState().wavesFaced;
      faced.cancellation = 5; faced.congregation = 4;
      if (w4n >= 2) faced.strike = 4;
      v.winPlan = v.winPlan || {};
      v.winPlan[a] = { stage: 'hunt', target: 'reunion', needWave: 3, node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
      return { Game, ppl, v, hx, hy, a, b, plan: v.winPlan[a] };
    }
    // Control: the wave-4 leg met too, a crisis short. Nothing an errand can seek: no errand.
    const c = await setup(2);
    c.Game.winPlanHavenTick(c.a, c.hx, c.hy);
    ok(!c.plan.w5seek, 'control: Producer and both wave-4 kinds met, a crisis short: no errand (' + JSON.stringify(c.Game.lesserShort(c.Game.tableSeat().detail)) + ')');

    // Before the Producer leg is met, a wave-3 or wave-4 kind short with it does not turn
    // ordinary hunts into the errand (FIRST PRODUCER arms only when the Producer is all that is lacked).
    const e = await setup(1);
    e.Game.tableSeat = () => ({ seat: 'none', detail: Object.assign({}, MET, { w4: 1, w5: 0 }) });
    e.Game.winPlanHavenTick(e.a, e.hx, e.hy);
    ok(!e.plan.w5seek && e.plan.stage === 'hunt', 'Producer and a wave-4 kind both lacked: the hunt plan is left as it was (' + JSON.stringify({ w5seek: e.plan.w5seek, stage: e.plan.stage }) + ')');
    const { Game, v, hx, hy, a, b, plan } = await setup(1);
    ok(JSON.stringify(Game.lesserShort(Game.tableSeat().detail)) === '["w4"]', 'the seat lacks only a second wave-4 kind');
    Game.winPlanHavenTick(a, hx, hy);
    ok(plan.w5seek === true && JSON.stringify(plan.seekWaves) === '[4]', 'the Producer leg met, the plan seeks the wave-4 kind the seat lacks (' + JSON.stringify({ w5seek: plan.w5seek, seekWaves: plan.seekWaves, stage: plan.stage }) + ')');
    Game.winPlanHavenTick(a, hx, hy);
    ok(plan.w5seek === true, 'a day on, the Producer faced, it does not stand down while the wave-4 kind is lacked');
    const day = Game.state.scholar.day;
    const P = { x: Math.min(8, hx + 3), y: Math.max(0, hy - 3) }, Q = { x: Math.max(0, hx - 2), y: hy }, R = { x: hx, y: Math.min(8, hy + 2) };
    // A Producer den nobody has faced, a fresher fight account of a faced Producer, and a wave-4 kind not yet faced.
    const den = place(Game, 'rerun', P.x, P.y);
    ok(Game.winPlanVillageKnows(den, 'den') === null, 'a Producer den is no sign once the Producer leg is met');
    const w4 = place(Game, 'audit', Q.x, Q.y);
    Game.state.scholar.day = day + 1;
    Game.winPlanVillageKnows(w4, 'near-haven', { day: day - 1 });
    v.meetSigns.push({ mid: 'cancellation', x: R.x, y: R.y, day: day + 1, source: b, kind: 'met', told: true });
    const aim = Game.winPlanMeetAim(a, hx, hy, [a, b]);
    ok(aim && aim.sign && aim.sign.mid === 'audit' && aim.sign.x === Q.x, 'the errand aims at the wave-4 sign, not the faced Producer\'s fresher sign (' + JSON.stringify(aim && aim.sign) + ')');
    plan.stage = 'party';
    for (const id of [a, b]) { try { Game.villagerGearUp(id, true); } catch (e) { console.warn('gear', e.message); } }
    const out = Game.winPlanLaunchParty(a, hx, hy, false, b, null);
    const ex = (Game.agencyState().exped || {})[a];
    ok(out && ex && ex.tx === Q.x && ex.ty === Q.y, 'the seekers walk to the wave-4 kind (' + JSON.stringify(ex && { tx: ex.tx, ty: ex.ty }) + ', launch ' + out + ')');
    ok(ex && ex.meetSign && ex.meetSign.wave === 4, 'the walk knows the wave it seeks (' + JSON.stringify(ex && ex.meetSign) + ')');
    // On the sign's ground the encounter pick is the sign's own wave.
    const waves = [];
    const realGate = Game.winPlanFightGate, realFF = Game.fieldFight;
    Game.winPlanFightGate = function (vid, mdef) { if (vid === a) waves.push((mdef && mdef.wave) | 0); return { avoid: true, reason: 'test' }; };
    Game.fieldFight = () => ({ outcome: 'evade', rounds: 0 });
    for (const m of (Game.worldMonsters() || []).slice()) Game.removeWorldMonster(m);
    Game.npcSetNode(a, Q.x, Q.y);
    const st0 = (v.winPlanStats || {}).meetSignGroundPicks | 0;
    for (let i = 0; i < 40; i++) { try { Game.npcSetNode(a, Q.x, Q.y); Game.expeditionMonster(a, 3, false, null); } catch (e) { console.warn('pick', e.message); } }
    const picks = ((v.winPlanStats || {}).meetSignGroundPicks | 0) - st0;
    ok(picks > 0 && waves.filter(w => w === 4).length >= picks && waves.filter(w => w === 5).length < picks, 'sign ground holds the sign\'s own wave (' + picks + ' ground picks; waves met ' + JSON.stringify(waves.reduce((o, w) => (o[w] = (o[w] || 0) + 1, o), {})) + ')');
    Game.winPlanFightGate = realGate; Game.fieldFight = realFF;
    // The gate: a sought kind is faced; a kind the seat no longer lacks is not.
    plan.stage = 'hunt'; plan.party = [b];
    const g4 = Game.winPlanFightGate(a, Game.data.monsters.find(d => d.id === 'audit'));
    const g5 = Game.winPlanFightGate(a, Game.data.monsters.find(d => d.id === 'rerun'));
    ok(g4 && g4.seek && g4.reason === 'w5seek', 'the party walks in to face the wave-4 kind (' + JSON.stringify(g4) + ')');
    ok(!(g5 && g5.reason === 'w5seek'), 'and is not sent in to face a Producer the seat no longer lacks (' + JSON.stringify(g5) + ')');
  }
  if (which === 'sweep') {
    const MET = { w1: 4, w2: 4, w3: 3, w4: 1, w5: 2, contestsN: 3, crisesN: 2, rank: 'regional', stage: 2, foodDeeds: true, ladderPeakStage: 1 };
    async function setup(detail) {
      const { Game, ppl, v, hx, hy } = await fresh(seed);
      const [a, b] = ppl;
      Game.tableSeat = () => ({ seat: 'none', detail: Object.assign({}, MET, detail) });
      Game.unlockedWave = () => 5;
      Game.tableActive = () => false;
      // PREPARED: two Producers and one wave-4 kind faced in the real deed state.
      const faced = Game.deedState().wavesFaced;
      faced.cancellation = 5; faced.rerun = 5; faced.congregation = 4;
      for (const id of [a, b]) { try { Game.villagerGearUp(id, true); } catch (e) { console.warn('gear', e.message); } }
      Game.pantryDaysEstimate = () => 30; // PREPARED: stores that can spare two people
      v.winPlan = v.winPlan || {};
      v.winPlan[a] = { stage: 'party', target: null, needWave: 5, w5seek: true, w5first: true, seekWaves: [4], node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
      return { Game, v, hx, hy, a, b, plan: v.winPlan[a] };
    }
    const said = G => { const out = []; const s = G.say; G.say = function (x) { out.push(String(x)); return s.apply(this, arguments); }; return out; };
    // Control: the wave-4 leg met; only a crisis short. Nothing to go out for.
    const c = await setup({ w4: 2, crisesN: 1 });
    c.Game.winPlanHavenTick(c.a, c.hx, c.hy);
    ok(!(c.Game.agencyState().exped || {})[c.a] && !((c.v.winPlanStats || {}).firstContactSweeps > 0), 'control: only a crisis short, nobody sweeps (' + JSON.stringify(c.Game.lesserShort(c.Game.tableSeat().detail)) + ')');
    const { Game, v, hx, hy, a, plan } = await setup({});
    ok(JSON.stringify(Game.lesserShort(Game.tableSeat().detail)) === '["w4"]' && Game.deedState().wavesFaced.rerun === 5, 'two Producers faced; the seat lacks only a second wave-4 kind');
    const lines = said(Game);
    Game.winPlanHavenTick(a, hx, hy);
    const ex = (Game.agencyState().exped || {})[a];
    ok(!!ex && plan.stage === 'hunt' && (v.winPlanStats || {}).firstContactSweeps === 1, 'no sign of one: the holder sweeps out for it anyway (' + JSON.stringify({ stage: plan.stage, ex: ex && { tx: ex.tx, ty: ex.ty }, stats: v.winPlanStats && v.winPlanStats.firstContactBlocks }) + ')');
    const said1 = lines.filter(l => /sweep|range far/.test(l));
    ok(said1.length === 1 && !/Producer/.test(said1[0]), 'and says it goes for a kind the ledger still wants, not a Producer (' + said1.join(' | ') + ')');
  }
  console.log(`\nproducer-known-sign: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); console.log(`\nproducer-known-sign: ${pass} passed, ${fail + 1} failed`); process.exit(1); });
