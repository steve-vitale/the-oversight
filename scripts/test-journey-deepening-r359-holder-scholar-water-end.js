#!/usr/bin/env node
// Proof: HOLDER-INHERITS-SCHOLAR water bearer-end (journey-deepening
// r359, 2026-12-12; seed 238103).
//
// Wild shape: Henry (bearer) started a creek run for Seamus (holder)
// d81; Henry died in the wild d96 and Seamus inherited the scholar
// seat. The run stranded d96+d97: the only close verb lives in a
// conversation with the holder, the holder is now the scholar, and
// waterFavorAction's partner check (vid === villagerId -> "Your
// partner is no longer available for this trip.") fires BEFORE the
// r265 bearer-end branch. Forage does not have this bug: its ending
// branches sit before its partner check. Water's bearer-end branch
// sits after it, so a holder who inherits the seat can never close
// the dead bearer's creek trip — nor can a successor when the
// partner is roster-gone/dead.
//
// Fix: move water's bearer-end branch before the partner check,
// mirroring favor-forage.js exactly. Living previous bearer still
// owns their trip; non-ending work stays blocked; ending still
// requires Haven; partner water never becomes cistern water.
//
// Staging mirrors test-bearer-end-r265.js (shared harness, average
// encounter state: a live run with partner water carried, scholar
// at Haven). Exits nonzero on failure.
'use strict';
const assert = require('assert');
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0;
function check(name, cond, extra) {
  assert(cond, name + (extra ? ' :: ' + extra : ''));
  pass++;
  console.log('  ok ' + name);
}

async function freshGame() {
  const { Game } = await loadGame({ seed: 385, mode: 'mvc', fullTelemetry: true });
  await setupGame(Game);
  const v = Game.state.village || {};
  const home = (Number.isFinite(v.px) && Number.isFinite(v.py)) ? { x: v.px, y: v.py } : { x: 4, y: 4 };
  Game.map.px = home.x; Game.map.py = home.y;
  Game.dayPart = 0;
  const living = (v.roster || []).filter(id => {
    if (String(id) === String(Game.villagerId)) return false;
    try { return !(Game.getPerson(id) || {}).dead; } catch (e) { return true; }
  });
  return { Game, v, home, living };
}

function stageWaterRun(Game, holderVid, bearerVid) {
  const v = Game.state.village;
  const f = { id: 'test-r359-water-' + String(holderVid), vid: holderVid, kind: 'water_haul',
    goal: 'water_haul', task: 'test water', state: 'asked',
    askedDay: (Game.state.scholar.day || 0) - 15, line: '"test"', short: 'the creek water run',
    waterRun: { bearer: bearerVid, startedDay: (Game.state.scholar.day || 0) - 15,
      target: { x: Game.map.px + 1, y: Game.map.py },
      partnerWater: [{ liters: 2, quality: 'clean' }], returned: false } };
  v.favorLedger = v.favorLedger || {};
  v.favorLedger[holderVid] = f;
  v.promises = v.promises || {};
  v.promises[holderVid] = { favorId: f.id, kept: 'released', inherited: true, maker: bearerVid };
  return f;
}

async function main() {
  // A: holder IS the scholar, bearer dead — ending ready at Haven,
  //    perform closes honestly (partner water lost, not banked).
  {
    const { Game, v, living } = await freshGame();
    const bearer = living[0];
    const f = stageWaterRun(Game, Game.villagerId, bearer);
    Game.getPerson(bearer).dead = true;
    const cisternBefore = ((v.water || {}).clean || 0) + ((v.water || {}).dirty || 0);
    const end = Game.waterFavorAction(Game.villagerId, f, true);
    check('A holder-scholar ending ready', end.ready === true && end.action === 'water_end', JSON.stringify(end));
    const work = Game.waterFavorAction(Game.villagerId, f, false);
    check('A non-ending work still blocked', work.ready === false, JSON.stringify(work));
    const done = Game.performWaterFavor(Game.villagerId, f, true);
    check('A perform closes the run', done.ok === true && f.waterRun.returned === true, JSON.stringify(done));
    const cisternAfter = ((v.water || {}).clean || 0) + ((v.water || {}).dirty || 0);
    check('A partner water not banked', cisternAfter === cisternBefore, cisternBefore + '->' + cisternAfter);
  }

  // B: partner roster-gone, bearer dead, successor scholar — ending
  //    ready (the same order bug, non-self shape).
  {
    const { Game, v, living } = await freshGame();
    const holder = living[0], bearer = living[1];
    const f = stageWaterRun(Game, holder, bearer);
    Game.getPerson(bearer).dead = true;
    v.roster = (v.roster || []).filter(id => String(id) !== String(holder));
    const end = Game.waterFavorAction(holder, f, true);
    check('B partner-gone ending ready', end.ready === true && end.action === 'water_end', JSON.stringify(end));
  }

  // C: living previous bearer still owns their trip — ending blocked
  //    even when the holder is the scholar.
  {
    const { Game, living } = await freshGame();
    const bearer = living[0];
    const f = stageWaterRun(Game, Game.villagerId, bearer);
    const end = Game.waterFavorAction(Game.villagerId, f, true);
    check('C living bearer ending blocked', end.ready === false, JSON.stringify(end));
  }

  // D: bearer dead, holder is scholar, but away from Haven — ending
  //    blocked with the return-home reason.
  {
    const { Game, home, living } = await freshGame();
    const bearer = living[0];
    const f = stageWaterRun(Game, Game.villagerId, bearer);
    Game.getPerson(bearer).dead = true;
    Game.map.px = home.x + 2; Game.map.py = home.y;
    const end = Game.waterFavorAction(Game.villagerId, f, true);
    check('D away-from-Haven ending blocked', end.ready === false && /Haven/.test(end.reason || ''), JSON.stringify(end));
  }

  console.log('PASS ' + pass + '/' + pass);
}

main().catch(e => { console.error('FAIL', e && e.message); process.exit(1); });
