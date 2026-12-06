// trustremind-driver-20261206.js — periodic trust-shortfall
// reminder census (arm sim-trustremind-a, run
// fleshout-20261206T0215Z). Cloned from trustvoice-driver.
// Two legs LEG=control (TRUSTREMIND=0 exact old) / LEG=armed
// (TRUSTREMIND=1 opt-in; pilot corpus ran default-ON build
// b0ce9cb6b, flipped opt-in after pilot NO-GO); TRUSTVOICE unset
// (landed default ON is the shared substrate). SITVERB=0 pinned
// (census must not truncate at sit/win; late formations are the
// phenomenon), COMPETENT_TALK/PARTYSTART/TIERSTRIKE/
// COUNTER_ANSWER/COURT_ANSWER=1, COURT_SHAPE=host.
// Daily census: tributebar census + per-link formed day/a/b/kind/
// primary/subordinate/status/age/trust/arrears/conquered/seasoned
// (engine _linkSeasoned)/mercyUntil, state._natDefer, exiled,
// scholar.prog table fields, seat/preview. Record-only wraps.
// Say bucket widened to realm/season/trust/bond lines. Refuses
// overwrite.
// Usage: LEG=control|armed SEEDS=164101,... DAYS=150 node scripts/trustremind-driver-20261206.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { competent } = require(path.join(REPO, 'scripts', 'policies', 'competent'));
const TB = require(path.join(REPO, 'scripts', 'tributebar-driver-20261204'));

let SEEDS = [], DAYS = 150, ANCHOR = 'unknown', outDir = null, LEG = 'census';
function setFlags(leg) {
  if (leg === 'control') process.env.TRUSTREMIND = '0';
  else process.env.TRUSTREMIND = '1'; // armed = opt-in voice (post-NO-GO flip)
  delete process.env.TRUSTVOICE; // landed default ON, both legs
  for (const k of ['RETEND','RETEND2','DOORCHOICE','DOORTIE','DOORPERSON','CAPFIRST']) delete process.env[k];
  process.env.SITVERB = '0';
  process.env.COMPETENT_TALK = '1';
  process.env.PARTYSTART = '1';
  process.env.TIERSTRIKE = '1';
  process.env.COUNTER_ANSWER = '1';
  delete process.env.RAISER_SEAT;
  delete process.env.ANSWERMAIL_DRIVE;
  process.env.COURT_ANSWER = '1';
  process.env.COURT_SHAPE = 'host';
}
if (require.main === module) {
  LEG = process.env.LEG || '';
  if (LEG !== 'control' && LEG !== 'armed') { console.error('TRUSTREMIND STOP: LEG=control|armed required.'); process.exit(2); }
  SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(s => parseInt(s.trim(), 10)) : []).filter(Number.isFinite);
  DAYS = parseInt(process.env.DAYS || '150', 10) || 150;
  if (!SEEDS.length) { console.error('TRUSTREMIND STOP: SEEDS required.'); process.exit(2); }
  setFlags(LEG);
  try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim().slice(0, 12); } catch (e) {}
  outDir = path.join(REPO, 'evidence', '2026-12-06', 'perseed-trustremind-a');
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const f = path.join(outDir, 'trustremind-' + LEG + '-s' + seed + '.json');
    if (fs.existsSync(f)) { console.error('TRUSTREMIND STOP: refusing overwrite ' + f); process.exit(3); }
  }
}
function gday(G) { try { return ((G.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }
function census(G) {
  const snap = TB.census(G);
  const st = G.state || {}, day = snap.day;
  try { snap.exiled = !!((st.scholar || {}).exiled); } catch (e) { snap.exiled = null; }
  try { snap.natDefer = st._natDefer ? Object.assign({}, st._natDefer) : null; }
  catch (e) { snap.natDefer = null; }
  try {
    snap.links = (G.hierarchyState() || []).map(l => {
      let seasoned = false;
      try { seasoned = !!G._linkSeasoned(l, !!l.conquered, true); } catch (e) {}
      return {
        id: l.id || null,
        other: l.primary === 'haven' ? l.subordinate : (l.subordinate === 'haven' ? l.primary : (l.a === 'haven' ? l.b : l.a)),
        kind: l.kind || null, primary: l.primary || null, subordinate: l.subordinate || null,
        a: l.a || null, b: l.b || null,
        status: l.status || null, formedDay: (l.day != null ? l.day : null),
        age: day - (l.day || 0), trust: l.trust || 0,
        tributePerWeek: l.tributeKcalPerWeek || 0, arrears: l.arrears || 0,
        conquered: !!l.conquered, seasoned,
        mercyUntil: (l.mercyUntil != null ? l.mercyUntil : null),
      };
    });
  } catch (e) { snap.links = null; }
  try {
    const pg = G.progState ? G.progState() : {};
    snap.pg = { arc: pg.arc || null, tableWaiting: !!pg.tableWaiting,
      tableAnnounced: !!pg.tableAnnounced, tableDone: !!pg.tableDone };
  } catch (e) { snap.pg = null; }
  try {
    const seat = G.tableSeat ? G.tableSeat() : null;
    snap.seat = seat ? { seat: seat.seat } : null;
  } catch (e) { snap.seat = null; }
  try {
    const pv = G.tablePreview ? G.tablePreview() : null;
    snap.preview = pv ? { seat: pv.seat, ready: !!pv.ready, why: pv.why || '' } : null;
  } catch (e) { snap.preview = null; }
  return snap;
}

async function oneRun(seed, leg) {
  const { Game } = await loadGame({ seed, mode: 'competent-trustremind-' + leg, fullTelemetry: false });
  const says = [], voice = [], errors = [], calls = {};
  function linkSnap() {
    try {
      const day = gday(Game);
      return (Game.hierarchyState() || []).filter(l => l.status === 'active').map(l => {
        const other = l.primary === 'haven' ? l.subordinate : (l.subordinate === 'haven' ? l.primary : (l.a === 'haven' ? l.b : l.a));
        let name = other; try { name = Game._ovName(other); } catch (e) {}
        let seasoned = false; try { seasoned = !!Game._linkSeasoned(l, !!l.conquered, true); } catch (e) {}
        return { id: l.id || null, other, name, kind: l.kind || null,
          primary: l.primary || null, subordinate: l.subordinate || null,
          a: l.a || null, b: l.b || null, age: day - (l.day || 0),
          trust: l.trust || 0, conquered: !!l.conquered, seasoned,
          mercyUntil: (l.mercyUntil != null ? l.mercyUntil : null) };
      });
    } catch (e) { return null; }
  }
  let sayCount = 0;
  const origSay = Game.say;
  Game.say = function () {
    try {
      const a = arguments[0];
      if (typeof a === 'string') {
        sayCount++;
        if (/first court|iron court|the binding|founding council|charter|season|realm|polity|bows to|bond|trust|drifting|cooling|network|national|tribute|arrears|the table|take your seat|lesser seat|full seat/i.test(a) && says.length < 800)
          says.push({ day: gday(Game), line: a.slice(0, 600) });
        if (/trust that's short|three fires bow|bonds are young|drifting from ours|bond with .* cooling|gone cold|old and cold|seasoned/i.test(a))
          voice.push({ day: gday(Game), line: a.slice(0, 600), links: linkSnap() });
      }
    } catch (e) { errors.push('say: ' + String(e.message).slice(0, 80)); }
    return origSay.apply(this, arguments);
  };
  const WRAP = ['stageNationalBeat', 'answerNationalChoice', 'answerCounter', 'proposeLink', 'tendLink', 'proposeCovenant', 'proposeTrade', 'bidForPrimacy', 'raidVillage', 'answerAccord', 'answerGlobalChoice', 'tableTakeSeat'];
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
  await setupGame(Game);
  const daily = [];
  let lastDay = -1;
  const wrapped = Object.assign({}, competent, {
    daily: function (Gm, ctx) {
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
    seed, leg, arm: 'trustremind', anchorCommit: ANCHOR,
    flags: { trustremind: process.env.TRUSTREMIND != null ? process.env.TRUSTREMIND : null,
      trustvoice: process.env.TRUSTVOICE != null ? process.env.TRUSTVOICE : null,
      sitverb: '0', talk: '1', partystart: '1', tierstrike: '1', counterAnswer: '1', raiserSeat: null, answermail: null, courtAnswer: '1', courtShape: 'host',
      retend: process.env.RETEND != null ? process.env.RETEND : null,
      retend2: process.env.RETEND2 != null ? process.env.RETEND2 : null },
    days: result.days, gameDays: gday(Game), endReason: result.endReason,
    won: !!Game.won, over: !!Game.over, villageLost: !!Game.villageLost,
    maxWave: result.maxWaveUnlocked || 1,
    tableWaiting: !!(((st.scholar || {}).prog || {}).tableWaiting),
    tableDone: !!(((st.scholar || {}).prog || {}).tableDone),
    daily, calls, says, voice, sayCount, deaths, instrumentErrors: errors,
  };
}
if (require.main === module) {
  (async () => {
    for (const seed of SEEDS) {
      const t0 = Date.now();
      const out = await oneRun(seed, LEG);
      const f = path.join(outDir, 'trustremind-' + LEG + '-s' + seed + '.json');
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
