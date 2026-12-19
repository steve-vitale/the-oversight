#!/usr/bin/env node
// The exam calendar (Steve 2026-12-18, "Calendar, early call": "Waves come by
// date on the 30-day seasons the ladder already uses. Kills pay in XP, codex,
// standing and loot. A village that has mastered its wave can call the next
// one early, for bigger rewards and the audience.").
// Proves on the real engine (waveLedger.js, game.js unlockedWave,
// stageBeats.js, havenLife.js):
//   - each wave airs on its date (wave-ledger.json calendar), never a day
//     before, and kills never move the clock (every ledger bar full on day 5
//     is still wave 1);
//   - Standing gates no wave (a feast-rich, link-rich village is still on the
//     calendar) and the retired gate is gone;
//   - a harsh land brings every date sooner, plenty never delays one;
//   - mastery from causes: the ledger bar AND the wave's held places cleared;
//   - the early call: closed before the System arrives, while unmastered,
//     inside minLeadDays of the date, past wave 6 and while the Table sits;
//     open otherwise, as a Haven row; choosing it airs the next wave today,
//     pays the audience (viewership, showmanship) and says so on air;
//   - the call pays: the called wave's headliner at headlinerMult, and each
//     kind of it killed before its date scores earlyPerTypeCap extra on the
//     ledger (an uncalled wave scores none);
//   - arrival days are recorded at dawn; an old save keeps the wave it had.
// Usage: node scripts/test-wave-calendar.js [seed]
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const { captureSays } = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));

let pass = 0, fail = 0, skip = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
function skipped(name, why) { skip++; console.log('skip - ' + name + ' :: ' + why); }
function capture(G, fn) { const l = captureSays(G); try { fn(); } finally { l.restore(); } return l; }
function hush(fn) { const o = console.log; console.log = () => {}; try { return fn(); } finally { console.log = o; } }
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const { Game: G } = await loadGame({ seed, narration: true });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const S = G.state;
  const C = G.waveCalendarCfg();
  const EC = C.earlyCall;
  {
    const keep = S.waveCalendar; delete S.waveCalendar;
    const a = G.waveArrivals(), e = G.earlyCalls(), r = G.waveCalendarReport();
    ok('the measurement reads never create the calendar (observer purity)', S.waveCalendar === undefined && Object.keys(a).length === 0 && e.length === 0 && r && Object.keys(r.arrived).length === 0, JSON.stringify({ a, e }));
    if (keep !== undefined) S.waveCalendar = keep;
  }
  const fresh = () => {
    S.waveCalendar = { arrived: {}, called: {}, calls: [], callSaid: {} };
    S._waveAnnounced = null;
    S.waveLedger = null; G.ledgerState();
  };
  const fillBar = (w) => { const L = G.ledgerState(); L[w].points = G.waveLedgerCfg().barsPerWave[w]; };
  const clearHeld = (w) => { for (const p of G.heldEnsure()) if ((p.cohort | 0) === w && !p.cleared) p.cleared = { day: S.scholar.day, by: null, how: 'test', who: null }; };

  // ---- the dates ----
  fresh();
  const shift = G.waveCalendarShift();
  ok('the landing\'s own land is not harsh here: no shift', shift.frac === 0, JSON.stringify(shift));
  for (let w = 2; w <= 6; w++) {
    const due = G.waveCalendarDay(w);
    ok(`wave ${w} airs on its calendar date (${due})`, due === C.arrivalDay[w], String(due));
    S.scholar.day = due - 1;
    ok(`  the day before, the top wave is ${w - 1}`, G.unlockedWave() === w - 1, String(G.unlockedWave()));
    S.scholar.day = due;
    ok(`  on the day, wave ${w} is open`, G.unlockedWave() === w, String(G.unlockedWave()));
  }
  ok('the dates keep Steve\'s shape: wave 2 in days 10-15, 3 near 30, 4 near 60, 5 near 90',
    C.arrivalDay[2] >= 10 && C.arrivalDay[2] <= 15 && Math.abs(C.arrivalDay[3] - 30) <= 5 && Math.abs(C.arrivalDay[4] - 60) <= 8 && Math.abs(C.arrivalDay[5] - 90) <= 10);

  // ---- kills do not move the clock; Standing gates nothing ----
  fresh();
  S.scholar.day = 5;
  for (let w = 1; w <= 5; w++) fillBar(w);
  ok('every ledger bar full on day 5: still wave 1 (kills never set the clock)', G.unlockedWave() === 1, String(G.unlockedWave()));
  S.feastLog = Array.from({ length: 30 }, (_, i) => ({ day: i + 1, quality: 2 }));
  ok('a village rich in Standing (30 fine feasts) is still on the calendar', G.unlockedWave() === 1, G.standingLine());
  ok('the Standing gate is retired (no gated total, no deferral)', typeof G.villageStandingTotal !== 'function' && typeof G.standingDeferral !== 'function');
  S.feastLog = [];

  // ---- a harsh land is harder sooner ----
  {
    const real = G.seasonAbundance;
    const floor = +C.harsh.floor;
    G.seasonAbundance = function () { return { food: floor, water: 1, season: 'dry', region: 'x', landFood: floor }; };
    S.calendarStart = Object.assign({}, S.calendarStart || {}, { doy: ((S.calendarStart || {}).doy | 0) + 1000 }); // a new landing key
    const h = G.waveCalendarShift();
    ok('a land at the harsh floor shifts the dates by the full maxShift', Math.abs(h.frac - C.harsh.maxShift) < 1e-9, JSON.stringify(h));
    ok('  so wave 5 airs sooner than its base date', G.waveCalendarDay(5) < C.arrivalDay[5] && G.waveCalendarDay(5) === Math.round(C.arrivalDay[5] * (1 - C.harsh.maxShift)), String(G.waveCalendarDay(5)));
    G.seasonAbundance = function () { return { food: 1.5, water: 1.5, season: 'wet', region: 'x', landFood: 1.5 }; };
    S.calendarStart.doy += 1;
    ok('plenty never delays a wave', G.waveCalendarShift().frac === 0 && G.waveCalendarDay(5) === C.arrivalDay[5]);
    G.seasonAbundance = real;
    S.calendarStart.doy -= 1001;
    ok('back on the real land the dates are the base dates', G.waveCalendarDay(5) === C.arrivalDay[5], String(G.waveCalendarDay(5)));
  }

  // ---- mastery from causes ----
  fresh();
  S.scholar.day = 3;
  const held1 = G.heldEnsure().filter(p => (p.cohort | 0) === 1);
  ok('wave 1 has held places to clear on this seed', held1.length > 0, String(held1.length));
  ok('an empty ledger: wave 1 not mastered', !G.waveMastered(1).ok);
  fillBar(1);
  const m1 = G.waveMastered(1);
  ok('the bar full but its held places standing: not mastered', !m1.ok && m1.heldLeft === held1.filter(p => !p.cleared).length, JSON.stringify(m1));
  clearHeld(1);
  ok('the bar full and its held places cleared: mastered', G.waveMastered(1).ok, JSON.stringify(G.waveMastered(1)));
  S.waveLedger[1].points = G.waveLedgerCfg().barsPerWave[1] - 1;
  ok('one point short of the bar: not mastered', !G.waveMastered(1).ok);
  fillBar(1);

  // ---- the offer ----
  S.systemArrived = false;
  ok('before the System arrives there is no call', G.waveEarlyCallOffer() === null);
  S.systemArrived = true;
  const o = G.waveEarlyCallOffer();
  ok('mastered, the date far off: the call is open for wave 2', o && o.ok && o.wave === 1 && o.next === 2 && o.dueDay === G.waveCalendarDay(2), JSON.stringify(o));
  const row = () => (G.havenGatherings() || []).find(x => x.id === 'wave:call');
  ok('  and Haven shows it as a row', !!row() && row().ok === true && /second draft/.test(row().label), JSON.stringify(row()));
  {
    // Both sides before the one press: the price from the wave's real roster.
    const roster = (G.data.monsters || []).filter(d => (d.wave | 0) === 2 && !d.campaignOnly).length;
    const sub = row().sub || '';
    ok('  the row shows the price first: the wave\'s kinds hunt from tonight, days early', roster > 0 && o.price && o.price.kinds === roster && new RegExp('^Price: ' + roster + ' new kinds( \\([^)]*\\))? hunt from tonight, ' + o.inDays + ' days early').test(sub), sub + ' / roster ' + roster);
    ok('  and then the prize', /Prize: its headliner ×2, the audience/.test(sub), sub);
    const unknown = (G.data.monsters || []).filter(d => (d.wave | 0) === 2 && !d.campaignOnly && !G.monsterKnown(d.id));
    ok('  a kind Haven has not learned is counted, never named', unknown.length > 0 && unknown.every(d => sub.indexOf(G.data.monsters.find(x => x.id === d.id).name) < 0), sub);
  }
  S.scholar.day = G.waveCalendarDay(2) - (EC.minLeadDays | 0) + 1;
  ok('inside minLeadDays of the date the call closes (the wave is nearly here)', G.waveEarlyCallOffer() === null && !row());
  S.scholar.day = 3;
  const realTA = G.tableActive;
  G.tableActive = () => true;
  ok('while the Table sits there is no call', G.waveEarlyCallOffer() === null);
  G.tableActive = realTA;
  S.waveLedger[1].points = 0;
  const shut = G.waveEarlyCallOffer();
  ok('unmastered: the call is shut and says why, and no row shows', shut && !shut.ok && /ledger/.test(shut.why) && !row(), JSON.stringify(shut));
  const refused = G.callNextWaveEarly();
  ok('  calling anyway is refused, nothing called', refused && !refused.ok && G.unlockedWave() === 1 && !S.waveCalendar.called[2]);
  fillBar(1);

  // ---- the call ----
  const v = S.village;
  v.viewership = 20;
  const show0 = ((G.ledger && G.ledger()) || {}).showmanship || 0;
  G.checkWaveUnlockBeat(); // adopt wave 1 as announced (first seen)
  let res = null;
  const says = capture(G, () => { res = hush(() => G.havenGatherDo('wave:call')); });
  const text = says.join(' | ');
  ok('choosing the row calls the next wave', res && res.ok && G.unlockedWave() === 2 && S.waveCalendar.called[2] === 3, JSON.stringify(res));
  ok('  the call is recorded with its date', S.waveCalendar.calls.length === 1 && S.waveCalendar.calls[0].wave === 2 && S.waveCalendar.calls[0].dueDay === G.waveCalendarDay(2));
  ok('  the audience gains viewership', v.viewership === 20 + EC.viewership, String(v.viewership));
  const show1 = ((G.ledger && G.ledger()) || {}).showmanship || 0;
  ok('  and the ledger showmanship', show1 - show0 === (EC.showmanship | 0), show0 + ' -> ' + show1);
  ok('  the System says it on air', /HAVEN CALLS FOR THE NEXT ACT/.test(text), text.slice(0, 300));
  ok('  the wave lands at once (the unlock beat fires)', S._waveAnnounced === 2 && /Wave 2 talent/.test(text), String(S._waveAnnounced));
  ok('  its arrival day is recorded', S.waveCalendar.arrived[2] === 3, JSON.stringify(S.waveCalendar.arrived));
  ok('  the goals read it: waveArrivals() {wave: first day}', G.waveArrivals()[2] === 3 && G.waveArrivals()[1] != null && G.waveArrivals()[3] == null, JSON.stringify(G.waveArrivals()));
  ok('  and earlyCalls() lists the call', G.earlyCalls().length === 1 && G.earlyCalls()[0].wave === 2 && G.earlyCalls()[0].day === 3 && G.earlyCalls()[0].village === 'haven', JSON.stringify(G.earlyCalls()));
  ok('  the next date goes on the schedule', /ON THE SCHEDULE — the third draft airs around day 30/.test(text), text.slice(0, 400));
  ok('the next call waits on mastering wave 2', !(G.waveEarlyCallOffer() || {}).ok && !row());

  // ---- the call pays: ledger extras before the date ----
  const w2 = (G.data.monsters || []).filter(m => (m.wave | 0) === 2 && !m.titan);
  const base = G.waveLedgerCfg().pointsPerKill | 0;
  if (w2.length >= 2) {
    const a = w2[0].id, b = w2[1].id;
    S.monsterCounters = {};
    const s1 = G.scoreLedgerKill(a);
    ok('a called wave\'s kind killed before its date scores the extra', s1 === base + (EC.earlyPerTypeCap | 0), String(s1));
    const s2 = G.scoreLedgerKill(a);
    ok('  once per kind (earlyPerTypeCap): the second kill scores the base', s2 === Math.min(base, Math.max(0, G.waveLedgerCfg().perTypeCap - base)), String(s2));
    S.scholar.day = G.waveCalendarDay(2);
    const s3 = G.scoreLedgerKill(b);
    ok('  on and after the calendar date: no extra', s3 === base, String(s3));
    S.scholar.day = 3;
  } else skipped('ledger extras', 'fewer than two wave-2 kinds');
  {
    // control: an uncalled wave's kills score the base only
    const w3 = (G.data.monsters || []).filter(m => (m.wave | 0) === 3 && !m.titan);
    if (w3.length) ok('an uncalled wave scores no extra', G.scoreLedgerKill(w3[0].id) === base);
  }

  // ---- the call pays: the headliner ----
  {
    const cfg = G.stageBeatsCfg();
    const def = cfg && cfg.stages && cfg.stages.wave2;
    if (!def) skipped('headliner prize', 'no wave2 stage');
    else {
      const before = G.stageBeatsState().headliners.length;
      const says2 = capture(G, () => hush(() => G._fireStage('wave2', def)));
      const hl = G.stageBeatsState().headliners[before];
      if (!hl) skipped('headliner prize', 'no headliner could be cast on this map');
      else {
        ok('the called wave\'s headliner pays headlinerMult', hl.mult === EC.headlinerMult, String(hl.mult));
        const kcal = Math.round(((def.headliner.reward || {}).kcal || 0) * EC.headlinerMult);
        ok('  and its casting names the bigger prize', says2.join(' ').includes(kcal.toLocaleString()), says2.join(' | ').slice(0, 300));
      }
      // control: an uncalled wave's headliner pays 1x
      const def3 = cfg.stages.wave3;
      const n3 = G.stageBeatsState().headliners.length;
      hush(() => G._fireStage('wave3', def3));
      const hl3 = G.stageBeatsState().headliners[n3];
      if (hl3) ok('an uncalled wave\'s headliner pays the ordinary prize', (hl3.mult || 1) === 1, String(hl3.mult));
    }
  }

  // ---- no call past wave 6 ----
  fresh();
  S.scholar.day = G.waveCalendarDay(6);
  ok('at wave 6 there is nothing further to call', G.unlockedWave() === 6 && G.waveEarlyCallOffer() === null);

  // ---- dawn records arrivals; old saves keep their wave ----
  fresh();
  S.scholar.day = G.waveCalendarDay(3);
  hush(() => G.checkWaveUnlockBeat());
  ok('the first check records every aired wave\'s arrival', S.waveCalendar.arrived[1] != null && S.waveCalendar.arrived[3] === G.waveCalendarDay(3), JSON.stringify(S.waveCalendar.arrived));
  delete S.waveCalendar;
  S._waveAnnounced = 4;
  S.scholar.day = 40;
  ok('a save from before the calendar keeps the wave it had reached', G.unlockedWave() === 4, String(G.unlockedWave()));
  hush(() => G.checkWaveUnlockBeat());
  ok('  and its first check writes that down, so it stays', S.waveCalendar.arrived[4] === 40 && G.unlockedWave() === 4, JSON.stringify(S.waveCalendar.arrived));

  console.log(`\n${pass} passed, ${fail} failed, ${skip} skipped`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
