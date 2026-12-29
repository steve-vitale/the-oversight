#!/usr/bin/env node
'use strict';
// test-expedition-ranging.js: a villager who ranges can choose to go far (C47).
//
// Steve: villagers "willing to explore far and really become someone in the
// world", on "multi-day expeditions with real distance" (villager-agency.js
// header). The 2026-11-14 top-3 scorer left the solo ranging candidate
// (villager-brain.js expeditionCand, vbrainSrc agency_range) at 0.55 / 0.28.
// That is under NEAR_BAND of any errand, so no one ranged alone. It now weighs
// what villager-objectives gives the same people for EXPLORE (explorer 2,
// wanderer 1.2) and scores as far travel. A short Haven still comes first: the
// hungry-haven lean defers it like any side work.
//
// Proves, through the live dawn pick (objPick -> vbrainScorePick):
//   1. On a day Haven needs nothing, a ranging villager's EXPEDITION joins the
//      top-3 pool, and over a run of days it is sometimes the pick.
//   2. With the pantry empty, the same people never put it in the pool, and
//      food work leads.
//   3. Control: on the same slack day, the old candidate (w 0.55, scored as a
//      fight) does not reach the pool.
// Uses the shared harness; writes nothing to the repo.
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(cond, msg, extra) { if (cond) { pass++; console.log('  ok   ' + msg); } else { fail++; console.log('  FAIL ' + msg + (extra ? ' ' + JSON.stringify(extra) : '')); } }

(async () => {
  const seed = parseInt(process.env.SEED || '28101', 10);
  const { Game } = await loadGame({ seed });
  await setupGame(Game);
  const v = Game.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  Game.map.px = hx; Game.map.py = hy;
  const ids = (v.roster || []).filter(id => id !== Game.villagerId);
  const rangers = ids.filter(id => /^(explorer|wanderer)$/.test(Game.npcRangeProfile(id)));
  // The slack-day claim is the explorers' (a wanderer weighs 1.2, as for
  // EXPLORE, and is often out-chosen by hall work and duty: that is who they are).
  const explorers = rangers.filter(id => Game.npcRangeProfile(id) === 'explorer');
  console.log(`Solo ranging at dawn (seed ${seed}: ${explorers.length} explorers, ${rangers.length - explorers.length} wanderers, of ${ids.length})`);
  if (!explorers.length) { console.log('  skip: no explorer on this seed (the default seed 28101 has two)'); process.exitCode = 2; return; }
  const pantryKcal = () => (v.pantry || []).reduce((n, i) => n + (i.kcalEach || 0) * (i.units || 1), 0);
  function settle() {
    v.water = v.water || {}; v.water.clean = 4000; v.water.dirty = 0;
    for (const id of ids) {
      const n = Game.npcNeeds(id);
      if (n) { n.hunger = 10; n.energy = 80; n.social = 40; n.fear = 10; }
      Game.npcSetNode(id, hx, hy); Game.npcSetInside(id, true);
    }
  }
  // Spy on the real scorer: keep the candidate list it was handed.
  const score0 = Game.vbrainScorePick;
  let lastCands = null;
  Game.vbrainScorePick = function (vid, cands, opts) { lastCands = (cands || []).map(c => Object.assign({}, c)); return score0.apply(this, arguments); };
  function dawn(vid) {
    const o = Game.objOf(vid); o.kind = 'idle'; o.state = 'idle'; o.indoor = false;
    Game.objPick(vid, hx, hy);
    return Game.vbrainLastLog(vid);
  }
  function days(n, who) {
    const r = { inPool: 0, picked: 0, logs: 0, foodLead: 0 };
    for (let i = 0; i < n; i++) {
      Game.state.scholar.day++;
      for (const vid of who) {
        settle();
        const L = dawn(vid);
        if (!L || !L.pool) continue;
        r.logs++;
        if (L.pool.some(p => p.kind === 'EXPEDITION' && p.src === 'agency_range')) r.inPool++;
        if (L.pick === 'EXPEDITION') r.picked++;
        const top = L.pool[0];
        if (top && (top.kind === 'FORAGE' || top.kind === 'TRAPS' || (top.kind === 'DUTY' && /forage|hunt|fish|deadfall/.test(top.task || '')))) r.foodLead++;
      }
    }
    return r;
  }

  // 1. A slack day: the pantry holds far more than Haven needs.
  Game.stockPantry(400000, 'test');
  const need = Game.havenFoodNeed ? Game.havenFoodNeed(pantryKcal()) : 0;
  ok(need === 0, 'slack: Haven needs no food brought in (havenFoodNeed 0)', { need });
  const slack = days(20, explorers);
  ok(slack.inPool > 0, `slack: an explorer's solo expedition joins the top-3 pool (${slack.inPool} of ${slack.logs} dawns)`, slack);
  ok(slack.picked > 0, `slack: and it is sometimes the day's pick (${slack.picked} of ${slack.logs})`, slack);

  // 3. Control on the same slack day: the old candidate's shape.
  settle();
  const vid0 = explorers[0];
  const L1 = dawn(vid0);
  const ex1 = ((L1 && L1.candidates) || []).find(c => c.kind === 'EXPEDITION' && c.vbrainSrc === 'agency_range');
  const cons1 = ((ex1 && ex1.considerations) || []).map(k => k.id);
  ok(!!ex1 && cons1.indexOf('body') >= 0 && cons1.indexOf('kit') < 0, 'the trip is scored as far travel: the body weighs the walk, and no weapon-and-armor read as for a fight', cons1);
  const cands = (lastCands || []).filter(c => !(c.kind === 'EXPEDITION' && c.vbrainSrc === 'agency_range'));
  const old = { kind: 'EXPEDITION', w: Game.npcRangeProfile(vid0) === 'explorer' ? 0.55 : 0.28, vbrainSrc: 'agency_range_before_c47' };
  const L0 = score0.call(Game, vid0, cands.concat([old]), { rng: () => 0 }) && Game.vbrainLastLog(vid0);
  ok(!!L0 && !L0.pool.some(p => p.kind === 'EXPEDITION'), 'control: the old candidate (w ' + old.w + ', scored as a fight) stays out of the same pool', L0 && L0.pool);
  const now = (lastCands || []).find(c => c.kind === 'EXPEDITION' && c.vbrainSrc === 'agency_range');
  ok(!!now && now.w === (Game.npcRangeProfile(vid0) === 'explorer' ? 2 : 1.2) * (((Game.agencyState() || {}).potential || {})[vid0] ? 1.6 : 1), 'the candidate weighs what objectives gives the same person for EXPLORE (explorer 2, wanderer 1.2)', now);

  // 2. A short Haven: the pantry is empty.
  v.pantry = [];
  const short = days(20, rangers);
  ok(short.logs > 0 && short.inPool === 0 && short.picked === 0, `short: with the pantry empty no explorer's or wanderer's solo expedition reaches the pool (${short.inPool} of ${short.logs})`, short);
  ok(short.foodLead * 2 > short.logs, `short: food work leads the pool on most dawns (${short.foodLead} of ${short.logs})`, short);

  Game.vbrainScorePick = score0;
  console.log(`\ntest-expedition-ranging: ${pass} passed, ${fail} failed`);
  process.exitCode = fail ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
