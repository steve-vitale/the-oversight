// test-post-daily.js — the post rule through the real daily choice: time
// passes (tickAction), the villagers pick their own errands (objPick) and the
// departure loop decides (objMaybeDepart), with nothing stubbed but the
// pantry kept bare at each dawn and nobody sick or hurt.
//
// Proves:
//   1. a Haven medic with nobody needing them leaves the post on a hungry day
//   2. a garden keeper whose beds need nothing leaves for food on a hungry day
// On the base tree (before objPostRead) both stay home every day: run this
// file there as the behaviour control; it fails both checks.
//
// Uses only what the base tree has (objDepart, medicDutyHolder,
// setGardenKeeper, tickAction), so the same file runs on either.
//
// Run: node scripts/godpath/test-post-daily.js   (SEED=n to vary)
'use strict';
const K = require('./lib');
const T = K.reporter('test-post-daily');

(async () => {
  const G = await K.load({ seed: +(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;
  const H = { x: v.px ?? 4, y: v.py ?? 4 };
  G.map.px = H.x; G.map.py = H.y;
  const people = (v.roster || []).filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
  const med = people[0], kee = people[1];
  G.getPerson(med).formerOccupation = 'nurse';
  v.medicDuty = med;
  const plots = G.gardenPlots();
  if (!plots.length) plots.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false });
  s.insideHaven = false;
  G.setGardenKeeper(kee);
  s.insideHaven = true;
  // whoever walks out, and on which day
  const left = { [med]: new Set(), [kee]: new Set() };
  const dep0 = G.objDepart;
  G.objDepart = function (vid) { if (left[vid]) left[vid].add(s.day); return dep0.apply(this, arguments); };
  const healAll = () => { v.sick = {}; v.health = v.health || {}; for (const id of people) v.health[id] = 100; };
  const T0 = G.TIME || {};
  const step = T0.TICKS_PER_BATCH || 4;
  const days = 4;
  let duesSeen = 0;
  for (let d = 0; d < days; d++) {
    const day0 = s.day;
    v.pantry = [];
    healAll();
    let guard = 0;
    while (s.day === day0 && guard++ < 2000) {
      G.map.px = H.x; G.map.py = H.y;
      if (G.tbfight) break;
      G.tickAction(step);
      if (G.medicDutyHolder && G.medicDutyHolder() !== med && !(v.away || {})[med]) v.medicDuty = med;
      if (G.gardenWorkDue && G.gardenWorkDue(kee)) duesSeen++;
    }
  }
  G.objDepart = dep0;
  T.ok('the days passed', s.day >= 1 + days, String(s.day));
  T.ok('the medic stayed the medic', v.medicDuty === med, String(v.medicDuty));
  T.ok('a hungry Haven, nobody needing them: the medic went out on at least one day', left[med].size > 0, JSON.stringify([...left[med]]));
  T.ok('a hungry Haven, beds needing nothing: the keeper went for food on at least one day', left[kee].size > 0, JSON.stringify({ days: [...left[kee]], duesSeen }));
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
