// test-sim-capstone-a.js — proof for capstone delivery
// census classifier (arm sim-capstone-a). Pure unit checks
// over planted window facts + planted seed records, incl.
// broken controls: unclassifiable -> residual-unclassified.
// Usage: node scripts/test-sim-capstone-a.js
'use strict';
const { classifyWindow, classifySeed, roadDeliverable, distParts } =
  require('./capstone-analyze-20261206');
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('ok', name); }
  else { fail++; console.log('FAIL', name, extra != null ? JSON.stringify(extra) : ''); }
}
function facts(over) {
  return Object.assign({ hasWindow: true, delivered: false,
    deliverableDaysWin: 0, tributeReadyDaysWin: 0, maxPayableWin: 0,
    deliverablePreOffer: false, deedOkDaysWin: 0, overlapDays: 0,
    deliverableAtSit: false, lastDeliverableDay: null, sitDay: 95,
    nearest: { maxVeterans: 1, maxChartered: 0, maxTradeActive: 2,
      nationalEver: true, bundleEver: false, stage3Days: 40 } }, over || {});
}
// 1. Planted delivered-but-lesser is named other, not residual.
let c = classifyWindow(facts({ delivered: true, deliverableDaysWin: 5 }));
check('delivered named', c.primary === 'other-named:capstone-delivered', c);
// 2. Planted ready-but-undelivered, deed never ok.
c = classifyWindow(facts({ deliverableDaysWin: 9, deliverableAtSit: true,
  lastDeliverableDay: 95 }));
check('ready-undelivered deed-never-ok', c.primary === 'ready-but-undelivered' &&
  c.subflags.includes('deed-never-ok-in-window') &&
  c.subflags.includes('deliverable-at-sit'), c);
// 3. Ready-but-undelivered, deed ok but no overlap, window closed.
c = classifyWindow(facts({ deliverableDaysWin: 3, deedOkDaysWin: 4,
  lastDeliverableDay: 80 }));
check('ready-undelivered no-overlap closed', c.primary === 'ready-but-undelivered' &&
  c.subflags.includes('deed-ok-but-no-overlap') &&
  c.subflags.includes('deliverable-window-closed-before-sit'), c);
// 4. Ready-but-undelivered with overlap = actor failure.
c = classifyWindow(facts({ deliverableDaysWin: 3, deedOkDaysWin: 3,
  overlapDays: 2, deliverableAtSit: true }));
check('ready-undelivered overlap', c.primary === 'ready-but-undelivered' &&
  c.subflags.includes('overlap-but-no-delivery'), c);
// 5. Planted payable-short (scholar split): ready, payable max 1.
c = classifyWindow(facts({ tributeReadyDaysWin: 12, maxPayableWin: 1 }));
check('payable-short', c.primary === 'payable-short' &&
  c.subflags.includes('max-payable-1') &&
  c.subflags.includes('shortfall-1'), c);
// 6. Payable-short wins over outside-window (frozen order).
c = classifyWindow(facts({ tributeReadyDaysWin: 2, maxPayableWin: 0,
  deliverablePreOffer: true }));
check('payable-short precedence', c.primary === 'payable-short' &&
  c.subflags.includes('shortfall-2'), c);
// 7. Planted ready-only-outside-window.
c = classifyWindow(facts({ deliverablePreOffer: true }));
check('outside-window', c.primary === 'ready-only-outside-window', c);
// 8. Planted never-ready with nearest-prerequisite subflags.
c = classifyWindow(facts({}));
check('never-ready', c.primary === 'never-ready' &&
  c.subflags.includes('tribute-max-veterans-1') &&
  c.subflags.includes('charter-max-chartered-0') &&
  c.subflags.includes('feast-bundle-never') &&
  c.subflags.includes('national-ever'), c);
// 9. BROKEN CONTROL: missing window -> residual-unclassified.
c = classifyWindow(facts({ hasWindow: false, deliverableDaysWin: 9 }));
check('unclassifiable -> residual', c.primary === 'residual-unclassified', c);
c = classifyWindow(null);
check('null facts -> residual', c.primary === 'residual-unclassified', c);
// 10. roadDeliverable: tribute payable gate; charter/feast ready=deliverable.
check('tribute payable 1 not deliverable',
  !roadDeliverable({ military_tribute: { ready: true, payable: 1 } }, 'military_tribute'));
check('tribute payable 2 deliverable',
  roadDeliverable({ military_tribute: { ready: true, payable: 2 } }, 'military_tribute'));
check('charter ready deliverable',
  roadDeliverable({ trade_charter: { ready: true } }, 'trade_charter'));
check('feast not ready not deliverable',
  !roadDeliverable({ feast_embassy: { ready: false } }, 'feast_embassy'));
// 11. distParts decomposition sums to total; capstone term fires
// only when undelivered and nothing deliverable.
let parts = distParts({ deed: { w: [5, 5, 4, 3, 1], contestsN: 3, crisesN: 3,
    scale: true, stageOk: true, foodDeeds: true },
  ladder: { peakStage: 3, nationalCounted: 50 }, capstoneDelivered: null,
  capstone: { military_tribute: { ready: false, payable: 1 } } });
check('distParts w5+capstone', parts.waves === 1 && parts.capstone === 1 &&
  parts.total === 2, parts);
parts = distParts({ deed: { w: [5, 5, 4, 3, 2], contestsN: 3, crisesN: 3,
    scale: true, stageOk: true, foodDeeds: true },
  ladder: { peakStage: 3, nationalCounted: 50 }, capstoneDelivered: null,
  capstone: { military_tribute: { ready: true, payable: 2 } } });
check('distParts deliverable capstone term 0', parts.capstone === 0 &&
  parts.total === 0, parts);
// 12. Planted seed record end-to-end: tribute deliverable in
// window, deed never ok -> ready-but-undelivered; window
// bounds honored (pre-offer deliverable counted separately).
function capFull(vet, pay) {
  return { military_tribute: { ready: vet >= 2, reason: vet >= 2 ? 'ready' : 'veterans-short',
      veterans: vet, payable: pay },
    trade_charter: { ready: false, reason: 'no-sealed-charter', charteredLinks: 0 },
    feast_embassy: { ready: false, reason: 'no-bundle-feast', bundle: false, stage: 3 } };
}
function price(vet, pay, deedOk) {
  return { day: 95, rank: 'national',
    deed: { ok: !!deedOk, w: [5, 5, 4, 3, 1], contestsN: 3, crisesN: 3,
      scale: true, stageOk: true, foodDeeds: true },
    ladder: { stage: 3, peakStage: 3, counted: 40, nationalCounted: 50 },
    capstoneDelivered: null, capstone: capFull(vet, pay) };
}
function dailyRow(day, seat, vet, pay) {
  return { day, scaleRank: 'national', nationalLive: true,
    seat: { seat }, price: price(vet, pay, false),
    capstoneFull: capFull(vet, pay), capstoneDelivered: null,
    pg: { tableDone: false },
    cap: { charteredActive: 0, tradeActive: 2, nationalShape: 'covenant',
      bundleEntries: [], stage: 3, pantryKcal: 9000 } };
}
const seedRec = { seed: 1, gameDays: 95, endReason: 'won', won: true,
  villageLost: false, maxWave: 5, tableDone: true,
  ctx: { sitverbSeatKind: 'lesser', sitverbSeatDay: 95, sitverbPath: 'beloved' },
  daily: [dailyRow(30, 'none', 2, 2), dailyRow(40, 'lesser', 1, 1),
    dailyRow(60, 'lesser', 3, 2), dailyRow(95, 'lesser', 3, 2)],
  sitAttempts: [{ day: 95, before: price(3, 2, false), ret: { ok: true } }],
  calls: { ladderDeliverCapstone: [], feastBundleBuyOut: [] },
  deaths: [], doorWalks: [{ sitterName: 'Test' }],
  says: [{ day: 70, line: 'no capstone deed delivered yet' },
         { day: 95, line: 'ledger still wants: no capstone deed delivered' }],
  instrumentErrors: [] };
let r = classifySeed(seedRec);
check('planted seed ready-but-undelivered', r.primary === 'ready-but-undelivered' &&
  r.subflags.includes('deed-never-ok-in-window') &&
  r.roads.military_tribute.deliverableDaysWin === 2 &&
  r.roads.military_tribute.deliverableDaysPre === 1 &&
  r.roads.trade_charter.readyDaysWin === 0 &&
  r.voicePreSitCount === 1 && r.voiceSitDayCount === 1, r);
// 13. Same record, payable drops to 1 in window (scholar split)
// and pre-offer deliverable removed -> payable-short.
const seedRec2 = JSON.parse(JSON.stringify(seedRec));
seedRec2.daily[0] = dailyRow(30, 'none', 1, 1);
seedRec2.daily[2] = dailyRow(60, 'lesser', 2, 1);
seedRec2.daily[3] = dailyRow(95, 'lesser', 2, 1);
seedRec2.sitAttempts[0].before = price(2, 1, false);
r = classifySeed(seedRec2);
check('planted seed payable-short', r.primary === 'payable-short' &&
  r.maxPayableWin === 1 && r.payableShortDaysWin === 2, r);
// 14. BROKEN CONTROL seed: no sit snapshot -> residual.
const seedRec3 = JSON.parse(JSON.stringify(seedRec));
seedRec3.sitAttempts = [];
seedRec3.ctx = { sitverbSeatKind: 'lesser', sitverbSeatDay: 95 };
r = classifySeed(seedRec3);
check('planted seed snapshot-less -> residual',
  r.primary === 'residual-unclassified', r);
console.log(pass + '/' + (pass + fail) + ' passed');
process.exit(fail ? 1 : 0);
