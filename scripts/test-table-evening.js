#!/usr/bin/env node
// The Table, the godpath choices and the titans' musters from the play
// loop's fire (ledger C13, src/js/havenLife.js havenGatherings 'table' and
// 'titan', src/js/playloop-haven.js tableScreen). A run can be won at the
// Table without leaving the play loop. The seat and the titan's verbs are
// standing rows at the fire, never an evening ask (Steve 2026-12-17: "It will
// get annoying if we ask them about the table every morning after it's
// available. Make it an option in haven once unlocked.").
// Proves on the real engine (shared kit, scripts/godpath/lib.js); the seat
// read (tableSeat) is pinned full, its rules are test-table-seat-rules.js's:
// - before the Table is set there is no seat at the fire (no spoilers);
// - once it is set, the fire has a standing "Take your seat" row with the
//   engine's own price, never an evening ask, and a seat that is not ready is
//   shown with its reason;
// - taking it runs the Haven seat button's own call (tableOfferSeatTaker):
//   the Table waits on who sits, then on the door, then on each beat, all
//   through chooseTableOption, the one call the play loop's Table screen
//   presses; played to its end by capable's scoring, the seat is taken;
// - a titan's omen puts the war council and Haven's commitment at the fire as
//   standing rows, never an evening ask, and the council runs titanSelfDo.
// Usage: node scripts/test-table-evening.js [seed]
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib'));
const { scoreTableOption } = require(path.join(__dirname, 'policies', 'capable.js'));

const SEED = parseInt(process.argv[2] || '7', 10);
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const G = await K.load({ seed: SEED });
  K.newRun(G);
  const s = G.state.scholar, pg = G.progState();

  const seatRow = () => (G.havenGatherings() || []).find(x => x.id === 'table:seat');
  ok('before the Table is set, the fire has no seat', !seatRow());

  // The Table set, a full seat from the real fields (test-seattaker-gap.js's fixture).
  s.day = 100; s.kcal = 1800; s.health = 100; s.integration = 80; s.insideHaven = true; s.monster = null;
  try { G.playerTile().type = 'haven'; } catch (e) { console.warn('tile', e.message); }
  G.state.systemArrived = true; G.state.networkLive = true; G.state.nationalLive = true;
  pg.arc = 4; pg.tableWaiting = true; pg.tableDone = false; pg.table = {};
  pg.sentimentTaught = true; pg.feastSurgeUsed = true;
  pg.crises = { raid: true, illness: true, famine: true };
  const faced = {};
  for (const [w, n] of [[1, 5], [2, 5], [3, 4], [4, 3], [5, 2]]) for (const m of G.data.monsters.filter(x => x.wave === w).slice(0, n)) faced[m.id] = w;
  pg.deeds = { wavesFaced: faced, contestsSurvived: 3 };
  pg.ledger = { might: 2, brokerage: 2, showmanship: 1, embrace: 0, defiance: 1, exposed: 4, unified: 2, fractured: 0, foodShared: 2, foodHoarded: 0, protected: 5, killed: 1, betrayed: 0 };

  // The seat's own rules are proven in test-table-seat-rules.js; here the
  // seat is pinned full so the play loop's form is what is tested.
  G.tableSeat = () => ({ seat: 'full', detail: {} });
  const tp = G.tablePreview();
  ok('the Table is set (tablePreview)', !!tp && tp.ready, JSON.stringify(tp && { ready: tp.ready, why: tp.why }));
  const row = seatRow();
  ok('the fire has a standing "Take your seat" row, with the run\'s price as the engine states it', !!row && row.group === 'table' && /Take your seat/.test(row.label) && new RegExp(tp.seat).test(row.sub) && row.ok, JSON.stringify(row));
  ok('the seat is never an evening ask (Steve 2026-12-17: "Make it an option in haven once unlocked.")', !(G.havenAsks() || []).some(a => a.kind === 'table' || a.choices.some(c => c.id === 'seat')));

  // Not ready: shown, with the engine's reason, and pressing does nothing.
  const _pv = G.tablePreview;
  G.tablePreview = function () { const p = _pv.call(this); return p ? Object.assign({}, p, { ready: false, why: 'Not tonight.' }) : p; };
  const row0 = seatRow();
  ok('a seat not ready is shown with its reason', row0 && row0.ok === false && row0.why === 'Not tonight.');
  ok('pressing it does nothing', !G.havenGatherDo('table:seat').ok && !s.tableChoices);
  G.tablePreview = _pv;

  const r = G.havenGatherDo('table:seat');
  const tc1 = s.tableChoices;
  ok('taking the seat runs the seat button\'s call: the Table asks who sits', r.ok && tc1 && tc1.options.some(o => /^seat:/.test(o.id)), JSON.stringify(tc1 && tc1.options));
  const self = tc1.options.find(o => /Sit yourself/.test(o.label)) || tc1.options[0];
  G.chooseTableOption(self.id);
  ok('the seat is taken (tableScene): the run is committed', !!G.progState().tableDone);
  const tc2 = s.tableChoices;
  ok('the Table now asks for a door', tc2 && tc2.options.some(o => /^path:/.test(o.id)), JSON.stringify(tc2 && tc2.options));

  // Played to the end through chooseTableOption alone, as the screen presses it.
  let n = 0, last = null, stall = 0, fights = 0;
  while (n < 60) {
    if (G.tbfight && !G.tbfight.over) { fights++; break; }
    const tc = s.tableChoices;
    if (!tc || !tc.options || !tc.options.length) break;
    const sig = tc.frame + '|' + tc.options.map(o => o.id).join(',');
    if (sig === last && ++stall >= 2) break;
    last = sig;
    let best = null;
    for (const o of tc.options) { const sc = scoreTableOption(G, o, G.tableState(), tc.prompt, {}); if (!best || sc > best.sc) best = { o, sc }; }
    G.chooseTableOption(best.o.id);
    n++;
  }
  ok('the sitting plays through the screen\'s one call, choice by choice', n >= 2, 'answers ' + n);
  ok('it reaches an ending, or a trial fight the place scene plays', G.over || !s.tableChoices || fights > 0, JSON.stringify({ over: G.over, won: G.won, phase: G.tableState().phase, fights }));

  // The titans' musters.
  K.newRun(G);
  const st = G._titanTest.titanState();
  const tid = Object.keys(G.data.titans || {}).filter(k => k.charAt(0) !== '_' && k !== 'the_network')[0];
  st.omens[tid] = Object.assign({}, st.omens[tid] || {}, { stage: 2 });
  const trows = (G.havenGatherings() || []).filter(x => x.group === 'titan');
  ok('a titan\'s omen puts the war council and Haven\'s commitment at the fire', trows.some(c => c.id === 'titan:council:' + tid) && trows.some(c => /^titan:commit:/.test(c.id)), JSON.stringify(trows.map(c => c.id)));
  ok('the titan is never an evening ask', !(G.havenAsks() || []).some(a => a.kind === 'titan' || a.choices.some(c => /^titan:/.test(c.id))));
  const rc = G.havenGatherDo('titan:council:' + tid);
  ok('the war council runs (titanSelfDo)', rc.ok && rc.result != null, JSON.stringify(rc).slice(0, 200));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
