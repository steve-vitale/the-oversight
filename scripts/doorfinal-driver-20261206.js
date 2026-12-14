// doorfinal-driver-20261206.js — sitter voice on opening/choice/
// finale surfaces (arm sim-doorfinal-a, run fleshout-20261206T0415Z).
// Clone-extended from doorbeat-driver. Two paired legs control
// (DOORFINAL=0 exact old) / armed (DOORFINAL unset default ON);
// DOORVOICE+DOORREACT+DOORBEAT unset default ON both legs (sitter
// speaks, villager answers, beats speak, surfaces answer);
// BOTH legs DOORCHOICE=1 DOORPERSON=1 substrate (temperament
// varies the door; DOORTIE unset); BOTH pin
// COURT_ANSWER=1 COURT_SHAPE=host COUNTER_ANSWER=1 +
// TALK/PARTYSTART/TIERSTRIKE explicit; SITVERB/CORPSEGEAR/
// GRANTVOICE/BROADCASTGRANT/PRIZEORDER/TRUSTVOICE unset
// (default ON, asserted); WAITFULL/CAPFIRST/RETEND/RETEND2/FLEESTAY/
// RAISER_SEAT/ANSWERMAIL_DRIVE unset (default OFF, asserted).
// Census reads pg on scholar.prog (progState). Record-only wraps
// incl tableTakeSeat/ladderDeliverCapstone/tableScene/
// chooseTableOption, PLUS snapshots: tableStartPath BEFORE each
// door walk (open events), tableFail rock-bottom transition (open
// event), tableChoose BEFORE/AFTER (choice events; failed iff a
// THE TABLE FALTERS say rendered during the call), tableFinals
// BEFORE (final events), tableRunBeat BEFORE each beat render —
// audit ground truth, shared seq. Refuses overwrite.
// Usage: LEG=control|armed SEEDS=170101,... DAYS=120 node scripts/doorfinal-driver-20261206.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { competent, sitVerbOn, doorChoiceOn, doorTieOn, doorPersonOn } = require(path.join(REPO, 'scripts', 'policies', 'competent'));
const TB = require(path.join(REPO, 'scripts', 'tributebar-driver-20261204'));

let SEEDS = [], DAYS = 120, ANCHOR = 'unknown', outDir = null, LEG = 'control';
function setFlags(leg) {
  process.env.COMPETENT_TALK = '1';
  process.env.PARTYSTART = '1';
  process.env.TIERSTRIKE = '1';
  process.env.COUNTER_ANSWER = '1';
  delete process.env.RAISER_SEAT;
  delete process.env.ANSWERMAIL_DRIVE;
  process.env.COURT_ANSWER = '1';
  process.env.COURT_SHAPE = 'host';
  delete process.env.SITVERB; // default ON (sitflip); asserted in oneRun
  delete process.env.CORPSEGEAR;
  delete process.env.GRANTVOICE;
  delete process.env.BROADCASTGRANT;
  delete process.env.PRIZEORDER;
  delete process.env.TRUSTVOICE;
  delete process.env.DOORVOICE; // default ON both legs; asserted in oneRun
  delete process.env.DOORREACT; // default ON both legs; asserted in oneRun
  delete process.env.DOORBEAT; // default ON both legs; asserted in oneRun
  delete process.env.WAITFULL;
  delete process.env.CAPFIRST;
  delete process.env.RETEND;
  delete process.env.RETEND2;
  delete process.env.FLEESTAY;
  process.env.DOORCHOICE = '1';
  process.env.DOORPERSON = '1'; delete process.env.DOORTIE;
  if (leg === 'armed') { delete process.env.DOORFINAL; } // default ON
  else { process.env.DOORFINAL = '0'; } // exact old
  // substrate asserts: default-ON set unset, default-OFF set unset
  for (const k of ['SITVERB','CORPSEGEAR','GRANTVOICE','BROADCASTGRANT','PRIZEORDER','TRUSTVOICE','DOORVOICE','DOORREACT','DOORBEAT',
    'WAITFULL','CAPFIRST','RETEND','RETEND2','FLEESTAY','RAISER_SEAT','ANSWERMAIL_DRIVE'])
    if (process.env[k] !== undefined) throw new Error('substrate assert failed: ' + k + ' set');
}
if (require.main === module) {
  LEG = process.env.LEG === 'armed' ? 'armed' : 'control';
  SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(s => parseInt(s.trim(), 10)) : []).filter(Number.isFinite);
  DAYS = parseInt(process.env.DAYS || '120', 10) || 120;
  if (!SEEDS.length) { console.error('DOORFINAL STOP: SEEDS required.'); process.exit(2); }
  setFlags(LEG);
  try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim().slice(0, 12); } catch (e) {}
  outDir = path.join(REPO, 'evidence', '2026-12-06', 'perseed-doorfinal-a');
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const f = path.join(outDir, 'doorfinal-' + LEG + '-s' + seed + '.json');
    if (fs.existsSync(f)) { console.error('DOORFINAL STOP: refusing overwrite ' + f); process.exit(3); }
  }
}
function gday(G) { try { return ((G.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }
function census(G) {
  const snap = TB.census(G);
  try { snap.exiled = !!((G.state || {}).scholar || {}).exiled; } catch (e) { snap.exiled = null; }
  try {
    const pg = G.progState ? G.progState() : {};
    snap.pg = { arc: pg.arc || null, tableWaiting: !!pg.tableWaiting,
      tableAnnounced: !!pg.tableAnnounced, tableDone: !!pg.tableDone,
      tableHoldingTold: !!pg.tableHoldingTold, seatWaitingTold: !!pg.seatWaitingTold,
      sentimentTaught: !!pg.sentimentTaught,
      ladderCapstone: pg.ladderCapstone || null };
  } catch (e) { snap.pg = null; }
  try {
    const seat = G.tableSeat ? G.tableSeat() : null;
    snap.seat = seat ? { seat: seat.seat, detail: seat.detail || {} } : null;
  } catch (e) { snap.seat = null; }
  try {
    const pv = G.tablePreview ? G.tablePreview() : null;
    snap.preview = pv ? { seat: pv.seat, ready: !!pv.ready, why: pv.why || '',
      fullReady: !!pv.fullReady, doors: pv.doors || [],
      fullShortfall: pv.fullShortfall || '', overtime: pv.overtime || 0,
      standingCost: pv.standingCost || 0,
      ladder: pv.ladder ? { peakStage: pv.ladder.peakStage, counted: pv.ladder.counted,
        capstone: pv.ladder.capstone || null } : null } : null;
  } catch (e) { snap.preview = null; }
  try { snap.capstoneDelivered = G.ladderCapstoneDelivered ? G.ladderCapstoneDelivered() : null; }
  catch (e) { snap.capstoneDelivered = null; }
  try { snap.breadth = G.codexBreadth ? G.codexBreadth() : null; } catch (e) { snap.breadth = null; }
  try { snap.winDayFloorOk = G.winDayFloorOk ? !!G.winDayFloorOk() : null; } catch (e) { snap.winDayFloorOk = null; }
  try { snap.integrationStage = G.integrationStage ? G.integrationStage() : null; } catch (e) { snap.integrationStage = null; }
  return snap;
}

async function oneRun(seed, leg) {
  if (!sitVerbOn()) throw new Error('SITVERB default ON assertion failed');
  if (!doorChoiceOn()) throw new Error('DOORCHOICE=1 both legs assertion failed');
  if (doorTieOn()) throw new Error('DOORTIE unset assertion failed');
  if (!doorPersonOn()) throw new Error('DOORPERSON=1 both legs assertion failed');
  if ((process.env.DOORFINAL === '0') !== (leg !== 'armed')) throw new Error('DOORFINAL leg assertion failed');
  if (process.env.DOORVOICE !== undefined) throw new Error('DOORVOICE unset default ON assertion failed');
  if (process.env.DOORREACT !== undefined) throw new Error('DOORREACT unset default ON assertion failed');
  if (process.env.DOORBEAT !== undefined) throw new Error('DOORBEAT unset default ON assertion failed');
  const { Game } = await loadGame({ seed, mode: 'competent-doorfinal-' + leg, fullTelemetry: false });
  const says = [], errors = [], calls = {}, recentSays = [];
  let sayCount = 0;
  const origSay = Game.say;
  Game.say = function () {
    try {
      const a = arguments[0];
      if (typeof a === 'string') {
        sayCount++;
        recentSays.push({ n: sayCount, line: a }); if (recentSays.length > 200) recentSays.splice(0, recentSays.length - 200);
        if (/the table|table is|lesser seat|full seat|take your seat|deed|capstone|tribute|embassy|charter|ladder|standing|arc iv|the audit|seven doors|galactic seat|ledger still wants|national|first court|iron court|you win|humanity|the door|the beat|the opening|the choice|the finale|the feared|the beloved|the witness|the defiant|the assimilated|the relay|the indispensable|sit\. watch|everyone\. sit|overtime|rerun|waiting|the ring of pale light/i.test(a) && says.length < 600)
          says.push({ day: gday(Game), line: a.slice(0, 600) });
      }
    } catch (e) { errors.push('say: ' + String(e.message).slice(0, 80)); }
    return origSay.apply(this, arguments);
  };
  const WRAP = ['stageNationalBeat', 'answerNationalChoice', 'answerCounter', 'proposeLink', 'tendLink', 'answerAccord', 'answerGlobalChoice', 'tableTakeSeat', 'ladderDeliverCapstone', 'tableScene', 'chooseTableOption'];
  for (const name of WRAP) {
    calls[name] = [];
    const orig = Game[name];
    if (typeof orig !== 'function') { errors.push(name + '-missing'); continue; }
    Game[name] = function () {
      let r, threw = null;
      try { r = orig.apply(Game, arguments); } catch (e) { threw = e; }
      try {
        calls[name].push({ day: gday(Game), args: Array.prototype.slice.call(arguments).map(x => (x && typeof x === 'object') ? (x.shape || 'obj') : x),
          ret: r === 'counter' ? 'counter' : (r && typeof r === 'object' ? 'obj' : r), threw: threw ? String(threw.message).slice(0, 80) : null });
      } catch (e) { errors.push(name + '-record'); }
      if (threw) throw threw;
      return r;
    };
  }
  // Record-only snapshots — audit ground truth, independent of
  // Game.tableDoorFinalLine. tableStartPath BEFORE each door walk
  // (open event: door/day/sitter/scholar/weakened + sitter
  // temperament re-derived driver-side from the villager record);
  // tableFail rock-bottom transition (open event, weakened after
  // the increment); tableChoose BEFORE/AFTER (choice event; failed
  // iff a THE TABLE FALTERS say rendered during the call);
  // tableFinals BEFORE (final event); tableRunBeat BEFORE each
  // beat render. Shared seq preserves interleaving.
  const doorWalks = [], beatRenders = [], choiceEvents = [],
    finalEvents = [], rockbottomOpens = [];
  let snapSeq = 0;
  const sitterSnap = () => {
    const st = Game.tableSeatTaker ? Game.tableSeatTaker() : null;
    const sv = (Game.data.villagers || []).find(v => v && v.id === (st && st.id)) || null;
    return { sitterId: (st && st.id) || null, sitterName: (st && st.name) || null,
      scholarId: Game.villagerId || null,
      sitterTemperament: (sv && sv.personality && typeof sv.personality.temperament === 'string')
        ? sv.personality.temperament.toLowerCase() : null };
  };
  {
    const origStart = Game.tableStartPath;
    if (typeof origStart !== 'function') errors.push('tableStartPath-missing');
    else Game.tableStartPath = function (pathId) {
      try {
        const T = Game.tableState ? Game.tableState() : {};
        doorWalks.push(Object.assign({ seq: snapSeq++, day: gday(Game), door: pathId,
          weakened: (T.weakened | 0) }, sitterSnap()));
      } catch (e) { errors.push('doorWalk-snapshot: ' + String(e.message).slice(0, 80)); }
      return origStart.apply(Game, arguments);
    };
    const origRun = Game.tableRunBeat;
    if (typeof origRun !== 'function') errors.push('tableRunBeat-missing');
    else Game.tableRunBeat = function () {
      try {
        const T = Game.tableState ? Game.tableState() : {};
        beatRenders.push({ seq: snapSeq++, day: gday(Game),
          door: T.path || null, beat: (T.beat | 0), phase: T.phase || null });
      } catch (e) { errors.push('beatRender-snapshot: ' + String(e.message).slice(0, 80)); }
      return origRun.apply(Game, arguments);
    };
    const origChoose = Game.tableChoose;
    if (typeof origChoose !== 'function') errors.push('tableChoose-missing');
    else Game.tableChoose = function (id) {
      const seq = snapSeq++;
      let before = null; const sayMark = sayCount;
      try {
        const T = Game.tableState ? Game.tableState() : {};
        before = Object.assign({ seq, day: gday(Game), door: T.path || null,
          beat: (T.beat | 0), phaseBefore: T.phase || null,
          choiceId: String(id || '').indexOf('beat:') === 0 ? String(id).slice(5) : String(id || '') },
          sitterSnap());
      } catch (e) { errors.push('choice-snapshot: ' + String(e.message).slice(0, 80)); }
      const r = origChoose.apply(Game, arguments);
      try {
        if (before) {
          const T = Game.tableState ? Game.tableState() : {};
          before.phaseAfter = T.phase || null;
          before.failed = recentSays.filter(x => x.n > sayMark)
            .some(x => /THE TABLE FALTERS/.test(x.line));
          choiceEvents.push(before);
        }
      } catch (e) { errors.push('choice-snapshot-after: ' + String(e.message).slice(0, 80)); }
      return r;
    };
    const origFinals = Game.tableFinals;
    if (typeof origFinals !== 'function') errors.push('tableFinals-missing');
    else Game.tableFinals = function () {
      try {
        const T = Game.tableState ? Game.tableState() : {};
        finalEvents.push(Object.assign({ seq: snapSeq++, day: gday(Game),
          door: T.path || null, weakened: (T.weakened | 0),
          branch: T.branch || null }, sitterSnap()));
      } catch (e) { errors.push('final-snapshot: ' + String(e.message).slice(0, 80)); }
      return origFinals.apply(Game, arguments);
    };
    const origFail = Game.tableFail;
    if (typeof origFail !== 'function') errors.push('tableFail-missing');
    else Game.tableFail = function () {
      const seq = snapSeq++;
      let before = null;
      try {
        const T = Game.tableState ? Game.tableState() : {};
        before = { path: T.path || null, phase: T.phase || null };
      } catch (e) {}
      const r = origFail.apply(Game, arguments);
      try {
        const T = Game.tableState ? Game.tableState() : {};
        if (before && before.path !== 'assimilated' &&
            T.phase === 'challenge' && T.path === 'assimilated') {
          rockbottomOpens.push(Object.assign({ seq, day: gday(Game),
            door: 'assimilated', weakened: (T.weakened | 0) }, sitterSnap()));
        }
      } catch (e) { errors.push('rockbottom-snapshot: ' + String(e.message).slice(0, 80)); }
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
    seed, leg, arm: 'doorfinal', anchorCommit: ANCHOR,
    flags: { talk: '1', partystart: '1', tierstrike: '1', counterAnswer: '1', raiserSeat: null, answermail: null, courtAnswer: '1', courtShape: 'host', sitverb: null, corpsegear: null, grantvoice: null, broadcastgrant: null, prizeorder: null, trustvoice: null, waitfull: null, capfirst: null, retend: null, retend2: null, fleestay: null, doorchoice: '1', doortie: null, doorperson: '1', doorvoice: null, doorreact: null, doorbeat: null, doorfinal: leg === 'armed' ? null : '0' },
    ctx: ctxRef ? Object.fromEntries(Object.entries(ctxRef).filter(([, v]) =>
      typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean')) : null,
    days: result.days, gameDays: gday(Game), endReason: result.endReason,
    won: !!Game.won, over: !!Game.over, villageLost: !!Game.villageLost,
    maxWave: result.maxWaveUnlocked || 1,
    tableWaiting: !!(((st.scholar || {}).prog || {}).tableWaiting),
    tableDone: !!(((st.scholar || {}).prog || {}).tableDone),
    legacyTableWaiting: !!st.tableWaiting, legacyTableDone: !!((st.prog || {}).tableDone),
    daily, calls, says, sayCount, deaths, doorWalks, beatRenders,
    choiceEvents, finalEvents, rockbottomOpens, instrumentErrors: errors,
  };
}
if (require.main === module) {
  (async () => {
    for (const seed of SEEDS) {
      const t0 = Date.now();
      const out = await oneRun(seed, LEG);
      const f = path.join(outDir, 'doorfinal-' + LEG + '-s' + seed + '.json');
      fs.writeFileSync(f, JSON.stringify(out, null, 2) + '\n');
      const last = out.daily[out.daily.length - 1] || {};
      console.log(JSON.stringify({ seed, leg: LEG, days: out.days, end: out.endReason, won: out.won, maxWave: out.maxWave,
        rank: last.scaleRank, pendingNational: last.pendingNational,
        staged: out.calls.stageNationalBeat.length, answers: out.calls.answerNationalChoice.length,
        seat: last.seat ? last.seat.seat : null, tableWaiting: out.tableWaiting, tableDone: out.tableDone,
        deaths: out.deaths.length, errors: out.instrumentErrors.length, ms: Date.now() - t0 }));
    }
  })().catch(e => { console.error(e.stack); process.exitCode = 1; });
}
module.exports = { census, setFlags, oneRun };
