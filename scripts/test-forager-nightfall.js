#!/usr/bin/env node
// Foragers out for the daylight are home at nightfall (tile fun, 2026-12-31).
// A trip comes home at the turn after its last part out (npcNodeTravel runs
// before the clock moves), so a forager given "the daylight left" was out
// the whole night, home at the day's end, and said "back late tonight"; the
// tile day's fire at dusk showed one person of twelve. Now a day trip's last
// part out is dusk: everyone on one is home when the night part begins, said
// "back by dark" at the door, and the haul counts the same daylight parts.
// Usage: node scripts/test-forager-nightfall.js [TEST_SEED=11]
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('forager-nightfall');
(async () => {
  const H = await K.load({ seed: Number(process.env.TEST_SEED || 11) });
  K.newRun(H);
  const hv = H.state.village;
  let dayTrips = 0, homeAtNight = 0, outAtNight = 0, said = { byDark: 0, late: 0, other: 0 };
  const worked = [];
  const realHaul = H.foodTripHaul;
  H.foodTripHaul = function (vid, away, parts, roll) { if (away && away.dayTrip) worked.push({ parts, planned: (away.duration || 0) + 1 }); return realHaul.call(this, vid, away, parts, roll); };
  for (let d = 0; d < 4; d++) {
    while (H.dayPart < 2) H.tickAction(8);
    const trips = Object.entries(hv.away || {}).filter(([, a]) => a.purpose === 'forage' && a.dayTrip && a.sinceDay === H.state.scholar.day);
    dayTrips += trips.length;
    for (const [, a] of trips) if (a.saidBack != null) { const w = H.tripBackWord(a.saidBack); if (w === 'by dark') said.byDark++; else if (/late/.test(w)) said.late++; else said.other++; }
    while (H.dayPart < 3) H.tickAction(8);
    for (const [vid] of trips) { if ((hv.away || {})[vid]) outAtNight++; else homeAtNight++; }
    H.sleep();
  }
  H.foodTripHaul = realHaul;
  T.ok('foragers set out on day trips', dayTrips >= 3, String(dayTrips));
  T.ok('every day trip is home when the night part begins', dayTrips > 0 && outAtNight === 0 && homeAtNight === dayTrips, JSON.stringify({ dayTrips, homeAtNight, outAtNight }));
  T.ok('what they said at the door is "back by dark", never "late tonight"', said.byDark > 0 && said.late === 0, JSON.stringify(said));
  T.ok('the haul counts the daylight parts the trip was for', worked.length > 0 && worked.every(w => w.parts === w.planned), JSON.stringify(worked.slice(0, 6)));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
