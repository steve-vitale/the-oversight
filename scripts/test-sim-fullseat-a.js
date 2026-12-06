// test-sim-fullseat-a.js — proof for full-seat conversion
// census classifier (arm sim-fullseat-a). Pure unit checks
// over planted price snapshots, incl. broken controls:
// unclassifiable lesser -> residual-other; full -> full.
// Usage: node scripts/test-sim-fullseat-a.js
'use strict';
const { classifyBlockers, capstoneState } = require('./fullseat-analyze-20261206');
const { nationalCountedOf } = require('./fullseat-driver-20261206');
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('ok', name); }
  else { fail++; console.log('FAIL', name, extra != null ? JSON.stringify(extra) : ''); }
}
function price(over) {
  const p = {
    day: 95, rank: 'national',
    deed: { ok: true, waves: true, contests: true, crises: true, scale: true,
      stageOk: true, foodDeeds: true, w: [5, 5, 4, 3, 2], contestsN: 3, crisesN: 3 },
    ladder: { stage: 3, peakStage: 3, counted: 40, nationalCounted: 40 },
    capstoneDelivered: 'trade_charter',
    capstone: { military_tribute: { ready: false, reason: 'delivered', veterans: 2, payable: 2 },
      trade_charter: { ready: false, reason: 'delivered' },
      feast_embassy: { ready: false, reason: 'delivered' } },
  };
  return Object.assign(p, over || {});
}
// 1. Planted full-seat seed classified full, consistent.
let c = classifyBlockers('full', price());
check('full classified full', c.primary === 'full' && !c.inconsistent && c.distance === 0, c);
// 2. BROKEN CONTROL: lesser with no pillar missing -> residual.
c = classifyBlockers('lesser', price());
check('unclassifiable lesser -> residual-other', c.primary === 'residual-other' && c.inconsistent, c);
// 3. BROKEN CONTROL: lesser with missing snapshot -> residual.
c = classifyBlockers('lesser', null);
check('snapshot-less lesser -> residual-other', c.primary === 'residual-other', c);
// 4. Capstone-only: deed+ladder ok, capstone none-ready.
c = classifyBlockers('lesser', price({ capstoneDelivered: null,
  capstone: { military_tribute: { ready: false, veterans: 1, payable: 1 },
    trade_charter: { ready: false }, feast_embassy: { ready: false } } }));
check('capstone-only', c.primary === 'capstone-only' && c.capstoneState === 'none-ready' &&
  c.slots.includes('capstone-none-ready') && c.distance === 1, c);
// 5. Tribute payable-short: ready but payable 1, no other ready.
c = classifyBlockers('lesser', price({ capstoneDelivered: null,
  capstone: { military_tribute: { ready: true, veterans: 2, payable: 1 },
    trade_charter: { ready: false }, feast_embassy: { ready: false } } }));
check('tribute-payable-short', c.primary === 'capstone-only' &&
  c.capstoneState === 'tribute-payable-short' && c.distance === 1, c);
// 6. Ready-undelivered charter: distance capstone term 0.
c = classifyBlockers('lesser', price({ capstoneDelivered: null,
  capstone: { military_tribute: { ready: false, veterans: 0, payable: 0 },
    trade_charter: { ready: true }, feast_embassy: { ready: false } } }));
check('ready-undelivered distance 0 capstone term',
  c.capstoneState === 'ready-undelivered' && c.distance === 0, c);
// 7. Ladder-only with standing shortfall points exact.
c = classifyBlockers('lesser', price({
  ladder: { stage: 2, peakStage: 2, counted: 34, nationalCounted: 34 } }));
check('ladder-only shortfall 6', c.primary === 'ladder-only' &&
  c.standingShortfall === 6 && c.slots.includes('standing-shortfall') &&
  c.distance === 1, c); // nc>=32 -> ladder distance 1
// 8. All three pillars, slot labels + distance exact.
c = classifyBlockers('lesser', price({
  rank: 'regional', capstoneDelivered: null,
  deed: { ok: false, waves: false, contests: false, crises: true, scale: false,
    stageOk: true, foodDeeds: true, w: [5, 5, 4, 2, 0], contestsN: 2, crisesN: 3 },
  ladder: { stage: 2, peakStage: 2, counted: 20, nationalCounted: 20 },
  capstone: { military_tribute: { ready: false, veterans: 1, payable: 1 },
    trade_charter: { ready: false }, feast_embassy: { ready: false } } }));
check('all-three-pillars', c.primary === 'all-three-pillars', c);
check('all-three slots', ['deed-slot:w4','deed-slot:w5','deed-slot:contests',
  'deed-slot:scale-national','standing-shortfall','capstone-none-ready']
  .every(s => c.slots.includes(s)) && c.slots.length === 6, c.slots);
// D = w4 1 + w5 2 + contests 1 + scale 1 + ladder 2 (nc<32) + capstone 1 = 8
check('all-three distance 8', c.distance === 8, c);
// 9. Deed+ladder combo naming.
c = classifyBlockers('lesser', price({
  deed: { ok: false, w: [5, 5, 4, 3, 1], contestsN: 3, crisesN: 3,
    scale: true, stageOk: true, foodDeeds: true },
  ladder: { stage: 2, peakStage: 2, counted: 38, nationalCounted: 38 } }));
check('deed+ladder', c.primary === 'deed+ladder' && c.distance === 2, c);
// 10. nationalCountedOf cap math: track capped at 24, bundle added.
check('nationalCounted cap+bundle',
  nationalCountedOf({ tracks: { fight: 30, forage: 10, craft: 0, talk: 5, explore: 3 },
    detail: { bundleBonus: 4 } }) === 24 + 10 + 0 + 5 + 3 + 4);
check('nationalCounted null-safe', nationalCountedOf(null) === null);
// 11. capstoneState delivered wins over ready reads.
check('capstoneState delivered', capstoneState(price()) === 'delivered');
console.log(pass + '/' + (pass + fail) + ' passed');
process.exit(fail ? 1 : 0);
