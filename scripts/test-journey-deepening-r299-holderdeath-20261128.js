#!/usr/bin/env node
// Proof: HOLDER-DEATH MOOT-CLOSE — a joint run whose HOLDER dies closes
// its books at dawn (journey-deepening r299, r293 NEW finding).
//
// r293's 109603 re-panel probe: bearer gen_aqhyrve died day 71
// (dehydration), holder gen_9syzfdw died day 75 ("a stranger"), the
// forage run stranded days 72–100 — no sitting with the holder occurred
// after day 60, and after day 75 no sitting ever could: the cancel
// (dlg:favor_cancel) is only offered in a sitting WITH the holder, and
// the dead hold no sittings. The run's books were never closed.
// GREEN (post-fix): the dawn sweep convoCloseDeadHolderRuns (called
// from endDay beside recoverBearer) moot-closes any live-unreturned
// joint run whose holder is dead or roster-gone, through the r269
// convoCloseMootedRun: returned=true, returnedDay=today, delivered 0,
// mooted:true, tele favor_forage_return / favor_water_return with
// mooted:true. The player keeps what they carry; the pantry/cistern
// receives 0; the partner's virtual share is never conjured (r81 /
// BEARER-END r265 honesty rule). The bearer-dead / holder-ALIVE shape
// is deliberately NOT closed here — that stays the sitting cancel's job
// (Q1; r287 bearerend proof). Staging mirrors test-mootclose-r269.js.
// Uses the shared harness (scripts/sim-harness). Exits nonzero on failure.
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { loadGame, setupGame } = require('./sim-harness');
const ROOT = path.join(__dirname, '..');

let pass = 0;
function check(name, cond, extra) {
  assert(cond, name + (extra ? ' :: ' + extra : ''));
  pass++;
  console.log('  ok ' + name);
}
function pantryKcal(Game) {
  try { return ((Game.state.village || {}).pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0); }
  catch (e) { return null; }
}
function cisternLiters(Game) {
  try { const w = (Game.state.village || {}).water || {}; return (w.clean || 0) + (w.dirty || 0); }
  catch (e) { return null; }
}

async function freshGame() {
  const { Game } = await loadGame({ seed: 299, mode: 'mvc', fullTelemetry: true });
  await setupGame(Game);
  const day0 = (Game.state.scholar || {}).day || 0;
  const living = ((Game.state.village || {}).roster || []).filter(id => {
    if (String(id) === String(Game.villagerId)) return false;
    try { return !(Game.getPerson(id) || {}).dead; } catch (e) { return true; }
  });
  const v = Game.state.village || {};
  const home = (Number.isFinite(v.px) && Number.isFinite(v.py)) ? { x: v.px, y: v.py } : { x: 4, y: 4 };
  if (Number.isFinite(v.px) && Number.isFinite(v.py)) { Game.map.px = v.px; Game.map.py = v.py; }
  Game.dayPart = 0;
  const teleSeen = [];
  const _tele = Game.tele ? Game.tele.bind(Game) : null;
  if (_tele) {
    Game.tele = function (name, data) {
      try { teleSeen.push({ name, data }); } catch (e) {}
      try { return _tele(name, data); } catch (e) { return null; }
    };
  }
  function promisedFavor(vid, kind) {
    const f = { id: 'test-' + kind + '-' + String(vid), vid, kind, goal: kind, task: 'test ' + kind,
      state: 'asked', askedDay: day0 - 7, deadline: (day0 - 7) + 2, line: '"test"', short: 'test' };
    Game.convoStoreFavor(f);
    const r = Game.convoFavorCommit(vid, f);
    return { f, r };
  }
  function placeAdjacent(vid) {
    const vv = Game.state.village || {}, s = Game.state.scholar || {};
    vv.nodePos = vv.nodePos || {}; vv.nodePos[vid] = { nx: home.x, ny: home.y };
    vv.positions = vv.positions || {};
    vv.positions[vid] = { mx: (s.mx ?? 4), my: (s.my ?? 4) };
    vv.npcInside = vv.npcInside || {}; vv.npcInside[vid] = false;
    s.insideHaven = false;
    if (vv.away) delete vv.away[vid];
  }
  function liveRun(vid, f) {
    f.forageRun = { bearer: Game.villagerId, startedDay: day0,
      playerHaul: [{ itemId: 'test-venison-r299', name: 'Test venison', kcalEach: 100, units: 2, edible: true }],
      partnerHaul: [{ itemId: 'test-venison-r299', name: 'Test venison', kcalEach: 75, units: 2, edible: true }],
      forageCount: 1, talked: false, talkCount: 0, returned: false, deliveredKcal: 0 };
    placeAdjacent(vid);
    return f.forageRun;
  }
  function liveWaterRun(vid, f) {
    f.waterRun = { bearer: Game.villagerId, startedDay: day0,
      target: { x: home.x + 1, y: home.y },
      partnerWater: [{ liters: 2, quality: 'clean' }], returned: false };
    placeAdjacent(vid);
    return f.waterRun;
  }
  function strandRun(vid, f, predecessorId) {
    const p = ((Game.state.village || {}).promises || {})[vid];
    if (p) { p.kept = 'released'; p.inherited = true; }
    f.state = 'asked';
    const run = f.forageRun || f.waterRun;
    if (run) run.bearer = predecessorId;
    return run;
  }
  function killPerson(id) {
    const p = Game.getPerson(id);
    if (p) p.dead = true;
    return p;
  }
  function endSit(vid) { try { if (Game.endConvo) Game.endConvo(vid, 'done'); } catch (e) {} }
  return { Game, day0, living, home, teleSeen, promisedFavor, liveRun, liveWaterRun,
    strandRun, killPerson, endSit };
}

async function main() {
  const predecessor = (t) => t.living[1] || t.living[0];
  const wantsSrc = fs.readFileSync(path.join(ROOT, 'src/js/convo-wants.js'), 'utf8');
  const gameSrc = fs.readFileSync(path.join(ROOT, 'src/js/game.js'), 'utf8');

  // A: forage run, HOLDER dies (bearer alive — the current scholar).
  // The dawn sweep must close the run's books, honestly.
  {
    const t = await freshGame();
    const Game = t.Game;
    const vid = t.living[0];
    const c = t.promisedFavor(vid, 'forage_help');
    check('A0 commit ok', !!(c.r && c.r.ok), JSON.stringify(c.r));
    t.liveRun(vid, c.f);
    const pantryBefore = pantryKcal(Game);
    const invBefore = ((Game.state.scholar || {}).inventory || []).length;
    t.killPerson(vid);
    const closed = Game.convoCloseDeadHolderRuns();
    check('A1 sweep closes one run', closed === 1, 'closed=' + JSON.stringify(closed));
    check('A2 run is returned after the sweep', !!(c.f.forageRun && c.f.forageRun.returned), JSON.stringify(c.f.forageRun && c.f.forageRun.returned));
    check('A3 run delivered 0 kcal', (c.f.forageRun.deliveredKcal || 0) === 0, 'deliveredKcal=' + JSON.stringify(c.f.forageRun.deliveredKcal));
    check('A4 run is marked mooted', c.f.forageRun.mooted === true, 'mooted=' + JSON.stringify(c.f.forageRun.mooted));
    check('A5 favor state is moot', c.f.state === 'moot', 'state=' + c.f.state);
    check('A6 mooted return tele fired', t.teleSeen.some(e => e.name === 'favor_forage_return' && e.data && e.data.mooted === true && e.data.favorId === c.f.id && e.data.deliveredKcal === 0), JSON.stringify(t.teleSeen.filter(e => e.name === 'favor_forage_return')));
    check('A7 pantry unchanged by the moot-close', pantryKcal(Game) === pantryBefore, 'before=' + pantryBefore + ' after=' + pantryKcal(Game));
    check('A8 player inventory untouched', ((Game.state.scholar || {}).inventory || []).length === invBefore, 'before=' + invBefore);
    t.endSit(vid);
  }

  // B: water run, holder dies — same honest close, cistern unchanged.
  {
    const t = await freshGame();
    const Game = t.Game;
    const vid = t.living[0];
    const c = t.promisedFavor(vid, 'water_haul');
    check('B0 water commit ok', !!(c.r && c.r.ok), JSON.stringify(c.r));
    t.liveWaterRun(vid, c.f);
    const cisternBefore = cisternLiters(Game);
    t.killPerson(vid);
    const closed = Game.convoCloseDeadHolderRuns();
    check('B1 sweep closes one run', closed === 1, 'closed=' + JSON.stringify(closed));
    check('B2 water run is returned', !!(c.f.waterRun && c.f.waterRun.returned), JSON.stringify(c.f.waterRun && c.f.waterRun.returned));
    check('B3 water run delivered 0 liters', (c.f.waterRun.deliveredLiters || 0) === 0, 'deliveredLiters=' + JSON.stringify(c.f.waterRun.deliveredLiters));
    check('B4 partner water is dropped, never conjured', Array.isArray(c.f.waterRun.partnerWater) && c.f.waterRun.partnerWater.length === 0, JSON.stringify(c.f.waterRun.partnerWater));
    check('B5 water run is marked mooted', c.f.waterRun.mooted === true, 'mooted=' + JSON.stringify(c.f.waterRun.mooted));
    check('B6 mooted water return tele fired', t.teleSeen.some(e => e.name === 'favor_water_return' && e.data && e.data.mooted === true && e.data.favorId === c.f.id && e.data.cleanLiters === 0 && e.data.riskyLiters === 0), JSON.stringify(t.teleSeen.filter(e => e.name === 'favor_water_return')));
    check('B7 cistern unchanged by the moot-close', cisternLiters(Game) === cisternBefore, 'before=' + cisternBefore + ' after=' + cisternLiters(Game));
    t.endSit(vid);
  }

  // C: bearer dead + holder ALIVE — the sweep must NOT close it. That
  // shape belongs to the sitting cancel (Q1; r287 bearerend proof).
  {
    const t = await freshGame();
    const Game = t.Game;
    const vid = t.living[0];
    const pred = predecessor(t);
    const c = t.promisedFavor(vid, 'forage_help');
    t.liveRun(vid, c.f);
    t.strandRun(vid, c.f, pred);
    t.killPerson(pred);
    const teleBefore = t.teleSeen.length;
    const closed = Game.convoCloseDeadHolderRuns();
    check('C1 sweep closes nothing (holder alive)', closed === 0, 'closed=' + JSON.stringify(closed));
    check('C2 run stays live for the sitting cancel', !!(c.f.forageRun && !c.f.forageRun.returned), JSON.stringify(c.f.forageRun && c.f.forageRun.returned));
    check('C3 no mooted tele', !t.teleSeen.slice(teleBefore).some(e => e.data && e.data.mooted === true));
    t.endSit(vid);
  }

  // D: live holder + live run — the sweep is a no-op.
  {
    const t = await freshGame();
    const Game = t.Game;
    const vid = t.living[0];
    const c = t.promisedFavor(vid, 'forage_help');
    t.liveRun(vid, c.f);
    const teleBefore = t.teleSeen.length;
    const closed = Game.convoCloseDeadHolderRuns();
    check('D1 sweep closes nothing (holder living)', closed === 0, 'closed=' + JSON.stringify(closed));
    check('D2 run stays live', !!(c.f.forageRun && !c.f.forageRun.returned));
    check('D3 no mooted tele', !t.teleSeen.slice(teleBefore).some(e => e.data && e.data.mooted === true));
    t.endSit(vid);
  }

  // E: holder dies but the run already returned — no re-close, the
  // original returnedDay and delivered totals stand, no second tele.
  {
    const t = await freshGame();
    const Game = t.Game;
    const vid = t.living[0];
    const c = t.promisedFavor(vid, 'forage_help');
    t.liveRun(vid, c.f);
    c.f.forageRun.returned = true;
    c.f.forageRun.returnedDay = t.day0 - 1;
    c.f.forageRun.deliveredKcal = 350;
    const teleBefore = t.teleSeen.length;
    t.killPerson(vid);
    const closed = Game.convoCloseDeadHolderRuns();
    check('E1 sweep closes nothing (already returned)', closed === 0, 'closed=' + JSON.stringify(closed));
    check('E2 returnedDay stands', c.f.forageRun.returnedDay === t.day0 - 1, 'returnedDay=' + JSON.stringify(c.f.forageRun.returnedDay));
    check('E3 delivered total stands', c.f.forageRun.deliveredKcal === 350, 'deliveredKcal=' + JSON.stringify(c.f.forageRun.deliveredKcal));
    check('E4 no second tele', !t.teleSeen.slice(teleBefore).some(e => e.data && e.data.mooted === true));
    t.endSit(vid);
  }

  // F: holder roster-gone (not dead, off the roster — exile, departure)
  // with a live run — the sweep closes it too: no sitting can ever be
  // held with someone who is gone from the village.
  {
    const t = await freshGame();
    const Game = t.Game;
    const vid = t.living[0];
    const c = t.promisedFavor(vid, 'forage_help');
    t.liveRun(vid, c.f);
    const roster = (Game.state.village || {}).roster || [];
    const ix = roster.indexOf(vid);
    if (ix >= 0) roster.splice(ix, 1);
    const closed = Game.convoCloseDeadHolderRuns();
    check('F1 sweep closes the roster-gone holder run', closed === 1, 'closed=' + JSON.stringify(closed));
    check('F2 run is returned + mooted', !!(c.f.forageRun && c.f.forageRun.returned && c.f.forageRun.mooted === true), JSON.stringify(c.f.forageRun));
    check('F3 mooted tele fired', t.teleSeen.some(e => e.name === 'favor_forage_return' && e.data && e.data.mooted === true && e.data.favorId === c.f.id));
    t.endSit(vid);
  }

  // G: code pins — the sweep lives beside the r269 closer and endDay
  // calls it once per dawn.
  check('G1 sweep calls the r269 closer', /convoCloseMootedRun\(favor\)/.test(wantsSrc));
  check('G2 sweep checks holder death', /holder\.dead/.test(wantsSrc));
  check('G3 sweep checks roster membership', /roster\.indexOf\(vid\) < 0/.test(wantsSrc));
  check('G4 endDay calls the sweep', /convoCloseDeadHolderRuns\(\)/.test(gameSrc));
  check('G5 sweep is defined on the Game methods', /convoCloseDeadHolderRuns\(\) \{/.test(wantsSrc));

  console.log('PASS test-journey-deepening-r299-holderdeath: ' + pass + ' checks');
}

main().catch(e => { console.error('CRASH', e && e.stack || e); process.exit(1); });
