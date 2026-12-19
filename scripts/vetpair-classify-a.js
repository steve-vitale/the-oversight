// vetpair-classify-a: frozen taxonomy classifier (prereg
// evidence/2026-12-19/sim-vetpair-a-prereg.md). Pure functions
// over corpus rows; used by analyzer + proof test fixtures.
'use strict';
function classifySeed(inp) {
  const daily = (inp && inp.daily) || [];
  const fp = (inp && inp.fullpriceDaily) || [];
  const log = (inp && inp.waveKillLog) || [];
  const scholarByDay = (inp && inp.scholarVidsByDay) || {};
  const deaths = (inp && inp.deaths) || [];
  const finalRoster = (inp && inp.finalRoster) || [];
  const endDay = (inp && inp.endDay != null) ? inp.endDay
    : (daily.length ? daily[daily.length - 1].day : null);
  const problems = [];
  if (!daily.length) problems.push('no-vetpair-rows');
  if (!fp.length) problems.push('no-fullprice-rows');
  if (daily.some(r => r.err)) problems.push('vetpair-row-error');
  let identityMismatch = 0;
  for (const r of daily) {
    if (r.err) continue;
    if (r.capstoneVeterans != null && r.livingVetCount !== r.capstoneVeterans) identityMismatch++;
    if (r.readiness5Veterans != null && r.livingVetCount !== r.readiness5Veterans) identityMismatch++;
  }
  if (identityMismatch) problems.push('identity-mismatch:' + identityMismatch);

  const nameOf = {};
  const rosterEver = new Set();
  const lastRosterDay = {};
  for (const r of daily) for (const p of (r.roster || [])) {
    rosterEver.add(p.vid); if (p.name) nameOf[p.vid] = p.name;
    lastRosterDay[p.vid] = Math.max(lastRosterDay[p.vid] || 0, r.day);
  }
  for (const d of deaths) if (d.vid && d.name) nameOf[d.vid] = d.name;
  const deathOf = {};
  for (const d of deaths) if (d.vid && !(d.vid in deathOf)) deathOf[d.vid] = d;
  const finalAlive = new Set(finalRoster.filter(p => !p.dead).map(p => p.vid));

  const kills = log.filter(e => e && (e.w | 0) >= 4)
    .map(e => ({ day: e.d, wave: e.w | 0, mid: e.mid, by: e.by || null, via: e.via || null }))
    .sort((a, b) => a.day - b.day);
  const isRosterKiller = (k) => !!k.by && (rosterEver.has(k.by) || scholarByDay[String(k.day)] === k.by);
  const rosterKills = kills.filter(isRosterKiller);
  const killerVids = [...new Set(rosterKills.map(k => k.by))];
  const killers = killerVids.map(vid => {
    const ks = rosterKills.filter(k => k.by === vid);
    const death = deathOf[vid] || null;
    return {
      vid, name: nameOf[vid] || vid, kills: ks.length,
      killDays: ks.map(k => k.day), waves: ks.map(k => k.wave),
      mids: ks.map(k => k.mid), vias: ks.map(k => k.via),
      scholarAtKill: ks.map(k => scholarByDay[String(k.day)] === vid || k.via === 'player'),
      firstKillDay: ks[0].day,
      fate: death ? 'died' : (finalAlive.has(vid) ? 'alive-at-end' : 'left-or-removed'),
      deathDay: death ? death.day : null,
      deathCause: death ? (death.cause || null) : null,
      lastRosterDay: lastRosterDay[vid] != null ? lastRosterDay[vid] : null,
      survivedAfterFirstKillDays: (death ? death.day : endDay) - ks[0].day,
    };
  }).sort((a, b) => a.firstKillDay - b.firstKillDay);

  const pairRows = daily.filter(r => !r.err && (r.livingVetCount | 0) >= 2);
  const pairDays = [...new Set(pairRows.map(r => r.day))].sort((a, b) => a - b);
  const pairFirstDay = pairDays.length ? pairDays[0] : null;
  const pairLastDay = pairDays.length ? pairDays[pairDays.length - 1] : null;
  const payablePairDays = [...new Set(daily.filter(r => !r.err && (r.payableIds || []).length >= 2).map(r => r.day))];
  const satRow = daily.find(r => r.tableDone) || fp.find(r => r.tableDone) || null;
  const satDay = satRow ? satRow.day : null;
  const lesserRow = fp.find(r => r.seat === 'lesser' || r.seat === 'full') || daily.find(r => r.seat === 'lesser' || r.seat === 'full') || null;
  const lesserPricedDay = lesserRow ? lesserRow.day : null;
  const fullRow = fp.find(r => r.seat === 'full') || null;
  const deedW4Faced = Math.max(0, ...daily.map(r => r.deedW4 | 0), ...fp.map(r => (r.deed && r.deed.w4) | 0));
  const unlocked4 = daily.some(r => (r.unlockedWaveDerived | 0) >= 4)
    || fp.some(r => (r.unlockedWaveDerived | 0) >= 4)
    || fp.some(r => r.standing && (r.standing.peakWave | 0) >= 4);
  const secondKiller = killers.length >= 2 ? killers[1] : null;
  const firstKillDay = kills.length ? kills[0].day : null;

  let cls = null, reason = null;
  if (pairFirstDay != null && (satDay == null || pairFirstDay <= satDay)) cls = 'pair-achieved';
  else if (satDay != null && pairFirstDay == null || (satDay != null && pairFirstDay != null && pairFirstDay > satDay)) {
    if ((pairFirstDay != null && pairFirstDay > satDay)
      || (secondKiller && secondKiller.firstKillDay > satDay)) cls = 'window-truncated-by-lesser-sat';
  }
  if (!cls && kills.length === 0) {
    if (deedW4Faced > 0) cls = 'wave4-faced-no-kill';
    else if (unlocked4) cls = 'wave4-unlocked-never-faced';
    else cls = 'wave4-never-unlocked';
  }
  if (!cls && kills.length > 0 && killerVids.length === 0) cls = 'kills-unattributed-or-nonroster-only';
  if (!cls && killerVids.length === 1) cls = rosterKills.length >= 2 ? 'same-killer-repeat' : 'one-killer-only';
  if (!cls && killerVids.length >= 2) {
    const earlier = killers.slice(0, -1).filter(k => k.firstKillDay <= secondKiller.firstKillDay);
    const anyOverlap = earlier.some(k =>
      (k.deathDay == null || k.deathDay > secondKiller.firstKillDay)
      && (k.lastRosterDay == null || k.lastRosterDay >= secondKiller.firstKillDay));
    if (!anyOverlap) cls = 'killers-died-before-pair';
    else {
      cls = 'coexistence-not-counted';
      const lastRowDay = daily.length ? daily[daily.length - 1].day : null;
      if (earlier.some(k => k.deathDay === secondKiller.firstKillDay)) reason = 'same-day-death-ordering';
      else if (earlier.some(k => k.deathDay != null && k.deathDay > secondKiller.firstKillDay
        && !daily.some(r => r.day >= secondKiller.firstKillDay && r.day < k.deathDay))) reason = 'snapshot-gap-pair-interval';
      else if (secondKiller.firstKillDay > lastRowDay) reason = 'second-kill-after-last-snapshot';
      else if (earlier.some(k => k.lastRosterDay != null && k.lastRosterDay < secondKiller.firstKillDay + 1)) reason = 'roster-removal-at-second-kill';
      else if (secondKiller.lastRosterDay != null && secondKiller.lastRosterDay <= secondKiller.firstKillDay) reason = 'second-killer-roster-removal';
      if (!reason) problems.push('coexistence-not-counted-unexplained');
    }
  }
  if (!cls) problems.push('no-class-matched');
  const tags = [];
  if (killers.some(k => k.fate === 'died')) tags.push('killer-died');
  if (killers.some(k => k.scholarAtKill.some(Boolean))) tags.push('scholar-killer');
  if (killers.some(k => k.scholarAtKill.some(x => !x))) tags.push('villager-killer');
  if (pairFirstDay != null && payablePairDays.length === 0) tags.push('pair-payable-short');
  if (satDay != null && firstKillDay != null) tags.push('first-kill-to-sat:' + (satDay - firstKillDay) + 'd');
  if (satDay != null && lesserPricedDay != null) tags.push('lesser-priced-to-sat:' + (satDay - lesserPricedDay) + 'd');
  return {
    class: cls, reason, tags, problems,
    unclassified: problems.length > 0,
    killsTotal: kills.length,
    killsW4: kills.filter(k => k.wave === 4).length,
    killsW5: kills.filter(k => k.wave >= 5).length,
    kills, rosterKills: rosterKills.length,
    distinctKillers: killerVids.length, killers,
    pairFirstDay, pairLastDay, pairDays: pairDays.length,
    pairSpanDays: pairFirstDay != null ? pairLastDay - pairFirstDay + 1 : 0,
    payablePairDays: payablePairDays.length,
    maxLivingVets: daily.reduce((m, r) => Math.max(m, r.livingVetCount | 0), 0),
    satDay, lesserPricedDay, fullPricedDay: fullRow ? fullRow.day : null,
    firstKillDay, secondKillerDay: secondKiller ? secondKiller.firstKillDay : null,
    deedW4Faced, unlocked4, endDay, identityMismatch,
    rows: daily.length,
  };
}
module.exports = { classifySeed };
