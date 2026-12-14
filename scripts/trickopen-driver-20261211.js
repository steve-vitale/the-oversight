// trickopen-driver-20261211.js — trickopen paired legs (clone of vettrick-driver;
// VETSEEK=1 VETTRICK=1 both legs, TRICKOPEN the only difference) +
// first-contact census (arm sim-unlocksit-a, run
// fleshout-20261211T2315Z). Clone of launchpool-driver,
// exact launchpool substrate + SIGNLAUNCH=0 explicit,
// single leg. Adds daily unlock census (pure reads:
// standing breakdown/capped/peak/ledger/engaged/
// readiness4+5/deferral) + waveUnlockBeat/tableAnnounce
// record-only wraps. No game code, no RNG in wraps.
// Refuses overwrite.
// Usage: SEEDS=191101,... DAYS=120 node scripts/unlocksit-driver-20261211.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { competent, sitVerbOn, doorChoiceOn, doorTieOn, doorPersonOn } = require(path.join(REPO, 'scripts', 'policies', 'competent'));
const TB = require(path.join(REPO, 'scripts', 'tributebar-driver-20261204'));

let SEEDS = [], DAYS = 120, ANCHOR = 'unknown', outDir = null, LEG = 'armed';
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
  process.env.W5SEEK = '1';
  process.env.DEEDPARTY = '0';
  process.env.MEETSUPPLY = '1';
  process.env.SIGNSCHOLAR = '1'; // armed leg only (diagnosis)
  process.env.SIGNLAUNCH = '0'; // census of directed baseline, lever OFF
  process.env.VETSEEK = '1'; // both legs (layered substrate)
  process.env.VETTRICK = '1'; // both legs (contact substrate)
  process.env.TRICKOPEN = (leg === 'armed') ? '1' : '0'; // the only leg difference
  delete process.env.FIGHTOPEN; delete process.env.FIGHTALLY2; delete process.env.ALLYSLOT3;
  process.env.DOORCHOICE = '1';
  process.env.DOORPERSON = '1'; delete process.env.DOORTIE;
  for (const k of ['SITVERB','CORPSEGEAR','GRANTVOICE','BROADCASTGRANT','PRIZEORDER','TRUSTVOICE','DOORVOICE','DOORREACT',
    'WAITFULL','CAPFIRST','RETEND','RETEND2','FLEESTAY','RAISER_SEAT','ANSWERMAIL_DRIVE','FIGHTOPEN','FIGHTALLY2','ALLYSLOT3'])
    if (process.env[k] !== undefined) throw new Error('substrate assert failed: ' + k + ' set');
}
if (require.main === module) {
  LEG = process.env.LEG || 'armed';
  if (LEG !== 'armed' && LEG !== 'control') { console.error('TRICKOPEN STOP: LEG=control|armed'); process.exit(2); }
  SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(s => parseInt(s.trim(), 10)) : []).filter(Number.isFinite);
  DAYS = parseInt(process.env.DAYS || '120', 10) || 120;
  if (!SEEDS.length) { console.error('TRICKOPEN STOP: SEEDS required.'); process.exit(2); }
  setFlags(LEG);
  try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim().slice(0, 12); } catch (e) {}
  outDir = path.join(REPO, 'evidence', '2026-12-11', 'perseed-trickopen-a');
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const f = path.join(outDir, 'trickopen-' + LEG + '-s' + seed + '.json');
    if (fs.existsSync(f)) { console.error('TRICKOPEN STOP: refusing overwrite ' + f); process.exit(3); }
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
function census(G) {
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
      needWave: p.needWave != null ? p.needWave : null, w5seek: !!p.w5seek, vetseek: !!p.vetseek,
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

async function oneRun(seed) {
  if (process.env.W5SEEK !== '1') throw new Error('W5SEEK=1 both-legs assertion failed');
  if (process.env.DEEDPARTY !== '0') throw new Error('DEEDPARTY=0 both-legs assertion failed');
  if (process.env.MEETSUPPLY !== '1') throw new Error('MEETSUPPLY=1 both-legs assertion failed');
  if (process.env.SIGNSCHOLAR !== '1') throw new Error('SIGNSCHOLAR=1 assertion failed');
  if (process.env.SIGNLAUNCH !== '0') throw new Error('SIGNLAUNCH=0 assertion failed');
  if (!sitVerbOn()) throw new Error('SITVERB default ON assertion failed');
  if (!doorChoiceOn()) throw new Error('DOORCHOICE=1 assertion failed');
  if (doorTieOn()) throw new Error('DOORTIE unset assertion failed');
  if (!doorPersonOn()) throw new Error('DOORPERSON=1 assertion failed');
  if (process.env.DOORVOICE !== undefined) throw new Error('DOORVOICE unset default ON assertion failed');
  if (process.env.DOORREACT !== undefined) throw new Error('DOORREACT unset default ON assertion failed');
  if (process.env.WAITFULL !== undefined || process.env.CAPFIRST !== undefined)
    throw new Error('WAITFULL/CAPFIRST unset OFF assertion failed');
  const { Game } = await loadGame({ seed, mode: 'competent-trickopen', fullTelemetry: false });
  const says = [], errors = [], calls = {};
  let sayCount = 0;
  const origSay = Game.say;
  Game.say = function () {
    try {
      const a = arguments[0];
      if (typeof a === 'string') {
        sayCount++;
        if (/the table|table is|lesser seat|full seat|take your seat|deed|capstone|tribute|embassy|charter|ladder|standing|arc iv|the audit|seven doors|galactic seat|ledger still wants|national|first court|iron court|you win|humanity|the door|the feared|the beloved|the witness|the defiant|the assimilated|the relay|the indispensable|sit\. watch|everyone\. sit|overtime|rerun|waiting|the ring of pale light|two different producers|producer|wave 5|wave-5|fifth draft|hunt|seek|going after|went after|after the beast|the cancellation|the editor|the rerun|the spoiler|the timeslot|the nielsen|the finale|network note|producer country|range that way|walk the sign|gone cold|range blind|ranging blind|sign ground|walked the sign|no producer showed|fifth draft|next act is|not bought with bread|armor the village|blood your fighters|blooded|three strong|hunt in three|learn their tricks|know the trick|put weapons in hands|mirror draft|final draft|audience notes|too big for the story|standing/i.test(a) && says.length < 800)
          says.push({ day: gday(Game), line: a.slice(0, 600) });
      }
    } catch (e) { errors.push('say: ' + String(e.message).slice(0, 80)); }
    return origSay.apply(this, arguments);
  };
  const WRAP = ['stageNationalBeat', 'answerNationalChoice', 'answerCounter', 'proposeLink', 'tendLink', 'answerAccord', 'answerGlobalChoice', 'ladderDeliverCapstone', 'tableScene', 'chooseTableOption'];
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
        planW5seek: !!(plan && plan.w5seek), planVetseek: !!(plan && plan.vetseek),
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
    const to = (r && r.trickOpen) || {};
    fieldFightsEv.push({ day: gday(G), vid: args[0] || null, id: mdef.id || null,
      wave: (mdef.wave | 0) || waveOfId(G, mdef.id),
      outcome: (r && r.outcome) || null,
      rounds: (r && r.rounds) || 0, mDealt: (r && r.mDealt) || 0,
      allyDealt: (r && r.allyDealt) || 0,
      trickLog: (r && r.trickLog) ? r.trickLog.slice() : [],
      trickOpen: { on: !!to.on, eligibleRounds: to.eligibleRounds || 0,
        fires: to.fires || 0, bonusDmg: to.bonusDmg || 0 },
      openingLines: ((r && r.log) || []).filter(l => /trick opens it/.test(l)).slice(0, 4) });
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
        reason: (r && r.reason) || null, party: r && r.party ? r.party.length : null, partyIds: r && r.party ? r.party.slice() : null }); }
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
      return { vid, w5seek: !!(plan && plan.w5seek), vetseek: !!(plan && plan.vetseek),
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
        const pre = planPre ? { stage: planPre.stage || null, w5seek: !!planPre.w5seek, vettrick: !!planPre.vettrick,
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
  await setupGame(Game);
  const daily = [];
  let lastDay = -1;
  let ctxRef = null;
  const wrapped = Object.assign({}, competent, {
    daily: function (Gm, ctx) { ctxRef = ctx;
      try { return competent.daily(Gm, ctx); } finally {
        try { const d = gday(Game); if (d !== lastDay) { lastDay = d; daily.push(census(Game)); } }
        catch (e) { errors.push('census: ' + String(e.message).slice(0, 80)); }
      }
    },
  });
  let result = null;
  await quietLog(async () => { result = await runDays(Game, wrapped, { days: DAYS, manifest: undefined, sampleEvery: 30 }); });
  try { daily.push(census(Game)); } catch (e) {}
  const st = Game.state || {};
  const deaths = (((result || {}).samples || {}).deaths || []).map(d => ({ day: d.day, kind: d.kind || null, who: d.who || null, cause: d.cause || null, player: !!d.player }));
  return {
    seed, arm: 'trickopen', leg: LEG, anchorCommit: ANCHOR,
    flags: { vetseek: process.env.VETSEEK || null, vettrick: process.env.VETTRICK || null, trickopen: process.env.TRICKOPEN || null, w5seek: process.env.W5SEEK || null, deedparty: process.env.DEEDPARTY || null, meetsupply: process.env.MEETSUPPLY || null, signscholar: process.env.SIGNSCHOLAR || null, signlaunch: process.env.SIGNLAUNCH || null, talk: '1', partystart: '1', tierstrike: '1', counterAnswer: '1', raiserSeat: null, answermail: null, courtAnswer: '1', courtShape: 'host', sitverb: null, corpsegear: null, grantvoice: null, broadcastgrant: null, prizeorder: null, trustvoice: null, waitfull: null, capfirst: null, retend: null, retend2: null, fleestay: null, doorchoice: '1', doortie: null, doorperson: '1', doorvoice: null, doorreact: null },
    ctx: ctxRef ? Object.fromEntries(Object.entries(ctxRef).filter(([, v]) =>
      typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean')) : null,
    days: result.days, gameDays: gday(Game), endReason: result.endReason,
    won: !!Game.won, over: !!Game.over, villageLost: !!Game.villageLost,
    maxWave: result.maxWaveUnlocked || 1,
    tableWaiting: !!(((st.scholar || {}).prog || {}).tableWaiting),
    tableDone: !!(((st.scholar || {}).prog || {}).tableDone),
    daily, calls, says, sayCount, deaths, doorWalks, sitAttempts,
    spawns, removals, casts, expeditionsEv, deedFights, fieldFightsEv, killsEv, gateEv, aimEv, launchedEv, departEv, unlockBeats, announceEv,
    stats: (() => { try { return Object.assign({}, ((st.village || {}).winPlanStats) || {}); } catch (e) { return null; } })(),
    instrumentErrors: errors,
  };
}
if (require.main === module) {
  (async () => {
    for (const seed of SEEDS) {
      const t0 = Date.now();
      const out = await oneRun(seed);
      const f = path.join(outDir, 'trickopen-' + LEG + '-s' + seed + '.json');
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
module.exports = { census, priceSnapshot, nationalCountedOf, setFlags, oneRun, waveOfId, w5Census, aliveW5, planOfRaw, unlockCensus };
