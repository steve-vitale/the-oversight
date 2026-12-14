// unlocksit-analyze-20261211.js — unlock-vs-sit +
// first-contact census classifier (arm sim-unlocksit-a).
// Pure functions over perseed JSON; precedence frozen in
// evidence/2026-12-11/sim-unlocksit-a-prereg.md.
// Usage: node scripts/unlocksit-analyze-20261211.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');

// Binding unlock term from one daily unlock-census row.
// u: {day, standing:{total,war,diplomacy,plenty,...},
// capped, gated, peak, ledgerPts, bar2, dayFloor,
// engaged:{4}, rd4:{ready,short}, rd5:{ready,short}}
function bindingTerm(u) {
  if (!u) return { primary: 'other-named:no-unlock-census', failing: ['no-unlock-census'] };
  const s = u.standing || {};
  const raw = s.total != null ? s.total : null;
  const capped = u.capped != null ? u.capped
    : (raw != null ? (s.war || 0) + (s.diplomacy || 0) + Math.min(s.plenty || 0, 100) : null);
  const gated = u.gated != null ? u.gated : null;
  const peak = u.peak || 0;
  const failing = [];
  const dayFloor = u.dayFloor != null ? u.dayFloor : 25;
  const bar2 = u.bar2 != null ? u.bar2 : 4;
  const pts2 = u.ledgerPts ? (u.ledgerPts[2] | 0) : null;
  if ((u.day != null && u.day < dayFloor) || (pts2 != null && pts2 < bar2))
    failing.push('w3-rung(day=' + u.day + ',pts2=' + pts2 + '/' + bar2 + ')');
  if (raw != null && raw >= 100 && u.rd4 && !u.rd4.ready && peak < 4)
    failing.push('readiness4-defer(short=' + (u.rd4.short || []).join('+') + ',gated=' + gated + ')');
  if (capped != null && capped < 200) {
    if (raw != null && raw >= 200)
      failing.push('plenty-cap-pin(raw=' + raw + ',capped=' + capped + ',gated=' + gated +
        ',war=' + (s.war || 0) + ',diplo=' + (s.diplomacy || 0) + ',plenty=' + (s.plenty || 0) + ')');
    else
      failing.push('standing-short(raw=' + raw + ',capped=' + capped + ',gated=' + gated +
        ',shortfall=' + (200 - capped) + ',war=' + (s.war || 0) +
        ',diplo=' + (s.diplomacy || 0) + ',plenty=' + (s.plenty || 0) + ')');
  }
  if (capped != null && capped >= 200 && u.rd5 && !u.rd5.ready && peak < 5)
    failing.push('readiness5-defer(short=' + (u.rd5.short || []).join('+') +
      ',armored=' + u.rd5.armored + ',armed=' + u.rd5.armed +
      ',tricks=' + u.rd5.tricks + ',veterans=' + u.rd5.veterans + ',gated=' + gated + ')');
  const eng4 = u.engaged ? (u.engaged[4] | 0) : null;
  if (gated != null && gated >= 200 && eng4 === 0)
    failing.push('w4-not-faced(gated=' + gated + ')');
  return {
    primary: failing.length ? failing[0].split('(')[0] : 'none',
    failing, raw, capped, gated, peak,
    rd4short: u.rd4 ? (u.rd4.short || []) : null,
    rd5short: u.rd5 ? (u.rd5.short || []) : null,
    standing: s, engaged4: eng4,
  };
}

// Exactly one bucket per seed summary (prereg precedence).
function classifySeed(r) {
  const endDay = r.sitDay != null ? r.sitDay : r.gameDays;
  let bucket, subclass = null;
  if (r.deedDay != null && r.firstUsableSignDay != null &&
      r.firstUsableSignDay === r.deedDay &&
      (r.sitDay == null || r.deedDay <= r.sitDay)) {
    bucket = 'sign-same-day-deed';
  } else if (r.deedDay != null && (r.sitDay == null || r.deedDay <= r.sitDay)) {
    bucket = 'deed-met';
  } else if (r.unlockDay == null) {
    bucket = 'never-unlock';
    subclass = r.binding ? r.binding.primary : 'other-named:no-binding';
  } else if (r.sitDay != null && r.unlockDay >= r.sitDay) {
    bucket = 'unlock-at-or-after-sit';
    subclass = 'runway=' + (r.sitDay - r.unlockDay);
  } else if (r.holderDays > 0 && r.facedEver === 0 &&
      (r.firstContactDay == null || r.firstContactDay > endDay)) {
    bucket = 'holder-no-contact-supply';
    subclass = 'holderDays=' + r.holderDays + ',contactsAnyone=0-before-end';
  } else if (r.holderDays > 0 && r.facedEver < 2 &&
      r.firstContactDay != null && r.firstContactDay <= endDay &&
      !r.holderContact && !(r.directedLaunches > 0)) {
    bucket = 'holder-no-contact-perception';
    subclass = 'faced' + r.facedEver + ',firstContact=d' + r.firstContactDay +
      ',actors=' + (r.contactActors || []).join('|');
  } else if (r.sitDay != null &&
      ((r.firstContactDay != null && r.firstContactDay >= r.sitDay) ||
       (r.firstUsableSignDay != null && r.firstUsableSignDay >= r.sitDay)) &&
      r.facedEver < 2) {
    bucket = 'contact-timing';
    subclass = 'firstContact=' + r.firstContactDay + ',firstUsableSign=' +
      r.firstUsableSignDay + ',sit=' + r.sitDay;
  } else {
    bucket = 'runway-shortfall-other-named';
    if (r.deedDay != null && r.sitDay != null && r.deedDay > r.sitDay)
      subclass = 'deed-after-sit';
    else if (!r.holderDays) subclass = 'no-holder-ever';
    else if (r.directedLaunches > 0 && r.facedEver === 0)
      subclass = 'directed-but-no-meet';
    else if (r.facedEver === 1 && r.holderContact)
      subclass = 'holder-contact-faced1-second-short';
    else if (r.facedEver === 1) subclass = 'faced1-second-contact-short';
    else if (r.sitDay == null) subclass = 'no-sit-end-faced' + r.facedEver;
    else subclass = 'unlock-runway-faced' + r.facedEver + '-holderDays' + r.holderDays;
  }
  return { bucket, subclass };
}

function analyzeSeed(j) {
  const daily = [];
  const seen = new Set();
  for (const d of j.daily || []) {
    if (seen.has(d.day)) continue;
    seen.add(d.day); daily.push(d);
  }
  daily.sort((a, b) => a.day - b.day);
  const sitOk = (j.sitAttempts || []).find(a => a.ret && a.ret.ok) || null;
  const sitDay = sitOk ? sitOk.day : null;
  const firstDay = pred => { const d = daily.find(pred); return d ? d.day : null; };
  const unlockDay = firstDay(d => (d.unlockedWave | 0) >= 5 ||
    ((d.w5 || {}).unlockedWave | 0) >= 5);
  const unlock4Day = firstDay(d => (d.unlockedWave | 0) >= 4);
  const beat5 = (j.unlockBeats || []).find(b => b.wave === 5) || null;
  const offerDay = firstDay(d => d.pg && d.pg.tableWaiting);
  const announceDay = ((j.announceEv || [])[0] || {}).day != null
    ? j.announceEv[0].day : firstDay(d => d.pg && d.pg.tableAnnounced);
  // deed day: deedFight distinct wave5 cumulative + daily faced
  let deedDay = firstDay(d => ((d.w5 || {}).facedW5 || []).length >= 2);
  const facedSet = new Set(); let deedFightDay = null;
  for (const e of (j.deedFights || []).slice().sort((a, b) => a.day - b.day)) {
    if (e.wave === 5 && e.id) {
      facedSet.add(e.id);
      if (facedSet.size >= 2 && deedFightDay == null) deedFightDay = e.day;
    }
  }
  if (deedFightDay != null && (deedDay == null || deedFightDay < deedDay))
    deedDay = deedFightDay;
  const facedEverSet = new Set(facedSet);
  for (const d of daily) for (const id of ((d.w5 || {}).facedW5 || [])) facedEverSet.add(id);
  const facedEver = facedEverSet.size;
  let facedAtSit = null;
  if (sitDay != null) {
    const rows = daily.filter(d => d.day <= sitDay);
    const last = rows[rows.length - 1];
    facedAtSit = last ? ((last.w5 || {}).facedW5 || []).length : 0;
    if (deedDay != null && deedDay <= sitDay) facedAtSit = Math.max(facedAtSit, 2);
  }
  // holders
  const holderVids = new Set(); let holderDays = 0, firstHolderDay = null;
  const endDay = sitDay != null ? sitDay : j.gameDays;
  for (const d of daily) {
    const hs = (d.w5 || {}).holders || [];
    if (hs.length && d.day <= endDay) {
      holderDays++;
      if (firstHolderDay == null) firstHolderDay = d.day;
    }
    for (const h of hs) holderVids.add(h.vid);
  }
  // signs (unique)
  const signMap = new Map();
  for (const d of daily) {
    const haven = (d.w5 || {}).haven || { hx: 4, hy: 4 };
    for (const sg of ((d.w5 || {}).meetSigns || [])) {
      const k = [sg.mid, sg.day, sg.source, sg.x, sg.y].join('|');
      if (!signMap.has(k)) signMap.set(k, Object.assign({}, sg,
        { haven: sg.x === haven.hx && sg.y === haven.hy }));
    }
  }
  const signs = [...signMap.values()].sort((a, b) => a.day - b.day);
  const usableSigns = signs.filter(sg => !sg.haven);
  // contacts anyone
  const contacts = [];
  for (const e of j.fieldFightsEv || []) if (e.wave === 5)
    contacts.push({ day: e.day, vid: e.vid, id: e.id, kind: 'fieldFight:' + (e.outcome || '?') });
  for (const e of j.deedFights || []) if (e.wave === 5)
    contacts.push({ day: e.day, vid: null, id: e.id, kind: 'deedFight' });
  for (const e of j.gateEv || []) if (e.wave === 5)
    contacts.push({ day: e.day, vid: e.vid, id: e.id, kind: 'gate:' + (e.ret || '?') });
  for (const sg of signs)
    contacts.push({ day: sg.day, vid: sg.source, id: sg.mid, kind: 'sign:' + (sg.kind || '?') + (sg.haven ? ':haven' : '') });
  contacts.sort((a, b) => a.day - b.day);
  const contactActors = [...new Set(contacts.map(c => c.vid).filter(Boolean))];
  const holderContact = contacts.some(c => c.vid && holderVids.has(c.vid)) ||
    (j.expeditionsEv || []).some(e => e.meetSign && holderVids.has(e.meetSign.holder));
  // ranging launches
  const holderLaunches = (j.expeditionsEv || []).filter(e => e.launched && e.planW5seek);
  const directedLaunches = (j.launchedEv || []).filter(l => l.result === 'sign').length;
  // directed holder launch: meetSign stamp on expedition OR
  // a launchedEv sign credit same day+vid (expedition stamp
  // is not always present at startExpedition post-read).
  const directedKeys = new Set((j.launchedEv || [])
    .filter(l => l.result === 'sign').map(l => l.day + '|' + l.vid));
  const directedHolderLaunches = holderLaunches.filter(e =>
    e.meetSign || directedKeys.has(e.day + '|' + e.vid)).length;
  // binding term at sit/end row + max standing row
  const rowsToEnd = daily.filter(d => d.day <= endDay);
  const endRow = rowsToEnd[rowsToEnd.length - 1] || daily[daily.length - 1] || null;
  const binding = endRow && endRow.unlock ? bindingTerm(endRow.unlock) : null;
  let maxRaw = null, maxCapped = null, maxGated = null, pinDays = 0, defer5Days = 0, defer4Days = 0;
  for (const d of daily) {
    const u = d.unlock; if (!u) continue;
    const b = bindingTerm(u);
    if (b.raw != null) maxRaw = maxRaw == null ? b.raw : Math.max(maxRaw, b.raw);
    if (b.capped != null) maxCapped = maxCapped == null ? b.capped : Math.max(maxCapped, b.capped);
    if (b.gated != null) maxGated = maxGated == null ? b.gated : Math.max(maxGated, b.gated);
    if (b.gated === 199) pinDays++;
    if (b.failing.some(f => f.startsWith('readiness5-defer'))) defer5Days++;
    if (b.failing.some(f => f.startsWith('readiness4-defer'))) defer4Days++;
  }
  const last = daily[daily.length - 1] || {};
  const r = {
    seed: j.seed, gameDays: j.gameDays, won: !!j.won, lost: !!j.villageLost,
    endReason: j.endReason, maxWave: j.maxWave,
    national: daily.some(d => d.nationalLive),
    regional: daily.some(d => d.networkLive),
    seat: last.seat ? last.seat.seat : null,
    lesserEver: daily.some(d => d.seat && d.seat.seat === 'lesser'),
    fullEver: daily.some(d => d.seat && d.seat.seat === 'full'),
    sat: !!sitOk, sitDay, offerDay, announceDay,
    unlockDay, unlock4Day, beat5Day: beat5 ? beat5.day : null,
    deedDay, facedEver, facedAtSit,
    deedMetAtSit: !!(sitOk && facedAtSit >= 2),
    deedUnmetAtSit: !!(sitOk && facedAtSit < 2),
    runwaySit: (sitDay != null && unlockDay != null) ? sitDay - unlockDay : null,
    runwayOffer: (offerDay != null && unlockDay != null) ? offerDay - unlockDay : null,
    runwayDeed: (deedDay != null && unlockDay != null) ? deedDay - unlockDay : null,
    holderDays, firstHolderDay, holderVids: [...holderVids],
    signs, usableSigns,
    firstSignDay: signs.length ? signs[0].day : null,
    firstUsableSignDay: usableSigns.length ? usableSigns[0].day : null,
    contacts, firstContactDay: contacts.length ? contacts[0].day : null,
    contactActors, holderContact,
    holderLaunches: holderLaunches.length,
    directedHolderLaunches,
    undirectedHolderLaunches: holderLaunches.length - directedHolderLaunches,
    directedLaunches,
    binding, maxRaw, maxCapped, maxGated, pinDays, defer5Days, defer4Days,
    livingEnd: last.living != null ? last.living : null,
    rosterEnd: last.roster != null ? last.roster : null,
    deaths: (j.deaths || []).length,
    deathCauses: (j.deaths || []).reduce((m, d) => {
      m[d.kind || 'unknown'] = (m[d.kind || 'unknown'] || 0) + 1; return m; }, {}),
    errors: (j.instrumentErrors || []).length,
    instrumentErrors: j.instrumentErrors || [],
    meetDirectedStat: (j.stats || {}).meetDirectedLaunches || 0,
    signsNoted: (j.stats || {}).meetSignsNoted || 0,
    says: j.says || [],
  };
  const cls = classifySeed(r);
  r.bucket = cls.bucket; r.subclass = cls.subclass;
  r.captureComplete = true; // each day value or explicit null=never
  return r;
}

function summarize(rows) {
  const buckets = {}, bucketsUnmet = {};
  for (const r of rows) {
    buckets[r.bucket] = (buckets[r.bucket] || 0) + 1;
    if (r.deedUnmetAtSit) bucketsUnmet[r.bucket] = (bucketsUnmet[r.bucket] || 0) + 1;
  }
  const median = a => { const s = a.filter(x => x != null).sort((x, y) => x - y);
    return s.length ? s[Math.floor(s.length / 2)] : null; };
  const wall = {
    seeds: rows.length,
    national: rows.filter(r => r.national).length,
    regional: rows.filter(r => r.regional).length,
    lesserEver: rows.filter(r => r.lesserEver).length,
    fullEver: rows.filter(r => r.fullEver).length,
    sat: rows.filter(r => r.sat).length,
    wins: rows.filter(r => r.won).length,
    lost: rows.filter(r => r.lost).length,
    wave5Unlocked: rows.filter(r => r.unlockDay != null).length,
    wave4Unlocked: rows.filter(r => r.unlock4Day != null).length,
    deedMetAtSit: rows.filter(r => r.deedMetAtSit).length,
    deedUnmetAtSit: rows.filter(r => r.deedUnmetAtSit).length,
    facedPooled: rows.reduce((t, r) => t + r.facedEver, 0),
    medianGameDays: median(rows.map(r => r.gameDays)),
    deaths: rows.reduce((t, r) => t + r.deaths, 0),
    errors: rows.reduce((t, r) => t + r.errors, 0),
    directedEvents: rows.reduce((t, r) => t + r.directedLaunches, 0),
    directedStat: rows.reduce((t, r) => t + r.meetDirectedStat, 0),
  };
  const runways = rows.map(r => r.runwaySit).filter(x => x != null)
    .sort((a, b) => a - b);
  const residual = rows.filter(r => !r.bucket ||
    (r.bucket === 'runway-shortfall-other-named' && !r.subclass)).length;
  return { buckets, bucketsUnmet, wall, runways,
    medianRunwaySit: median(runways), residual,
    go: rows.length === 16 && wall.errors === 0 && residual === 0 &&
      wall.directedEvents === wall.directedStat };
}

if (require.main === module) {
  const seeds = process.argv[2]
    ? process.argv[2].split(',').map(s => parseInt(s, 10))
    : Array.from({ length: 16 }, (_, i) => 191101 + i);
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-11', 'perseed-unlocksit-a');
  const rows = seeds.map(seed => analyzeSeed(JSON.parse(
    fs.readFileSync(path.join(dir, 'unlocksit-armed-s' + seed + '.json'), 'utf8'))));
  const sum = summarize(rows);
  console.log(JSON.stringify({ seeds, summary: sum,
    perSeed: rows.map(r => ({ seed: r.seed, bucket: r.bucket, subclass: r.subclass,
      unlockDay: r.unlockDay, beat5Day: r.beat5Day, offerDay: r.offerDay,
      announceDay: r.announceDay, sitDay: r.sitDay, deedDay: r.deedDay,
      runwaySit: r.runwaySit, runwayOffer: r.runwayOffer,
      facedEver: r.facedEver, facedAtSit: r.facedAtSit,
      holderDays: r.holderDays, firstHolderDay: r.firstHolderDay,
      holderLaunches: r.holderLaunches,
      directedHolderLaunches: r.directedHolderLaunches,
      undirectedHolderLaunches: r.undirectedHolderLaunches,
      firstContactDay: r.firstContactDay, contactActors: r.contactActors,
      holderContact: r.holderContact,
      firstSignDay: r.firstSignDay, firstUsableSignDay: r.firstUsableSignDay,
      signs: r.signs, binding: r.binding,
      maxRaw: r.maxRaw, maxCapped: r.maxCapped, maxGated: r.maxGated,
      pinDays: r.pinDays, defer5Days: r.defer5Days, defer4Days: r.defer4Days,
      national: r.national, seat: r.seat, sat: r.sat, won: r.won, lost: r.lost,
      gameDays: r.gameDays, livingEnd: r.livingEnd, deaths: r.deaths,
      deathCauses: r.deathCauses, errors: r.errors })) }, null, 2));
}
module.exports = { bindingTerm, classifySeed, analyzeSeed, summarize };
