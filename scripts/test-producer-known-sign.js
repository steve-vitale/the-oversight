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
// lesser:  a wave-4 beast at the door is not Producer sign.
'use strict';
const { loadGame, setupGame, quietLog } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok  ' + m); } else { fail++; console.log('  FAIL ' + m); } }

const CASES = ['door', 'raid', 'age', 'den', 'lesser'];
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
    ok(known(v).length === 0 && !(v.meetSigns || []).some(s => s.mid === w4.id), 'it is not Producer sign');
    ok(Game.winPlanVillageKnows(m, 'door') === null, 'and is not told as one');
  }
  console.log(`\nproducer-known-sign: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); console.log(`\nproducer-known-sign: ${pass} passed, ${fail + 1} failed`); process.exit(1); });
