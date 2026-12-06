// capvoice-driver-20261206.js — capstone floor-wait voice
// (arm sim-capvoice-a, run fleshout-20261206T0615Z).
// Clone-extended from capstone-driver-20261206.js, same door
// substrate (DOORCHOICE=1 DOORPERSON=1, DOORVOICE/DOORREACT
// default ON, WAITFULL/CAPFIRST OFF = sit-first). Two paired
// legs control (CAPVOICE=0 exact old) / armed (CAPVOICE unset
// default ON). Daily per-road census + beat-fire snapshot wrap
// (tableCapVoiceBeat: seat + per-road ready/payable/names at
// fire time) + rowSeq reset per seed (seq orders says, beat
// fires, and sit attempts; pre-sit is a seq fact, not a day
// guess). Record-only wraps. Refuses overwrite.
// Usage: LEG=control|armed SEEDS=179101,... DAYS=120 node scripts/capvoice-driver-20261206.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { competent, sitVerbOn, doorChoiceOn, doorTieOn, doorPersonOn } = require(path.join(REPO, 'scripts', 'policies', 'competent'));
const TB = require(path.join(REPO, 'scripts', 'tributebar-driver-20261204'));

let SEEDS = [], DAYS = 120, ANCHOR = 'unknown', outDir = null, LEG = 'control';
let rowSeq = 0;
function nextSeq() { return ++rowSeq; }
function resetRowSeq() { rowSeq = 0; }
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
  if (leg === 'armed') { delete process.env.CAPVOICE; } // default ON
  else { process.env.CAPVOICE = '0'; } // exact old
  process.env.DOORCHOICE = '1';
  process.env.DOORPERSON = '1'; delete process.env.DOORTIE;
  for (const k of ['SITVERB','CORPSEGEAR','GRANTVOICE','BROADCASTGRANT','PRIZEORDER','TRUSTVOICE','DOORVOICE','DOORREACT',
    'WAITFULL','CAPFIRST','RETEND','RETEND2','FLEESTAY','RAISER_SEAT','ANSWERMAIL_DRIVE'])
    if (process.env[k] !== undefined) throw new Error('substrate assert failed: ' + k + ' set');
}
if (require.main === module) {
  LEG = process.env.LEG === 'armed' ? 'armed' : 'control';
  SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(s => parseInt(s.trim(), 10)) : []).filter(Number.isFinite);
  DAYS = parseInt(process.env.DAYS || '120', 10) || 120;
  if (!SEEDS.length) { console.error('CAPVOICE STOP: SEEDS required.'); process.exit(2); }
  setFlags(LEG);
  try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim().slice(0, 12); } catch (e) {}
  outDir = path.join(REPO, 'evidence', '2026-12-06', 'perseed-capvoice-a');
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const f = path.join(outDir, 'capvoice-' + LEG + '-s' + seed + '.json');
    if (fs.existsSync(f)) { console.error('CAPVOICE STOP: refusing overwrite ' + f); process.exit(3); }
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
      sentimentTaught: !!pg.sentimentTaught, ladderCapstone: pg.ladderCapstone || null,
      capVoiceStamp: pg.capVoiceStamp || null };
  } catch (e) { snap.pg = null; }
  try {
    const seat = G.tableSeat ? G.tableSeat() : null;
    snap.seat = seat ? { seat: seat.seat, detail: seat.detail || {} } : null;
  } catch (e) { snap.seat = null; }
  snap.preview = price.preview;
  try { snap.cap = capCensus(G); } catch (e) { snap.cap = null; }
  try { snap.integrationStage = G.integrationStage ? G.integrationStage() : null; } catch (e) { snap.integrationStage = null; }
  return snap;
}


// ---- capstone census (raw-state reads only) ----
function capCensus(G) {
  const st = G.state || {};
  const links = (() => { try { return G.hierarchyState ? (G.hierarchyState() || []) : []; } catch (e) { return []; } })();
  const linkCounts = {};
  let tradeActive = 0, charteredActive = 0, activeTotal = 0;
  for (const l of links) {
    if (!l) continue;
    const k = (l.kind || '?') + ':' + (l.status || '?') + (l.chartered === true ? ':chartered' : '');
    linkCounts[k] = (linkCounts[k] || 0) + 1;
    if (l.status === 'active') {
      activeTotal++;
      if (l.kind === 'trade') { tradeActive++; if (l.chartered === true) charteredActive++; }
    }
  }
  const feastLog = st.feastLog || [];
  const bundleEntries = feastLog.filter(f => f && f.bundle === true)
    .map(f => ({ day: f.day != null ? f.day : null,
      bundleStage: f.bundleStage != null ? f.bundleStage : null, buyout: !!f.buyout }));
  let pantryKcal = null;
  try { pantryKcal = Math.round((((st.village || {}).pantry) || [])
    .reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0)); } catch (e) {}
  let stage = null, peakStage = null;
  try { const L = G.villageLadder ? G.villageLadder() : null;
    if (L) { stage = L.stage; peakStage = L.peakStage; } } catch (e) {}
  return { linkCounts, linksTotal: links.length, activeTotal,
    tradeActive, charteredActive,
    nationalLive: !!st.nationalLive, nationalDay: st.nationalDay != null ? st.nationalDay : null,
    nationalShape: st.nationalShape || null,
    pendingNational: st.pendingNational
      ? { shape: st.pendingNational.shape || null, day: st.pendingNational.day != null ? st.pendingNational.day : null } : null,
    feastLogLen: feastLog.length, bundleEntries, pantryKcal, stage, peakStage };
}

async function oneRun(seed, leg) {
  resetRowSeq();
  if (!sitVerbOn()) throw new Error('SITVERB default ON assertion failed');
  if (!doorChoiceOn()) throw new Error('DOORCHOICE=1 assertion failed');
  if (doorTieOn()) throw new Error('DOORTIE unset assertion failed');
  if (!doorPersonOn()) throw new Error('DOORPERSON=1 assertion failed');
  if (process.env.DOORVOICE !== undefined) throw new Error('DOORVOICE unset default ON assertion failed');
  if (process.env.DOORREACT !== undefined) throw new Error('DOORREACT unset default ON assertion failed');
  if (process.env.WAITFULL !== undefined || process.env.CAPFIRST !== undefined)
    throw new Error('WAITFULL/CAPFIRST unset OFF assertion failed');
  if ((process.env.CAPVOICE === '0') !== (leg !== 'armed')) throw new Error('CAPVOICE leg assertion failed');
  const { Game } = await loadGame({ seed, mode: 'competent-capvoice-' + leg, fullTelemetry: false });
  const says = [], errors = [], calls = {};
  let sayCount = 0;
  const origSay = Game.say;
  Game.say = function () {
    try {
      const a = arguments[0];
      if (typeof a === 'string') {
        sayCount++;
        if (/the table|table is|lesser seat|full seat|take your seat|deed|capstone|tribute|embassy|charter|ladder|standing|arc iv|the audit|seven doors|galactic seat|ledger still wants|national|first court|iron court|you win|humanity|the door|the feared|the beloved|the witness|the defiant|the assimilated|the relay|the indispensable|sit\. watch|everyone\. sit|overtime|rerun|waiting|the ring of pale light|producer|wave 5|wave-5|fifth draft|hunt|seek|going after|went after|after the beast|the cancellation|the editor|the rerun|the spoiler|the timeslot|the nielsen|the finale|network note|bundle|feast|veteran|blooded/i.test(a) && says.length < 4000)
          says.push({ seq: nextSeq(), day: gday(Game), line: a.slice(0, 600) });
      }
    } catch (e) { errors.push('say: ' + String(e.message).slice(0, 80)); }
    return origSay.apply(this, arguments);
  };
  const WRAP = ['stageNationalBeat', 'answerNationalChoice', 'answerCounter', 'proposeLink', 'tendLink', 'answerAccord', 'answerGlobalChoice', 'ladderDeliverCapstone', 'feastBundleBuyOut', 'tableScene', 'chooseTableOption'];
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
      const seq = nextSeq(); // entry seq: audit says inside the sit are post-sit
      let before = null;
      try { before = priceSnapshot(Game); } catch (e) { errors.push('sit-before: ' + String(e.message).slice(0, 80)); }
      let r, threw = null;
      try { r = origSit.apply(Game, arguments); } catch (e) { threw = e; }
      try { sitAttempts.push({ seq, day: gday(Game), before,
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

  // Beat-fire snapshot: seat + per-road state at fire time
  // (truth audit source), seq-ordered vs says/sit.
  const capVoiceFires = [];
  {
    const origBeat = Game.tableCapVoiceBeat;
    if (typeof origBeat !== 'function') errors.push('tableCapVoiceBeat-missing');
    else Game.tableCapVoiceBeat = function (seat) {
      let snap = null;
      try {
        const trib = Game.ladderCapstoneReady ? Game.ladderCapstoneReady('military_tribute') : null;
        const roster = (((Game.state || {}).village || {}).roster || []);
        const away = (((Game.state || {}).village || {}).away || {});
        const seen = [];
        for (const e of (((Game.state || {}).waveKillLog) || [])) {
          if (!e || !e.by || ((e.w | 0) < 4) || e.by === Game.villagerId) continue;
          if (roster.indexOf(e.by) < 0 || seen.indexOf(e.by) >= 0) continue;
          let living = true;
          try { const vp = Game.vpOf ? Game.vpOf(e.by) : null; living = !!(vp && !vp.dead); } catch (e2) {}
          if (!living) continue;
          seen.push(e.by);
          if (seen.length >= 2) break;
        }
        snap = { seat: seat ? seat.seat : null, capstone: capstoneSnap(Game),
          delivered: Game.ladderCapstoneDelivered ? Game.ladderCapstoneDelivered() : null,
          payableNames: seen.map(vid => { const v = (Game.data.villagers || []).find(x => x && x.id === vid); return v && v.name ? String(v.name) : vid; }),
          scholarId: Game.villagerId || null,
          presentNames: (Game.data.villagers || []).filter(v => v && v.id && v.id !== Game.villagerId && !v.dead && !away[v.id]).map(v => v.name) };
      } catch (e) { errors.push('capvoice-snap: ' + String(e.message).slice(0, 80)); }
      const r = origBeat.apply(Game, arguments);
      if (r) capVoiceFires.push({ seq: nextSeq(), day: gday(Game), line: String(r).slice(0, 600), snap });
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
    seed, leg, arm: 'capvoice', anchorCommit: ANCHOR,
    flags: { talk: '1', partystart: '1', tierstrike: '1', counterAnswer: '1', raiserSeat: null, answermail: null, courtAnswer: '1', courtShape: 'host', sitverb: null, corpsegear: null, grantvoice: null, broadcastgrant: null, prizeorder: null, trustvoice: null, waitfull: null, capfirst: null, retend: null, retend2: null, fleestay: null, doorchoice: '1', doortie: null, doorperson: '1', doorvoice: null, doorreact: null, capvoice: leg === 'armed' ? null : '0' },
    ctx: ctxRef ? Object.fromEntries(Object.entries(ctxRef).filter(([, v]) =>
      typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean')) : null,
    days: result.days, gameDays: gday(Game), endReason: result.endReason,
    won: !!Game.won, over: !!Game.over, villageLost: !!Game.villageLost,
    maxWave: result.maxWaveUnlocked || 1,
    tableWaiting: !!(((st.scholar || {}).prog || {}).tableWaiting),
    tableDone: !!(((st.scholar || {}).prog || {}).tableDone),
    daily, calls, says, sayCount, deaths, doorWalks, sitAttempts, capVoiceFires,
    instrumentErrors: errors,
  };
}
if (require.main === module) {
  (async () => {
    for (const seed of SEEDS) {
      const t0 = Date.now();
      const out = await oneRun(seed, LEG);
      const f = path.join(outDir, 'capvoice-' + LEG + '-s' + seed + '.json');
      fs.writeFileSync(f, JSON.stringify(out, null, 2) + '\n');
      const last = out.daily[out.daily.length - 1] || {};
      console.log(JSON.stringify({ seed, leg: LEG, capVoice: out.capVoiceFires.length, days: out.days, end: out.endReason, won: out.won, maxWave: out.maxWave,
        rank: last.scaleRank, seat: last.seat ? last.seat.seat : null,
        sitAttempts: out.sitAttempts.length,
        sitOk: out.sitAttempts.filter(a => a.ret && a.ret.ok).length,
        deaths: out.deaths.length, errors: out.instrumentErrors.length, ms: Date.now() - t0 }));
    }
  })().catch(e => { console.error(e.stack); process.exitCode = 1; });
}
module.exports = { census, priceSnapshot, nationalCountedOf, setFlags, oneRun, capCensus, capstoneSnap, resetRowSeq };
