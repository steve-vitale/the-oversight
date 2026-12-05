// tributebar-driver-20261204.js — tribute-bar + national-road census
// (arm sim-tributebar-a, run fleshout-20261204T2315Z). Single leg:
// competent verbatim + talk, 150d. Daily census snapshot of every
// national-gate leg + record-only method wraps + tribute/national
// say bucket. Zero src/js. Refuses overwrite.
// Usage: DAYS=150 SEEDS=150411,... node scripts/tributebar-driver-20261204.js
'use strict';
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const REPO = process.env.REPO || path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { competent } = require(path.join(REPO, 'scripts', 'policies', 'competent'));

let SEEDS = [], DAYS = 150, ANCHOR = 'unknown', outDir = null;
function setFlags() {
  process.env.COMPETENT_TALK = '1';
  process.env.PARTYSTART = '1';
  process.env.TIERSTRIKE = '1';
  delete process.env.COUNTER_ANSWER;
  delete process.env.RAISER_SEAT;
  delete process.env.ANSWERMAIL_DRIVE;
}
if (require.main === module) {
  SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(s => parseInt(s.trim(), 10)) : []).filter(Number.isFinite);
  DAYS = parseInt(process.env.DAYS || '150', 10) || 150;
  if (!SEEDS.length) { console.error('TRIBUTEBAR STOP: SEEDS required.'); process.exit(2); }
  setFlags();
  try { ANCHOR = execSync('git rev-parse HEAD', { cwd: REPO }).toString().trim().slice(0, 12); } catch (e) {}
  outDir = path.join(REPO, 'evidence', '2026-12-04', 'perseed-tributebar-a');
  fs.mkdirSync(outDir, { recursive: true });
  for (const seed of SEEDS) {
    const f = path.join(outDir, 'tributebar-s' + seed + '.json');
    if (fs.existsSync(f)) { console.error('TRIBUTEBAR STOP: refusing overwrite ' + f); process.exit(3); }
  }
}
function gday(G) { try { return ((G.state || {}).scholar || {}).day || 0; } catch (e) { return 0; } }

function census(G) {
  const st = G.state || {}, day = gday(G);
  const snap = { day };
  try { snap.scaleRank = G.scaleRank(); } catch (e) { snap.scaleRank = null; }
  snap.networkLive = !!st.networkLive;
  snap.networkLiveDay = (st.networkLiveDay != null ? st.networkLiveDay : null);
  snap.nationalLive = !!st.nationalLive;
  snap.globalLive = !!st.globalLive;
  snap.scaleRefused = !!st.scaleRefused;
  snap.pendingNational = st.pendingNational ? { shape: st.pendingNational.shape || null, day: st.pendingNational.day, villages: (st.pendingNational.villages || []).length } : null;
  snap.pendingGlobal = !!st.pendingGlobal;
  snap.pendingCounter = !!st.pendingCounter;
  snap.pendingAccord = !!st.pendingAccord;
  try {
    snap.links = (G.hierarchyState() || []).map(l => {
      let seasoned = false;
      try { seasoned = !!G._linkSeasoned(l, !!l.conquered, true); } catch (e) {}
      return {
        other: l.primary === 'haven' ? l.subordinate : (l.subordinate === 'haven' ? l.primary : (l.a === 'haven' ? l.b : l.a)),
        kind: l.kind || null, primary: l.primary || null, subordinate: l.subordinate || null,
        status: l.status || null, age: day - (l.day || 0), trust: l.trust || 0,
        tributePerWeek: l.tributeKcalPerWeek || 0, arrears: l.arrears || 0,
        conquered: !!l.conquered, seasoned,
      };
    });
  } catch (e) { snap.links = null; }
  try { snap.foreignPolities = (G.foreignPolities() || []).map(p => ({ primary: p.primary, subs: (p.subs || []).length, day: p.day })); } catch (e) { snap.foreignPolities = null; }
  try { const p = G._havenPolity ? G._havenPolity() : null; snap.polity = p ? { shape: p.shape, size: p.size } : null; } catch (e) { snap.polity = null; }
  try { snap.standing = G.villageStandingTotal ? G.villageStandingTotal() : null; } catch (e) { snap.standing = null; }
  try { const L = G.villageLadder ? G.villageLadder() : null; snap.ladder = L ? { stage: L.stage, counted: L.counted != null ? L.counted : (L.total != null ? L.total : null) } : null; } catch (e) { snap.ladder = null; }
  try { const d = G.deedGateReady ? G.deedGateReady() : null; snap.deed = d ? { ok: !!d.ok, waves: !!d.waves, contests: !!d.contests, crises: !!d.crises, scale: !!d.scale, stageOk: !!d.stageOk, foodDeeds: !!d.foodDeeds, w: [d.w1, d.w2, d.w3, d.w4, d.w5], contestsN: d.contestsN, crisesN: d.crisesN, rank: d.rank } : null; } catch (e) { snap.deed = null; }
  try {
    snap.capstone = {};
    for (const k of ['military_tribute', 'trade_charter', 'feast_embassy']) {
      const c = G.ladderCapstoneReady ? G.ladderCapstoneReady(k) : null;
      snap.capstone[k] = c ? { ready: !!c.ready, reason: c.reason || null, veterans: c.veterans != null ? c.veterans : null, payable: c.payable != null ? c.payable : null } : null;
    }
  } catch (e) { snap.capstone = null; }
  try { snap.unlockedWave = G.unlockedWave ? G.unlockedWave() : null; } catch (e) { snap.unlockedWave = null; }
  try {
    const roster = ((st.village || {}).roster || []);
    snap.roster = roster.length;
    snap.living = roster.filter(vid => { if (vid === G.villagerId) return true; try { const p = G.getPerson(vid); return !!(p && !p.dead); } catch (e) { return false; } }).length;
  } catch (e) { snap.roster = null; snap.living = null; }
  try { snap.pantryKcal = Math.round(((st.village || {}).pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0)); } catch (e) { snap.pantryKcal = null; }
  return snap;
}

async function oneRun(seed) {
  const { Game } = await loadGame({ seed, mode: 'competent-tributebar', fullTelemetry: false });
  const says = [], errors = [], calls = {};
  let sayCount = 0;
  const origSay = Game.say;
  Game.say = function () {
    try {
      const a = arguments[0];
      if (typeof a === 'string') {
        sayCount++;
        if (/tribute|national|polity|realm|first court|iron court|binding|founding council|charter|season|arrears|bows to|network/i.test(a) && says.length < 400)
          says.push({ day: gday(Game), line: a.slice(0, 600) });
      }
    } catch (e) { errors.push('say: ' + String(e.message).slice(0, 80)); }
    return origSay.apply(this, arguments);
  };
  const WRAP = ['proposeLink', 'answerCounter', 'payTribute', 'tendLink', 'answerNationalChoice', 'answerAccord', 'answerGlobalChoice', 'bidForPrimacy', 'proposeCovenant', 'proposeTrade', 'raidVillage', 'stageLinkRaise', 'acceptLinkRaise', 'declineLinkRaise', 'stageNationalBeat'];
  for (const name of WRAP) {
    calls[name] = [];
    const orig = Game[name];
    if (typeof orig !== 'function') { errors.push(name + '-missing'); continue; }
    Game[name] = function () {
      let r, threw = null;
      try { r = orig.apply(Game, arguments); } catch (e) { threw = e; }
      try {
        calls[name].push({ day: gday(Game), args: Array.prototype.slice.call(arguments).map(x => (x && typeof x === 'object') ? (x.shape || x.asSubordinate != null ? JSON.stringify(x).slice(0, 120) : 'obj') : x),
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
    seed, arm: 'tributebar', anchorCommit: ANCHOR,
    flags: { talk: '1', partystart: '1', tierstrike: '1', counterAnswer: null, raiserSeat: null, answermail: null },
    days: result.days, gameDays: gday(Game), endReason: result.endReason,
    won: !!Game.won, over: !!Game.over, villageLost: !!Game.villageLost,
    maxWave: result.maxWaveUnlocked || 1,
    tableWaiting: !!st.tableWaiting, tableDone: !!((st.prog || {}).tableDone),
    daily, calls, says, sayCount, deaths, instrumentErrors: errors,
  };
}
if (require.main === module) {
  (async () => {
    for (const seed of SEEDS) {
      const t0 = Date.now();
      const out = await oneRun(seed);
      const f = path.join(outDir, 'tributebar-s' + seed + '.json');
      fs.writeFileSync(f, JSON.stringify(out, null, 2) + '\n');
      const last = out.daily[out.daily.length - 1] || {};
      console.log(JSON.stringify({ seed, days: out.days, end: out.endReason, won: out.won, maxWave: out.maxWave,
        rank: last.scaleRank, polity: last.polity, pendingNational: last.pendingNational,
        links: (last.links || []).length, seasoned: (last.links || []).filter(l => l.seasoned).length,
        propose: out.calls.proposeLink.length, answers: out.calls.answerNationalChoice.length,
        deaths: out.deaths.length, errors: out.instrumentErrors.length, ms: Date.now() - t0 }));
    }
  })().catch(e => { console.error(e.stack); process.exitCode = 1; });
}
module.exports = { census, setFlags };
