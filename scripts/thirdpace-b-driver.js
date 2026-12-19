// thirdpace-b-driver.js — THIRDPACE wave-5 pacing (arm
// sim-thirdpace-b, run fleshout-loop-b-20261219T0830Z).
// Clone of thirdsupply-b-driver.js, TWO legs vs one
// shared baseline: TRADEPEER/CHARTERCOURT/COURTWARM/
// OPINIONWARM/ASKATWARM/LEADRESTRAINT=1 ALL legs (AB),
// SHAPECOMMIT=commit + THIRDSUPPLY=1 BOTH legs;
// control THIRDPACE absent, variant pace THIRDPACE=1.
// RESTRAINTRELEASE absent all legs.
// Daily trade + village census pure reads. Refuses overwrite.
// Usage: LEG=control|pace SEEDS=291101,... DAYS=150 node scripts/thirdpace-b-driver.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { competent, sitVerbOn, doorChoiceOn, doorTieOn, doorPersonOn, tradePeerEligible, charterCourtLeadLinks } = require(path.join(REPO, 'scripts', 'policies', 'competent'));
const TB = require(path.join(REPO, 'scripts', 'tributebar-driver-20261204'));

let SEEDS = [], DAYS = 150, ANCHOR = 'unknown', outDir = null, LEG = 'control';
function setFlags(leg) {
  process.env.COMPETENT_TALK = '1';
  process.env.PARTYSTART = '1';
  process.env.TIERSTRIKE = '1';
  process.env.COUNTER_ANSWER = '1';
  delete process.env.RAISER_SEAT;
  delete process.env.ANSWERMAIL_DRIVE;
  process.env.COURT_ANSWER = '1';
  process.env.COURT_SHAPE = 'host';
  delete process.env.SITVERB; // default ON; asserted in oneRun
  delete process.env.CORPSEGEAR;
  delete process.env.GRANTVOICE;
  delete process.env.BROADCASTGRANT;
  delete process.env.PRIZEORDER;
  delete process.env.TRUSTVOICE;
  delete process.env.DOORVOICE; // default ON; asserted
  delete process.env.DOORREACT; // default ON; asserted
  delete process.env.WAITFULL;
  delete process.env.CAPFIRST;
  delete process.env.RETEND;
  delete process.env.RETEND2;
  delete process.env.FLEESTAY;
  // Shipped stack defaults ON both legs (unset).
  for (const k of ['W5SEEK','DEEDPARTY','MEETSUPPLY','SIGNSCHOLAR',
    'FIRSTCONTACT','HOLDERBYPASS','ASKVOICE','INITSTAMP'])
    delete process.env[k];
  for (const k of ['SIGNLAUNCH','COMPWIDE','HOLDERSUCC','RANGERSTAMP',
    'FRAGILESWEEP','WINDOWRESTRAINT','VETSEEK','VETTRICK','VETREENGAGE'])
    process.env[k] = '0'; // both legs
  process.env.SOLESHORT = '0'; // sibling lever pinned off
  delete process.env.VETPAIR; // absent both legs
  delete process.env.VETASK; // absent both legs
  process.env.TRADEPEER = '1'; // both legs
  process.env.CHARTERCOURT = '1'; // both legs
  process.env.COURTWARM = '1'; // both legs
  process.env.OPINIONWARM = '1'; // all legs (substrate, not re-judged)
  process.env.ASKATWARM = '1'; process.env.LEADRESTRAINT = '1'; // AB substrate all legs
  delete process.env.RESTRAINTRELEASE;
  process.env.SHAPECOMMIT = 'commit'; // both legs
  process.env.THIRDSUPPLY = '1'; // both legs (supply held)
  if (leg === 'pace') process.env.THIRDPACE = '1';
  else delete process.env.THIRDPACE;
  process.env.DOORCHOICE = '1';
  process.env.DOORPERSON = '1'; delete process.env.DOORTIE;
  for (const k of ['SITVERB','CORPSEGEAR','GRANTVOICE','BROADCASTGRANT','PRIZEORDER','TRUSTVOICE','DOORVOICE','DOORREACT',
    'WAITFULL','CAPFIRST','RETEND','RETEND2','FLEESTAY','RAISER_SEAT','ANSWERMAIL_DRIVE'])
    if (process.env[k] !== undefined) throw new Error('substrate assert failed: ' + k + ' set');
}
if (require.main === module) {
  LEG = process.env.LEG || 'control';
  if (!['control','pace'].includes(LEG)) { console.error('THIRDPACEB STOP: LEG must be control|pace'); process.exit(2); }
  SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(s => parseInt(s.trim(), 10)) : []).filter(Number.isFinite);
  DAYS = parseInt(process.env.DAYS || '150', 10) || 150;
  if (!SEEDS.length) { console.error('THIRDPACEB STOP: SEEDS required.'); process.exit(2); }
  setFlags(LEG);
  try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim().slice(0, 12); } catch (e) {}
  outDir = process.env.OUTDIR || path.join(REPO, 'evidence', '2026-12-19', 'perseed-thirdpace-b');
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const f = path.join(outDir, 'thirdpace-b-' + LEG + '-s' + seed + '.json');
    if (fs.existsSync(f)) { console.error('THIRDPACEB STOP: refusing overwrite ' + f); process.exit(3); }
  }
}
function gday(G) { try { return ((G.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }

// nationalCounted: points counted toward the National rung
// (40) under that rung's own per-track cap floor(0.6*40)=24,
// + feast-bundle bonus. villageLadder().counted is capped
// toward the NEXT rung, so recompute driver-side from tracks.
function nationalCountedOf(L) {
  if (!L || !L.tracks) return null;
  let c = (L.detail && L.detail.bundleBonus) || 0;
  for (const k of Object.keys(L.tracks)) c += Math.min(L.tracks[k] | 0, 24);
  return c;
}
function ladderSnap(G) {
  try {
    const L = G.villageLadder ? G.villageLadder() : null;
    if (!L) return null;
    return { stage: L.stage, peakStage: L.peakStage, counted: L.counted,
      nationalCounted: nationalCountedOf(L), total: L.total,
      tracks: L.tracks, countedTracks: L.countedTracks, capped: L.capped,
      bundleBonus: (L.detail && L.detail.bundleBonus) || 0,
      shortfallNext: L.shortfall, nextThreshold: L.nextThreshold };
  } catch (e) { return null; }
}
function capstoneSnap(G) {
  const out = {};
  for (const k of ['military_tribute', 'trade_charter', 'feast_embassy']) {
    try {
      const c = G.ladderCapstoneReady ? G.ladderCapstoneReady(k) : null;
      out[k] = c ? { ready: !!c.ready, reason: c.reason || null,
        veterans: c.veterans != null ? c.veterans : null,
        payable: c.payable != null ? c.payable : null,
        charteredLinks: c.charteredLinks != null ? c.charteredLinks : null,
        bundle: c.bundle != null ? !!c.bundle : null,
        stage: c.stage != null ? c.stage : null } : null;
    } catch (e) { out[k] = null; }
  }
  return out;
}
// The full-seat price at one moment: three pillars + slots.
function priceSnapshot(G) {
  const snap = { day: gday(G) };
  try { snap.rank = G.scaleRank(); } catch (e) { snap.rank = null; }
  try {
    const d = G.deedGateReady ? G.deedGateReady() : null;
    snap.deed = d ? { ok: !!d.ok, waves: !!d.waves, contests: !!d.contests,
      crises: !!d.crises, scale: !!d.scale, stageOk: !!d.stageOk,
      foodDeeds: !!d.foodDeeds, w: [d.w1, d.w2, d.w3, d.w4, d.w5],
      contestsN: d.contestsN, crisesN: d.crisesN, rank: d.rank, stage: d.stage } : null;
  } catch (e) { snap.deed = null; }
  snap.ladder = ladderSnap(G);
  try { snap.capstoneDelivered = G.ladderCapstoneDelivered ? G.ladderCapstoneDelivered() : null; }
  catch (e) { snap.capstoneDelivered = null; }
  snap.capstone = capstoneSnap(G);
  try {
    const seat = G.tableSeat ? G.tableSeat() : null;
    snap.seat = seat ? seat.seat : null;
  } catch (e) { snap.seat = null; }
  try {
    const pv = G.tablePreview ? G.tablePreview() : null;
    snap.preview = pv ? { seat: pv.seat, ready: !!pv.ready, why: pv.why || '',
      fullReady: !!pv.fullReady, doors: pv.doors || [],
      fullShortfall: pv.fullShortfall || '', overtime: pv.overtime || 0 } : null;
  } catch (e) { snap.preview = null; }
  try { snap.unlockedWave = G.unlockedWave ? G.unlockedWave() : null; } catch (e) { snap.unlockedWave = null; }
  try {
    const roster = (((G.state || {}).village || {}).roster || []);
    snap.roster = roster.length;
    snap.living = roster.filter(vid => { if (vid === G.villagerId) return true;
      try { const p = G.getPerson(vid); return !!(p && !p.dead); } catch (e) { return false; } }).length;
  } catch (e) { snap.roster = null; snap.living = null; }
  return snap;
}
function tradeSnap(G, ctx) {
  const day = gday(G);
  let bonds = [];
  try { bonds = (G._peerLinks ? G._peerLinks('trade') : []).map(l => ({
    a: l.a, b: l.b, other: l.a === 'haven' ? l.b : l.a,
    day: l.day != null ? l.day : null,
    age: l.day != null ? day - l.day : null,
    trust: l.trust != null ? l.trust : null,
    chartered: !!l.chartered,
    seasoned: G._linkSeasoned ? !!G._linkSeasoned(l, false, true) : null })); } catch (e) { bonds = []; }
  let elig = null;
  try { elig = tradePeerEligible(G, ctx || {}); } catch (e) { elig = null; } // census ctx fix (prereg): live ctx so askAtWarm waiver peers count
  let rank = null; try { rank = G.scaleRank(); } catch (e) {}
  let charter = null;
  try { const c = G.ladderCapstoneReady ? G.ladderCapstoneReady('trade_charter') : null;
    charter = c ? { ready: !!c.ready, reason: c.reason || null,
      charteredLinks: c.charteredLinks != null ? c.charteredLinks : null } : null; } catch (e) {}
  const ovs = ((G.state || {}).otherVillages || []).filter(o => o && o.id !== 'haven');
  let known = 0, maxOpinion = null;
  for (const ov of ovs) {
    if (maxOpinion == null || (ov.opinion || 0) > maxOpinion) maxOpinion = ov.opinion || 0;
    try { if (G.knowsVillage(ov, G.playerKnowerId())) known++; } catch (e) {}
  }
  const villages = ovs.map(ov => {
    let known = false, linked = false;
    try { known = !!G.knowsVillage(ov, G.playerKnowerId()); } catch (e) {}
    try { linked = !!(G.linkWith && G.linkWith(ov.id)); } catch (e) {}
    return { id: ov.id, name: ov.name || ov.id, opinion: ov.opinion || 0,
      trust: ov.trust || 0, known, linked,
      codexGiven: !!ov._codexOpinionGiven };
  });
  return { rank, villages, bonds: bonds.length, bondList: bonds,
    seasoned: bonds.filter(b => b.seasoned).length,
    chartered: bonds.filter(b => b.chartered).length,
    eligible: elig ? elig.peers : null,
    eligibleBonds: elig ? elig.bonds : null,
    charterReady: charter ? charter.ready : null, charter,
    known, maxOpinion, leadLinks: charterCourtLeadLinks(G),
    pendingCounter: ((G.state || {}).pendingCounter || {}).kind || null };
}
function census(G, ctx) {
  const snap = TB.census(G);
  const price = priceSnapshot(G);
  snap.price = price;
  snap.ladderFull = price.ladder;
  snap.capstoneFull = price.capstone;
  snap.capstoneDelivered = price.capstoneDelivered;
  try { snap.exiled = !!((G.state || {}).scholar || {}).exiled; } catch (e) { snap.exiled = null; }
  try {
    const pg = G.progState ? G.progState() : {};
    snap.pg = { arc: pg.arc || null, tableWaiting: !!pg.tableWaiting,
      tableAnnounced: !!pg.tableAnnounced, tableDone: !!pg.tableDone,
      sentimentTaught: !!pg.sentimentTaught, ladderCapstone: pg.ladderCapstone || null };
  } catch (e) { snap.pg = null; }
  try {
    const seat = G.tableSeat ? G.tableSeat() : null;
    snap.seat = seat ? { seat: seat.seat, detail: seat.detail || {} } : null;
  } catch (e) { snap.seat = null; }
  snap.preview = price.preview;
  try { snap.w5 = w5Census(G); } catch (e) { snap.w5 = null; }
  try { snap.unlock = unlockCensus(G, snap.w5); } catch (e) { snap.unlock = null; }
  try { snap.integrationStage = G.integrationStage ? G.integrationStage() : null; } catch (e) { snap.integrationStage = null; }
  try { snap.candidates = candidateCensus(G); } catch (e) { snap.candidates = null; }
  try { snap.faced5 = faced5Of(G); } catch (e) { snap.faced5 = null; }
  try { snap.freshSign = freshSignOf(G); } catch (e) { snap.freshSign = null; }
  try { snap.pantryDays = G.pantryDaysEstimate ? G.pantryDaysEstimate() : null; } catch (e) { snap.pantryDays = null; }
  try { snap.lastSweepDay = ((G.state || {}).village || {}).firstContactLastDay != null
    ? G.state.village.firstContactLastDay : null; } catch (e) { snap.lastSweepDay = null; }
  try { snap.holderSet = holderSetSnap(G); } catch (e) { snap.holderSet = null; }
  if (process.env.VETPAIR_CENSUS !== '0') {
    try { snap.gate = gateCensus(G, snap); } catch (e) { snap.gate = null; }
  }
  try { snap.trade = tradeSnap(G, ctx); } catch (e) { snap.trade = null; }
  return snap;
}


// ---- w5 supply/known/seek census (raw-state reads only) ----
function waveOfId(G, id) {
  try {
    const m = ((G.data || {}).monsters || []).find(x => x && x.id === id);
    return m ? (m.wave | 0) || 1 : null;
  } catch (e) { return null; }
}
function havenTile(G) {
  const v = (G.state || {}).village || {};
  return { hx: v.px != null ? v.px : 4, hy: v.py != null ? v.py : 4 };
}
function aliveW5(G) {
  const wm = ((G.state || {}).worldMonsters || []);
  return wm.filter(m => m && ((m.wave | 0) === 5 || waveOfId(G, m.id) === 5));
}
function planOfRaw(G, vid) {
  try {
    const wp = (((G.state || {}).village || {}).winPlan) || {};
    return wp[vid] || null;
  } catch (e) { return null; }
}
function w5Census(G) {
  const st = G.state || {}, v = st.village || {};
  const { hx, hy } = havenTile(G);
  const px = G.map ? G.map.px : null, py = G.map ? G.map.py : null;
  const wm = st.worldMonsters || [];
  const byWave = {};
  for (const m of wm) { const w = (m.wave | 0) || waveOfId(G, m.id) || 1; byWave[w] = (byWave[w] || 0) + 1; }
  const w5alive = aliveW5(G).map(m => ({ id: m.id, tx: m.tx, ty: m.ty,
    hp: m.hp, maxHp: m.maxHp, veteran: !!m.veteran,
    distHaven: Math.abs(m.tx - hx) + Math.abs(m.ty - hy),
    distScholar: (px != null) ? Math.abs(m.tx - px) + Math.abs(m.ty - py) : null }));
  let poolW5 = null, dataW5 = null;
  try { poolW5 = (G.monsterWavePool ? G.monsterWavePool() : []).filter(m => (m.wave | 0) === 5).map(m => m.id); } catch (e) {}
  try { dataW5 = ((G.data || {}).monsters || []).filter(m => (m.wave | 0) === 5).map(m => m.id); } catch (e) {}
  let facedW5 = [], slainW5 = {}, lastSeenW5 = {};
  try {
    const faced = ((G.deedState ? G.deedState() : {}).wavesFaced) || {};
    facedW5 = Object.keys(faced).filter(id => (faced[id] | 0) === 5);
  } catch (e) {}
  try { for (const id of Object.keys(st.villageSlain || {}))
    if (waveOfId(G, id) === 5) slainW5[id] = st.villageSlain[id]; } catch (e) {}
  try { for (const id of Object.keys(st.villageLastSeenDay || {}))
    if (waveOfId(G, id) === 5) lastSeenW5[id] = st.villageLastSeenDay[id]; } catch (e) {}
  const agency = v.agency || {};
  const know = agency.know || {};
  let knowW5Holders = 0; const knowW5Species = {};
  for (const vid of Object.keys(know)) {
    const fought = (know[vid] && know[vid].fought) || [];
    let has = false;
    for (const id of fought) if (waveOfId(G, id) === 5) { has = true; knowW5Species[id] = (knowW5Species[id] || 0) + 1; }
    if (has) knowW5Holders++;
  }
  const wp = v.winPlan || {};
  const plans = Object.keys(wp).map(vid => { const p = wp[vid] || {};
    return { vid, stage: p.stage || null, target: p.target || null,
      targetWave: p.target ? waveOfId(G, p.target) : null,
      needWave: p.needWave != null ? p.needWave : null, w5seek: !!p.w5seek,
      party: (p.party || []).length, partyIds: (p.party || []).slice(),
      holdSinceDay: p.holdSinceDay != null ? p.holdSinceDay : null }; });
  const exped = agency.exped || {};
  const expeditions = Object.keys(exped).map(vid => { const e = exped[vid] || {};
    const at = wm.find(m => m.tx === e.tx && m.ty === e.ty) || null;
    return { vid, tx: e.tx, ty: e.ty, sinceDay: e.sinceDay != null ? e.sinceDay : null,
      monsterAtTarget: at ? at.id : null,
      monsterWaveAtTarget: at ? ((at.wave | 0) || waveOfId(G, at.id)) : null }; });
  let standing = null;
  try { standing = G.villageStandingTotal ? G.villageStandingTotal() : null; } catch (e) {}
  let unlocked = null;
  try { unlocked = G.unlockedWave ? G.unlockedWave() : null; } catch (e) {}
  const meetSigns = ((v.meetSigns) || []).map(sg => ({ mid: sg.mid, x: sg.x, y: sg.y, day: sg.day, source: sg.source, kind: sg.kind, scholar: !!sg.scholar }));
  const meetExped = Object.keys(exped).filter(vid => exped[vid] && exped[vid].meetSign)
    .map(vid => ({ vid, mid: exped[vid].meetSign.mid, x: exped[vid].meetSign.x, y: exped[vid].meetSign.y, holder: exped[vid].meetSign.holder, metW5: !!exped[vid].meetSign.metW5 }));
  const holders = plans.filter(pl => pl.w5seek).map(pl => {
    let person = null; try { person = G.getPerson ? G.getPerson(pl.vid) : null; } catch (e) {}
    let node = null; try { node = G.npcNode ? G.npcNode(pl.vid) : null; } catch (e) {}
    return { vid: pl.vid, stage: pl.stage, party: pl.party,
      dead: !!(person && person.dead),
      sick: !!((v.sick || {})[pl.vid]),
      health: (v.health || {})[pl.vid] != null ? v.health[pl.vid] : 100,
      away: !!((v.away || {})[pl.vid]),
      onExped: !!exped[pl.vid],
      atHaven: !!(node && node.nx === hx && node.ny === hy),
      node: node ? { nx: node.nx, ny: node.ny } : null };
  });
  return { unlockedWave: unlocked, meetSigns, meetExped, holders, haven: { hx, hy },
    standing, aliveTotal: wm.length, aliveByWave: byWave, w5alive,
    poolW5, dataW5Count: dataW5 ? dataW5.length : null,
    facedW5, slainW5, lastSeenW5, knowW5Holders, knowW5Species,
    plans, planTargetW5: plans.filter(p => p.targetWave === 5 || (p.needWave | 0) >= 5).length,
    expeditions };
}


// ---- unlock census: pure reads only. gated reuses the
// w5Census standing read (villageStandingTotal already
// called there + by unlockedWave in launchpool lineage);
// no extra gated call, no mutation beyond lineage.
function unlockCensus(G, w5) {
  const day = gday(G);
  let standing = null;
  try { standing = G.villageStanding ? G.villageStanding() : null; } catch (e) {}
  const cfg = (() => { try { return G.standingCfg ? G.standingCfg() : null; } catch (e) { return null; } })();
  const plentyCap = cfg && cfg.plentyCapT5 != null ? cfg.plentyCapT5 : 100;
  const capped = standing ? (standing.war || 0) + (standing.diplomacy || 0) +
    Math.min(standing.plenty || 0, plentyCap) : null;
  let peak = null;
  try { peak = G._standingPeakWave ? G._standingPeakWave() : (((G.state || {})._standingPeakWave) | 0); } catch (e) {}
  const ledgerPts = {};
  for (const w of [1, 2, 3, 4, 5]) {
    try { ledgerPts[w] = G.waveLedgerPoints ? (G.waveLedgerPoints(w) | 0) : null; }
    catch (e) { ledgerPts[w] = null; }
  }
  const engaged = {};
  for (const w of [3, 4, 5]) {
    try { engaged[w] = G.waveEngaged ? (G.waveEngaged(w) | 0) : null; }
    catch (e) { engaged[w] = null; }
  }
  const rd = w => {
    try {
      const r = G.waveCombatReadiness ? G.waveCombatReadiness(w) : null;
      return r ? { ready: !!r.ready, armored: r.armored | 0, armed: r.armed | 0,
        tricks: r.tricks | 0, veterans: r.veterans | 0, short: r.short || [],
        demand: r.demand || null } : null;
    } catch (e) { return null; }
  };
  const defer = w => {
    try {
      const d = G.standingDeferral ? G.standingDeferral(w) : null;
      return d ? { deferred: !!d.deferred, grandfathered: !!d.grandfathered } : null;
    } catch (e) { return null; }
  };
  let bar2 = 4, dayFloor = 25;
  try {
    const wl = G.waveLedgerCfg ? G.waveLedgerCfg() : null;
    if (wl) {
      if (wl.barsPerWave && wl.barsPerWave[2] != null) bar2 = wl.barsPerWave[2] | 0;
      if (wl.dayFloor != null) dayFloor = wl.dayFloor | 0;
    }
  } catch (e) {}
  return { day, standing, capped,
    gated: w5 && w5.standing != null ? w5.standing : null,
    peak, ledgerPts, engaged, rd4: rd(4), rd5: rd(5),
    defer4: defer(4), defer5: defer(5), bar2, dayFloor,
    t4: cfg ? cfg.t4 : 100, t5: cfg ? cfg.t5 : 200 };
}


// ---- gate census helpers (driver-side replicas, read-only) ----
// gearReplica mirrors win-plan gearOf: equipment.armorOf /
// weaponBonusOf via global Scattering when present, plus
// carries-weapon item scan. Pure reads; never gear-up.
function gearReplica(G, vid) {
  let person = null;
  try { person = G.getPerson ? G.getPerson(vid) : null; } catch (e) {}
  if (!person) return { armed: false, armored: false };
  const items = (G.data && G.data.items) || [];
  let armorP = 0, weaponB = 0;
  try {
    const eq = (typeof globalThis !== 'undefined' && globalThis.Scattering)
      ? globalThis.Scattering.equipment : null;
    if (eq && eq.armorOf) armorP = eq.armorOf(person, items) || 0;
    if (eq && eq.weaponBonusOf) weaponB = eq.weaponBonusOf(person, items) || 0;
  } catch (e) {}
  let carries = false;
  try {
    for (const it of (person.items || [])) {
      const iid = it && (it.itemId || it.id || it);
      const def = items.find(x => x && x.id === iid);
      if (def && def.weapon) { carries = true; break; }
    }
  } catch (e) {}
  return { armed: !!(weaponB > 0 || carries), armored: armorP > 0 };
}
function faced5Of(G) {
  try {
    const faced = (((G.state.scholar || {}).prog || {}).deeds || {}).wavesFaced || {};
    return Object.keys(faced).filter(k => (faced[k] | 0) === 5).length;
  } catch (e) { return null; }
}
// freshSignOf mirrors meetAimSign .sign branch: newest-first
// meetSigns, non-Haven tile, age <= 14 (MEET_SIGN_MAX_AGE).
function freshSignOf(G) {
  try {
    const v = (G.state || {}).village || {};
    const { hx, hy } = havenTile(G);
    const day = gday(G);
    const signs = (v.meetSigns || []).slice().sort((a, b) =>
      (b.day - a.day) || String(a.mid).localeCompare(String(b.mid)) ||
      String(a.source).localeCompare(String(b.source)));
    for (const sg of signs) {
      if (!sg || sg.x == null || sg.y == null) continue;
      if (sg.x === hx && sg.y === hy) continue;
      if (day - sg.day <= 14)
        return { mid: sg.mid, x: sg.x, y: sg.y, day: sg.day, age: day - sg.day, source: sg.source };
    }
    return null;
  } catch (e) { return null; }
}
function healAvailReplica(G, vid) {
  try {
    const st = G.stashState ? G.stashState() : null;
    const meds = (st && st.medicine) || [];
    const items = (G.data && G.data.items) || [];
    const defs = {};
    for (const it of items) if (it) defs[it.id] = it;
    for (const me of meds) {
      if (((me.units != null ? me.units : 1) <= 0) || (me.doses != null && me.doses <= 0)) continue;
      if (((defs[me.itemId || me.id] || {}).healAmount || 0) > 0) return true;
    }
  } catch (e) {}
  try {
    let place = null;
    if (G.campPeopleIds && G.campPeopleIds('haven').indexOf(vid) !== -1) place = 'haven';
    else if (G.campPeopleIds && G.campPeopleIds().indexOf(vid) !== -1) place = 'here';
    if (place && G.campHealerId && G.campHealerId(place)) return true;
  } catch (e) {}
  return false;
}
// launchableReplica mirrors companionLaunchable WITHOUT the
// villagerGearUp mutation (documented replica limit: gear-up
// may arm/armor from stash before the real check).
function launchableReplica(G, vid) {
  const v = (G.state || {}).village || {};
  const g = gearReplica(G, vid);
  const health = (v.health || {})[vid] != null ? v.health[vid] : 100;
  const sick = !!((v.sick || {})[vid]);
  let maxD = null;
  try { maxD = G.npcMaxDist ? G.npcMaxDist(vid) : null; } catch (e) {}
  const reasons = [];
  if (!g.armed && !g.armored) reasons.push('ungeared');
  if (sick) reasons.push('sick');
  if (maxD != null && maxD < 1) reasons.push('range');
  if (health < 70 && !healAvailReplica(G, vid)) reasons.push('hp');
  return { ok: reasons.length === 0, reasons, armed: g.armed, armored: g.armored,
    health, sick, maxD };
}
// companionReplica mirrors firstContactDawnAsk term (12):
// deedpartyCandidates non-widened pool (trust>=15 ranger,
// Haven-sensed), ranked by companionRank when available,
// first of top 3 launchable-replica + armed.
function companionReplica(G, vid) {
  const v = (G.state || {}).village || {};
  const { hx, hy } = havenTile(G);
  const roster = v.roster || [], trust = v.trust || {}, away = v.away || {};
  const exped = ((v.agency || {}).exped) || {};
  const elig = [];
  for (const cid of roster) {
    if (!cid || cid === vid || cid === G.villagerId) continue;
    let person = null;
    try { person = G.getPerson ? G.getPerson(cid) : null; } catch (e) {}
    if (!person || person.dead) continue;
    if (away[cid]) continue;
    const tv = trust[cid] === undefined ? 10 : trust[cid];
    if (tv < 10) continue;
    let node = null;
    try { node = G.npcNode ? G.npcNode(cid) : null; } catch (e) {}
    if (!node || node.nx !== hx || node.ny !== hy) continue;
    try { if (G.isEngaged && G.isEngaged(cid)) continue; } catch (e) {}
    if (exped[cid]) continue;
    let prof = null;
    try { prof = G.npcRangeProfile ? G.npcRangeProfile(cid) : null; } catch (e) {}
    elig.push({ id: cid, widened: !!(tv < 15 || (prof !== 'wanderer' && prof !== 'explorer')) });
  }
  let ranked = elig;
  try {
    if (G.companionRank) {
      const r = G.companionRank(vid, elig.map(e => e.id), { context: 'party' }) || [];
      const byId = {};
      elig.forEach(e => { byId[e.id] = e; });
      const out = [];
      for (const x of r) if (x && byId[x.id]) { out.push(byId[x.id]); delete byId[x.id]; }
      elig.forEach(e => { if (byId[e.id]) out.push(e); });
      ranked = out;
    }
  } catch (e) {}
  const pool = ranked.filter(e => !e.widened);
  let eligibleId = null;
  const top3 = pool.slice(0, 3).map(e => e.id);
  for (const cid of top3) {
    const lr = launchableReplica(G, cid);
    if (lr.ok && lr.armed) { eligibleId = cid; break; }
  }
  return { candCount: elig.length, nonWidenedCount: pool.length, top3, eligibleId };
}
function candidateCensus(G) {
  const v = (G.state || {}).village || {};
  const { hx, hy } = havenTile(G);
  const exped = ((v.agency || {}).exped) || {};
  const wp = v.winPlan || {};
  return (v.roster || []).map(vid => {
    let person = null, node = null, prof = null, maxD = null, engaged = null;
    let indoorObj = null, dangerTrigger = null;
    try { person = G.getPerson ? G.getPerson(vid) : null; } catch (e) {}
    try { node = G.npcNode ? G.npcNode(vid) : null; } catch (e) {}
    try { prof = G.npcRangeProfile ? G.npcRangeProfile(vid) : null; } catch (e) {}
    try { maxD = G.npcMaxDist ? G.npcMaxDist(vid) : null; } catch (e) {}
    try { engaged = G.isEngaged ? !!G.isEngaged(vid) : null; } catch (e) {}
    try {
      if (G.objOf) { const oo = G.objOf(vid); indoorObj = !!(oo && oo.indoor && oo.state === 'indoor'); }
    } catch (e) {}
    try {
      if (G.npcTrigger) dangerTrigger = !!G.npcTrigger(vid, 'expedition_launch');
    } catch (e) {}
    const g = gearReplica(G, vid);
    const plan = wp[vid] || null;
    return { vid, scholar: vid === G.villagerId,
      dead: !!(person && person.dead), noPerson: !person,
      sick: !!((v.sick || {})[vid]),
      health: (v.health || {})[vid] != null ? v.health[vid] : 100,
      away: !!((v.away || {})[vid]), exped: !!exped[vid],
      atHaven: !!(node && node.nx === hx && node.ny === hy),
      node: node ? { nx: node.nx, ny: node.ny } : null,
      engaged, profile: prof, maxD, armed: g.armed, armored: g.armored,
      trust: (v.trust || {})[vid] === undefined ? 10 : v.trust[vid],
      planStage: plan ? (plan.stage || null) : null,
      w5seek: !!(plan && plan.w5seek),
      needWave: plan && plan.needWave != null ? plan.needWave : null,
      indoorObj, dangerTrigger };
  });
}

// ---- gate census: pure reads only, no RNG, no mutation.
// Components from villageStanding() (honest breakdown);
// capped = war+diplomacy+min(plenty,plentyCapT5) exactly
// as standing.js; gated reuses clone w5Census read.
function gateCensus(G, snap) {
  const u = (snap && snap.unlock) || {};
  const st = (u && u.standing) || null;
  const v = (G.state || {}).village || {};
  let linksTotal = null, linksSeasoned = null, linksRegional = null;
  try {
    const ls = (typeof G.hierarchyState === 'function') ? G.hierarchyState() : [];
    linksTotal = ls.filter(l => l && l.status === 'active').length;
    linksSeasoned = 0; linksRegional = 0;
    for (const l of ls) {
      const seasoned = (typeof G._linkSeasoned === 'function')
        ? G._linkSeasoned(l, !!l.conquered) : false;
      if (seasoned) { linksSeasoned++;
        if (typeof G._linkRegionalPlus === 'function' && G._linkRegionalPlus(l)) linksRegional++; }
    }
  } catch (e) {}
  let feastLogN = null, feastMajorN = null;
  try {
    const log = ((G.state || {}).feastLog) || [];
    feastLogN = log.length;
    feastMajorN = log.filter(f => ((f && f.quality) | 0) >= 1).length;
  } catch (e) {}
  let w4KillersLiving = null, w4KillersAll = null;
  try {
    const log = ((G.state || {}).waveKillLog) || [];
    const all = new Set(), living = new Set();
    const roster = v.roster || [];
    for (const e of log) {
      if (!e || !e.by || ((e.w | 0) < 4)) continue;
      all.add(e.by);
      let alive = e.by === G.villagerId;
      if (!alive && roster.indexOf(e.by) >= 0) {
        try { const p = G.getPerson(e.by); alive = !!(p && !p.dead); } catch (e2) {}
      }
      if (alive) living.add(e.by);
    }
    w4KillersAll = all.size; w4KillersLiving = living.size;
  } catch (e) {}
  return {
    day: gday(G),
    standing: st ? { total: st.total, war: st.war, diplomacy: st.diplomacy,
      plenty: st.plenty, warPts: st.warPts, links: st.links, feasts: st.feasts } : null,
    capped: u.capped != null ? u.capped : null,
    gated: u.gated != null ? u.gated : null,
    peak: u.peak != null ? u.peak : null,
    ledgerPts: u.ledgerPts || null, engaged: u.engaged || null,
    rd5: u.rd5 || null, rd4: u.rd4 || null,
    defer5: u.defer5 || null, defer4: u.defer4 || null,
    bar2: u.bar2 != null ? u.bar2 : null,
    dayFloor: u.dayFloor != null ? u.dayFloor : null,
    t4: u.t4 != null ? u.t4 : 100, t5: u.t5 != null ? u.t5 : 200,
    unlockedWave: (snap && snap.w5 && snap.w5.unlockedWave != null)
      ? snap.w5.unlockedWave : (snap ? snap.unlockedWave : null),
    scaleRank: snap ? snap.scaleRank : null,
    nationalLive: snap ? !!snap.nationalLive : null,
    linksTotal, linksSeasoned, linksRegional,
    feastLogN, feastMajorN, w4KillersLiving, w4KillersAll,
  };
}

function statsSnap(G) {
  const st = ((G.state || {}).village || {}).winPlanStats || {};
  return { sweeps: st.firstContactSweeps || 0, blocks: st.firstContactBlocks || 0,
    noCompanion: st.firstContactNoCompanion || 0, voices: st.firstContactVoices || 0,
    initStamps: st.initStamps || 0,
    deedpartyLaunches: st.deedpartyLaunches || 0,
    deedpartyWidened: st.deedpartyWidened || 0,
    deedpartyVoices: st.deedpartyVoices || 0 };
}
function holderSetSnap(G) {
  const v = (G.state || {}).village || {};
  const wp = v.winPlan || {};
  const holders = [], fitHolders = [];
  for (const vid of Object.keys(wp)) {
    const p = wp[vid] || {};
    if (!p.w5seek || (p.needWave | 0) !== 5) continue;
    holders.push(vid);
    let person = null;
    try { person = G.getPerson ? G.getPerson(vid) : null; } catch (e) {}
    const health = (v.health || {})[vid] != null ? v.health[vid] : 100;
    if (person && !person.dead && !((v.sick || {})[vid]) && health >= 70) fitHolders.push(vid);
  }
  let seatFacedW5 = null, seat = null;
  try {
    const s = G.tableSeat ? G.tableSeat() : null;
    seat = s ? s.seat : null;
    seatFacedW5 = (s && s.detail && s.detail.w5 != null) ? (s.detail.w5 | 0) : null;
  } catch (e) {}
  let uw = null;
  try { uw = G.unlockedWave ? G.unlockedWave() : null; } catch (e) {}
  return { holders, fitHolders, seat, seatFacedW5, uw, faced5: faced5Of(G) };
}

async function oneRun(seed) {
  for (const k of ['W5SEEK','DEEDPARTY','MEETSUPPLY','SIGNSCHOLAR','FIRSTCONTACT','HOLDERBYPASS','ASKVOICE','INITSTAMP'])
    if (process.env[k] !== undefined) throw new Error(k + ' unset default-ON assertion failed');
  for (const k of ['SIGNLAUNCH','COMPWIDE','HOLDERSUCC','RANGERSTAMP','FRAGILESWEEP','WINDOWRESTRAINT','VETSEEK','VETTRICK','VETREENGAGE'])
    if (process.env[k] !== '0') throw new Error(k + '=0 both-legs assertion failed');
  if (process.env.VETPAIR !== undefined)
    throw new Error('VETPAIR absent assertion failed');
  if (process.env.VETASK !== undefined)
    throw new Error('VETASK absent assertion failed');
  if (process.env.TRADEPEER !== '1')
    throw new Error('TRADEPEER=1 both-legs assertion failed');
  if (process.env.CHARTERCOURT !== '1')
    throw new Error('CHARTERCOURT=1 both-legs assertion failed');
  if (process.env.COURTWARM !== '1')
    throw new Error('COURTWARM=1 both-legs assertion failed');
  if (process.env.OPINIONWARM !== '1')
    throw new Error('OPINIONWARM=1 all-legs assertion failed');
  if (process.env.ASKATWARM !== '1')
    throw new Error('ASKATWARM=1 all-legs assertion failed');
  if (process.env.LEADRESTRAINT !== '1')
    throw new Error('LEADRESTRAINT=1 all-legs assertion failed');
  if (process.env.RESTRAINTRELEASE !== undefined)
    throw new Error('RESTRAINTRELEASE absent assertion failed');
  if (process.env.SHAPECOMMIT !== 'commit')
    throw new Error('SHAPECOMMIT=commit both-legs assertion failed');
  if (process.env.THIRDSUPPLY !== '1')
    throw new Error('THIRDSUPPLY=1 both-legs assertion failed');
  if (LEG === 'pace' ? process.env.THIRDPACE !== '1'
      : process.env.THIRDPACE !== undefined)
    throw new Error('THIRDPACE leg assertion failed');
  if (process.env.SOLESHORT !== '0')
    throw new Error('SOLESHORT=0 assertion failed');
  if (!sitVerbOn()) throw new Error('SITVERB default ON assertion failed');
  if (!doorChoiceOn()) throw new Error('DOORCHOICE=1 assertion failed');
  if (doorTieOn()) throw new Error('DOORTIE unset assertion failed');
  if (!doorPersonOn()) throw new Error('DOORPERSON=1 assertion failed');
  if (process.env.DOORVOICE !== undefined) throw new Error('DOORVOICE unset default ON assertion failed');
  if (process.env.DOORREACT !== undefined) throw new Error('DOORREACT unset default ON assertion failed');
  if (process.env.WAITFULL !== undefined || process.env.CAPFIRST !== undefined)
    throw new Error('WAITFULL/CAPFIRST unset OFF assertion failed');
  const { Game } = await loadGame({ seed, mode: 'competent-stackenable', fullTelemetry: false });
  const says = [], errors = [], calls = {};
  let sayCount = 0;
  const origSay = Game.say;
  Game.say = function () {
    try {
      const a = arguments[0];
      if (typeof a === 'string') {
        sayCount++;
        if (/the table|table is|lesser seat|full seat|take your seat|deed|capstone|tribute|embassy|charter|ladder|standing|arc iv|the audit|seven doors|galactic seat|ledger still wants|national|first court|iron court|you win|humanity|the door|the feared|the beloved|the witness|the defiant|the assimilated|the relay|the indispensable|sit\. watch|everyone\. sit|overtime|rerun|waiting|the ring of pale light|two different producers|producer|wave 5|wave-5|fifth draft|hunt|seek|going after|went after|after the beast|the cancellation|the editor|the rerun|the spoiler|the timeslot|the nielsen|the finale|network note|producer country|range that way|walk the sign|gone cold|range blind|ranging blind|blind sweep|sweep far|range far|no fresh producer sign|no sign worth walking|sign ground|walked the sign|no producer showed|fifth draft|next act is|not bought with bread|armor the village|blood your fighters|learn their tricks|put weapons in hands|mirror draft|final draft|audience notes|too big for the story|standing|feast|seasoned|veteran|blooded|walks with me|stands down|straight out at Haven|bond with|link with|regard for Haven|familiar face|idea is set aside|Not now/i.test(a) && says.length < 800)
          says.push({ day: gday(Game), line: a.slice(0, 600) });
      }
    } catch (e) { errors.push('say: ' + String(e.message).slice(0, 80)); }
    return origSay.apply(this, arguments);
  };
  const WRAP = ['stageNationalBeat', 'answerNationalChoice', 'answerCounter', 'proposeLink', 'tendLink', 'answerAccord', 'answerGlobalChoice', 'ladderDeliverCapstone', 'tableScene', 'chooseTableOption', 'proposeTrade'];
  for (const name of WRAP) {
    calls[name] = [];
    const orig = Game[name];
    if (typeof orig !== 'function') { errors.push(name + '-missing'); continue; }
    Game[name] = function () {
      let r, threw = null;
      try { r = orig.apply(Game, arguments); } catch (e) { threw = e; }
      try {
        calls[name].push({ day: gday(Game), args: Array.prototype.slice.call(arguments).map(x => (x && typeof x === 'object') ? (x.shape || 'obj') : x),
          ret: r && typeof r === 'object' ? { ok: !!r.ok, kind: r.kind || null, reason: r.reason || null } : r,
          threw: threw ? String(threw.message).slice(0, 80) : null });
      } catch (e) { errors.push(name + '-record'); }
      if (threw) throw threw;
      return r;
    };
  }
  // Sit-dawn price snapshot around every tableTakeSeat call.
  const sitAttempts = [];
  {
    const origSit = Game.tableTakeSeat;
    if (typeof origSit !== 'function') errors.push('tableTakeSeat-missing');
    else Game.tableTakeSeat = function () {
      let before = null;
      try { before = priceSnapshot(Game); } catch (e) { errors.push('sit-before: ' + String(e.message).slice(0, 80)); }
      let r, threw = null;
      try { r = origSit.apply(Game, arguments); } catch (e) { threw = e; }
      try { sitAttempts.push({ day: gday(Game), before,
        ret: r && typeof r === 'object' ? { ok: !!r.ok, reason: r.reason || null } : r,
        threw: threw ? String(threw.message).slice(0, 80) : null }); }
      catch (e) { errors.push('sit-record'); }
      if (threw) throw threw;
      return r;
    };
  }
  // Sitter/door snapshot before each door walk (sense-reads).
  const doorWalks = [];
  {
    const origStart = Game.tableStartPath;
    if (typeof origStart !== 'function') errors.push('tableStartPath-missing');
    else Game.tableStartPath = function (pathId) {
      try {
        const st = Game.tableSeatTaker ? Game.tableSeatTaker() : null;
        doorWalks.push({ day: gday(Game), door: pathId,
          sitterId: (st && st.id) || null, sitterName: (st && st.name) || null,
          scholarId: Game.villagerId || null });
      } catch (e) { errors.push('doorWalk-snapshot: ' + String(e.message).slice(0, 80)); }
      return origStart.apply(Game, arguments);
    };
  }

  // ---- w5 event wraps (record-only) ----
  const spawns = [], removals = [], casts = [], expeditionsEv = [],
    deedFights = [], fieldFightsEv = [], killsEv = [];
  function wrapEv(name, fn) {
    const orig = Game[name];
    if (typeof orig !== 'function') { errors.push(name + '-missing'); return; }
    Game[name] = function () {
      const pre = fn.pre ? fn.pre.apply(null, [Game].concat(Array.prototype.slice.call(arguments))) : null;
      let r, threw = null;
      try { r = orig.apply(Game, arguments); } catch (e) { threw = e; }
      try { fn.post(Game, pre, r, Array.prototype.slice.call(arguments), threw); }
      catch (e) { errors.push(name + '-record: ' + String(e.message).slice(0, 80)); }
      if (threw) throw threw;
      return r;
    };
  }
  wrapEv('spawnWorldMonster', { post(G, pre, r, args) {
    const mon = (r && typeof r === 'object') ? r : null;
    const argId = typeof args[0] === 'string' ? args[0] : ((args[0] || {}).id || null);
    spawns.push({ day: gday(G), id: mon ? mon.id : argId,
      wave: mon ? ((mon.wave | 0) || waveOfId(G, mon.id)) : waveOfId(G, argId),
      tx: mon ? mon.tx : args[1], ty: mon ? mon.ty : args[2], veteran: mon ? !!mon.veteran : null });
  } });
  wrapEv('removeWorldMonster', { post(G, pre, r, args) {
    const m = args[0] || {};
    removals.push({ day: gday(G), id: m.id || null,
      wave: (m.wave | 0) || waveOfId(G, m.id), tx: m.tx, ty: m.ty, hp: m.hp != null ? m.hp : null });
  } });
  wrapEv('castMonster', { post(G, pre, r) {
    const id = (r && typeof r === 'object') ? r.id : r;
    let uw = null; try { uw = G.unlockedWave(); } catch (e) {}
    casts.push({ day: gday(G), id: id || null, wave: waveOfId(G, id),
      veteran: (r && typeof r === 'object') ? !!r.veteran : null, unlockedWave: uw });
  } });
  wrapEv('startExpedition', {
    pre(G, vid) {
      const exped = ((((G.state || {}).village || {}).agency || {}).exped) || {};
      return { had: !!exped[vid] };
    },
    post(G, pre, r, args) {
      const vid = args[0], opts = args[4] || null;
      const exped = ((((G.state || {}).village || {}).agency || {}).exped) || {};
      const e = exped[vid] || null;
      const launched = !!(e && !(pre && pre.had));
      const plan = planOfRaw(G, vid);
      const wm = (G.state || {}).worldMonsters || [];
      const at = (launched && e) ? (wm.find(m => m.tx === e.tx && m.ty === e.ty) || null) : null;
      let nearestW5 = null;
      if (launched && e) for (const m of aliveW5(G)) {
        const d = Math.abs(m.tx - e.tx) + Math.abs(m.ty - e.ty);
        if (nearestW5 == null || d < nearestW5) nearestW5 = d;
      }
      expeditionsEv.push({ day: gday(G), vid, launched,
        tx: launched && e ? e.tx : null, ty: launched && e ? e.ty : null,
        directed: !!(opts && opts.tx != null && opts.ty != null),
        planTarget: plan ? (plan.target || null) : null,
        planTargetWave: plan && plan.target ? waveOfId(G, plan.target) : null,
        planNeedWave: plan && plan.needWave != null ? plan.needWave : null,
        planStage: plan ? (plan.stage || null) : null,
        planW5seek: !!(plan && plan.w5seek),
        meetSign: (e && e.meetSign) ? { mid: e.meetSign.mid, x: e.meetSign.x, y: e.meetSign.y, holder: e.meetSign.holder } : null,
        optsTx: opts && opts.tx != null ? opts.tx : null,
        optsTy: opts && opts.ty != null ? opts.ty : null,
        monsterAtTarget: at ? at.id : null,
        monsterWaveAtTarget: at ? ((at.wave | 0) || waveOfId(G, at.id)) : null,
        nearestW5Dist: nearestW5,
        w5aliveAtLaunch: aliveW5(G).length });
    } });
  wrapEv('recordDeedFight', { post(G, pre, r, args) {
    deedFights.push({ day: gday(G), id: args[0] || null, wave: waveOfId(G, args[0]) });
  } });
  wrapEv('fieldFight', { post(G, pre, r, args) {
    const mdef = args[1] || {};
    fieldFightsEv.push({ day: gday(G), vid: args[0] || null, id: mdef.id || null,
      wave: (mdef.wave | 0) || waveOfId(G, mdef.id),
      outcome: (r && r.outcome) || null });
  } });
  wrapEv('recordWaveKill', { post(G, pre, r, args) {
    killsEv.push({ day: gday(G), id: args[0] || null, wave: waveOfId(G, args[0]),
      killer: args[1] || null, via: args[2] || null });
  } });
  const gateEv = [];
  {
    const origGate = Game.winPlanFightGate;
    if (typeof origGate !== 'function') errors.push('winPlanFightGate-missing');
    else Game.winPlanFightGate = function (vid, mdef) {
      const r = origGate.apply(Game, arguments);
      try { if (mdef && (mdef.wave | 0) >= 4) gateEv.push({ day: gday(Game), vid,
        id: mdef.id || null, wave: mdef.wave | 0,
        ret: r ? (r.seek ? 'seek' : r.avoid ? 'avoid' : 'other') : null,
        reason: (r && r.reason) || null, party: r && r.party ? r.party.length : null }); }
      catch (e) { errors.push('gate-record'); }
      return r;
    };
  }
  // ---- launchpool record-only wraps ----
  const aimEv = [], launchedEv = [], departEv = [];
  function signSnap(G) {
    const v = (G.state || {}).village || {};
    const { hx, hy } = havenTile(G);
    return ((v.meetSigns) || []).map(sg => ({ mid: sg.mid, x: sg.x, y: sg.y,
      day: sg.day, source: sg.source, kind: sg.kind, scholar: !!sg.scholar,
      age: gday(G) - sg.day, haven: sg.x === hx && sg.y === hy }));
  }
  function faced5Count(G) {
    try {
      const faced = ((G.deedState ? G.deedState() : {}).wavesFaced) || {};
      return Object.keys(faced).filter(id => (faced[id] | 0) === 5).length;
    } catch (e) { return null; }
  }
  function memberStamps(G, members) {
    return (members || []).filter(Boolean).map(vid => {
      const plan = planOfRaw(G, vid);
      return { vid, w5seek: !!(plan && plan.w5seek),
        needWave: plan && plan.needWave != null ? plan.needWave : null,
        stage: plan ? (plan.stage || null) : null,
        party: plan ? (plan.party || []).length : null };
    });
  }
  {
    const origAim = Game.winPlanMeetAim;
    if (typeof origAim !== 'function') errors.push('winPlanMeetAim-missing');
    else Game.winPlanMeetAim = function (vid, hx, hy, members) {
      const r = origAim.apply(Game, arguments);
      try {
        aimEv.push({ day: gday(Game), vid, members: memberStamps(Game, members),
          result: r && r.sign ? 'sign' : r && r.stale ? 'stale' : 'null',
          sign: r && (r.sign || r.stale) ? { mid: (r.sign || r.stale).mid,
            x: (r.sign || r.stale).x, y: (r.sign || r.stale).y,
            day: (r.sign || r.stale).day, source: (r.sign || r.stale).source } : null,
          faced5: faced5Count(Game), signs: signSnap(Game) });
      } catch (e) { errors.push('aim-record: ' + String(e.message).slice(0, 80)); }
      return r;
    };
    const origLaunched = Game.winPlanMeetLaunched;
    if (typeof origLaunched !== 'function') errors.push('winPlanMeetLaunched-missing');
    else Game.winPlanMeetLaunched = function (vid, members, aim, hx, hy) {
      const r = origLaunched.apply(Game, arguments);
      try {
        launchedEv.push({ day: gday(Game), vid,
          members: (members || []).slice(),
          result: aim && aim.sign ? 'sign' : aim && aim.stale ? 'stale' : 'null',
          sign: aim && (aim.sign || aim.stale) ? { mid: (aim.sign || aim.stale).mid,
            x: (aim.sign || aim.stale).x, y: (aim.sign || aim.stale).y,
            day: (aim.sign || aim.stale).day, source: (aim.sign || aim.stale).source } : null,
          faced5: faced5Count(Game) });
      } catch (e) { errors.push('launched-record: ' + String(e.message).slice(0, 80)); }
      return r;
    };
    for (const name of ['winPlanDepart', 'vbrainExecuteDepart']) {
      const orig = Game[name];
      if (typeof orig !== 'function') { errors.push(name + '-missing'); continue; }
      Game[name] = function (vid) {
        const planPre = planOfRaw(Game, vid);
        const pre = planPre ? { stage: planPre.stage || null, w5seek: !!planPre.w5seek,
          needWave: planPre.needWave != null ? planPre.needWave : null,
          party: (planPre.party || []).length } : null;
        const r = orig.apply(Game, arguments);
        try {
          departEv.push({ day: gday(Game), fn: name, vid, ret: r || null,
            planPre: pre, faced5: faced5Count(Game),
            freshUsable: signSnap(Game).filter(sg => sg.age <= 14 && !sg.haven).length });
        } catch (e) { errors.push(name + '-record: ' + String(e.message).slice(0, 80)); }
        return r;
      };
    }
  }

  const unlockBeats = [], announceEv = [];
  {
    const origBeat = Game.waveUnlockBeat;
    if (typeof origBeat !== 'function') errors.push('waveUnlockBeat-missing');
    else Game.waveUnlockBeat = function (wave) {
      const r = origBeat.apply(Game, arguments);
      try { unlockBeats.push({ day: gday(Game), wave: wave | 0 }); }
      catch (e) { errors.push('unlockBeat-record'); }
      return r;
    };
    const origAnn = Game.tableAnnounce;
    if (typeof origAnn !== 'function') errors.push('tableAnnounce-missing');
    else Game.tableAnnounce = function () {
      const r = origAnn.apply(Game, arguments);
      try { announceEv.push({ day: gday(Game) }); }
      catch (e) { errors.push('announce-record'); }
      return r;
    };
  }
  // ---- gate ledger wraps (record-only) ----
  const sweepGateEv = [], bondsEv = [];
  {
    const origHaven = Game.winPlanHavenTick;
    if (typeof origHaven !== 'function') errors.push('winPlanHavenTick-missing');
    else Game.winPlanHavenTick = function (vid, hx, hy) {
      let pre = null, statsPre = null;
      try { statsPre = statsSnap(Game); } catch (e) {}
      try {
        const v = (Game.state || {}).village || {};
        const plan = (v.winPlan || {})[vid] || null;
        if (plan && plan.w5seek && (plan.needWave | 0) === 5) {
          const day = gday(Game);
          const exped = ((v.agency || {}).exped) || {};
          let person = null, engaged = null, uw = null;
          try { person = Game.getPerson ? Game.getPerson(vid) : null; } catch (e) {}
          try { engaged = Game.isEngaged ? !!Game.isEngaged(vid) : null; } catch (e) {}
          try { uw = Game.unlockedWave ? Game.unlockedWave() : null; } catch (e) {}
          pre = { day, vid, stage: plan.stage || null, w5seek: true, needWave: 5,
            tryDay: plan.firstContactTryDay != null ? plan.firstContactTryDay : null,
            lastSweepDay: v.firstContactLastDay != null ? v.firstContactLastDay : null,
            faced5: faced5Of(Game), uw, freshSign: freshSignOf(Game),
            away: !!((v.away || {})[vid]), engaged, exped: !!exped[vid],
            dead: !!(person && person.dead), sick: !!((v.sick || {})[vid]),
            health: (v.health || {})[vid] != null ? v.health[vid] : 100,
            stats: statsSnap(Game) };
          // Post-try term replicas only when pre-terms pass
          // (the ask would reach the try-stamp): stage is
          // pre-tick here, so also compute when stage gear
          // (gear->party may advance inside the tick).
          const cooldownOk = pre.lastSweepDay == null || day - pre.lastSweepDay >= 5;
          if ((pre.stage === 'party' || pre.stage === 'hunt' || pre.stage === 'gear') &&
              pre.tryDay !== day && (pre.faced5 == null || pre.faced5 < 2) &&
              (uw | 0) >= 5 && cooldownOk && !pre.freshSign &&
              !pre.away && !pre.engaged && !pre.exped && !pre.dead) {
            try { pre.pantryDays = Game.pantryDaysEstimate ? Game.pantryDaysEstimate() : null; }
            catch (e) { pre.pantryDays = null; }
            pre.holderLaunch = launchableReplica(Game, vid);
            pre.companion = companionReplica(Game, vid);
            let maxD = null;
            try { maxD = Game.npcMaxDist ? Game.npcMaxDist(vid) : null; } catch (e) {}
            pre.maxD = maxD;
            const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
            const reach = Math.max(3, maxD == null ? 3 : maxD);
            const d = dirs[((day % 8) + 8) % 8];
            pre.targetIsHaven = Math.max(0, Math.min(8, hx + d[0] * reach)) === hx &&
              Math.max(0, Math.min(8, hy + d[1] * reach)) === hy;
          }
        }
      } catch (e) { errors.push('gate-pre: ' + String(e.message).slice(0, 80)); }
      const r = origHaven.apply(Game, arguments);
      try {
        const v = (Game.state || {}).village || {};
        const plan = (v.winPlan || {})[vid] || null;
        const postW5 = !!(plan && plan.w5seek && (plan.needWave | 0) === 5);
        if (pre || postW5) {
          const exped = ((v.agency || {}).exped) || {};
          const stats = statsSnap(Game);
          sweepGateEv.push({ pre, day: gday(Game), vid,
            postStage: plan ? (plan.stage || null) : null,
            postW5seek: postW5,
            postNeedWave: plan && plan.needWave != null ? plan.needWave : null,
            postTryDay: plan && plan.firstContactTryDay != null ? plan.firstContactTryDay : null,
            postExped: !!exped[vid],
            dSweeps: statsPre ? stats.sweeps - statsPre.sweeps : null,
            dBlocks: statsPre ? stats.blocks - statsPre.blocks : null,
            dNoCompanion: statsPre ? stats.noCompanion - statsPre.noCompanion : null,
            dVoices: statsPre ? stats.voices - statsPre.voices : null,
            dDeedpartyLaunches: statsPre ? stats.deedpartyLaunches - statsPre.deedpartyLaunches : null });
        }
      } catch (e) { errors.push('gate-post: ' + String(e.message).slice(0, 80)); }
      return r;
    };
    const origBonds = Game.winPlanBondsTick;
    if (typeof origBonds !== 'function') errors.push('winPlanBondsTick-missing');
    else {
      let lastBondsDay = -1, lastHolderKey = '';
      Game.winPlanBondsTick = function (hx, hy) {
        let pre = null;
        try { pre = holderSetSnap(Game); } catch (e) {}
        const r = origBonds.apply(Game, arguments);
        try {
          const post = holderSetSnap(Game);
          const day = gday(Game);
          const key = post.holders.slice().sort().join(',');
          if (day !== lastBondsDay || key !== lastHolderKey) {
            bondsEv.push({ day, pre, post });
            lastBondsDay = day; lastHolderKey = key;
          }
        } catch (e) { errors.push('bonds-record: ' + String(e.message).slice(0, 80)); }
        return r;
      };
    }
  }
  await setupGame(Game);
  const daily = [];
  let lastDay = -1;
  let ctxRef = null;
  const wrapped = Object.assign({}, competent, {
    daily: function (Gm, ctx) { ctxRef = ctx;
      try { return competent.daily(Gm, ctx); } finally {
        try { const d = gday(Game); if (d !== lastDay) { lastDay = d; daily.push(census(Game, ctxRef)); } }
        catch (e) { errors.push('census: ' + String(e.message).slice(0, 80)); }
      }
    },
  });
  let result = null;
  await quietLog(async () => { result = await runDays(Game, wrapped, { days: DAYS, manifest: undefined, sampleEvery: 30 }); });
  try { daily.push(census(Game, ctxRef)); } catch (e) {}
  const st = Game.state || {};
  const deaths = (((result || {}).samples || {}).deaths || []).map(d => ({ day: d.day, kind: d.kind || null, who: d.who || null, cause: d.cause || null, player: !!d.player }));
  return {
    seed, arm: 'thirdpace-b', leg: LEG, scholarId: Game.villagerId || null, anchorCommit: ANCHOR,
    flags: { tradepeer: process.env.TRADEPEER || null, chartercourt: process.env.CHARTERCOURT || null, courtwarm: process.env.COURTWARM || null, opinionwarm: process.env.OPINIONWARM || null, askatwarm: process.env.ASKATWARM || null, leadrestraint: process.env.LEADRESTRAINT || null, restraintrelease: process.env.RESTRAINTRELEASE || null, shapecommit: process.env.SHAPECOMMIT || null, thirdsupply: process.env.THIRDSUPPLY || null, thirdpace: process.env.THIRDPACE || null, vetask: process.env.VETASK || null, vetpair: process.env.VETPAIR || null, soleshort: process.env.SOLESHORT || null, askvoice: process.env.ASKVOICE || null, compwide: process.env.COMPWIDE || null, vetseek: process.env.VETSEEK || null, vettrick: process.env.VETTRICK || null, vetreengage: process.env.VETREENGAGE || null, w5seek: process.env.W5SEEK || null, deedparty: process.env.DEEDPARTY || null, meetsupply: process.env.MEETSUPPLY || null, signscholar: process.env.SIGNSCHOLAR || null, signlaunch: process.env.SIGNLAUNCH || null, holdersucc: process.env.HOLDERSUCC || null, initstamp: process.env.INITSTAMP || null, firstcontact: process.env.FIRSTCONTACT || null, holderbypass: process.env.HOLDERBYPASS || null, rangerstamp: process.env.RANGERSTAMP || null, fragilesweep: process.env.FRAGILESWEEP || null, windowrestraint: process.env.WINDOWRESTRAINT || null, talk: '1', partystart: '1', tierstrike: '1', counterAnswer: '1', raiserSeat: null, answermail: null, courtAnswer: '1', courtShape: 'host', sitverb: null, corpsegear: null, grantvoice: null, broadcastgrant: null, prizeorder: null, trustvoice: null, waitfull: null, capfirst: null, retend: null, retend2: null, fleestay: null, doorchoice: '1', doortie: null, doorperson: '1', doorvoice: null, doorreact: null },
    ctx: ctxRef ? Object.assign(Object.fromEntries(Object.entries(ctxRef).filter(([, v]) =>
      typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean')),
      { tradePeerLog: ctxRef.tradePeerLog || [], tradePeerDeclined: ctxRef.tradePeerDeclined || {}, courtWarmLog: ctxRef.courtWarmLog || [], leadRestraintLog: ctxRef.leadRestraintLog || [], restraintReleaseLog: ctxRef.restraintReleaseLog || [], shapeCommitLog: ctxRef.shapeCommitLog || [], shapeCommit: ctxRef.shapeCommit || null, shapeDelay: ctxRef.shapeDelay || null, shapeCommitSuppressed: ctxRef.shapeCommitSuppressed || {}, thirdPaceLog: ctxRef.thirdPaceLog || [] }) : null,
    days: result.days, gameDays: gday(Game), endReason: result.endReason,
    won: !!Game.won, over: !!Game.over, villageLost: !!Game.villageLost,
    maxWave: result.maxWaveUnlocked || 1,
    tableWaiting: !!(((st.scholar || {}).prog || {}).tableWaiting),
    tableDone: !!(((st.scholar || {}).prog || {}).tableDone),
    daily, calls, says, sayCount, deaths, doorWalks, sitAttempts,
    spawns, removals, casts, expeditionsEv, deedFights, fieldFightsEv, killsEv, gateEv, aimEv, launchedEv, departEv, unlockBeats, announceEv,
    sweepGateEv, bondsEv,
    stats: (() => { try { return Object.assign({}, ((st.village || {}).winPlanStats) || {}); } catch (e) { return null; } })(),
    instrumentErrors: errors,
  };
}
if (require.main === module) {
  (async () => {
    for (const seed of SEEDS) {
      const t0 = Date.now();
      const out = await oneRun(seed);
      const f = path.join(outDir, 'thirdpace-b-' + LEG + '-s' + seed + '.json');
      fs.writeFileSync(f, JSON.stringify(out, null, 2) + '\n');
      const last = out.daily[out.daily.length - 1] || {};
      console.log(JSON.stringify({ seed, leg: LEG, days: out.days, end: out.endReason, won: out.won, maxWave: out.maxWave,
        rank: last.scaleRank, seat: last.seat ? last.seat.seat : null,
        sitAttempts: out.sitAttempts.length,
        sitOk: out.sitAttempts.filter(a => a.ret && a.ret.ok).length,
        deaths: out.deaths.length, errors: out.instrumentErrors.length, ms: Date.now() - t0 }));
    }
  })().catch(e => { console.error(e.stack); process.exitCode = 1; });
}
module.exports = { census, tradeSnap, gateCensus, priceSnapshot, nationalCountedOf, setFlags, oneRun, waveOfId, w5Census, aliveW5, planOfRaw, unlockCensus, gearReplica, freshSignOf, faced5Of, launchableReplica, companionReplica, candidateCensus, holderSetSnap };
