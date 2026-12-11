// journey-deepening-r342-20261211.js -- DEEPENING r342 clone of r336 verbatim except TAG/seeds 184251-184258 (see prereg evidence/2026-12-11/journey-deepening-r342-prereg.md). RUN_PROBE=0.
// journey-deepening-r299-20261128.js -- DEEPENING leg R299: Q1 BEARER-END
// CLOSE IN THE WILD (10th watch) + Q1b HOLDER-DEATH MOOT-CLOSE WILD
// VERIFICATION + Q2 GROWTH-LINE REGRESSION + Q3 WAVE-5 WALL (14th
// measure) + Q4 BOW WATCH (fixed instrument) (see prereg).
// Fork of the r293 driver with ONLY the seed band (FRESH 109801-109808),
// the run tag, the EVIDIR date, and the Arm B favor-end event sitting
// (answerFavorEnd + favorEndUrgentLedger — a daily sitting with a
// bearer-ended-urgent favor's holder, so Q1 can fire in the tail days
// 81–100 where the sampled convo days never reach). Everything else is
// the r293 driver VERBATIM, including the r287 picker's bearer-end
// cancel rule (press dlg:favor_cancel when the favor is bearer-ended
// urgent) and its urgency parameter, threaded from the sitting loop.
// Probe seed 109809 (NOT a panel seed) runs alongside; its JSON carries
// a -probe-seed infix. Usage:
//   POLICY=competent SEEDS=109801,109802,109803,109804,109805,109806,109807,109808 node scripts/journey-deepening-r299-20261128.js
// journey-deepening-r246-20261120.js -- DEEPENING leg R246: Q1 GROWTH-LINE
// COOLED CALL (fix + wild verification, single arm, competent + muster
// policy + march step, DAYCAP 100, fresh seeds 105031-105038).
// journey-deepening-r243-20261119.js -- DEEPENING leg R243: Q1 STAGED-
// DEPARTURE PROBE + F2 WILD CHECK (one src/js fix + driver probe).
// Fork of the r238 driver with ONLY the seed band (105011-105018, fresh
// by the full check in the r243 prereg), the run tag, the staged-departure
// probe (Q1), and the F2 spoken-have instrument. Everything else is the
// r238 driver VERBATIM. Probe seed 105019 (NOT a panel seed) runs
// alongside; its JSON carries a -probe-seed infix. Usage:
//   POLICY=competent SEEDS=105011,105012,105013,105014,105015,105016,105017,105018 node scripts/journey-deepening-r243-20261119.js
// journey-deepening-r238-20261118.js -- DEEPENING leg R238: Q1 F1 MARCH
// GAP, RE-JUDGED (driver-only fix, no src/js change). Fork of the r237
// driver with ONLY the seed band (104802-104809, fresh by the full check
// in the r238 prereg), the run tag, and the one r237-owed driver fix
// below. Everything else is the r237 driver VERBATIM.
//   F1 (march gap — ready muster strands when the titan leaves its
//   lair): musterPlay stands a muster down the first morning its titan
//   is absent from the world (blades > 0, not slain) via the real
//   G.titanStandDown('herald') verb (port of the r242 scale driver's
//   muster-step rule, herald-scoped) and logs a musterLog entry with
//   held 'stood-down'. A muster that never had blades is untouched; a
//   slain titan's muster is untouched (victory releases the committed).
//   The F2 dissolve-reset re-arms the per-muster flags the next
//   morning, so a later muster can call, council, and commit fresh.
// Q1 re-judges the march gap with the STRANDED-day bar (0 stranded
// days panel-wide; a stranded day = blades + absent on two consecutive
// musterPlay mornings). Q2 COALITION-REACH bar >= 6/8, reported with
// link/trust depth (r235 metric review). Q1-growth-line is a regression
// watch (r237 bars unchanged). Q3 people check, Q4 census +
// reachable/fun/winnable.
//   F1 (harness-order drain): musterPlay moves from the top of
//   policy.daily to the top of policy.upkeep — the harness calls upkeep
//   once per part BEFORE each doAction('wait'), so the policy's first act
//   of the day sees the same dawn pool the growth line named, instead of
//   the post-wait pool the r236 panel's one bad line was judged against.
//   A tbfight guard skips the decision (not the snapshot) when a fight is
//   active, carrying the growth forward one day.
//   F2 (stood-down muster): musterPlay tracks _musterHadBlades and resets
//   calledLinks/councilDone/committed when a muster that had blades is now
//   empty, so a new muster after a stand-down re-arms the commit. A muster
//   that never had blades (refused call) does NOT reset — refusals still
//   sound once per link-count change.
// Q1 re-judges the growth line with the r236 GO bars unchanged. Q2
// COALITION-REACH bar >= 6/8, reported with link/trust depth (r236 metric
// review). Q3 people check, Q4 census + reachable/fun/winnable.
// journey-deepening-r236-20261117.js -- DEEPENING leg R236: Q1 ONE-SHORT
// GROWTH LINE (BUILD + wild verification, single arm, competent + muster
// policy + march step, DAYCAP 100, fresh seeds 103901-103908). r235's
// binding wall is the 10-blade coalition bar, and its FUN verdict was
// PARTLY because a village one blade short sits for weeks "with no new
// information about what would close the one-blade gap": the call is the
// ONLY moment quotas are re-read, and the policy sounds it once per
// link-count change — so trust that grows between calls sits unharvested
// (r235's 103601: 6 allies + 3 Haven, exactly 9 blades for 27 straight
// days). This run LANDS the fix in src/js/titans.js — Game.titanMusterGrowth
// (pure, dawn-safe projection of what a re-sounded call would bring) +
// titanMusterGrowthLine (dawn voice, once per growth, naming the fire
// that warmed most) — proves it (scripts/test-titan-muster-growth-20261117.js),
// and verifies it in the wild: a say-wrap instrument counts the spoken
// growth line ("The fires have warmed since the call") per titan-day
// (growthHeard in the per-seed JSON), a daily growth watch
// (growthWatch) records the pure projection, and the analyzer joins
// line -> growth-call -> harvested blades. Q2 (outcome): COALITION-REACH
// (r235 metric review adopted bar >= 6/8 seeds reach 10 blades). Q3 is
// the people check (full transcripts). Q4 is census +
// reachable/fun/winnable. The run uses the r227 muster policy + the r236
// growth-listening amendment (driver-only: re-sound the call the day the
// growth line fires) + the r228 march step (driver-only), so a ready
// muster walks to the lair and the fight can engage.
// Fork of the r235 driver with ONLY the seed band (103901-103908, fresh by
// the full check in the r236 prereg), the run tag, and the r236
// instruments below: growthHeard + growthWatch in the per-seed JSON.
// No other picker/policy change. The r226 titanEnd snapshot + monsterWatch +
// muster-verb wraps + trickEnd snapshot + Q2 favorless-ask watch + Q3
// carried-wrinkle sweep + Q4 read-only carries + census + telemetry check
// vs the r192 8-seed baseline are all carried verbatim.
// The R189 Q1 favor-trace wrappers are carried verbatim (driver-side method
// wraps: convoBuildFavor / convoPlantSeed / convoFavorFollowup call-site
// logging + per-sitting favor ledger snapshots — zero src/js change, no
// behavior change). No picker change. Place frames are still scanned
// panel-wide from transcripts (summarizePlaceFrames + PLACE_FRAME_PATTERNS);
// the r184 expedition-ask picker fix is carried verbatim.
// The r130 pre-registered instrument is inherited verbatim (r130 prereg Q1/Q2/Q3):
//   - Driver picker change (prereg Amendment A1): pickChoiceInner gains
//     a favour-requirements rule — dlg:favor_requirements once per
//     sitting, before dlg:commit — so the Haven-door block line can fire
//     (r125 corpus: 0x without it). Harness-only; the game offers the
//     same menu either way.
//   - Q1/Q2/Q3 are panel-wide transcript scans in the analyzer
//     (summarizeFavorBlock + PLACE_FRAME_PATTERNS + summarizePlaceFrames
//     + summarizeAwayLineVariety + cistern scan).
//   - secretSittings: as r124 (first THEM line '"Can I tell you
//     something?', first menu, pick sequence, teach-pick count, want
//     final, answerTurn, answerKind, postAnswerPicks, postAnswerThem,
//     wantStart, secretMenu, confrontOnSecretMenu)
//     PLUS the r125 fields: answerLine (the THEM line on the answer
//     turn — the confession's own reply, NOT a post-answer line) and
//     teachLines (THEM lines on teach picks, so the analyzer can count
//     teach-frame repeats — exact-text dedupe cannot see them because
//     the plant name differs each time). Read-only recording; the
//     picker is unchanged from r122 (rotation promise/comfort/offer/
//     silence across secret sittings; confront is never picked in the
//     wild — the forced probe owns it).
//   - ladderSnaps: Game.villageLadder() (PURE READ, ladder.js) at days
//     14/20/30/40/50/60/70/80/90/100 + seed end. A throw is recorded
//     as {day, err}, never a crash. Read-only; leg 4 owns calibration.
//   - trustSnaps / trustDeaths: KEPT VERBATIM from r122 as regression
//     watches only (no new trust verdicts this run).
// Everything else is the r122 driver VERBATIM: LISTEN policy (the r118
// policy decision stands), CONVO_DAYS [45, 60, 80] (SURV-CONTROL-4
// lineage), the r114 fixes IN the base (re-proved as regression
// watches: langGate 0 'none', replay 0, menuFlip 0, safety goalLine
// capture > 0), the r118 listen-menu + indoor-goal-line fixes IN the
// base, the r122 post-secret follow-up fix IN the base, the r124
// want-after-secret fix IN the base, the r129 favour-variety hash fix IN
// the base (4-variant pools via convoFavorHash). Trick knowledge IS the
// question this run (Q1 pipeline) — r92 decomposed the ask classes, r218
// settled the linger-guard (stays ON); this panel reads the pipeline
// end-to-end on fresh seeds. Standing/scale two-rulers is NOT re-judged:
// r93 closed it. The knowledge economy is carried as context only. No
// threshold/cap/minting comparison across runs. The panel's base is the prereg base (local master 209704334).
//
// Usage: POLICY=competent SEEDS=104802,104803,104804,104805,104806,104807,104808,104809 node scripts/journey-deepening-r238-20261118.js
//   Single arm: current master (the refusal-once-a-day fix is already in).
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const SEEDS = (process.env.SEEDS ? process.env.SEEDS.split(',').map(s => parseInt(s, 10)) : [184251, 184252, 184253, 184254, 184255, 184256, 184257, 184258]);
// r243 Q1-PROBE: the dedicated probe seed runs alongside the panel (it is
// NOT a panel seed — its JSON carries a -probe-seed infix). Overridable;
// the probe fires only on this seed, once, at the first qualifying dawn.
const PROBE_SEED = (process.env.PROBE_SEED ? parseInt(process.env.PROBE_SEED, 10) : 184259);
const DAYCAP = parseInt(process.env.DAYCAP || '100', 10);
const PROBE_W3 = process.env.PROBE_W3 === '1';

const { mulberry32, loadGame, setupGame, runDays, driveFights, driveContests } = require('./sim-harness');
const BONDINST = require('./bond-initiation-instrument-20261105');
const { competent } = require('./policies/competent');
const { walkTo } = require('./policies/competent-nofallback'); // r232 MARCH: the competent hop-by-hop walk (travelTargets/travelTo, honest travel costs + encounter risk) — require, not a copy (r228 pattern)
const { belongseek } = require('./policies/belongseek');
const POLICY = process.env.POLICY === 'belongseek' ? 'belongseek' : 'competent';
const BASE = POLICY === 'belongseek' ? belongseek : competent;

// EVIDIR (r12): per-seed evidence goes to the goal hidden_files evidence dir,
// NOT the repo -- keeps the repo clean (AGENTS.md green-list discipline) and
// matches the coordinator's note layout. Relative path from the worktree root
// avoids hardcoding machine-specific absolutes.
const EVIDIR = process.env.EVIDIR || path.join(ROOT, '..', '..', 'goals', 'the-scattering-roguelite-survival-game', 'hidden_files', 'evidence', '2026-12-05');
// Q6 (r287): EVIDIR env override lets the seed-isolation wrapper run each
// seed in a fresh node process into its own evidence dir. Default unchanged.
// R107: the driver never created EVIDIR — the smoke run died ENOENT on the
// first write because 2026-11-07 did not exist yet (r105/r106 inherited a
// live dir). Create it; simulation behavior is untouched.
try { fs.mkdirSync(EVIDIR, { recursive: true }); } catch (e) {}
// R235: single arm — the refusal fix is already in master, so there is no
// A/B split. TAG is the run tag in filenames + run mode.
const TAG = 'r342';

// WRITE-RETRY (r184 Amendment A1 — host write flap): the host refuses file
// writes in bursts (EPERM, Operation not permitted), and the refusal phases
// have shrunk to seconds — a seed's 17 evidence writes cannot all land in
// one clear window (pilot: 16/16 transcripts + seed JSON all 0 bytes).
// Evidence writes retry until they land (bounded, 1s apart) so a refused
// write cannot silently zero a seed's output. Simulation logic is untouched
// — trajectories are identical to the unpatched driver; only write
// resilience changes. Returns true on a verified write, false after the
// retry budget is spent (the seed JSON site throws on false, preserving
// the driver's FATAL behavior; transcript sites keep today's tolerate-and-
// continue shape and the wrapper re-runs seeds with 0-byte transcripts).
function writeFileRetry(fp, data) {
  const text = String(data);
  const want = Buffer.byteLength(text);
  for (let i = 0; i < 30; i++) {
    try {
      fs.writeFileSync(fp, text);
      if (fs.statSync(fp).size === want) return true;
    } catch (e) {}
    try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1000); } catch (e2) {}
  }
  return false;
}

// ---- per-seed globals (reset per seed) ----
let capture = [];
let captureDays = []; // r212: parallel to capture — gday() at cap time (0 = unknown/pre-day-1)
let _currentSeed = null;
let _G = null;
let _ctx = null; // R114: the current seed's ctx (runConversation is top-level; runDays doesn't return ctx)
function cap(line) {
  if (line == null) return;
  const s = String(line);
  if (capture.length && capture[capture.length - 1] === s) return;
  capture.push(s);
  captureDays.push(gday());
}

// wave of a monster id
function waveOf(mid) {
  try {
    const d = (_G.data.monsters || []).find(m => m.id === mid);
    return (d && d.wave) || 1;
  } catch (e) { return 1; }
}
function monsterDisplay(mid) {
  try {
    const d = (_G.data.monsters || []).find(m => m.id === mid);
    return (d && (d.displayName || d.name)) || mid;
  } catch (e) { return mid; }
}
function vname(vid) { try { return _G.displayName(vid) || vid; } catch (e) { return vid; } }
function person(vid) { try { return _G.getPerson(vid) || {}; } catch (e) { return {}; } }
function gday() { try { return (_G.state && _G.state.scholar && _G.state.scholar.day) || 0; } catch (e) { return 0; } }
// R114 Q1-LANGGATE instrument (r114 prereg): comm level via the REAL
// Game.commLevel (r113's driver read the nonexistent Game.npcComm).
// Read-only state read; zero gameplay effect. 'unknown' when the API is
// absent (never 'none' by default — an unknown is not a verdict).
// Top-level: runConversation (top-level) records offers through it, and
// installLangGateDecisions (inside makePolicy) records decisions.
function commLevelOf(vid) {
  try { const c = _G.commLevel ? _G.commLevel(vid) : null; return (c && c.level) || 'unknown'; } catch (e) { return 'unknown'; }
}
// R116 Q1-LANGARC helpers (r116 prereg): the language-learning arc in
// read-only form. nativeLangOf = the villager's mother tongue;
// langExposureOf = scholar's absorbed words in that tongue (0..25+);
// scholarLangs = the scholar's earned languages (a language at 25
// exposure lands here at level 1 — comm 'none'->'partial').
// langArcSnapshot = per-language exposure + learned state, for convo-day
// snapshots (only languages with exposure > 0 are recorded).
function nativeLangOf(vid) {
  try { return (_G.npcNativeLang ? _G.npcNativeLang(vid) : null) || 'english'; } catch (e) { return 'english'; }
}
function langExposureOf(lang) {
  try { return _G.langExposure ? (_G.langExposure(lang) | 0) : 0; } catch (e) { return 0; }
}
function scholarLangs() {
  try { return Object.assign({}, ((_G.state && _G.state.scholar) || {}).languages || {}); } catch (e) { return {}; }
}
function langArcSnapshot() {
  const out = [];
  try {
    const ex = ((_G.state && _G.state.scholar) || {}).langExposure || {};
    const learned = scholarLangs();
    for (const lang of Object.keys(ex)) {
      if ((ex[lang] | 0) > 0) out.push({ lang, exposure: ex[lang] | 0, learned: (learned[lang] | 0) || 0 });
    }
  } catch (e) {}
  return out;
}
// R119 Q1-LADDER helper: villageLadder() is a PURE READ (ladder.js) —
// no writes, no beat. Takes G so the proof test can pass a rigged
// game; defaults to the module-global _G in the driver. A throw is
// recorded as {day, err}, never a crash. Shape kept flat so the
// analyzer can join it.
function ladderSnapOf(G) {
  const g = G || _G;
  const day = (g && g.state && g.state.scholar && g.state.scholar.day) || 0;
  try {
    if (!g || typeof g.villageLadder !== 'function') return { day, err: 'no-villageLadder' };
    const L = g.villageLadder() || {};
    return { day, stage: (L.stage == null ? null : L.stage), peakStage: (L.peakStage == null ? null : L.peakStage),
      counted: (L.counted == null ? null : L.counted), cap: (L.cap == null ? null : L.cap),
      tracks: L.tracks || null, countedTracks: L.countedTracks || null, capped: L.capped || null,
      shortfall: (L.shortfall == null ? null : L.shortfall),
      nextThreshold: (L.nextThreshold == null ? null : L.nextThreshold),
      detail: L.detail || null };
  } catch (e) { return { day, err: String(e && e.message) }; }
}
// R119 Q2-TRUST helper: one daily snapshot — scholar id + health, the
// trust map copy, fallen length + last fallen entry. Cheap (~10 keys);
// the analyzer diffs consecutive days for non-death-day movement and
// joins death days to the trustDeaths records.
function trustSnapOf(G) {
  const g = G || _G;
  const day = (g && g.state && g.state.scholar && g.state.scholar.day) || 0;
  try {
    const v = (g.state && g.state.village) || {};
    const s = (g.state && g.state.scholar) || {};
    const trust = {};
    try { for (const k of Object.keys(v.trust || {})) trust[k] = v.trust[k]; } catch (e) {}
    const fallen = v.fallen || [];
    const lastF = fallen.length ? fallen[fallen.length - 1] : null;
    return { day, scholar: g.villagerId || null,
      scholarHealth: (s.health == null ? null : s.health),
      trust, fallenN: fallen.length,
      lastFallen: lastF ? { day: lastF.day, villagerId: lastF.villagerId || null, name: lastF.name || null } : null };
  } catch (e) { return { day, err: String(e && e.message) }; }
}
// R120 Q1-SECRET helper (pure): a secret opener is the once-per-life
// high-trust confession line — the only line containing
// "Can I tell you something? (conversation.js secret hook). CONTAINS,
// not starts-with: voiceLine prepends a discourse lead-in ("I feel
// like — ", "Mm. ", "I think — ") before the confession, so the phrase
// sits mid-line (r122 proof-test debug: a starts-with check missed
// every forced confession). The voiceLine wraps it in straight double
// quotes.
function isSecretOpener(line) {
  if (!line || typeof line !== 'string') return false;
  return line.indexOf('Can I tell you something?') !== -1;
}
// R116 Q2-GOALJOIN helper: scan capture lines added since the last
// snapshot for GOAL_LINES strings; returns per-track counts for that day.
// Called at each goalSnap (convo days) so the join is per-day, not
// per-seed — the r114 counter was per-seed only, which could not tell
// whether a goal line fired on a day its track topped.
let _goalLineScanIdx = 0;
function scanGoalLines(day) {
  const counts = {};
  for (const g in GOAL_LINES) counts[g] = 0;
  let total = 0;
  try {
    for (let i = _goalLineScanIdx; i < capture.length; i++) {
      const line = String(capture[i] || '');
      for (const g in GOAL_LINES) {
        if (line.indexOf(GOAL_LINES[g]) !== -1) { counts[g]++; total++; break; }
      }
    }
  } catch (e) {}
  _goalLineScanIdx = capture.length;
  return { day, counts, total };
}
function waveNow() { try { return _G.unlockedWave ? _G.unlockedWave() : null; } catch (e) { return null; } }
function scaleNow() { try { return _G.scaleRank ? _G.scaleRank() : null; } catch (e) { return null; } }
function pantryKcal() {
  try {
    return ((_G.state.village || {}).pantry || [])
      .reduce((t, i) => t + (i.kcalEach || 0) * (i.units || i.count || 1), 0);
  } catch (e) { return 0; }
}
function waveEngaged(w) { try { return _G.waveEngaged ? _G.waveEngaged(w) : 0; } catch (e) { return 0; } }
function waveLedgerPoints(w) { try { return _G.waveLedgerPoints ? (_G.waveLedgerPoints(w) | 0) : 0; } catch (e) { return 0; } }

// knowledge-economy markers (r7): experiment beats, trader deepening, moots
const KNOW_MARKERS = {
  experiment: ['spends the afternoon with the'],
  traderDeep: ['knows it deep enough to teach'],
  moot: ["There's going to be a moot", ' convenes a moot', 'The village gathers', 'moot'],
};

// signature-mechanic markers for wave-3 monsters (r2 list)
const SIG_MARKERS = {
  spool: ['reel', 'RECORD', 'REPLAY', 'the tape'],
  terms_of_service: ['clause', 'fine print', '§0', 'termination'],
  redactor: ['REDACT', 'redact'],
  callback: ['funeral', 'goodbye', 'NOT '],
  buffering: ['afterimage', 'will step', '3 seconds'],
  ad_break: ['ad break', 'SKIP', 'sponsor'],
  chorus_line: ['downbeat', '4/4'],
  focus_group: ['LOVED', 'HATED', 'murmur'],
  gavel: ['trial', 'verdict', 'ACCUS', 'OBJECT'],
};

// ---- goInside (r2 fix): travelTo leaves the scholar outside the hall ----
function goInside() {
  try {
    const t = _G.playerTile ? _G.playerTile() : null;
    if (t && t.type === 'haven') {
      const s = _G.state.scholar;
      if (s && !s.insideHaven && !s.insideTent && _G.enterBuilding) _G.enterBuilding();
    }
  } catch (e) {}
}

// ---- leg extensions (from r2) ----
function gearUp(ctx) {
  try {
    if ((ctx._gearDay || 0) === gday()) return;
    ctx._gearDay = gday();
    const inv = _G.state.scholar.inventory || [];
    const defs = _G.data.items || [];
    const defOf = (it) => defs.find(d => d.id === (it.itemId || it.id));
    let best = -1, bestBonus = -999, bestSlot = 'melee';
    inv.forEach((it, i) => {
      const d = defOf(it); if (!d || d.class !== 'weapon') return;
      const w = d.weapon || {};
      const b = w.bonus || 0;
      if (b > bestBonus) { bestBonus = b; best = i; bestSlot = (w.range > 1 || /bow|sling/i.test(w.type || '')) ? 'ranged' : 'melee'; }
    });
    if (best >= 0) {
      const eq = _G.state.scholar.equipped || {};
      const cur = eq[bestSlot];
      const curId = cur && (cur.itemId || cur.id);
      const it = inv[best];
      const bestId = it.itemId || it.id;
      if (curId !== bestId) {
        try { _G.equip(best, bestSlot); ctx.geared = (ctx.geared || 0) + 1; } catch (e) {}
      }
    }
    try { _G.craft('fire_hardened_spear'); } catch (e) {}
    try {
      const worn = new Set(Object.values(_G.state.scholar.equipped || {}).map(e => e && (e.itemId || e.id)));
      for (let i = 0; i < inv.length; i++) {
        const d = defOf(inv[i]); if (!d || !d.armor) continue;
        const id = inv[i].itemId || inv[i].id;
        if (worn.has(id)) continue;
        try { _G.equip(i, 'armor'); ctx.armored = (ctx.armored || 0) + 1; break; } catch (e) {}
      }
    } catch (e) {}
  } catch (e) {}
}

function regionalPlay(ctx) {
  const allowPropose = POLICY !== 'belongseek'; // BELONG courtship owns proposing on its arm
  const day = gday();
  const reg = ctx.regionalLog;
  const note = (ev) => reg.push(Object.assign({ day }, ev));
  try {
    const st = _G.state;
    if (st.pendingCounter) {
      try { _G.answerCounter('accept'); note({ ev: 'counter', how: 'accept' }); } catch (e) { note({ ev: 'counter', how: 'accept', err: String(e && e.message) }); }
    }
    if (st.pendingAccord) {
      const cap0 = capture.length;
      try { _G.answerAccord('gift'); note({ ev: 'accord', how: 'gift', scale: scaleNow() }); } catch (e) { note({ ev: 'accord', how: 'gift', err: String(e && e.message) }); }
      note({ ev: 'accord-text', lines: capture.slice(cap0, cap0 + 6) });
    }
    if (st.pendingNational) {
      const shape = st.pendingNational.shape;
      const pick = { lead: 'feast', conquest: 'mercy', belong: 'swear', covenant: 'pact', trade: 'sign' }[shape] || 'feast';
      try { _G.answerNationalChoice(pick); note({ ev: 'national', shape, how: pick, scale: scaleNow() }); } catch (e) { note({ ev: 'national', shape, how: pick, err: String(e && e.message) }); }
    }
    if (st.pendingGlobal) {
      try { _G.answerGlobalChoice('feast'); note({ ev: 'global', how: 'feast', scale: scaleNow() }); } catch (e) { note({ ev: 'global', how: 'feast', err: String(e && e.message) }); }
    }
    if (st.pendingSwitchboard) {
      try {
        const cands = _G.switchboardCandidates ? _G.switchboardCandidates() : [];
        if (cands.length && _G.appointSwitchboard) { _G.appointSwitchboard(cands[0].id); note({ ev: 'switchboard', who: cands[0].id }); }
      } catch (e) { note({ ev: 'switchboard', err: String(e && e.message) }); }
    }
    let links = [];
    try { links = _G.hierarchyState() || []; } catch (e) {}
    for (const link of links) {
      if (!link || link.status !== 'active' || link.subordinate !== 'haven') continue;
      if (link.pendingDemand) {
        const rich = pantryKcal() > 12000;
        try { _G.answerDemand(link.id, rich); note({ ev: 'demand', link: link.id, how: rich ? 'honor' : 'refuse' }); }
        catch (e) { note({ ev: 'demand', link: link.id, err: String(e && e.message) }); }
      }
      const week = (_G._week ? _G._week() : 0);
      if (link.tributePaidWeek !== week && pantryKcal() > 15000) {
        try { const paid = _G.payTribute(link.id); note({ ev: 'tribute', link: link.id, paid }); }
        catch (e) { note({ ev: 'tribute', link: link.id, err: String(e && e.message) }); }
      }
    }
    if (allowPropose && day >= 25 && !st.pendingCounter && !st.pendingAccord && pantryKcal() > 12000) {
      const hasActive = links.some(l => l && l.status === 'active');
      if (!hasActive) {
        const ovs = (st.otherVillages || []).filter(v => v && v.id !== 'haven' && _G.knowsVillage(v) && !_G.linkWith(v.id));
        if (ovs.length) {
          const t = ovs[0];
          ctx._propCool = ctx._propCool || {};
          if ((ctx._propCool[t.id] || 0) + 7 <= day) {
            ctx._propCool[t.id] = day;
            try {
              const r = _G.proposeLink(t.id);
              note({ ev: 'propose', target: t.id, name: t.name, result: r == null ? 'declined' : (r === 'counter' ? 'counter' : 'linked') });
            } catch (e) { note({ ev: 'propose', target: t.id, err: String(e && e.message) }); }
          }
        }
      }
    }
  } catch (e) {}
}


// r92: classify one beast-trick ask from pre-ask state + result.
// taught  -> askAbout returned a taught id (counterTeachable was non-null).
// none-no-counter -> ask returned none AND no slain-unknown type carries a
//   counter definition, so no kill in this state could ever yield a trick.
// none-other -> ask returned none despite a countered slain-unknown type
//   existing (or teachableBefore non-null): a real bug if ever seen.
// repeat asks on an unchanged unteachable state are detected by the
// analyzer (same noCounter set on a later 5-day tick), not here.
function classifyBeastAsk(a) {
  if (a && a.taught) return 'taught';
  if (a && a.teachableBefore) return 'none-other';
  const unknowns = (a && a.slainUnknown) || [];
  const noCounter = (a && a.noCounter) || [];
  if (unknowns.length && noCounter.length >= unknowns.length) return 'none-no-counter';
  if (unknowns.length) return 'none-other';
  return 'none-other';
}

function knowledgePlay(ctx) {
  const day = gday();
  if ((ctx._btDay || 0) === day) return;
  ctx._btDay = day;
  if (day % 5 !== 0) return;
  try {
    const slain = _G.state.villageSlain || {};
    const known = _G.state.monsterCounters || {};
    const slainUnknown = Object.keys(slain).filter(t => (slain[t] || 0) >= 1 && !known[t]);
    if (!slainUnknown.length) return;
    const mdefs = _G.data.monsters || [];
    const noCounter = slainUnknown.filter(t => {
      const d = mdefs.find(m => m.id === t);
      return !(d && d.counter);
    });
    const roster = (_G.state.village.roster || []).filter(id => id !== _G.villagerId);
    const vid = roster.find(id => { try { return !_G.getPerson(id).dead; } catch (e) { return false; } });
    if (!vid) return;
    const teachableBefore = (typeof _G.counterTeachable === 'function') ? _G.counterTeachable() : null;
    const r = _G.askAbout(vid, 'beasttricks');
    ctx.beasttricksTaught = (ctx.beasttricksTaught || 0) + ((r && r.taught) ? 1 : 0);
    ctx.beasttricksAsked = (ctx.beasttricksAsked || 0) + 1;
    const entry = { day, trigger: slainUnknown[0], slainUnknown: slainUnknown.slice(),
      noCounter: noCounter.slice(), teachableBefore: teachableBefore || null,
      taught: (r && r.taught) || null, none: !!(r && r.none) };
    entry.cls = classifyBeastAsk(entry);
    (ctx.beastAsks = ctx.beastAsks || []).push(entry);
  } catch (e) {}
}

// ---- fight driver (r2 deepening version): record every fight with wave ----
function finalizeFight(ctx) {
  const rec = ctx._fr;
  ctx._fr = null;
  if (!rec) return;
  try {
    const f = rec.obj;
    rec.rounds = f.round;
    rec.result = f.result;
    rec.over = !!f.over;
    rec.endMonsterHp = (f.fighters || []).filter(x => x.kind === 'monster').reduce((t, m) => t + (m.hp || 0), 0);
    rec.dmgFrac = rec.hp0Total > 0 ? Math.max(0, 1 - rec.endMonsterHp / rec.hp0Total) : 0;
    rec.endHp = (f.fighters || []).map(x => ({ key: x.key, kind: x.kind, mid: x.monsterId || null, hp: Math.round(x.hp || 0), fled: !!x.fled }));
    rec.outcomeClass = classifyFightOutcome(rec);
    const slice = capture.slice(rec.capStart).join('\n');
    rec.dmgLines = (slice.match(/\(\d+ damage\)/g) || []).length;
    rec.lines = slice.split('\n').filter(l => /damage|STRIKE|strikes|hits|miss|dodge|flee/i.test(l)).slice(0, 40);
    rec.sigHits = {};
    for (const m of rec.monsters) {
      const marks = SIG_MARKERS[m.mid] || [];
      const hits = marks.filter(mk => slice.toLowerCase().indexOf(mk.toLowerCase()) >= 0);
      if (hits.length) rec.sigHits[m.mid] = hits;
    }
    // wave tally for the r3 question
    for (const m of rec.monsters) {
      const w = m.wave || 1;
      ctx.fightsByWave = ctx.fightsByWave || {};
      ctx.fightsByWave[w] = (ctx.fightsByWave[w] || 0) + 1;
    }
    // W3DUMP: lead-up context for wave-3 fights (how did it reach the player?)
    if (process.env.W3DUMP && rec.monsters.some(m => (m.wave || 1) === 3)) {
      try {
        const pre = capture.slice(Math.max(0, rec.capStart - 80), rec.capStart).join('\n');
        fs.writeFileSync(`/tmp/journey-deep-r5-w3leadup-${_currentSeed}-day${rec.day}.txt`, pre + '\n\n===== FIGHT START =====\n' + capture.slice(rec.capStart, rec.capStart + 60).join('\n'));
      } catch (e) {}
    }
    // W3FULL: full fight text for wave-3 fights (r4 signature-mechanics honesty audit)
    // ALLFIGHTS=1: dump every fight (r4 stall investigation)
    if ((process.env.W3FULL && rec.monsters.some(m => (m.wave || 1) === 3)) || process.env.ALLFIGHTS) {
      try {
        const mids = rec.monsters.map(m => m.mid).join('-');
        let txt = capture.slice(rec.capStart).join('\n');
        if (txt.length > 500 * 1024) txt = txt.slice(0, 500 * 1024) + '\n[TRUNCATED at 500KB]';
        fs.writeFileSync(`/tmp/journey-deep-r5-fight-${_currentSeed}-day${rec.day}-${mids}.txt`, txt);
      } catch (e) {}
    }
    ctx.fightsLog.push(rec);
  } catch (e) {
    ctx.fightsLog.push({ id: rec.id, err: String(e && e.message), monsters: rec.monsters });
  }
}

// ---- r92: wild-fight outcome classification (pure derivation, proof-tested) ----
// endHp entries carry {key, kind, mid, hp, fled}. Classes:
//   kill: every monster at 0 HP (player/allies alive or not — the beast died).
//   player-died: leader 'p' at 0 HP with monsters still standing.
//   player-fled: leader fled and monsters alive.
//   monster-fled: a monster fled while the leader stands.
//   ended-alive: fight over, leader alive, monsters alive (round cap/disengage).
//   unresolved: fight not over at record time (standoff / hands-off).
function classifyFightOutcome(rec) {
  const ends = (rec && rec.endHp) || [];
  const mons = ends.filter(x => x.kind === 'monster');
  const leader = ends.find(x => x.key === 'p');
  const mAlive = mons.filter(m => (m.hp || 0) > 0);
  const mFled = mons.filter(m => !!m.fled);
  if (mons.length && mAlive.length === 0) return 'kill';
  if (leader && (leader.hp || 0) <= 0) return 'player-died';
  if (leader && leader.fled) return 'player-fled';
  if (mFled.length) return 'monster-fled';
  if (rec && rec.over) return 'ended-alive';
  return 'unresolved';
}

// ---- flee driver (extracted module-level for testability, r16) ----
// R16 CONSUMED-PUSH FIX: tbBarrierExit returns TRUE for pushes that are
// CONSUMED without exiting the fight (sealed barrier holds, world map edge,
// stasis field) — game.js is honest about each ("the barrier holds", "The
// known world ends here"). The old inline version counted every truthy
// return as a flee and re-pushed every turn — seed 8904: 4,580,593 "flees"
// in one fight, nothing ever exited. A real player reads the message and
// fights it out. Only count a flee when the push actually exits (fight over
// or map tile changed); on a consumed push, mark the fight unfleeable so the
// policy fights it out instead of hammering the barrier.
function deepeningFlee(G, ctx, f, p, endTurn) {
  try {
    const px = p.mx != null ? p.mx : 4, py = p.my != null ? p.my : 4;
    const gmax = (() => { try { return G.tbGridMax ? G.tbGridMax() : 8; } catch (e) { return 8; } })();
    const dirs = [];
    if (px === 0) dirs.push([-1, 0]);
    if (px === gmax) dirs.push([1, 0]);
    if (py === 0) dirs.push([0, -1]);
    if (py === gmax) dirs.push([0, 1]);
    if (G.tbBarrierExit && ctx._fleeBlockedFor !== f.id) {
      const mapBefore = (() => { try { return G.map.px + ',' + G.map.py; } catch (e) { return '?'; } })();
      let pushed = false;
      for (const [dx, dy] of dirs) {
        try {
          if (G.tbBarrierExit(dx, dy)) { pushed = true; break; }
        } catch (e) {}
      }
      if (pushed) {
        let exited = false;
        try { exited = !!f.over || (G.map.px + ',' + G.map.py) !== mapBefore; } catch (e) {}
        if (exited) { ctx.fled = (ctx.fled || 0) + 1; endTurn(); return true; }
        // Consumed push: barrier held / world ends / stasis — fight it out.
        ctx.fleeBlocked = (ctx.fleeBlocked || 0) + 1;
        ctx._fleeBlockedFor = f.id;
        if ((ctx.fleeBlocked || 0) <= 3) {
          try {
            (ctx.notes || (ctx.notes = [])).push(
              `consumed-push: fight ${f.id} — barrier exit consumed without exit; fighting it out`);
          } catch (e2) {}
        }
        endTurn();
        return true;
      }
    }
    // Not on a pushable edge (or all pushes blocked): take ONE step
    // toward the nearest corner along the current edge — the push
    // comes when a pushable edge is reached. (Single step: moveLeft
    // is ~3, a full-edge jump fails path-cost.)
    // R5 SMARTER FLEE (harness-only tooling fix, journey deepening r5):
    // the r4 harness retried one blocked tile 20k times (player at
    // (4,1), flee target (4,0), findPath null — "No path there"; the
    // hummice couldn't path either). A real player tries another
    // direction instead of hammering the blocked tile. Remember the
    // last target: if it failed to move the player, rotate through
    // the other 7 adjacent tiles (path-checked); if none path, pass
    // the turn (endTurn below) instead of retrying — the stall was
    // the RETRY, not the pass.
    try {
      let sx = px, sy = py;
      if (py === 0 || py === gmax) sx = px <= 4 ? Math.max(0, px - 1) : Math.min(gmax, px + 1);
      else sy = py <= 4 ? Math.max(0, py - 1) : Math.min(gmax, py + 1);
      if (sx === px && sy === py) sx = px <= 4 ? 0 : gmax;
      const lastT = ctx._fleeT, lastPx = ctx._fleePx, lastPy = ctx._fleePy;
      const stuck = lastT === (sx + ',' + sy) && lastPx === px && lastPy === py;
      const tryStep = (tx, ty) => {
        try {
          if (tx < 0 || tx > gmax || ty < 0 || ty > gmax) return false;
          let path = null;
          try { path = G.findPath ? G.findPath(px, py, tx, ty) : [1]; } catch (e2) { path = null; }
          if (!path) return false;
          const before = p.mx + ',' + p.my;
          G.tbPlayerMove(tx, ty);
          return (p.mx + ',' + p.my) !== before;
        } catch (e2) { return false; }
      };
      let moved = false;
      if (!stuck) moved = tryStep(sx, sy);
      if (!moved) {
        for (let dx = -1; dx <= 1 && !moved; dx++) for (let dy = -1; dy <= 1 && !moved; dy++) {
          if (!dx && !dy) continue;
          if (dx === sx - px && dy === sy - py) continue; // primary already tried
          moved = tryStep(px + dx, py + dy);
        }
        if (!moved) ctx.fleeBoxed = (ctx.fleeBoxed || 0) + 1;
      }
      ctx._fleeT = sx + ',' + sy; ctx._fleePx = p.mx; ctx._fleePy = p.my;
    } catch (e) {}
  } catch (e) {}
  endTurn();
  return true;
}

// ---- policy: competent base + deepening leg extensions + r3 instrumentation ----
function makePolicy() {
  const policy = Object.create(BASE);
  policy.id = 'journey-deepening-' + TAG + '-' + POLICY;
  policy.setup = function (G, ctx) {
    BASE.setup(G, ctx);
    policy._ctx = ctx; // runDays doesn't return ctx; stash it here
    ctx._probeSeed = (_currentSeed === PROBE_SEED); // r243 Q1-PROBE: only the dedicated probe seed stages a departure
    _ctx = ctx; // R114: runConversation (top-level) records langGateOffers into this
    ctx.fightsLog = [];
    ctx.regionalLog = [];
    ctx.waveLog = [];
    ctx.deedLog = [];
    ctx._fr = null;
    ctx.lastWave = null;
    ctx.lastDeeds = {};
    ctx.convoFiles = [];
    // R95 inviter-seeking + revisit instruments (harness-only state)
    ctx.revisitVid = null;      // most recent inviter vid, or null
    ctx.inviterHistory = [];    // {day, vid, mode} per betrayal sitting
    ctx.sittingLog = [];        // {day, vid, betrayal, revisit, file} per sitting
    ctx.revisitAttempts = [];   // {day, vid, status:'blocked'} when target un-talkable
    ctx.goalSnaps = [];         // r103: per convo-day villager-goal snapshots
    // R116 Q1-LANGARC + Q2-GOALJOIN instruments (harness-only state).
    ctx.langArcSittings = [];  // per nonverbal 'none' sitting: day, vid, lang, exposure/comm before/after, picks
    ctx.langArcDays = [];      // per convo day: exposure snapshot per language with exposure > 0
    ctx.talkedSittings = [];   // per runConversation sitting: {day, vid, q1Request} (r114 metric-review proposal)
    ctx.goalLineDays = [];     // per convo day: GOAL_LINES hits in new capture lines since last snapshot
    // R119 Q1-LADDER + Q2-TRUST instruments (harness-only state).
    ctx.ladderSnaps = [];   // per snap day: villageLadder() read (pure read)
    ctx.trustSnaps = [];    // per game day: scholar id/health + trust map copy + fallen length
    ctx.trustDeaths = [];   // per playerDeath: day, cause, old/new bearer, per-member trust deltas (via DEATHS)
    // r227 Q1-TITAN-MUSTER instruments (harness-only state).
    ctx.monsterWatch = [];   // per game day: live world-monster census (r223 fork, pure reads)
    // R120 Q1-SECRET instruments (harness-only state).
    ctx.secretSittings = []; // per secret-opener sitting: day, vid, secretLine, firstMenu, picks, teachPicks, wantFinal, answerTurn, answerKind, answerLine, teachLines, postAnswerPicks, postAnswerThem (r122 Q2, r124 wantStart/secretMenu/confrontOnSecretMenu, r184 answerLine/teachLines)
    ctx.probed = false;
    ctx.fightsByWave = {};
    ctx.contestCalls = 0;
    ctx.contestStuck = 0;
    // R87 SHIP-ITEM instruments (harness-only wraps/reads; zero gameplay effect)
    ctx.shipFights = [];     // {day, mid, wave, fleeKind, outcome, committedLines} per fieldFight call
    ctx.shipLoot = [];       // {day, mid, wave, baseTier, rewardSource, apex, grantedId, grantedTier} per rollAlienLoot call
    ctx.shipAmmo = [];       // {day, made} per villagerAmmoCraftDay call with made > 0
    ctx.shipAmmoCalls = 0;   // villagerAmmoCraftDay calls (opportunity denominator)
    ctx.shipLessons = [];    // {day, teacher, learner, skill, ok} per teachSkill call
    ctx.shipApplicants = []; // {day, id, dead} per genApplicant call
    ctx.shipArrivals = [];   // {day, newIds, deadNew} per arrivalTick call
    ctx.shipDeadChecks = []; // {day, rosterN, deadN, deadInNpcIds} at deed checkpoints + seed end
    ctx.shipAmmoOpp = [];    // {day, opps:[{vid, weapon, ammo, carried}]} days with a home archer short of ammo
    ctx.shipAmmoOppScans = 0;
    ctx.shipWrapErrors = []; // wrap failures (never silent)
    // R89 MEAT-CHAIN instruments (harness-only wraps/reads; zero gameplay effect)
    ctx.meatKills = [];    // {day, mid, kcal} per monsterMeatEntry call (carcass exists)
    ctx.meatReveals = [];  // {day, mid, how} per markMonsterFoodSafe call
    ctx.meatTests = [];    // {day, mid, before, after} per villagerExperimentBeat codex diff
    ctx.meatDinners = [];  // {day, plantId, foodState, cooked} per trackMealExposure meat draw
    ctx.meatCensuses = []; // meatCensus() at deed checkpoints + seed end
    ctx.meatWrapErrors = [];
    try {
      const _mme = G.monsterMeatEntry;
      if (typeof _mme === 'function') G.monsterMeatEntry = function (mdef) {
        const r = _mme.apply(this, arguments);
        try { if (r) ctx.meatKills.push({ day: gday(), mid: (mdef && mdef.id) || '?', kcal: r.hiddenKcal || 0 }); } catch (e2) {}
        return r;
      };
    } catch (e) { ctx.meatWrapErrors.push('meatEntry:' + String(e && e.message)); }
    try {
      const _mmfs = G.markMonsterFoodSafe;
      if (typeof _mmfs === 'function') G.markMonsterFoodSafe = function (mid, how) {
        const r = _mmfs.apply(this, arguments);
        try { ctx.meatReveals.push({ day: gday(), mid: String(mid), how: how || '?' }); } catch (e2) {}
        return r;
      };
    } catch (e) { ctx.meatWrapErrors.push('meatReveal:' + String(e && e.message)); }
    try {
      const _veb = G.villagerExperimentBeat;
      if (typeof _veb === 'function') G.villagerExperimentBeat = function (present) {
        const snap = () => { const o = {}; try { for (const [k, v] of Object.entries((G.state.codex || {}).monsters || {})) o[k] = { fs: !!v.foodSafe, ft: v.foodTested || null, by: v.foodTestedBy || null }; } catch (e2) {} return o; };
        const before = snap();
        const r = _veb.apply(this, arguments);
        try {
          const after = snap();
          for (const k of Object.keys(after)) {
            const b = before[k] || {}, a = after[k];
            if (b.fs !== a.fs || b.ft !== a.ft) ctx.meatTests.push({ day: gday(), mid: k, before: b, after: a });
          }
        } catch (e2) { ctx.meatWrapErrors.push('meatTest:' + String(e2 && e2.message)); }
        return r;
      };
    } catch (e) { ctx.meatWrapErrors.push('meatBeat:' + String(e && e.message)); }
    try {
      const _tme = G.trackMealExposure;
      if (typeof _tme === 'function') G.trackMealExposure = function (exposure, item, cooked) {
        const r = _tme.apply(this, arguments);
        try {
          if (item && String(item.plantId || '').indexOf('meat_') === 0) {
            const mid = String(item.plantId).slice(5);
            if (G.monsterMeatGated && G.monsterMeatGated(mid))
              ctx.meatDinners.push({ day: gday(), plantId: item.plantId, foodState: item.foodState || '?', cooked: !!cooked });
          }
        } catch (e2) {}
        return r;
      };
    } catch (e) { ctx.meatWrapErrors.push('meatDinner:' + String(e && e.message)); }

    ctx._wasExiled = false;
    ctx.exileLog = [];
    // R7 KNOWLEDGE TELEMETRY (harness-only wraps; zero gameplay effect)
    ctx.counterEvents = [];      // {day, mid, via} — every discoverMonsterCounter
    ctx.combineFires = [];       // {day, pid} — every combineKnowledge call
    ctx.teachableDays = [];      // days when counterTeachable() was non-null
    ctx.traderDeepSnaps = [];    // traderDeep snapshot diffs at deed checkpoints
    try {
      const _dmc = G.discoverMonsterCounter;
      G.discoverMonsterCounter = function (mid, via) {
        const r = _dmc.apply(this, arguments);
        try { ctx.counterEvents.push({ day: gday(), mid, via: via || '?' }); } catch (e) {}
        return r;
      };
    } catch (e) {}
    try {
      const _ck = G.combineKnowledge;
      G.combineKnowledge = function (pid) {
        try { ctx.combineFires.push({ day: gday(), pid: String(pid) }); } catch (e2) {}
        return _ck.apply(this, arguments);
      };
    } catch (e) {}
    // R40 ARMOR instruments (harness-only wraps; zero gameplay effect)
    ctx.armorAbsorbs = [];   // {day, line, absorbed} — field-fight gear absorbs
    ctx.tierLog = [];        // {day, tier} — haven tier-ups
    ctx.raidLog = [];        // {day, palisade} — haven raids fired
    ctx.pillageLog = [];     // {day, take, got} — raid pillage outcomes
    ctx.shawlAvoids = [];    // {day, vid, scene} — worn-avoidance (Phase Shawl) triggers
    ctx.armorSnaps = [];     // armorCensus() at deed checkpoints + seed end
    ctx.readinessSnaps = []; // waveCombatReadiness(4) snapshots
    try {
      const _ff = G.fieldFight;
      if (typeof _ff === 'function') {
        G.fieldFight = function () {
          const rec = _ff.apply(this, arguments);
          try {
            for (const ln of ((rec && rec.log) || [])) {
              const m = String(ln).match(/'s gear absorbs (\d+)/);
              if (m) ctx.armorAbsorbs.push({ day: gday(), absorbed: parseInt(m[1], 10), line: String(ln).slice(0, 120) });
            }
          } catch (e2) { ctx.shipWrapErrors.push('armorAbsorb:' + String(e2 && e2.message)); }
          // R87 SH1: commitment outcome per fieldFight call (mdef = arguments[1]).
          // The engine labels many designed WINS as mFlee (trick dismissals,
          // stare-down, peacemaker, judges' calls) — only contact/drive-off/
          // round-cap flight on a non-flee kind violates the commitment rule.
          // Classify every mFlee from the record + its log lines.
          try {
            const mdef = arguments[1] || {};
            const logLines = (rec && rec.log) || [];
            const committed = logLines.filter(l => String(l).indexOf('(Committed)') >= 0).length;
            const lure = logLines.filter(l => String(l).indexOf('CANNOT resist') >= 0).length;
            let fleeClass = null;
            if ((rec && rec.outcome) === 'mFlee') {
              const txt = logLines.join('\n');
              if (rec.staredDown) fleeClass = 'stare';
              else if (rec.peaceful) fleeClass = 'peace';
              else if (rec.judges) fleeClass = 'judges';
              else if (lure > 0) fleeClass = 'lure';
              else if (txt.indexOf('breaks away all the same') >= 0 || txt.indexOf('broke before it ever closed') >= 0) fleeClass = 'contact';
              else if (txt.indexOf('turns and runs') >= 0) fleeClass = 'driveoff';
              else if (txt.indexOf('the worse-off side disengages') >= 0) fleeClass = 'roundcap';
              else if (txt.indexOf('Starved out') >= 0 || txt.indexOf('Bored out') >= 0 || txt.indexOf('drifts off') >= 0 || txt.indexOf('DISMISSED') >= 0 || txt.indexOf('folds itself away') >= 0 || txt.indexOf('VOMITS out of the fight') >= 0 || txt.indexOf('closes the book kindly') >= 0) fleeClass = 'trick';
              else fleeClass = 'other';
            }
            const lastLine = logLines.length ? String(logLines[logLines.length - 1]).slice(0, 160) : null;
            ctx.shipFights.push({ day: gday(), mid: mdef.id || '?', wave: mdef.wave || 1, fleeKind: !!mdef.flee, outcome: (rec && rec.outcome) || null, committedLines: committed, lureLines: lure, fleeClass: fleeClass, lastLine: lastLine });
          } catch (e2) { ctx.shipWrapErrors.push('shipFight:' + String(e2 && e2.message)); }
          return rec;
        };
      }
    } catch (e) {}
    try {
      const _htu = G.havenTierUp;
      if (typeof _htu === 'function') {
        G.havenTierUp = function () {
          const r = _htu.apply(this, arguments);
          try { ctx.tierLog.push({ day: gday(), tier: G.havenTier ? G.havenTier() : null }); } catch (e2) {}
          return r;
        };
      }
    } catch (e) {}
    try {
      const _hrt = G.havenRaidTick;
      if (typeof _hrt === 'function') {
        G.havenRaidTick = function () {
          let pal = null;
          try { pal = G.havenTier ? G.havenTier() >= 2 : null; } catch (e2) {}
          const r = _hrt.apply(this, arguments);
          try { if (r) ctx.raidLog.push({ day: gday(), palisade: pal }); } catch (e2) {}
          return r;
        };
      }
    } catch (e) {}
    try {
      const _rp = G.raidPillage;
      if (typeof _rp === 'function') {
        G.raidPillage = function (v, take) {
          const got = _rp.apply(this, arguments);
          try { ctx.pillageLog.push({ day: gday(), take: take, got: Math.round(got) }); } catch (e2) {}
          return got;
        };
      }
    } catch (e) {}
    try {
      const _wd = G.wornDamage;
      if (typeof _wd === 'function') {
        G.wornDamage = function (vid, damage, opts) {
          const r = _wd.apply(this, arguments);
          try { if (damage > 0 && r === 0) ctx.shawlAvoids.push({ day: gday(), vid: String(vid), scene: (opts && opts.scene) || '?' }); } catch (e2) {}
          return r;
        };
      }
    } catch (e) {}
    // R87 SHIP-ITEM wraps (harness-only; zero gameplay effect; failures recorded)
    try {
      const _ral = G.rollAlienLoot;
      if (typeof _ral === 'function') {
        G.rollAlienLoot = function (mdef, fighter) {
          const granted = _ral.apply(this, arguments);
          try {
            let gt = null;
            try { const d = (this.data.items || []).find(i => i.id === granted); gt = d ? (d.lootTier || d.tier || null) : null; } catch (e3) { gt = null; }
            ctx.shipLoot.push({ day: gday(), mid: (mdef && mdef.id) || '?', wave: (mdef && mdef.wave) || 1, baseTier: (mdef && mdef.loot && mdef.loot.tier) || null, rewardSource: !!((mdef && mdef.loot) || {}).rewardSource, apex: !!((mdef || {}).apex), veteran: !!((fighter || {}).veteranVariant || (fighter || {}).veteran), tier4Chance: (mdef && mdef.loot && mdef.loot.tier4Chance) || 0, grantedId: granted || null, grantedTier: gt });
          } catch (e2) { ctx.shipWrapErrors.push('rollAlienLoot:' + String(e2 && e2.message)); }
          return granted;
        };
      }
    } catch (e) { ctx.shipWrapErrors.push('rollAlienLoot-wrap:' + String(e && e.message)); }
    try {
      const _vac = G.villagerAmmoCraftDay;
      if (typeof _vac === 'function') {
        G.villagerAmmoCraftDay = function () {
          const made = _vac.apply(this, arguments);
          try { ctx.shipAmmoCalls++; if (made > 0) ctx.shipAmmo.push({ day: gday(), made: made }); } catch (e2) { ctx.shipWrapErrors.push('ammoCraft:' + String(e2 && e2.message)); }
          return made;
        };
      }
    } catch (e) { ctx.shipWrapErrors.push('ammoCraft-wrap:' + String(e && e.message)); }
    try {
      const _ts = G.teachSkill;
      if (typeof _ts === 'function') {
        G.teachSkill = function (teacher, learner, skillId, opts) {
          const ok = _ts.apply(this, arguments);
          try { ctx.shipLessons.push({ day: gday(), teacher: String(teacher), learner: String(learner), skill: String(skillId), ok: !!ok }); } catch (e2) { ctx.shipWrapErrors.push('teachSkill:' + String(e2 && e2.message)); }
          return ok;
        };
      }
    } catch (e) { ctx.shipWrapErrors.push('teachSkill-wrap:' + String(e && e.message)); }
    try {
      const _ga = G.genApplicant;
      if (typeof _ga === 'function') {
        G.genApplicant = function () {
          const app = _ga.apply(this, arguments);
          try {
            const id = (app && (app.id || app.villagerId)) || '?';
            let dead = false;
            try { dead = (typeof _G.deadMarked === 'function') ? !!_G.deadMarked(id) : !!person(id).dead; } catch (e2) { dead = false; }
            ctx.shipApplicants.push({ day: gday(), id: String(id), dead: dead });
          } catch (e2) { ctx.shipWrapErrors.push('genApplicant:' + String(e2 && e2.message)); }
          return app;
        };
      }
    } catch (e) { ctx.shipWrapErrors.push('genApplicant-wrap:' + String(e && e.message)); }
    try {
      const _at = G.arrivalTick;
      if (typeof _at === 'function') {
        G.arrivalTick = function () {
          let before = [];
          try { before = ((_G.state.village || {}).roster || []).slice(); } catch (e2) { before = []; }
          const r = _at.apply(this, arguments);
          try {
            const after = ((_G.state.village || {}).roster || []).slice();
            const newIds = after.filter(id => before.indexOf(id) < 0);
            const deadNew = newIds.filter(id => { try { return !!person(id).dead; } catch (e3) { return false; } });
            if (newIds.length) ctx.shipArrivals.push({ day: gday(), newIds: newIds.map(String), deadNew: deadNew.map(String) });
          } catch (e2) { ctx.shipWrapErrors.push('arrivalTick:' + String(e2 && e2.message)); }
          return r;
        };
      }
    } catch (e) { ctx.shipWrapErrors.push('arrivalTick-wrap:' + String(e && e.message)); }
    // R110 BOND-TELEMETRY (r110 primary): the bond-initiation build's own
    // instrument — call-through wraps, RNG-neutral; the module itself is
    // merged game code, the instrument only observes it. Installed here
    // (after setupGame, same relative order as the bond driver's oneRun).
    try { ctx.bondInst = BONDINST.install(G); } catch (e) { ctx.shipWrapErrors.push('bondInst:' + String(e && e.message)); }
    try { installLangGateDecisions(G, ctx); } catch (e) { ctx.shipWrapErrors.push('langGate:' + String(e && e.message)); }
    try { installLangGrantEvents(G, ctx); } catch (e) { ctx.shipWrapErrors.push('langGrants:' + String(e && e.message)); }
  };
  policy.upkeep = function (G, ctx) {
    // r237 F1 (harness-order drain): musterPlay runs FIRST here, before
    // goInside and before the part's wait — the harness calls upkeep once
    // per part BEFORE each doAction('wait'), so the first upkeep of the
    // day sees the same dawn pool the growth line named. In r236 it ran
    // at the top of policy.daily, AFTER all three waits, and the pool had
    // already drained (the panel's one bad line). musterPlay is
    // day-guarded internally, so the 2nd/3rd upkeep calls are no-ops.
    try { musterPlay(_G, ctx); } catch (e) { ctx.shipWrapErrors.push('musterPlayCall:' + String(e && e.message)); }
    goInside();
    BASE.upkeep(G, ctx);
  };
  // R113 Q1 REQUEST-TELEMETRY (r113 prereg): the staged maps read live
  // each day — which villager holds a live bond/link talk request, since
  // when, of which kind, and whether the opener was delivered. Read-only
  // state reads; zero gameplay effect. Joined at analysis time with the
  // bond instrument's convoEvents (talkTo targets per day) and
  // bondTeleEvents (staged/decided), so every staged scholar-targeted
  // request gets: staged day, holder, kind, talkable, talked-while-live,
  // decided or expired.
  function talkReqSnap(ctx) {
    try {
      const v = (_G.state && _G.state.village) || {};
      const br = v.bondRequests || {};
      const lr = v.linkRaises || {};
      const tr = v.talkRequests || {};
      const bond = Object.keys(br).map(vid => ({ vid: String(vid), day: (br[vid] && br[vid].day) ?? null, kind: (br[vid] && br[vid].kind) || 'bond' }));
      const link = Object.keys(lr).map(vid => ({ vid: String(vid), day: (lr[vid] && lr[vid].day) ?? null, village: (lr[vid] && lr[vid].villageId) || (lr[vid] && lr[vid].village) || null }));
      const talk = Object.keys(tr).map(vid => ({ vid: String(vid), day: (tr[vid] && tr[vid].day) ?? null,
        bondProposal: !!((tr[vid] || {}).bondProposal), linkRaise: !!((tr[vid] || {}).linkRaise),
        delivered: !!((tr[vid] || {}).delivered) }));
      (ctx.talkReqSnaps = ctx.talkReqSnaps || []).push({ day: gday(), bond, link, talk });
    } catch (e) { ctx.shipWrapErrors.push('talkReqSnap:' + String(e && e.message)); }
  }
  // R114 Q1-LANGGATE: wrap the four scholar-decision fns AFTER the bond
  // instrument install (this wrapper is outermost: instrument wraps the
  // original, we wrap the instrument's wrapper). Records commLevel at
  // decision time (commLevelOf is top-level, next to gday). Installed in
  // runSeed next to BONDINST.install.
  function installLangGateDecisions(G, ctx) {
    ['acceptBondProposal', 'declineBondProposal', 'acceptLinkRaise', 'declineLinkRaise'].forEach(function (fnName) {
      if (typeof G[fnName] !== 'function') return;
      const origFn = G[fnName];
      G[fnName] = function (vid) {
        const r = origFn.apply(this, arguments);
        try { (ctx.langGateDecisions = ctx.langGateDecisions || []).push({ day: gday(), fn: fnName, vid: String(vid), comm: commLevelOf(vid) }); } catch (e) { ctx.shipWrapErrors.push('langGateDec:' + String(e && e.message)); }
        return r;
      };
    });
  }
  // R118 Q1-LANGGRANTS: wrap langExposureGain — a 0->1 flip of
  // scholar.languages[lang] on the 25-crossing is a GRANT event (the
  // language was earned live, not inherited by succession). Read-only
  // observation: the wrap calls through and records day/vid/lang.
  function installLangGrantEvents(G, ctx) {
    if (typeof G.langExposureGain !== 'function') return;
    const origFn = G.langExposureGain;
    G.langExposureGain = function (vid, lang, n) {
      let before = 0;
      try { before = ((this.state.scholar || {}).languages || {})[lang] | 0; } catch (e) {}
      const r = origFn.apply(this, arguments);
      try {
        const after = ((this.state.scholar || {}).languages || {})[lang] | 0;
        if (before === 0 && after >= 1) {
          (ctx.langGrants = ctx.langGrants || []).push({ day: gday(), vid: String(vid), lang: String(lang), expAfter: (this.langExposure ? this.langExposure(lang) : null) });
        }
      } catch (e) { ctx.shipWrapErrors.push('langGrant:' + String(e && e.message)); }
      return r;
    };
  }
  policy.daily = function (G, ctx) {
    // r237 F1: musterPlay moved to policy.upkeep (first call post-dawn,
    // before any wait) — it no longer runs here. See upkeep above.
    goInside();
    // R113 Q1 (driver-only): answer a live bond/link request FIRST — a
    // real sitting with the holder, played in full, before the policy
    // runs its day (see answerLiveRequest). The before-panel proved the
    // policy never reaches request-holders (57/84 never talked to; 27
    // walked out on). A request-sitting costs a day-part, like any
    // sitting: answering the ask is the competent player's priority.
    try { answerLiveRequest(G, ctx); } catch (e) { ctx.shipWrapErrors.push('q1Request:' + String(e && e.message)); }
    // R299 Q1 (driver-only): favor-end event sitting — sit with a
    // bearer-ended-urgent favor's holder the morning after the shape
    // holds, so the cancel can close the run (see answerFavorEnd).
    try { answerFavorEnd(G, ctx); } catch (e) { ctx.shipWrapErrors.push('q1FavorEnd:' + String(e && e.message)); }
    BASE.daily(G, ctx);
    // R110 BOND-TELEMETRY: one snapshot per game day (day-guarded;
    // runDays may call daily more than once per day).
    try { if (ctx.bondInst && ctx._bondSnapDay !== gday()) { ctx._bondSnapDay = gday(); ctx.bondInst.snapshot(); talkReqSnap(ctx); } } catch (e) { ctx.shipWrapErrors.push('bondSnap:' + String(e && e.message)); }
    // R119 Q2-TRUST: one trust snapshot per game day (day-guarded;
    // runDays may call daily more than once per day).
    try { if (ctx._trustSnapDay !== gday()) { ctx._trustSnapDay = gday(); (ctx.trustSnaps = ctx.trustSnaps || []).push(trustSnapOf(_G)); } } catch (e) { ctx.shipWrapErrors.push('trustSnap:' + String(e && e.message)); }
    // R119 Q1-LADDER: ladder read on snap days 40/50/60/70/80/90/100
    // (day-guarded with the trust snapshot above).
    try { if ([14, 20, 30, 40, 50, 60, 70, 80, 90, 100].indexOf(gday()) >= 0 && ctx._ladderSnapDay !== gday()) { ctx._ladderSnapDay = gday(); (ctx.ladderSnaps = ctx.ladderSnaps || []).push(ladderSnapOf(_G)); } } catch (e) { ctx.shipWrapErrors.push('ladderSnap:' + String(e && e.message)); }
    gearUp(ctx);
    shipAmmoOppScan(ctx);
    regionalPlay(ctx);
    knowledgePlay(ctx);
    // wave-unlock transitions
    const w = waveNow();
    if (w !== ctx.lastWave) {
      ctx.waveLog.push({
        day: gday(), wave: w,
        w2points: waveLedgerPoints(2),
        standing: (() => { try { return JSON.parse(JSON.stringify(_G.villageStanding())); } catch (e) { return null; } })(),
        villageSlain: JSON.parse(JSON.stringify(_G.state.villageSlain || {})),
        engaged: { w1: waveEngaged(1), w2: waveEngaged(2), w3: waveEngaged(3), w4: waveEngaged(4), w5: waveEngaged(5) },
      });
      try { if (w >= 4) { const rs = readinessSnap(w); if (rs) ctx.readinessSnaps.push(rs); } } catch (e) {}
      ctx.lastWave = w;
    }
    // PROBE_W3: at day 45, if wave 3 not yet unlocked, simulate the 4
    // wave-2 kills through the honest ledger path, then watch the pipeline.
    if (PROBE_W3 && !ctx.probed && gday() >= 45 && w < 3) {
      ctx.probed = true;
      const ids = ['bright_idea', 'giant_mosquito', 'warranty_caller', 'understudy'];
      for (const id of ids) { try { _G.scoreLedgerKill(id); } catch (e) {} }
      ctx.waveLog.push({ day: gday(), probe: 'w3-injected', w2points: waveLedgerPoints(2), wave: waveNow() });
    }
    // deed checkpoints (the endgame currency)
    const gd = gday();
    // R94: standing trace (r93 lineage) + last-living census (r92 metric review).
    // Harness-only READS (zero gameplay effect). villageStanding() is
    // pure (no release beat, no peak ratchet) unlike
    // villageStandingTotal(); see prereg for why raw explains a zero.
    try {
      const st = _G.villageStanding ? _G.villageStanding() : null;
      const pa = popAlive();
      (ctx.standingTrace = ctx.standingTrace || []).push({
        day: gd, standing: st ? st.total : null,
        war: st ? st.war : null, diplomacy: st ? st.diplomacy : null,
        plenty: st ? st.plenty : null, warPts: st ? st.warPts : null,
        links: st ? st.links : null, feasts: st ? st.feasts : null,
        scale: scaleNow(), pop: pa,
        networkLive: !!((_G.state && _G.state.networkLive)),
      });
      if (pa > 0) {
        const cen = buildCensus().filter(c => c.alive);
        ctx.lastLivingCensus = { day: gd, pop: pa,
          plants: cen.map(c => c.plantsKnown).sort((a, b) => a - b),
          names: cen.map(c => c.name) };
      }
    } catch (e) { ctx.shipWrapErrors.push('r113trace:' + String(e && e.message)); }
    // R269 Q2-STRANDED: daily stranded-favor-run scan (r268 re-panel).
    // A live unreturned joint run whose bearer is not the current
    // scholar strands: the successor can neither work nor end it
    // (r138/r265) unless BEARER-END applies or the moot-close fires
    // (r269 — the run's books close on ledger overwrite). One record
    // per stranded favor per dawn, plus a ledger snapshot (favorId per
    // vid) so the analyzer can count live-run overwrites: the moot
    // close count must equal the overwrite count. Day-guarded like the
    // trust snapshot. Read-only.
    try {
      if (ctx._strandedFavorDay !== gday()) {
        ctx._strandedFavorDay = gday();
        const _fl = (((_G.state || {}).village || {}).favorLedger) || {};
        const _snap = {};
        for (const _vid of Object.keys(_fl)) {
          const _f = _fl[_vid];
          if (!_f) continue;
          const _run = _f.forageRun || _f.waterRun || null;
          _snap[String(_vid)] = { favorId: _f.id || null, kind: _f.kind || null, runLive: !!(_run && !_run.returned) };
          if (!_run || _run.returned) continue;
          if (!_run.bearer || String(_run.bearer) === String(_G.villagerId)) continue;
          (ctx.strandedFavorLog = ctx.strandedFavorLog || []).push({
            day: gday(), vid: String(_vid), kind: _f.kind || null,
            bearer: String(_run.bearer), startedDay: _run.startedDay ?? null,
          });
        }
        (ctx.favorLedgerSnaps = ctx.favorLedgerSnaps || []).push({ day: gday(), favors: _snap });
      }
    } catch (e) { ctx.shipWrapErrors.push('strandedFavor:' + String(e && e.message)); }
    // r227 Q1-TITAN-MUSTER (r223 fork): daily live world-monster census —
    // every monster on a tile (state.worldMonsters), fingerprinted. The
    // analyzer joins titan presence / lingerer days / HP trajectories from
    // these rows. Read-only; worldMonsters() is the engine's own read API.
    // A row with zero live monsters is still a row (the absence is data).
    // Day-guarded: runDays may call daily more than once per day.
    try {
      if (ctx._monsterWatchDay !== gday()) {
        ctx._monsterWatchDay = gday();
        const _wms = (typeof _G.worldMonsters === 'function') ? _G.worldMonsters() : [];
        (ctx.monsterWatch = ctx.monsterWatch || []).push({ day: gday(), monsters: (_wms || []).map(m => monsterFingerprint(m)).filter(Boolean) });
      }
    } catch (e) { ctx.shipWrapErrors.push('monsterWatch:' + String(e && e.message)); }
    // R227 Q1-MUSTER-POLICY: musterPlay moved to the top of policy.upkeep
    // (r237 F1) — it runs first thing each day, before any wait.
    // R232 Q2-MARCH (r228 verbatim): a ready muster walks to the lair.
    // marchStep is day-guarded internally; it logs every ready-muster day.
    try { marchStep(_G, ctx); } catch (e) { ctx.shipWrapErrors.push('marchStepCall:' + String(e && e.message)); }

    // R9: exile-transition watch (fair-share fix measurement)
    try {
      const exNow = !!((_G.state.scholar || {}).exiled);
      if (ctx._wasExiled !== exNow) {
        (ctx.exileLog = ctx.exileLog || []).push({ day: gd, exiled: exNow, vilId: _G.villagerId });
        ctx._wasExiled = exNow;
      }
    } catch (e) {}
    if (gd === 50 || gd === 70 || gd === 85 || gd === 100) {
      const eng = { w1: waveEngaged(1), w2: waveEngaged(2), w3: waveEngaged(3), w4: waveEngaged(4), w5: waveEngaged(5) };
      let linkSnap = [];
      try {
        const links = _G.hierarchyState() || [];
        linkSnap = links.map(l => {
          const other = (l.primary === 'haven' ? l.subordinate : l.primary) || (l.a === 'haven' ? l.b : l.a) || '?';
          const age = gd - (l.day || 0);
          return { id: String(l.id).slice(-6), kind: l.kind || 'hier', other, status: l.status,
                   trust: Math.round(l.trust || 0), age, arrears: l.arrears || 0,
                   seasoned: age >= 30 && (l.trust || 0) >= 40 };
        });
      } catch (e) {}
      let takeRate7 = null;
      try { takeRate7 = _G.takeRate7 ? +(_G.takeRate7(_G.villagerId) || 0).toFixed(0) : null; } catch (e) {}
      let codexMonsters = null;
      try { codexMonsters = Object.keys((_G.state.codex || {}).monsters || {}).length; } catch (e) {}
      // R16 KNOWLEDGE-DEPTH + SCALE-PRESSURE checkpoint fields (harness-only
      // reads; zero gameplay effect).
      let standingTotal = null, codexL2 = null, sharedKnowN = null, traderDeepN = null;
      try { standingTotal = _G.villageStandingTotal ? _G.villageStandingTotal() : null; } catch (e) {}
      try {
        const pl = ((_G.state.codex || {}).plants) || {};
        codexL2 = Object.keys(pl).filter(pid => ((_G.plantLevel ? _G.plantLevel(pid) : (pl[pid] && pl[pid].level)) || 0) >= 2).length;
      } catch (e) {}
      try { sharedKnowN = Object.keys((_G.state.village || {}).sharedKnowledge || {}).length; } catch (e) {}
      try {
        const td = ((_G.state.village || {}).traderDeep) || {};
        traderDeepN = Object.keys(td).reduce((t, vid) => t + Object.keys(td[vid] || {}).length, 0);
      } catch (e) {}
      try { ctx.shipDeadChecks.push(deadCheck(gd)); } catch (e) { ctx.shipWrapErrors.push('deadCheck:' + String(e && e.message)); }
      ctx.deedLog.push({ day: gd, engaged: eng, wave: w, pop: popAlive(), pantry: pantryKcal(), w3fights: (ctx.fightsByWave || {})[3] || 0,
        standingTotal, codexL2, sharedKnowN, traderDeepN,
        scale: scaleNow(), exiled: !!((_G.state.scholar || {}).exiled), links: linkSnap, takeRate7, codexMonsters });
      try {
        const td = JSON.parse(JSON.stringify((_G.state.village || {}).traderDeep || {}));
        ctx.traderDeepSnaps.push({ day: gd, deep: td });
      } catch (e) {}
      // R40: armor census + readiness snapshot at each deed checkpoint.
      try { ctx.armorSnaps.push(armorCensus()); } catch (e) {}
      try { ctx.meatCensuses.push(meatCensus()); } catch (e) { ctx.meatWrapErrors.push('meatCensus:' + String(e && e.message)); }
      try { const rs = readinessSnap(4); if (rs) ctx.readinessSnaps.push(rs); } catch (e) {}
      // R12 M7 mood-honesty: snapshot mood + 10-day event history at day 100.
      if (gd === 100) {
        try { ctx.moodAudit100 = moodAudit(); ctx.moodAudit100._auditDay = 100; } catch (e) { ctx.moodAudit100 = { err: String(e && e.message) }; }
      }
    }
    // R11: teachableDays sampler DROPPED (r10 metric review — empty 8/8;
    // discovery via taught/observed fires faster than the sampling cadence.
    // Intent covered by counterEvents + beasttricksAsked/Taught.)
    // R100 conversations on leg days (r95 seeker + revisit, unchanged) (people check + inviter seeking):
    // up to 3 full sittings per day, revisit target first, stop after
    // the first betrayal sitting. Every opened sitting is played in
    // full — no probe-and-leave, because a leave is itself a move.
    // An invitation cannot be detected before opening: the r94 Nikolai
    // transcript shows want=ask_favor while the first menu already
    // offers betrayal:accept, so seeking must open sittings.
    if (CONVO_DAYS.includes(gd)) {
      try { (ctx.goalSnaps = ctx.goalSnaps || []).push(goalSnap(gd)); } catch (e) { ctx.shipWrapErrors.push('goalSnap:' + String(e && e.message)); }
      // R116 Q2-GOALJOIN: per-day goal-line hits in new capture lines,
      // joined at analysis time to this day's goalSnap.
      try { (ctx.goalLineDays = ctx.goalLineDays || []).push(scanGoalLines(gd)); } catch (e) { ctx.shipWrapErrors.push('goalLineDays:' + String(e && e.message)); }
      // R116 Q1-LANGARC: per convo day, exposure per language with
      // exposure > 0 (the trajectory the before/after verdicts read).
      try { (ctx.langArcDays = ctx.langArcDays || []).push({ day: gd, langs: langArcSnapshot() }); } catch (e) { ctx.shipWrapErrors.push('langArcDays:' + String(e && e.message)); }
      try {
        const roster = (_G.state.village.roster || []).filter(id => id !== _G.villagerId);
        const info = [];
        for (const id of roster) {
          const p = person(id);
          if (p.dead) continue;
          let cnt = -1;
          try { const c0 = _G.convoGet(id); cnt = (c0 && c0.count) || 0; } catch (e) {}
          info.push({ id, count: cnt });
        }
        const revisitVid = ctx.revisitVid || null;
        // R100 blocked-revisit fix (r95 metric review): only feed the
        // revisit target to the order when it is talkable; an untalkable
        // target is NOT prepended, and `blocked` is logged only when
        // no sitting with that villager follows that day (checked below).
        const revisitTalkable = !!(revisitVid && info.some(x => x.id === revisitVid));
        const ordered = orderSittingCandidates(revisitTalkable ? revisitVid : null, info);
        // R113 Q1: live request-holders first on convo days — the
        // backstop when the daily request-sitting could not answer
        // (holder untalkable that day, or the once-per-day slot went to
        // another request). Stable within each group.
        let sittingOrder = ordered;
        try {
          const reqVids = liveRequestHolders(_G.state.village, gd).map(h => h.vid);
          if (reqVids.length) {
            sittingOrder = ordered.filter(v => reqVids.indexOf(v) >= 0).concat(ordered.filter(v => reqVids.indexOf(v) < 0));
          }
        } catch (e) {}
        for (const vid of sittingOrder) {
          const wasRevisit = (vid === revisitVid);
          let fp = null;
          try { fp = runConversation(gd, vid); } catch (e) { fp = null; }
          if (!fp) continue;
          ctx.convoFiles.push(fp);
          const mode = _betrayalModeThisSitting || 'none';
          ctx.sittingLog.push({ day: gd, vid, betrayal: mode, revisit: wasRevisit, file: fp });
          if (mode === 'accept' || mode === 'decline') {
            ctx.inviterHistory.push({ day: gd, vid, mode });
            ctx.revisitVid = vid;
            break; // stop seeking after the first betrayal sitting today
          }
        }
        // R100: blocked means no sitting followed, not "not in the
        // talkable list" — the r95 flag fired even when the sitting ran.
        if (revisitVid && !ctx.sittingLog.some(x => x.day === gd && x.vid === revisitVid)) {
          ctx.revisitAttempts.push({ day: gd, vid: revisitVid, status: 'blocked' });
        }
      } catch (e) {}
    }
  };
  // deepening fight: take wave 2-3 fights at decent health, walk away from
  // bad ones; record every fight with wave + sig markers (r3).
  policy.fight = function (G, ctx) {
    try {
      const f = G.tbfight;
      if (ctx._fr && (!f || f.id !== ctx._fr.id)) finalizeFight(ctx);
      if (!f || f.over || !G.tbIsPlayerTurn()) return false;
      if (!ctx._fr || ctx._fr.id !== f.id) {
        const mons = f.fighters.filter(x => x.kind === 'monster' && (x.hp || 0) > 0);
        let tileType = '?';
        try { const t = G.playerTile ? G.playerTile() : null; tileType = t ? t.type : '?'; } catch (e) {}
        let weaponSnap = null, armorSnap = null;
        try { const w = (G.equippedWeapon && G.equippedWeapon()) || null; weaponSnap = w ? { name: w.name || null, range: w.range || null } : null; } catch (e) {}
        try { armorSnap = (G.armorBonus && typeof G.armorBonus === 'function') ? (G.armorBonus() | 0) : null; } catch (e) {}
        ctx._fr = {
          id: f.id, obj: f, day: gday(), capStart: capture.length, tileType,
          startRound: f.round || 0,
          hp0Total: mons.reduce((t, m) => t + (m.maxHp || m.hp || 0), 0),
          monsters: mons.map(m => ({ key: m.key, mid: m.monsterId, wave: waveOf(m.monsterId), name: monsterDisplay(m.monsterId), hp0: m.maxHp || m.hp, veteran: !!(m.veteranVariant || m.veteran) })),
          party: (f.fighters || []).map(x => ({ key: x.key, kind: x.kind, mid: x.monsterId || null, hp: Math.round(x.hp || 0), maxHp: Math.round(x.maxHp || x.hp || 0) })),
          weapon: weaponSnap, armor: armorSnap,
        };
        ctx.fightsStarted = (ctx.fightsStarted || 0) + 1;
      }
      const p = G.tbFighter('p');
      const hpPct = (p.hp || 0) / Math.max(1, p.maxHp || p.hp || 1);
      // STALLDUMP: if a fight exceeds 300 rounds, dump the full fighter state once
      if (process.env.STALLDUMP && f.round > 300 && !ctx._stallDumped) {
        ctx._stallDumped = true;
        try {
          const fs = require('fs');
          const dump = {
            day: gday(), round: f.round, result: f.result, over: !!f.over,
            playerTurn: G.tbIsPlayerTurn(),
            player: { hp: p.hp, maxHp: p.maxHp, mx: p.mx, my: p.my, moveLeft: p.moveLeft, acted: p.acted, stunned: p.stunned, status: p.status },
            monsters: f.fighters.filter(x => x.kind === 'monster').map(m => ({
              mid: m.monsterId, hp: m.hp, maxHp: m.maxHp, mx: m.mx, my: m.my,
              stunned: m.stunned, acted: m.acted, moveLeft: m.moveLeft,
              extraKeys: Object.keys(m).filter(k => /sp|reel|tape|replay|record/i.test(k)),
              spRecLen: (m.spRec || []).length, spReplayLen: (m.spReplay || []).length,
            })),
          };
          try {
            const w = G.equippedWeapon ? G.equippedWeapon() : null;
            dump.weapon = w && { name: w.name, range: w.range };
          } catch (e) {}
          fs.writeFileSync(`/tmp/journey-deep-r5-stall-${_currentSeed}.json`, JSON.stringify(dump, null, 1));
        } catch (e) {}
      }
      const endTurn = () => {
        try { const q = G.tbFighter('p'); q.moveLeft = 0; q.acted = true; G.tbAfterPlayerAction(); } catch (e) {}
      };
      // R16: flee extracted to module-level deepeningFlee() (testable).
      const flee = () => deepeningFlee(G, ctx, f, p, endTurn);
      if (ctx._fightObjD !== f) {
        ctx._fightObjD = f;
        try {
          const monsters = f.fighters.filter(x => x.kind === 'monster' && (x.hp || 0) > 0);
          let totalMhp = 0, maxWave = 1;
          for (const m of monsters) {
            totalMhp += m.maxHp || m.hp || 0;
            maxWave = Math.max(maxWave, waveOf(m.monsterId));
          }
          const pmax = p.maxHp || 100;
          // R227 TITAN CARVE-OUT: a titan fight with a ready muster is a
          // coalition fight, not a solo — the scholar marches with 10+
          // allied blades, so solo-HP math must not flee it on round 1.
          // Applies only to titan monsters with a ready muster; the
          // mid-fight hpPct < 0.35 flee below stays as-is.
          let titanReady = false;
          try {
            titanReady = monsters.some(m => TITAN_IDS.indexOf(m.monsterId) >= 0 &&
              typeof G.titanMusterReady === 'function' && G.titanMusterReady(m.monsterId));
          } catch (e) {}
          if (titanReady) ctx.titanFightsStood = (ctx.titanFightsStood || 0) + 1;
          const outmatched = !titanReady && (totalMhp > 4 * pmax ||
            (maxWave >= 3 && hpPct < 0.6) ||
            (maxWave >= 2 && hpPct < 0.5) ||
            hpPct < 0.5);
          if (outmatched && monsters.length) {
            ctx.fledDeepening = (ctx.fledDeepening || 0) + 1;
            return flee();
          }
        } catch (e) {}
      }
      if (hpPct < 0.35) return flee();
      const alive = f.fighters.filter(x => x.kind === 'monster' && (x.hp || 0) > 0);
      if (!alive.length) return false;
      // STALEMATE FLEE (r3): a competent player disengages from an unwinnable
      // chase. 40+ rounds with monster HP still >=90% of fight start = not
      // winnable (bare-handed vs kiter). Flee via the barrier like a player.
      // STANDOFF (r5): in a sealed/boxed fight flee is impossible and nobody
      // can reach anybody — the r4 20k-round hummice freeze. At 120+ rounds
      // with zero damage dealt AND flee boxed/sealed, stop handling turns
      // for this fight (return false): the shared driver's no-progress
      // breaker then exits each day's drive quickly instead of spinning.
      // The fight stays open (honest — the game never resolved it) and the
      // sim moves on. Loudly noted in telemetry.
      if (ctx._standoff === f.id) return false; // declared standoff: hands off
      if (ctx._fr && (f.round || 0) - (ctx._fr.startRound || 0) > 40) {
        const curHp = alive.reduce((t, m) => t + (m.hp || 0), 0);
        if (curHp >= (ctx._fr.hp0Total || 1) * 0.9) {
          const sealed = !!(f.noFlee || (G.state || {}).arenaContest);
          const roundsIn = (f.round || 0) - (ctx._fr.startRound || 0);
          if (roundsIn > 120 && (sealed || (ctx.fleeBoxed || 0) > 20)) {
            ctx._standoff = f.id;
            ctx.standoffs = (ctx.standoffs || 0) + 1;
            try { (ctx.notes || (ctx.notes = [])).push(`standoff: fight ${f.id} day ${gday()} round ${f.round} sealed=${sealed} fleeBoxed=${ctx.fleeBoxed || 0} — hands off, no-progress breaker will exit`); } catch (e2) {}
            return false;
          }
          ctx.stalemateFled = (ctx.stalemateFled || 0) + 1;
          // STALEMATE-TRACE (r4): log the trap signature
          if (process.env.STALLTRACE && ctx.stalemateFled % 500 === 1) {
            try {
              const fs = require('fs');
              let probe = '';
              // on the 1st trace, probe why the player isn't moving
              if (ctx.stalemateFled === 1 || ctx.stalemateFled === 501) {
                const said0 = [];
                const _s = _G.say;
                _G.say = function (...a) { said0.push(String(a[0])); return _s.apply(this, a); };
                let mvRet = null;
                try {
                  const px0 = p.mx, py0 = p.my;
                  let sx = px0, sy = py0;
                  if (py0 === 0 || py0 === 8) sx = px0 <= 4 ? Math.max(0, px0 - 1) : Math.min(8, px0 + 1);
                  else sy = py0 <= 4 ? Math.max(0, py0 - 1) : Math.min(8, py0 + 1);
                  mvRet = _G.tbPlayerMove(sx, sy);
                  probe = ` probeMove(${sx},${sy})=${mvRet} said=[${said0.slice(-3).join('|')}] pNow=${p.mx},${p.my} moveLeft=${p.moveLeft}`;
                  // undo the probe move so the trace doesn't perturb the run
                  p.mx = px0; p.my = py0;
                } catch (e) { probe = ' probe threw: ' + e.message; }
                _G.say = _s;
                probe += ' pstatus=' + JSON.stringify({ stunned: p.stunned, status: p.status, blindTurns: p.blindTurns, acted: p.acted, moveLeft: p.moveLeft });
                try { probe += ' path=' + JSON.stringify(_G.findPath(p.mx, p.my, p.mx, 0)); } catch (e) { probe += ' pathErr=' + e.message; }
              }
              fs.appendFileSync(`/tmp/journey-deep-r5-stalltrace-${_currentSeed}.txt`,
                `stalemate#${ctx.stalemateFled} day=${gday()} fight=${f.id} round=${f.round} startRound=${ctx._fr.startRound} ` +
                `mons=${alive.map(m => m.monsterId + ':' + Math.round(m.hp) + '@' + m.mx + ',' + m.my).join('|')} ` +
                `p@${p.mx},${p.my} hp=${Math.round(p.hp)} map=${_G.map.px},${_G.map.py} noFlee=${!!f.noFlee} over=${!!f.over}${probe}\n`);
            } catch (e) {}
          }
          return flee();
        }
      }
      alive.sort((a, b) => (a.hp || 0) - (b.hp || 0));
      const tgt = alive[0];
      const px = p.mx != null ? p.mx : 4, py = p.my != null ? p.my : 4;
      const tmx = tgt.mx != null ? tgt.mx : 4, tmy = tgt.my != null ? tgt.my : 4;
      try {
        const w = (G.equippedWeapon && G.equippedWeapon()) || { range: 1 };
        const d0 = Math.max(Math.abs(tmx - px), Math.abs(tmy - py));
        if (d0 > (w.range || 1)) {
          const occupied = new Set(f.fighters.filter(x => x.alive && x.key !== 'p').map(x => x.mx + ',' + x.my));
          let bx = null, by = null, bd = 1e9;
          for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
            if (!dx && !dy) continue;
            const cx = tmx + dx, cy = tmy + dy;
            if (cx < 0 || cx > 8 || cy < 0 || cy > 8) continue;
            if (occupied.has(cx + ',' + cy)) continue;
            const dd = Math.max(Math.abs(cx - px), Math.abs(cy - py));
            if (dd < bd) { bd = dd; bx = cx; by = cy; }
          }
          if (bx != null) { try { G.tbPlayerMove(bx, by); } catch (e) {} ctx.closed = (ctx.closed || 0) + 1; }
          endTurn();
          return true;
        }
      } catch (e) {}
      try { G.tbPlayerStrike(tgt.key); ctx.struck = (ctx.struck || 0) + 1; } catch (e) {}
      endTurn();
      return true;
    } catch (e) { return false; }
  };
  // smart contest driver: advance; when a choice doesn't advance the phase
  // (blocked aloud, e.g. ratings summons "Eat first"), rotate indices like a
  // real player would ("Phone it in" / "Refuse on camera"). Cap calls.
  policy.contest = function (G, ctx) {
    try {
      const ac = G.state && G.state.activeContest;
      if (!ac || ac.phase === 'done' || ac.arenaSuspended) return false;
      ctx.contestCalls = (ctx.contestCalls || 0) + 1;
      if (ctx.contestCalls > 600) { ctx.contestNote = 'contest call cap hit'; return false; }
      const phases = ac.phases || [];
      const pi = ac.phaseIdx || 0;
      const nChoices = ((phases[pi] || {}).choices || []).length;
      if (!nChoices) return false;
      ctx._cxIdx = ctx._cxIdx == null ? 0 : ctx._cxIdx;
      const idx = ctx._cxIdx % nChoices;
      let ret;
      try { ret = G.contestChoose(idx); } catch (e) { ctx._cxIdx++; return true; }
      const ac2 = G.state && G.state.activeContest;
      if (ac2 && ac2.phase !== 'done' && (ac2.phaseIdx || 0) === pi) {
        ctx._cxStuck = (ctx._cxStuck || 0) + 1;
        if (ctx._cxStuck >= 3) { ctx._cxIdx++; ctx._cxStuck = 0; ctx.contestStuck = (ctx.contestStuck || 0) + 1; }
      } else {
        ctx._cxStuck = 0;
      }
      return true;
    } catch (e) { return false; }
  };
  return policy;
}

// ---- conversation driver (r2, engage-first, 8 turns) ----
// R184 DRIVER-ONLY (place-probe finding): 'agency:ask_expedition' was
// never picked — it is not in any picker list — so a villager's
// expedition news never cleared and the field ask stayed hidden behind
// it all panel (ask_field offered 0x in 15 places-known sittings;
// ask_expedition offered in 17 transcripts). A competent player who
// sees "What did you see out there?" asks it — the teach block is
// shared with ask_field, so the place lesson fires through either ask.
// Harness-only; the game offers the same menu either way.
const ENGAGE = ['dlg:help', 'dlg:commit', 'dlg:heed', 'dlg:stay', 'dlg:comfort', 'dlg:empathize', 'dlg:more', 'dlg:details', 'dlg:askwhy',
  'gq:open:take', 'gq:open:unsure', 'agency:ask_field', 'agency:ask_expedition', 'alive:want:share_news', 'alive:want:ask_favor', 'alive:want:warn_you', 'alive:want:seek_comfort', 'alive:want:curious',
  // R124 WANT-AFTER-SECRET (driver-only): the same engage-first shape for
  // the wants the post-secret menu now offers — seek_taken / repay /
  // pocketed were missing here, so a competent player would never have
  // engaged them even when offered (Heidi 44007 d45: alive:want:repay
  // offered, bot picked gossip). The fix surfaces the want; the driver
  // must engage it, or the after-panel can't show establishment.
  'alive:want:seek_taken', 'alive:want:repay', 'alive:want:pocketed'];
const ENGAGE2 = ['goon', 'ask:gossip', 'ask:lately', 'ask:personal', 'alive:event:mourning', 'ask:fears', 'ask:you', 'teach'];
const DEFLECT = ['dlg:cant', 'gq:open:honest_pass'];
// R92 CHOICE ROTATION (r90 blank 1): the r90 capture pressed "Tell me
// more" 9 times in one sitting because dlg:more outranks everything but
// the first six ENGAGE ids, producing a filler-loop-shaped reel that a
// real player rotating choices would never create. Track consecutive
// more/details picks per sitting (reset by runConversation); after 2 in
// a row, those ids drop out of the ENGAGE pass for the rest of the
// sitting, so the picker must reach react / engage2 / deflect / leave.
// Harness-only: the game offers the same menu either way.
let _moreStreak = 0;
// R226 PEOPLE-CHECK (driver-only): the lecture wart — a grieving
// villager's sitting becomes 3-6 agency picks in a row (r222 day-80 Onni:
// 3 teaches; r227 day-80 Merna: teach, teach, places, places, places).
// agency:ask_field / ask_expedition are always offered and rank high in
// ENGAGE, so the picker takes them every turn while the sitting's real
// want stays pocketed. A competent player asks at most twice per sitting:
// after 2 agency picks (total, not consecutive), those ids drop out of
// the ENGAGE pass for the rest of the sitting, so the picker must reach
// the want / mourning / leave. Same shape as the R92 MORE_IDS rule.
// Harness-only: the game offers the same menu either way. Teach/place
// metrics need >= 1 agency pick per sitting, which the cap preserves.
const AGENCY_IDS = ['agency:ask_field', 'agency:ask_expedition'];
let _agencyPicks = 0;
const MORE_IDS = ['dlg:more', 'dlg:details'];
// R94 BETRAYAL-BRANCH PICKER (r93 metric review: betrayal-branch
// coverage): r93's picker never took betrayal:accept/decline, so every
// stage-0 invitation sitting fell through to an instant leave and was
// never read. When a sitting offers betrayal:accept, the picker now
// ANSWERS the invitation instead of leaving: accept on even-numbered
// betrayal sittings across the panel run, decline on odd-numbered
// ones (accept first), taken at most once per sitting. Later turns in
// the same sitting use the normal picker. Harness-only: the game
// offers the same menu either way; a live player could pick either
// branch, and Steve's 2026-10-27 ruling says invitations should
// sometimes be taken.
let _betrayalSittingIndex = 0;
let _betrayalTaken = false;
let _betrayalModeThisSitting = null;
// R113 Q1 (driver-only): the same alternation shape for bond/link asks —
// accept on even-numbered bond/link sittings across the panel run,
// decline on odd ones (accept first), at most once per sitting. The
// before-panel proved the scholar-facing half is never answered: the
// policy never sits a request-holder and its daily talk walks out on
// the ask. The panel measures that BOTH paths work, not a preference.
let _bondSittingIndex = 0;
let _bondTaken = false;
let _bondModeThisSitting = null;
// R120 Q1-SECRET (driver-only): the same answer-the-ask shape for a
// villager's high-trust confession. When a sitting offers a secret:
// choice, the competent player ANSWERS it — rotating promise/comfort/
// offer/silence across secret sittings so the after-panel exercises
// every reply line. At most once per sitting; later turns use the
// normal picker. Harness-only: the game offers the same menu either
// way. Pre-fix no secret: id is ever offered, so this never fires.
let _secretSittingIndex = 0;
let _secretTaken = false;
let _secretModeThisSitting = null;
const SECRET_ROTATION = ['secret:promise', 'secret:comfort', 'secret:offer', 'secret:silence'];
// R129 Q1-FAVORBLOCK (driver-only): the favour-requirements question
// ("Why can't I do this now?") is never selected by this picker —
// dlg:commit sits in ENGAGE while dlg:favor_requirements is in no list —
// so the Haven-door block line cannot fire (r125 corpus: 0x in 215
// transcripts; the establishment corpus reaches it 14x via the competent
// policy's live[0] fallback). A competent player who wants to help but is
// blocked asks why before promising: pick it once per sitting, before
// commit. Harness-only; the game offers the same menu either way.
let _favorReqTaken = false;
function beginSitting() {
  _moreStreak = 0;
  _agencyPicks = 0;
  _betrayalTaken = false;
  _betrayalModeThisSitting = null;
  _bondTaken = false;
  _bondModeThisSitting = null;
  _secretTaken = false;
  _secretModeThisSitting = null;
  _favorReqTaken = false;
}
function pickChoiceInner(choices, turn, urgentFavorEnd) {
  const list = choices || [];
  const betrayalAccept = list.find(x => x && x.id === 'betrayal:accept');
  if (betrayalAccept && !_betrayalTaken) {
    _betrayalTaken = true;
    _betrayalModeThisSitting = (_betrayalSittingIndex % 2 === 0) ? 'accept' : 'decline';
    _betrayalSittingIndex++;
    if (_betrayalModeThisSitting === 'accept') return betrayalAccept;
    const decline = list.find(x => x && x.id === 'betrayal:decline');
    if (decline) return decline;
    return betrayalAccept;
  }
  // R113 Q1 (driver-only): when a sitting offers a bond or link choice,
  // ANSWER it — bond before link, mode set once per sitting (same
  // alternation as betrayal above). After betrayal (a betrayal ask
  // outranks a bond ask) and before generic engage: the ask is the point
  // of the sitting. A decline-mode sitting with no decline choice
  // offered falls back to accept, mirroring the betrayal block.
  const bondAccept = list.find(x => x && x.id === 'bond:accept');
  const linkAccept = list.find(x => x && x.id === 'link:accept');
  if ((bondAccept || linkAccept) && !_bondTaken) {
    _bondTaken = true;
    _bondModeThisSitting = (_bondSittingIndex % 2 === 0) ? 'accept' : 'decline';
    _bondSittingIndex++;
    const kind = bondAccept ? 'bond' : 'link';
    if (_bondModeThisSitting === 'accept') return bondAccept || linkAccept;
    const decline = list.find(x => x && x.id === kind + ':decline');
    if (decline) return decline;
    return bondAccept || linkAccept;
  }
  // R120 Q1-SECRET (driver-only): answer the confession first — the
  // same Rule-4 shape as reactive answers above. A villager who just
  // told you a secret gets an answer before any teach/trade pivot.
  const secretChoice = list.find(x => x && x.id && x.id.indexOf('secret:') === 0);
  if (secretChoice && !_secretTaken) {
    _secretTaken = true;
    _secretModeThisSitting = SECRET_ROTATION[_secretSittingIndex % SECRET_ROTATION.length];
    _secretSittingIndex++;
    const preferred = list.find(x => x && x.id === _secretModeThisSitting);
    return preferred || secretChoice;
  }
  // R287 Q6 BEARER-END CANCEL (driver-only): press the bearer-end cancel.
  // When the menu offers dlg:favor_cancel AND the favor is bearer-ended
  // urgent (the run's owner is gone, so the cancel is the run's ONLY honest
  // end), a competent player ends it instead of asking why and leaving —
  // seed 109603 stranded 44 dawns because the picker asked "why" (and got
  // the pre-fix "not your promise" line) and left with the cancel offered
  // but unpressed. Healthy live runs are untouched: their cancel is an
  // early end, not the only end, and urgent is false for them. Urgency
  // arrives as a parameter (computed at the call site from the live Game)
  // so pickChoice stays a pure function of its args. Placed after the
  // bond/link/secret asks (the sitting's ask still comes first) and before
  // the R129 requirements rule (no "why" when the end is on the table).
  const favorCancel = list.find(x => x && x.id === 'dlg:favor_cancel');
  if (favorCancel && urgentFavorEnd) return favorCancel;
  // R129 Q1-FAVORBLOCK (driver-only): ask "why can't I do this now?"
  // once per sitting, before committing — see the flag comment above.
  const favorReq = list.find(x => x && x.id === 'dlg:favor_requirements');
  if (favorReq && !_favorReqTaken) {
    _favorReqTaken = true;
    return favorReq;
  }
  const engage = (_moreStreak >= 2 ? ENGAGE.filter(id => MORE_IDS.indexOf(id) === -1) : ENGAGE)
    .filter(id => _agencyPicks >= 2 ? AGENCY_IDS.indexOf(id) === -1 : true);
  for (const id of engage) { const c = list.find(x => x && x.id === id); if (c) return c; }
  // REACTIVE ANSWERS (r16 harness fix): the NPC's direct question hangs a
  // reactiveQ whose answers are react:<qid>:<aid>. The old picker only knew
  // ans:/dlg:react and dropped these — three seek_taken openers got
  // zero-turn instant-leaves in the pilot, misread as a game defect. A
  // direct question gets answered first (Rule 4); honest_pass is the
  // deflect, not the engage.
  const reactAns = list.find(x => x && x.id && x.id.indexOf('react:') === 0 && x.id.indexOf('honest_pass') === -1);
  if (reactAns) return reactAns;
  // GENERIC-Q ANSWERS (r16 harness fix, second half): hanging generic
  // questions hang answers as gq:<kind>:<aid> (any kind: open, yn, howru,
  // ...). The old picker only knew three gq:open: ids — a yn-classified
  // seek_taken opener ("Have you heard anything?") got a zero-turn
  // instant-leave (seed 8908 d45). Same Rule-4 treatment as react:.
  const gqAns = list.find(x => x && x.id && x.id.indexOf('gq:') === 0 && x.id.indexOf('honest_pass') === -1);
  if (gqAns) return gqAns;
  const ans = list.find(x => x && x.id && x.id.indexOf('ans:') === 0 && x.id.indexOf('honest_pass') === -1);
  if (ans) return ans;
  for (const id of ENGAGE2) { const c = list.find(x => x && x.id === id); if (c) return c; }
  // R118 Q1 LISTEN (BOTH panels — the policy is fixed; the CODE
  // changes between panels): in a nonverbal sitting the menu offers
  // nv:* gestures — none of the ENGAGE/ENGAGE2/DEFLECT ids match them,
  // so without this branch the picker falls through to 'leave' and the
  // sitting teaches exactly +1 exposure (the open). The competent player
  // LISTENS: speak_back first when offered (exposure >= 3 — the trust
  // payoff and the heart of the human path), else nv:listen (+3 exposure
  // — "listening is the fastest way to learn"). goon (ENGAGE2 above)
  // already outranked both: a held beat is the NPC's queued line and
  // speaks first; the scholar listens after it. Verbal menus never
  // offer nv: or speak_back ids, so this branch cannot fire outside a
  // nonverbal sitting.
  if (true) {
    const sb = list.find(x => x && x.id === 'speak_back');
    if (sb) return sb;
    const listen = list.find(x => x && x.id === 'nv:listen');
    if (listen) return listen;
  }
  for (const id of DEFLECT) { const c = list.find(x => x && x.id === id); if (c) return c; }
  const react = list.find(x => x && x.id === 'dlg:react');
  if (react && turn < 6) return react;
  return list.find(x => x && x.id === 'leave') || null;
}
function pickChoice(choices, turn, urgentFavorEnd) {
  const c = pickChoiceInner(choices, turn, urgentFavorEnd);
  if (c && MORE_IDS.indexOf(c.id) >= 0) _moreStreak++;
  else _moreStreak = 0;
  if (c && AGENCY_IDS.indexOf(c.id) >= 0) _agencyPicks++;
  return c;
}
// R95 sitting order (unchanged in r103) (pure, proof-tested): the revisit target first if
// present, then villagers with convo count < 2 (r94's preference, stable
// roster order), then the rest; deduped, capped at 3 sittings per day.
// `info` entries are {id, count}; count < 0 (unknown) sorts as not-<2.
function orderSittingCandidates(revisitVid, info) {
  const seen = new Set();
  const out = [];
  const push = (id) => { if (id && !seen.has(id)) { seen.add(id); out.push(id); } };
  if (revisitVid) push(revisitVid);
  for (const x of (info || [])) { if (x && x.count >= 0 && x.count < 2) push(x.id); }
  for (const x of (info || [])) { if (x) push(x.id); }
  return out.slice(0, 3);
}
// R113 Q1 (driver-only, pure, proof-tested): live scholar-targeted
// bond/link requests, from the village's talkRequests map. A request is
// live on its staged day and the two days after (the tick expires it on
// stagedDay+3). Bond proposals target the scholar; link raises target a
// village (villageId from the linkRaises map). Sorted bond-first, then
// earliest staged — the bond is the person in front of you, the link ask
// can wait a day. Talkability (alive / roster / shared language) is NOT
// checked here — the caller checks it against live game state, so this
// stays pure.
function liveRequestHolders(village, day) {
  const v = village || {};
  const tr = v.talkRequests || {};
  const lr = v.linkRaises || {};
  const out = [];
  for (const vid of Object.keys(tr)) {
    const e = tr[vid] || {};
    if (!e.bondProposal && !e.linkRaise) continue;
    const stagedDay = e.day;
    if (stagedDay == null || day - stagedDay > 2 || day - stagedDay < 0) continue;
    out.push({ vid: String(vid), kind: e.bondProposal ? 'bond' : 'link',
      stagedDay, village: e.bondProposal ? null : ((lr[vid] && (lr[vid].villageId || lr[vid].village)) || null) });
  }
  out.sort((a, b) => (a.kind === b.kind ? a.stagedDay - b.stagedDay : (a.kind === 'bond' ? -1 : 1)));
  return out;
}
// R113 Q1 (driver-only): answer a live bond/link request FIRST, with a
// real sitting played in full, before the policy runs its day. At most
// one request-sitting per day; each staged request is attempted once
// (keyed holder|kind|stagedDay) so a request decided today is never
// re-sat tomorrow. Untalkable holders (dead, off-roster, no shared
// language) are skipped for today — the request may still be answerable
// tomorrow, and the convo-day ordering below is the backstop.
function answerLiveRequest(G, ctx) {
  const day = gday();
  const holders = liveRequestHolders((_G.state && _G.state.village) || {}, day);
  if (!holders.length) return;
  ctx._q1Answered = ctx._q1Answered || {};
  for (const h of holders) {
    const key = h.vid + '|' + h.kind + '|' + h.stagedDay;
    if (ctx._q1Answered[key]) continue;
    ctx._q1Answered[key] = true;
    const p = person(h.vid);
    if (!p || p.dead) continue;
    let fp = null;
    try { fp = runConversation(day, h.vid, { q1Request: true }); } catch (e) { fp = null; }
    if (fp) {
      (ctx.convoFiles = ctx.convoFiles || []).push(fp);
      (ctx.sittingLog = ctx.sittingLog || []).push({ day, vid: h.vid, betrayal: _betrayalModeThisSitting || 'none', bond: _bondModeThisSitting || 'none', q1Request: true, file: fp });
    }
    return; // one request-sitting per day
  }
}
// R299 Q1 FAVOR-END SCAN (driver-only): is this holder's LEDGER favor a
// bearer-ended urgent run? Mirrors Game.convoFavorEndUrgent but reads
// the LEDGER favor directly, never the sitting's (possibly stale) want:
// outside a sitting, convoGet(vid).want.favor can be an evicted favor
// whose run already moot-closed, which would mask a live urgent ledger
// favor. forage_help: bearer gone (dead / missing / off-roster) when the
// bearer isn't the current scholar; scholar-as-bearer with a gone partner
// (the r81 shape). water_haul: bearer gone when the bearer isn't the
// current scholar (water has no r81 mirror). Takes the Game as a
// parameter (like pickChoice's urgency parameter) so it stays a pure
// function of its args. The gone check uses G.getPerson directly (the
// driver's person() wrapper returns {} for a missing id, which would
// read as present).
function favorEndUrgentLedger(G, vid) {
  try {
    const v = (G.state && G.state.village) || {};
    const favor = ((v.favorLedger || {})[vid]) || null;
    if (!favor) return false;
    const roster = v.roster || [];
    const gone = id => {
      try { const p = G.getPerson(id); return !p || !!p.dead || roster.indexOf(id) < 0; }
      catch (e) { return true; }
    };
    if (favor.kind === 'forage_help' && favor.forageRun && !favor.forageRun.returned) {
      const r = favor.forageRun;
      if (String(r.bearer) !== String(G.villagerId)) return gone(r.bearer);
      try {
        const partner = G.getPerson(vid);
        return roster.indexOf(vid) < 0 || !partner || !!partner.dead || !!((v.away || {})[vid]);
      } catch (e) { return false; }
    }
    if (favor.kind === 'water_haul' && favor.waterRun && !favor.waterRun.returned) {
      const r = favor.waterRun;
      if (String(r.bearer) === String(G.villagerId)) return false;
      return gone(r.bearer);
    }
    return false;
  } catch (e) { return false; }
}
// R299 Q1 FAVOR-END EVENT SITTING (driver-only): the r293 metric-review
// instrument fix. Sampled convo days end at day 80, so bearer-end shapes
// in days 81–100 never met a sitting and Q1 read UNTESTED nine straight
// runs. Once per dawn, when a joint run is bearer-ended urgent (its
// bearer is gone, its holder living — the cancel is the run's ONLY honest
// end), sit with the holder, played in full, before the policy runs its
// day. The press rule (r287) presses dlg:favor_cancel when offered in
// that sitting. Retried daily while the shape holds (no once-only key —
// the shape itself is the key; it clears when the run closes or the
// holder dies, when the Arm A dawn sweep moot-closes it). At most one
// favor-end sitting per day; a roster-gone or dead holder is skipped
// (the sweep owns that shape); an untalkable holder logs a null sitting
// via runConversation and is retried next dawn.
function answerFavorEnd(G, ctx) {
  const day = gday();
  let holders = [];
  try {
    const v = (_G.state && _G.state.village) || {};
    holders = Object.keys(v.favorLedger || {}).filter(vid => favorEndUrgentLedger(_G, vid));
  } catch (e) { holders = []; }
  if (!holders.length) return;
  const vid = holders[0];
  const v = (_G.state && _G.state.village) || {};
  if (((v.roster || []).indexOf(vid) < 0)) return;
  const p = person(vid);
  if (!p || p.dead) return;
  let fp = null;
  try { fp = runConversation(day, vid, { q1FavorEnd: true }); } catch (e) { fp = null; }
  if (fp) {
    (ctx.convoFiles = ctx.convoFiles || []).push(fp);
    (ctx.sittingLog = ctx.sittingLog || []).push({ day, vid, betrayal: _betrayalModeThisSitting || 'none', bond: _bondModeThisSitting || 'none', q1FavorEnd: true, file: fp });
  }
}
const CONVO_DAYS = [45, 60, 80];
function runConversation(day, vid, opts) {
  const fp = path.join(EVIDIR, `journey-deepening-${TAG}-transcript-${_currentSeed}-day${day}-${vid}.txt`);
  const L = [];
  const log = (s) => L.push(s);
  // R189 Q1 FAVOR-TRACE: pure-read snapshot of this villager's favor ledger
  // entry + planted seed (null when absent). Taken at sitting start (after
  // startConvo) and sitting end (after endConvo) so the analyzer can see
  // what the opener inherited vs what the sitting built/planted.
  const favorSnap = () => {
    try {
      const vg = (_G.state || {}).village || {};
      const fl = (vg.favorLedger || {})[vid] || null;
      const sd = (vg.convoSeeds || {})[vid] || null;
      return {
        favor: fl ? { id: fl.id, short: fl.short, kind: fl.kind, state: fl.state, askedDay: fl.askedDay } : null,
        seed: sd ? { wantId: sd.wantId, favorId: sd.favorId || null, day: sd.day, note: sd.note || '' } : null,
      };
    } catch (e) { return { favor: null, seed: null, err: String(e && e.message) }; }
  };
  let _ftStart = null;
  // R116 Q1-LANGARC: exposure/comm BEFORE the open — nvOpen grants +1
  // exposure on open, so the "before" must be read before startConvo.
  const _arcLang = nativeLangOf(vid);
  const _arcExpBefore = langExposureOf(_arcLang);
  const _arcCommBefore = commLevelOf(vid);
  const _arcPicks = [];
  try {
    const nm = vname(vid);
    const p = person(vid);
    const r0 = _G.startConvo(vid);
    if (!r0) {
      // HARNESS GAP FIX (deepening r11 2026-10-13): startConvo legitimately
      // returns null for an un-talkable roster id (phantom-talk guard). Log
      // it as a finding, not a crash — a null here in a sim is exactly the
      // recruit-ghost signal the game fix above addresses.
      log(`THEM: (no line — startConvo returned null for ${vid}; un-talkable roster id)`);
      log('want final: id=none stage=0 resolution=none (conversation never opened)');
      writeFileRetry(fp, L.join('\n'));
      return fp;
    }
    const c = _G.convoGet(vid);
    const want = (c && c.want) || {};
    _ftStart = favorSnap(); // R189 Q1: ledger + seed as the opener found them
    // R120 Q1-SECRET: detect the confession opener and record the
    // sitting structurally (first menu, picks, teach flood, want final).
    const _isSecret = isSecretOpener(r0.line);
    // R187 Q1-SECRETPROBE: the confession funnel, read-only. All reads
    // happen AFTER startConvo but BEFORE any turn: the want is selected
    // fresh inside startConvo (convoSelectWant), so a pre-startConvo
    // read would see the previous sitting's want; trust moves only on
    // turns, so the post-open read IS the pre-sitting trust; and
    // secretShared is once-per-life (never reset by startConvo), so the
    // post-open read equals the pre-sitting value UNLESS the secret
    // fired in this sitting — in which case it was false before.
    // openerThread is the EFFECTIVE opener thread (reactive/generic-Q
    // handling may overwrite it); the secret branch runs only when no
    // higher-priority opener won (request / want / grief / table).
    // hasSecret is read AFTER the sitting: convoOpening synthesizes +
    // caches the prototype, so a pre-sitting read could be 'unknown'
    // for a villager never talked to before.
    const _secretProbe = { day, vid: String(vid), trust: null, hasSecret: 'unknown', secretSharedBefore: null, acuteNeed: null, openerThread: null, confessionFired: _isSecret };
    try { _secretProbe.trust = ((_G.state.village.trust || {})[vid] ?? null); } catch (e) {}
    try { _secretProbe.openerThread = (c && c.thread) || null; } catch (e) {}
    try { _secretProbe.secretSharedBefore = _isSecret ? false : !!((c && c.secretShared)); } catch (e) {}
    try {
      const _sw = (c && c.want) || {};
      if (_sw && _sw.id === 'ask_favor' && typeof _G.convoFindFavorNeed === 'function') {
        const _wn = _G.convoFindFavorNeed(vid);
        _secretProbe.acuteNeed = !!(_wn && (_wn.urgency || 0) >= 4);
      } else if (_sw && _sw.id === 'ask_favor') _secretProbe.acuteNeed = 'unknown';
      else _secretProbe.acuteNeed = false;
    } catch (e) { _secretProbe.acuteNeed = 'unknown'; }
    let _secretRec = null;
    if (_isSecret) {
      _secretRec = { day, vid: String(vid), secretLine: r0.line, firstMenu: null, picks: [], teachPicks: 0, wantStart: { id: want.id || 'none', stage: want.stage || 0, resolution: want.resolution || 'none' }, wantFinal: null, answerTurn: null, answerKind: null, answerLine: null, teachLines: [], secretMenu: null, confrontOnSecretMenu: false, postAnswerPicks: [], postAnswerThem: [] };
    }
    log(`=== seed ${_currentSeed} day ${day} — conversation with ${nm} (${vid}) ===`);
    let pmood = '?';
    try { pmood = _G.npcMood ? _G.npcMood(vid) : '?'; } catch (e) {}
    log(`occupation=${p.formerOccupation || p.occupation || '?'} temperament=${(p.personality && p.personality.temperament) || p.temperament || '?'} trust=${((_G.state.village.trust || {})[vid] ?? '?')} dead=${!!p.dead} mood=${pmood}`);
    log(`want: ${want.id || 'none'} (stage ${want.stage || 0}${want.fromSeed ? ', fromSeed' : ''})`);
    log('');
    log(`THEM: ${r0.line || '(no line)'}`);
    let r = r0;
    beginSitting(); // r103: fresh sitting (r95 sitting, unchanged), fresh rotation budget + betrayal branch
    // R184 Q1-PLACEPROBE: the place-lesson funnel — places the villager
    // knows at sitting start, ask_field picks, and the lines they drew.
    // Read-only state reads; the picker is untouched.
    const _placeProbe = { day, vid: String(vid), placesKnown: 0, askFieldPicks: 0, askFieldLines: [] };
    try { const _ag = _G.agencyState ? _G.agencyState() : null; const _kn = _ag && _ag.know && _ag.know[vid]; _placeProbe.placesKnown = ((_kn && _kn.places) || []).length; } catch (e) {}
    for (let turn = 0; turn < 8; turn++) {
      let choices = (r.choices && r.choices.length) ? r.choices : null;
      if (!choices) { try { choices = _G.convoChoices(vid); } catch (e) { choices = []; } }
      // R88 M4-LOOP: log the offered menu every turn, so the analyzer can
      // tell whether dlg:commit is re-offered after a refused commit in
      // this sitting (a refused commit resolves the want, so a re-offer
      // for the same want would be the loop shape).
      log(`(offered=${(choices || []).map(x => x && x.id).filter(Boolean).join(',')})`);
      // R287 Q6: the bearer-end urgency for this turn (live Game read; a
      // missing/unready Game reads false and the picker behaves as before).
      let _urgentFavorEnd = false;
      try { _urgentFavorEnd = typeof _G.convoFavorEndUrgent === 'function' && !!_G.convoFavorEndUrgent(vid); } catch (e) { _urgentFavorEnd = false; }
      const pick = pickChoice(choices, turn, _urgentFavorEnd);
      if (_secretRec) {
        if (turn === 0) _secretRec.firstMenu = (choices || []).map(x => ({ id: x && x.id, label: x && x.label }));
        if (pick) {
          _secretRec.picks.push(pick.id); if (pick.id === 'teach') _secretRec.teachPicks++;
          // R122 Q2-POSTSECRET: the turn the confession is answered, and
          // everything after it. The answer's own reply line is NOT a
          // post-answer line (it is captured by the turn > answerTurn
          // rule below); picks after the answer turn are.
          if (pick.id && pick.id.indexOf('secret:') === 0 && _secretRec.answerTurn == null) {
            _secretRec.answerTurn = turn; _secretRec.answerKind = pick.id;
            // R124 Q2-CONFRONT: the menu that actually answers the
            // confession (not necessarily turn 0 — a betrayal menu can
            // precede it), and whether a confront:* id rides it.
            _secretRec.secretMenu = (choices || []).map(x => ({ id: x && x.id, label: x && x.label }));
            _secretRec.confrontOnSecretMenu = (choices || []).some(x => x && x.id && x.id.indexOf('confront:') === 0);
          }
          else if (_secretRec.answerTurn != null) _secretRec.postAnswerPicks.push(pick.id);
        }
      }
      if (pick) _arcPicks.push(pick.id); // R116 Q1-LANGARC: picks pressed, incl. leave
      // R114 Q1-LANGGATE: record every turn a bond:/link: choice is offered.
      // _ctx is the current seed's ctx (set in runSeed); a missing _ctx
      // skips recording rather than breaking the sitting.
      try {
        const rc = _ctx;
        if (rc) {
          const ids = (choices || []).map(x => x && x.id).filter(Boolean);
          if (ids.some(id => id.indexOf('bond:') === 0 || id.indexOf('link:') === 0)) {
            (rc.langGateOffers = rc.langGateOffers || []).push({ day, vid: String(vid), comm: commLevelOf(vid), offered: ids.filter(id => id.indexOf('bond:') === 0 || id.indexOf('link:') === 0), picked: (pick && pick.id) || null });
          }
        }
      } catch (e) { try { if (_ctx) (_ctx.shipWrapErrors = _ctx.shipWrapErrors || []).push('langGateOffer:' + String(e && e.message)); } catch (e2) {} }
      if (!pick || pick.id === 'leave') { log('YOU: (leave)'); break; }
      log(`YOU: [${pick.id}] ${pick.label}`);
      r = _G.convoTurn(vid, pick.id);
      if (r.line) log(`THEM: ${r.line}`);
      // R184 Q1-PLACEPROBE: count ask_field picks and keep their lines.
      if (pick.id === 'agency:ask_field') { _placeProbe.askFieldPicks++; if (r.line) _placeProbe.askFieldLines.push(String(r.line)); }
      // R125 Q1-VARIETY: the answer's own reply line (turn === answerTurn)
      // and the teach lines — the variety instrument reads these, not the
      // post-answer follow-ups. The answer line is captured here, on its
      // own turn, exactly once.
      if (_secretRec && _secretRec.answerTurn != null && turn === _secretRec.answerTurn && r.line) _secretRec.answerLine = String(r.line);
      if (_secretRec && pick.id === 'teach' && r.line) _secretRec.teachLines.push(String(r.line));
      // R122 Q2-POSTSECRET: THEM lines strictly AFTER the answer turn.
      // The resolve line itself (turn === answerTurn) is the answer, not
      // the follow-up; only later turns show whether the sitting lives on.
      if (_secretRec && _secretRec.answerTurn != null && turn > _secretRec.answerTurn && r.line) _secretRec.postAnswerThem.push(String(r.line));
      const w = (_G.convoGet(vid).want) || {};
      // R88 M4-LOOP: the resolution disambiguates a refused commit
      // (stage 3 / stated) from a successful one (stage 3 / promised) --
      // stage alone cannot tell them apart post-fix.
      log(`(want=${w.id || 'none'} stage=${w.stage || 0} resolution=${w.resolution || 'none'})`);
      if (r.ended) { log('(ended by engine)'); break; }
    }
    // R218 Q2: transcript length before endConvo, so the winddown sayLines
    // (exit line, close/lapse beat, mood goodbye) can be logged — the r213
    // driver never recorded them (A2a) and the r214 plain-parting pool was
    // unobservable on a panel. Read-only logging of lines already spoken.
    let _tLenBefore = 0;
    try { _tLenBefore = ((_G.convoGet(vid) || {}).transcript || []).length; } catch (e) {}
    let endR = null;
    try { endR = _G.endConvo(vid, 'done'); } catch (e) { log('endConvo ERROR: ' + (e && e.message)); }
    // R189 Q1: record the sitting's favor ledger movement (start -> end).
    try { if (_ctx) { (_ctx.favorTraceSittings = _ctx.favorTraceSittings || []).push({ day, vid: String(vid), start: _ftStart, end: favorSnap() }); } } catch (e) {}
    if (endR && endR.line) log(`closing line: ${endR.line}`);
    const c2 = _G.convoGet(vid);
    // R269 Q4 (footer fix): the dump below is the GOODBYE sequence
    // endConvo just spoke (exit line, want-close, close/lapse beat, mood
    // goodbye) — not winddown beats. Its first entry IS the exit line
    // already logged as the closing line above, so it is skipped here:
    // the r245–r249 "closing-line duplication" watch was this double-log
    // (the game spoke the line once; the transcript's own VERBATIM
    // REPEATS scan is the ground truth for real repeats).
    try {
      const _wd = ((c2 && c2.transcript) || []).slice(_tLenBefore).filter(e => e && e.who === 'them');
      const _wd2 = (endR && endR.line) ? _wd.filter((e, i) => !(i === 0 && String(e.text) === String(endR.line))) : _wd;
      for (const _w of _wd2) log('goodbye THEM: ' + String(_w.text));
    } catch (e) {}
    const w2 = (c2 && c2.want) || {};
    if (_secretRec) {
      _secretRec.wantFinal = { id: w2.id || 'none', stage: w2.stage || 0, resolution: w2.resolution || 'none' };
      try { if (_ctx) { (_ctx.secretSittings = _ctx.secretSittings || []).push(_secretRec); } } catch (e) { try { if (_ctx) (_ctx.shipWrapErrors = _ctx.shipWrapErrors || []).push('secretSitting:' + String(e && e.message)); } catch (e2) {} }
    }
    log(`betrayal branch: ${_betrayalModeThisSitting || 'none'}`);
    log(`want final: id=${w2.id || 'none'} stage=${w2.stage || 0} resolution=${w2.resolution || 'none'}`);
    const t = (c2 && c2.transcript) || [];
    const themLines = t.filter(e => e.who === 'them').map(e => String(e.text));
    const dupes = themLines.filter((x, i) => themLines.indexOf(x) !== i);
    if (dupes.length) log(`!! VERBATIM REPEATS: ${dupes.slice(0, 3).join(' || ').slice(0, 240)}`);
    // R116 Q1-LANGARC + talkedSittings (r114 metric-review proposal):
    // record the sitting — every sitting for talked-while-live, and the
    // exposure/comm before/after for sittings that opened at comm 'none'
    // (the arc's population; a mid-sitting flip is still captured because
    // the gate is on comm BEFORE). Read-only state reads; the sitting
    // itself already happened.
    try {
      const rc = _ctx;
      if (rc) {
        (rc.talkedSittings = rc.talkedSittings || []).push({ day, vid: String(vid), q1Request: !!(opts && opts.q1Request), q1FavorEnd: !!(opts && opts.q1FavorEnd) });
        // R184 Q1-PLACEPROBE: the sitting's funnel record.
        (rc.placeProbeSittings = rc.placeProbeSittings || []).push(_placeProbe);
        // R187 Q1-SECRETPROBE: hasSecret read now — the prototype is
        // cached on the villager by convoOpening (synthPrototype always
        // sets a secret; a hand-authored prototype may not).
        try { const _pp = person(vid) || {}; const _pr = _pp.prototype || null; if (_pr) _secretProbe.hasSecret = !!_pr.secret; } catch (e) {}
        (rc.secretProbeSittings = rc.secretProbeSittings || []).push(_secretProbe);
        if (_arcCommBefore === 'none') {
          (rc.langArcSittings = rc.langArcSittings || []).push({ day, vid: String(vid), lang: _arcLang,
            commBefore: _arcCommBefore, commAfter: commLevelOf(vid),
            expBefore: _arcExpBefore, expAfter: langExposureOf(_arcLang), picks: _arcPicks.slice() });
        }
      }
    } catch (e) { try { if (_ctx) (_ctx.shipWrapErrors = _ctx.shipWrapErrors || []).push('langArcSitting:' + String(e && e.message)); } catch (e2) {} }
  } catch (e) {
    log('CONVO ERROR: ' + (e && e.stack || e));
  }
  let out = L.join('\n');
  if (out.length > 200 * 1024) out = out.slice(0, 200 * 1024) + '\n[TRUNCATED at 200KB]';
  writeFileRetry(fp, out);
  return fp;
}

// R103: villager-goal snapshot (OBSERVER-PURE — reads only, never steers).
// vgoalState reads the stored {top, sinceDay} record (the dawn lottery
// creates the same record on first objPick); vgoalWeights is pure
// arithmetic; objOf reads the current objective. vgoalTop and
// vgoalBiasCands are NEVER called here: vgoalTop runs the commitment
// write and vgoalBiasCands writes weights onto candidates, so calling
// either from the snapshot would steer the game it measures.
const GOAL_LINES = {
  party_up: 'Company makes the road shorter.',
  gear_up: 'Good kit is the difference out there.',
  bank_veterans: "There's a kill out there with their name on it.",
  build_standing: 'The village needs friends beyond the fire.',
  food_security: "The pantry won't fill itself.",
  bonds: "They've been meaning to check on their people.",
  knowledge: "There's something they still need to learn.",
  safety: 'Better close to the fire today.',
};
const GOAL_KINDS = {
  party_up: ['VISIT'], gear_up: ['FORAGE', 'TRAPS'], bank_veterans: ['HUNT'],
  build_standing: ['VISIT'], food_security: ['FORAGE', 'WATER', 'HAUL'],
  bonds: ['VISIT', 'HAVEN_CHORE'], knowledge: ['SEEK'], safety: ['HAVEN_CHORE'],
};
function goalSnap(day) {
  const snap = { day, villagers: [] };
  try {
    const roster = (_G.state.village.roster || []).filter(id => id !== _G.villagerId);
    for (const id of roster) {
      let p = {}; try { p = person(id) || {}; } catch (e) {}
      if (p.dead) continue;
      let st = null, weights = null, obj = null;
      try { st = _G.vgoalState ? _G.vgoalState(id) : null; } catch (e) {}
      try { weights = _G.vgoalWeights ? _G.vgoalWeights(id) : null; } catch (e) {}
      try { obj = _G.objOf ? _G.objOf(id) : null; } catch (e) {}
      snap.villagers.push({
        vid: id, name: vname(id),
        npcGoal: p.npcGoal || (p.goals && p.goals[0]) || null,
        temper: p.npcTemper || p.temper || null,
        top: st ? st.top : null, sinceDay: st ? st.sinceDay : null,
        weights: weights || null,
        objKind: obj ? (obj.kind || null) : null,
        objState: obj ? (obj.state || null) : null,
        objGoal: obj ? (obj.goal || null) : null,
        objGoalLine: obj ? (obj.goalLine || null) : null,
      });
    }
  } catch (e) { snap.err = String(e && e.message); }
  return snap;
}
function goalLineCounts() {
  const counts = {}; let total = 0;
  for (const g in GOAL_LINES) counts[g] = 0;
  for (const line of capture) {
    for (const g in GOAL_LINES) {
      if (line.indexOf(GOAL_LINES[g]) !== -1) { counts[g]++; total++; break; }
    }
  }
  return { counts, total };
}

// R89: meat-chain census -- meat_* items by container x foodState, plus the
// codex foodSafe / foodTested set. Harness-only reads; zero gameplay effect.
function meatCensus() {
  const day = gday();
  const isMeat = (it) => it && String(it.plantId || '').indexOf('meat_') === 0;
  const gated = (it) => { try { return _G.monsterMeatGated(String(it.plantId).slice(5)); } catch (e) { return false; } };
  const summarize = (arr) => (arr || []).filter(it => isMeat(it) && gated(it))
    .map(it => ({ plantId: it.plantId, foodState: it.foodState || '?', units: it.units || 0, kcalEach: it.kcalEach || 0 }));
  let counter = [];
  try { counter = summarize(_G.prepStash ? _G.prepStash() : []); } catch (e) {}
  let foodSafe = [], foodTested = {};
  try {
    for (const [k, v] of Object.entries((_G.state.codex || {}).monsters || {})) {
      if (v.foodSafe) foodSafe.push(k);
      if (v.foodTested) foodTested[k] = v.foodTested;
    }
  } catch (e) {}
  return { day,
    inv: summarize((_G.state.scholar || {}).inventory),
    pantry: summarize((_G.state.village || {}).pantry),
    counter, foodSafe, foodTested };
}

// R187 Q1-SECRETPROBE (Amendment A1): game-level confession count at
// seed end. The only setter of c.secretShared is the secret branch
// itself (conversation.js:3458), so a true flag means that villager's
// secret fired in some conversation — driver sitting or policy talkTo.
// Read-only.
function secretSharedEnd() {
  const out = { count: 0, vids: [] };
  try {
    const conv = (_G.state.village || {}).conv || {};
    for (const vid of Object.keys(conv)) {
      if (conv[vid] && conv[vid].secretShared) { out.count++; out.vids.push(String(vid)); }
    }
  } catch (e) {}
  return out;
}

// ---- census ----
// R87 SH4: dead ids must never appear in npcIds() (pure filter, safe to call).
function deadCheck(day) {
  let roster = [], npc = [];
  try { roster = ((_G.state.village || {}).roster || []).slice(); } catch (e) { roster = []; }
  try { npc = (_G.npcIds ? _G.npcIds() : []) || []; } catch (e) { npc = []; }
  const dead = roster.filter(id => { try { return !!person(id).dead; } catch (e2) { return false; } });
  return { day, rosterN: roster.length, deadN: dead.length, deadInNpcIds: npc.filter(id => dead.indexOf(id) >= 0) };
}
// R87 SH3 opportunity scan (read-only): home villagers with a ranged weapon
// and fewer than one batch (5) of matching ammo. Runs daily from policy.daily.
function shipAmmoOppScan(ctx) {
  try { ctx.shipAmmoOppScans = (ctx.shipAmmoOppScans || 0) + 1; } catch (e) { /* counter only */ }
  try {
    const v = (_G.state && _G.state.village) || {};
    const roster = v.roster || [];
    const away = v.away || {};
    const defs = (_G.data && _G.data.items) || [];
    const opps = [];
    for (const id of roster) {
      try {
        if (id === _G.villagerId) continue;
        if (away[id]) continue;
        const p = person(id);
        if (!p || p.dead) continue;
        let rwId = null, ammoId = null;
        const rw = (p.equipped || {}).ranged || null;
        if (rw) {
          rwId = rw.itemId || rw.id;
          try { const d = defs.find(x => x.id === rwId); ammoId = (d && d.weapon && d.weapon.ammo) || null; } catch (e2) { ammoId = null; }
        }
        if (!ammoId) {
          for (const e of (p.items || [])) {
            const eid = (typeof e === 'string') ? e : (e && (e.itemId || e.id));
            if (!eid) continue;
            let d = null;
            try { d = defs.find(x => x.id === eid); } catch (e2) { d = null; }
            if (d && d.weapon && d.weapon.ammo) { rwId = eid; ammoId = d.weapon.ammo; break; }
          }
        }
        if (!ammoId || (ammoId !== 'arrow' && ammoId !== 'bolt')) continue;
        let n = 0;
        for (const e of (p.items || [])) { const eid = (typeof e === 'string') ? e : (e && (e.itemId || e.id || e.material)); if (eid === ammoId) n += (typeof e === 'string') ? 1 : (e.units || 1); }
        if (n < 5) opps.push({ vid: String(id), weapon: String(rwId), ammo: ammoId, carried: n });
      } catch (e2) { /* per-villager skip */ }
    }
    if (opps.length) ctx.shipAmmoOpp.push({ day: gday(), opps: opps });
  } catch (e) { ctx.shipWrapErrors.push('ammoOppScan:' + String(e && e.message)); }
}
function popAlive() {
  try { return (_G.state.village.roster || []).filter(id => !person(id).dead).length; } catch (e) { return null; }
}
function deathsSoFar() {
  try { return (_G.state.telemetry || []).filter(e => e && e.type === 'death'); } catch (e) { return []; }
}
// r227 Q1-TITAN-MUSTER entity fingerprint (r223 fork, verbatim except
// the added `lingering` flag, which the analyzer needs to count lingerer
// days): the stable identity available for a world-monster entity.
// lingerKey is the per-entity token (lingerers only); wild monsters carry
// no engine instance id, so the fingerprint is (id + hp + tile + position
// + veteran) joined against the daily monsterWatch census — a
// fought-and-survived beast keeps its wounds, a fresh spawn is full HP.
function monsterFingerprint(m) {
  if (!m) return null;
  return { key: m.lingerKey || null, id: m.id || null, wave: (m.wave != null ? (m.wave | 0) : null),
    tx: (m.tx != null ? (m.tx | 0) : null), ty: (m.ty != null ? (m.ty | 0) : null),
    mx: (m.mx != null ? (m.mx | 0) : null), my: (m.my != null ? (m.my | 0) : null),
    hp: (m.hp != null ? Math.round(m.hp) : null), maxHp: (m.maxHp != null ? Math.round(m.maxHp) : null),
    veteran: !!m.veteran, lingering: !!m.lingering };
}

// ---- R227 Q1-MUSTER-POLICY (driver-only; no src/js change) ----
// The competent player uses the muster machine when the Herald's omen
// locates (stage >= 2) and the Herald is present on the world census:
// sound the call, sit the war council once, commit Haven's blades
// (two-tap) once. musterDecision is PURE (testable without the game);
// musterPlay executes it against the live Game and logs every decision.
// Safety rules (prereg): the call sounds ONCE per link-count change
// (a refusal costs trust −8 per call — never sound daily); the council
// is sat once per located omen; one commit cycle per muster. Days with
// no decision log nothing (the absence is data — see titanEnd).
// R236 GROWTH AMENDMENT (driver-only): the growth line is the game's own
// word that a re-sounded call would bring more blades — so when the line
// fired since the last call (growthHeard), the competent player re-sounds
// the call that day. The flag is day-scoped (set by the say-wrap on the
// dawn the line fires) and resets when the call sounds, so it can never
// cause a daily re-sound on its own.
const TITAN_IDS = ['herald', 'nielsen', 'finale'];
function musterDecision(s) {
  // s: { omenStage, heraldPresent, links, musterReady, havenBlades,
  //   calledLinks (null = never called), councilDone, committed,
  //   growthHeard, havenGain (fresh Haven volunteers this morning) }
  // Returns { call, council, commit } — what the policy does today.
  if (!s || s.omenStage < 2 || !s.heraldPresent) return { call: false, council: false, commit: false };
  if (s.musterReady) return { call: false, council: false, commit: false };
  const call = (s.calledLinks == null) || (s.links > s.calledLinks) || !!s.growthHeard;
  const council = !s.councilDone;
  // r236 pilot-2: commit is once-per-muster — BUT a growth line naming
  // FRESH Haven volunteers re-opens it. The line promises Haven blades
  // the call can never bring (the call brings allies only); if the policy
  // never re-commits, the promise sits unharvested (103901 pilot-2: two
  // lines named 1 then 2 Haven volunteers, both growth-calls harvested 0).
  // Re-commit only on fresh Haven growth, and never past the cap of 3.
  const commit = (!s.committed || (!!s.growthHeard && (s.havenGain || 0) > 0)) && (s.havenBlades || 0) < 3;
  return { call, council, commit };
}
// r237 F2 — STOOD-DOWN MUSTER RESET (pure, testable): a muster that
// HAD blades and is now empty has dissolved (the win-plan departure
// calls titanStandDown, which nulls the muster and releases the
// committed). The driver's per-muster flags must re-arm or the next
// muster never commits Haven (r236 103906: 3 Haven blades sat free for
// 5 days at 8/10). Deliberately FALSE when the muster never had blades:
// a refused call (0 allies) must not re-sound daily at −8 trust/call.
function musterDissolveReset(s) {
  if (!s || !s.hadBlades) return false;
  return ((s.allies || 0) + (s.haven || 0)) === 0;
}
function musterCounts(G) {
  // Current muster size for the Herald, read-only.
  let allies = 0, haven = 0, ready = false;
  try {
    const st = (G.state || {}).titans || {};
    const m = (st.musters || {}).herald || null;
    allies = (m && m.allies) ? m.allies.length : 0;
    haven = (m && m.haven) ? m.haven.length : 0;
  } catch (e) {}
  try { ready = (typeof G.titanMusterReady === 'function') ? !!G.titanMusterReady('herald') : false; } catch (e) {}
  return { allies, haven, ready };
}
function musterPlay(G, ctx) {
  // Called once per game day from the top of policy.upkeep (r237 F1:
  // FIRST, before goInside and before the part's wait — the growth line
  // fires at dawn and the volunteer pool drains as the day's assignments
  // send villagers out). Day-guarded: runDays calls upkeep 3x per day
  // (once per part), so only the first call acts. The snapshot still
  // records on a fight-active day (so the analyzer never sees a line day
  // with no growth row); only the decision defers, carrying the heard
  // growth one day forward.
  try {
    if (ctx._musterPlayDay === gday()) return;
    ctx._musterPlayDay = gday();
    const st = (G.state || {}).titans || {};
    const omen = (st.omens || {}).herald || null;
    const stage = (omen && omen.stage) || 0;
    // r243 Q1-PROBE (staged departure, probe seed only): at the first dawn
    // where the muster already holds blades and the omen is located, remove
    // the herald from state.worldMonsters — the same world state a natural
    // departure produces (worldMonsters() reads that array live; titans
    // arrive by omen only and are never re-added) — so the stand-down rule
    // fires that same morning. Once per run; never on a panel seed; never
    // when slain or mid-fight (the verb refuses mid-fight; the probe
    // defers to the next dawn instead).
    if (ctx._probeSeed && !ctx._probeFired) {
      try {
        const _pc = musterCounts(G);
        let _pPresent = false;
        try { const _w = (typeof G.worldMonsters === 'function') ? G.worldMonsters() : []; _pPresent = (_w || []).some(m => m && m.id === 'herald'); } catch (e) {}
        let _pSlain = false;
        try { _pSlain = !!((st.slain || {}).herald); } catch (e) {}
        let _pFight = false;
        try { _pFight = !!(G.tbfight && !G.tbfight.over); } catch (e) {}
        if (stage >= 2 && (_pc.allies + _pc.haven) > 0 && _pPresent && !_pSlain && !_pFight) {
          let _removed = 0;
          try {
            const _wm = (G.state || {}).worldMonsters || [];
            for (let _i = _wm.length - 1; _i >= 0; _i--) { if (_wm[_i] && _wm[_i].id === 'herald') { _wm.splice(_i, 1); _removed++; } }
          } catch (e) {}
          ctx._probeFired = true;
          (ctx.probeLog = ctx.probeLog || []).push({ day: gday(), probe: 'staged-departure', stage, before: _pc, removed: _removed });
        }
      } catch (e) {}
    }
    let present = false;
    try {
      const wms = (typeof G.worldMonsters === 'function') ? G.worldMonsters() : [];
      present = (wms || []).some(m => m && m.id === 'herald');
    } catch (e) {}
    let links = 0;
    try { links = (G.hierarchyState ? G.hierarchyState() : []).length; } catch (e) {}
    const before = musterCounts(G);
    // r237 F2: a muster that had blades and is now empty has dissolved —
    // re-arm the per-muster flags so the NEXT muster can call, council,
    // and commit fresh. A muster that never had blades (refused call)
    // does not reset: refusals still sound once per link-count change.
    if ((before.allies + before.haven) > 0) ctx._musterHadBlades = true;
    if (musterDissolveReset({ hadBlades: !!ctx._musterHadBlades, allies: before.allies, haven: before.haven })) {
      ctx._musterCalledLinks = null;
      ctx._musterCouncilDone = false;
      ctx._musterCommitted = false;
      ctx._musterHadBlades = false;
      (ctx.musterResets = ctx.musterResets || []).push({ day: gday(), reason: 'stood-down', before: { allies: before.allies, haven: before.haven } });
    }
    // R235 Q2-COALITION: daily muster totals while a located Herald is
    // present — the analyzer measures days spent 1-2 blades short of 10.
    // Read-only; recorded whether or not a decision fires today.
    try {
      if (stage >= 2 && present) {
        (ctx.coalitionWatch = ctx.coalitionWatch || []).push({ day: gday(), allies: before.allies, haven: before.haven, total: before.allies + before.haven, ready: before.ready });
      }
    } catch (e) {}
    // R236 Q1-GROWTH: daily growth projection while a located Herald is
    // present — Game.titanMusterGrowth is PURE (no roster generation, no
    // RNG, no mutation), so this read cannot move the game. Recorded
    // whether or not a decision fires today; the analyzer joins it to
    // growthHeard + musterLog to judge the line in the wild. Dawn series
    // (r237 F1: musterPlay runs first in policy.upkeep, before any wait)
    // — the right comparator for the dawn line.
    let _havenGain = 0;
    try {
      if (stage >= 2 && present && typeof G.titanMusterGrowth === 'function') {
        const _gw = G.titanMusterGrowth('herald');
        if (_gw) {
          _havenGain = _gw.havenGain || 0;
          let _top = null;
          (_gw.links || []).forEach(function (l) { if (l.gain > 0 && (!_top || l.gain > _top.gain)) _top = l; });
          (ctx.growthWatch = ctx.growthWatch || []).push({ day: gday(), current: _gw.current, harvestable: _gw.harvestable, total: _gw.total, need: _gw.need, havenGain: _gw.havenGain, topGain: _top ? _top.gain : 0, topName: _top ? _top.name : null, ready: !!_gw.ready,
            vols: (typeof _G.titanVolunteers === 'function' ? _G.titanVolunteers().length : null),
            party: (typeof _G.travelingWith === 'function' ? _G.travelingWith().length : null),
            havenValid: _gw.havenValid, havenRaw: _gw.volunteers,
            // R245 Q1-COOLED: per-link detail so the analyzer (and the
            // people check) can see WHICH fire's growth died between
            // dawn and the call. gain = contribution (0 when the link
            // would refuse); the call's fresh projection is the same
            // shape, so a cooled day is diagnosable from the row alone.
            links: (_gw.links || []).map(function (l) { return { villageId: l.villageId, name: l.name, gain: l.contribution, freeAdults: l.freeAdults, trust: l.trust, opinion: l.opinion, wouldRefuse: l.wouldRefuse, quota: l.quota, already: l.already }; }) });
        }
      }
    } catch (e) {}
    // r237 F1 guard: a fight active at the first upkeep means the scholar
    // cannot sound a call this morning — skip the DECISION (the snapshot
    // above still recorded, so the analyzer never sees a line day with no
    // growth row), and carry a heard growth line one day forward so it is
    // not lost to the frozen fight. The day-guard is already set, so this
    // day's decision does not retry; the next day's musterPlay consumes
    // the carried growth. A day with no heard line sets nothing.
    let _fightActive = false;
    try { _fightActive = !!(G.tbfight && !G.tbfight.over); } catch (e) {}
    if (_fightActive) {
      if (ctx._growthHeardDay === gday()) ctx._musterDeferredGrowth = true;
      return;
    }
    // r238 F1 (march gap — port of the r242 scale driver's muster-step
    // rule, herald-scoped): a muster standing for a titan that has LEFT
    // the world is stood down the first morning it is seen absent, so
    // the blades stop eating 1,000 kcal/blade/day for a fight that will
    // never come (r237 104602: 11 → 9 over ~35 days, no fight, no word).
    // The verb itself refuses mid-fight and returns null when slain, so
    // the !slain condition is belt-and-braces; a muster that never had
    // blades is untouched (nothing stands). The F2 dissolve-reset
    // re-arms the per-muster flags the next morning.
    let _slain = false;
    try { _slain = !!((st.slain || {}).herald); } catch (e) {}
    if ((before.allies + before.haven) > 0 && !present && !_slain) {
      let _sd = null;
      try { if (typeof G.titanStandDown === 'function') _sd = G.titanStandDown('herald'); } catch (e) { _sd = 'error:' + String((e && e.message) || e).slice(0, 80); }
      const _afterSd = musterCounts(G);
      (ctx.musterLog = ctx.musterLog || []).push({ day: gday(), stage, present, links, before,
        after: _afterSd, call: false, council: false, commit: false, growthHeard: false,
        held: 'stood-down', results: { standDown: (_sd === true ? 'stood-down' : (_sd == null ? 'no-verb-or-refused' : String(_sd).slice(0, 80))) } });
      return;
    }
    // r237 F1: a growth line heard on a fight-deferred day is carried
    // forward (see above) and consumed by this decision, like a same-day
    // hearing. The deferred flag is cleared here whether or not an action
    // fires — the growth is judged against today's pool, not yesterday's.
    const growthHeard = (ctx._growthHeardDay === gday()) || !!ctx._musterDeferredGrowth;
    ctx._musterDeferredGrowth = false;
    const dec = musterDecision({ omenStage: stage, heraldPresent: present, links,
      musterReady: before.ready, havenBlades: before.haven,
      calledLinks: (ctx._musterCalledLinks == null ? null : ctx._musterCalledLinks),
      councilDone: !!ctx._musterCouncilDone, committed: !!ctx._musterCommitted,
      growthHeard, havenGain: _havenGain });
    if (!dec.call && !dec.council && !dec.commit) return;
    const entry = { day: gday(), stage, present, links, before,
      call: dec.call, council: dec.council, commit: dec.commit, growthHeard, results: {} };
    if (dec.council && typeof G.titanWarCouncil === 'function') {
      try { const _cr = G.titanWarCouncil('herald'); entry.results.council = (typeof _cr === 'string' ? _cr : JSON.stringify(_cr || null) || 'sat').slice(0, 200); } catch (e) { entry.results.councilErr = String(e && e.message); }
      ctx._musterCouncilDone = true;
    }
    if (dec.call && typeof G.soundTitanCall === 'function') {
      try { entry.results.call = G.soundTitanCall('herald') ? 'answered' : 'none'; } catch (e) { entry.results.callErr = String(e && e.message); }
      ctx._musterCalledLinks = links;
      ctx._growthHeardDay = null; // growth consumed by the re-sound
    }
    if (dec.commit && typeof G.titanCommitOwn === 'function') {
      // TWO TAPS: the first tap names the volunteers and states the cost;
      // the second sends them. Both taps in the same daily tick.
      let r1 = null, r2 = null;
      try { r1 = G.titanCommitOwn('herald'); } catch (e) { entry.results.commitErr1 = String(e && e.message); }
      try { if (r1 === 'confirm') r2 = G.titanCommitOwn('herald'); } catch (e) { entry.results.commitErr2 = String(e && e.message); }
      entry.results.commit = { first: (r1 === 'confirm' ? 'confirm' : (r1 ? 'done' : 'none')), second: (r2 ? 'done' : 'none') };
      if (r2) ctx._musterCommitted = true;
      else if (r1 && r1 !== 'confirm') ctx._musterCommitted = true; // already marched / nothing left to commit
    }
    const after = musterCounts(G);
    entry.after = after;
    // R245 Q1-COOLED: a cooled call said the cooled line instead of
    // sounding — mark the entry so the analyzer exempts the line day
    // (the growth died between dawn and the call; the call cooled
    // honestly, it did not harvest). Clear the flag here so a later
    // call is not mis-marked.
    if (ctx._cooledHeardDay === gday()) { entry.cooled = true; ctx._cooledHeardDay = null; }
    // r237 F2: a muster that gains blades now HAS blades — record it
    // here as well as at the top, so a muster formed and stood down on
    // the SAME day still re-arms (the win-plan departure can stand a
    // muster down during daily play, hours after the morning call).
    if ((after.allies + after.haven) > 0) ctx._musterHadBlades = true;
    if (after.ready && !ctx._musterReadyDay) ctx._musterReadyDay = gday();
    (ctx.musterLog = ctx.musterLog || []).push(entry);
  } catch (e) { ctx.shipWrapErrors.push('musterPlay:' + String(e && e.message)); }
}

// R232 Q2-MARCH (r228 scale driver verbatim, adapted to this driver's
// ctx-per-seed rows): a ready muster walks to the lair. The fight engages
// the morning after the march returns the scholar to the lair tile — the
// engine sets pendingEncounter and the harness answers it after daily
// with startCombat, which the titan wrapper lets through ONLY with a
// complete muster (allies injected). One row per ready-muster titan per
// day (marched / on-tile / held + the first failing reason); absence of
// a row IS the no-ready-muster day. The step never marches without a
// ready muster, never outfits allies, never touches the finale/nielsen
// campaign gates. Holds use the r227-braced pattern: hold(...) then
// continue INSIDE the if — the bare-continue bug (r227 pilot) must not
// recur here. Day-guarded like musterPlay: runDays may call daily more
// than once per day.
function marchStep(G, ctx) {
  try {
    if (ctx._marchStepDay === gday()) return;
    ctx._marchStepDay = gday();
    const day = gday();
    let titans = [];
    try {
      const st = (G.state || {}).titans || {};
      const defs = (G.data && G.data.titans) || {};
      const ms = (typeof G.worldMonsters === 'function') ? (G.worldMonsters() || []) : [];
      for (const tid of Object.keys(st.omens || {})) {
        if (st.slain && st.slain[tid]) continue;
        const o = st.omens[tid];
        if (!o || o.stage < 2) continue;
        const def = defs[tid];
        if (!def) continue;
        const mon = ms.find(m => m && m.id === def.monster);
        if (!mon) continue; // located but not present in the world: nothing to march against
        let ready = false;
        try { ready = (typeof G.titanMusterReady === 'function') ? !!G.titanMusterReady(tid) : false; } catch (e) { ready = false; }
        if (!ready) continue; // short muster: the muster step owns the held rows; the march waits
        titans.push({ tid, def, mon, stage: o.stage, tx: mon.tx, ty: mon.ty });
      }
    } catch (e) {
      (ctx.marchWatch = ctx.marchWatch || []).push({ day, titan: null, held: 'step-error:' + String((e && e.message) || e).slice(0, 80) });
      return;
    }
    if (!titans.length) return; // no row: absence IS the no-ready-muster day
    for (const t of titans) {
      const row = { day, titan: t.tid, stage: t.stage, lair: [t.tx, t.ty], from: null, arrived: false, onTile: false, pending: false, held: null };
      const hold = (why) => { row.held = why; (ctx.marchWatch = ctx.marchWatch || []).push(row); };
      // Sanctity (partyfinish.sanctityOk): no fight/encounter/table in flight.
      try {
        if (G.over) { hold('over'); continue; }
        if (G.tbfight && !G.tbfight.over) { hold('tbfight'); continue; }
        if (G.pendingEncounter) { hold('pendingEncounter'); continue; }
        if (typeof G.tableActive === 'function' && G.tableActive()) { hold('tableActive'); continue; }
        const s = (G.state || {}).scholar || {};
        if (G._sleeping || s.insideTent) { hold('sleeping'); continue; }
      } catch (e) { hold('sanctity-error'); continue; }
      try { row.from = [G.map.px, G.map.py]; } catch (e) { row.from = null; }
      if (row.from && row.from[0] === t.tx && row.from[1] === t.ty) { row.onTile = true; row.arrived = true; (ctx.marchWatch = ctx.marchWatch || []).push(row); continue; }
      // Walk to the lair tile. walkTo stops at blockages, at a live fight,
      // and at a pending encounter (travelTo refuses) — the row records
      // where the walk actually ended.
      try {
        if (typeof walkTo !== 'function') { hold('no-walkto-fn'); continue; }
        walkTo(G, t.tx, t.ty);
      } catch (e) { hold('walk-error:' + String((e && e.message) || e).slice(0, 80)); continue; }
      try {
        const px = G.map.px, py = G.map.py;
        row.arrived = (px === t.tx && py === t.ty);
        if (!row.arrived) { hold('blocked-at:' + px + ',' + py); continue; }
      } catch (e) { hold('arrive-error:' + String((e && e.message) || e).slice(0, 80)); continue; }
      try { row.pending = !!(G.pendingEncounter && G.pendingMonsterId === t.def.monster); } catch (e) { row.pending = false; }
      try { ctx.marchCalls = (ctx.marchCalls | 0) + 1; } catch (e) {}
      (ctx.marchWatch = ctx.marchWatch || []).push(row);
    }
  } catch (e) { ctx.shipWrapErrors.push('marchStep:' + String(e && e.message)); }
}

// R232 Q1-SLAIN-FIELD instruments (read-only state reads for titanEnd):
// the titan monster ids (from data.titans, fallback to the known list),
// the death-telemetry rows for those ids, and the villageSlain kill
// ledger for those ids. The analyzer joins them to find field kills.
function titanMonsterIds(G) {
  try {
    const defs = (G.data && G.data.titans) || {};
    const ids = [];
    Object.keys(defs).forEach(function (tid) {
      const def = defs[tid];
      if (def && def.monster && ids.indexOf(def.monster) < 0) ids.push(def.monster);
    });
    if (ids.length) return ids;
  } catch (e) {}
  return ['herald', 'nielsen', 'finale', 'network_heart'];
}
function titanDeathTele(G) {
  try {
    const ids = titanMonsterIds(G);
    return ((G.state || {}).telemetry || []).filter(function (e) {
      return e && e.type === 'death' && ids.indexOf(e.who) >= 0;
    }).map(function (e) { return { day: e.day || 0, who: e.who, cause: e.cause || '?', wave: (e.wave == null ? null : e.wave) }; });
  } catch (e) { return { err: String(e && e.message) }; }
}
function villageSlainTitan(G) {
  try {
    const ids = titanMonsterIds(G);
    const slain = (G.state || {}).villageSlain || {};
    const out = {};
    ids.forEach(function (id) { if (slain[id]) out[id] = slain[id]; });
    return out;
  } catch (e) { return { err: String(e && e.message) }; }
}

function buildCensus() {
  const roster = (_G.state.village && _G.state.village.roster) || [];
  const trust = (_G.state.village && _G.state.village.trust) || {};
  return roster.map(id => {
    const p = person(id);
    let plants = 0;
    try { plants = (_G.plantsKnownBy(id) || []).length; } catch (e) {}
    let ax = null;
    try { ax = _G.agencyOf ? _G.agencyOf(id) : null; } catch (e) {}
    let mood = null;
    try { mood = _G.npcMood ? _G.npcMood(id) : null; } catch (e) {}
    return {
      id, name: vname(id), alive: !p.dead,
      occupation: p.formerOccupation || p.occupation || null,
      temperament: (p.personality && p.personality.temperament) || p.temperament || null,
      trust: (trust[id] !== undefined) ? trust[id] : null,
      mood, plantsKnown: plants,
      agencyXP: (ax && typeof ax === 'object' && ax.xp != null) ? ax.xp : (typeof ax === 'number' ? ax : null),
    };
  });
}

// ---- R40 ARMOR CENSUS (harness-only reads; zero gameplay effect) ----
// How much of the village is actually wearing protection, and what the
// stockpile looks like. Mirrors standing.js's armor-bar read path.
function armorCensus() {
  const S = (typeof globalThis !== 'undefined' && globalThis.Scattering) || {};
  const eq = S.equipment || null;
  const itemDefs = (_G.data && _G.data.items) || [];
  const day = gday();
  let havenTier = null;
  try { havenTier = _G.havenTier ? _G.havenTier() : null; } catch (e) {}
  let scholarArmor = null;
  try { scholarArmor = (_G.armorBonus && typeof _G.armorBonus === 'function') ? (_G.armorBonus() | 0) : null; } catch (e) {}
  let scholarSlots = null;
  try { scholarSlots = Object.keys((_G.state.scholar || {}).equipped || {}); } catch (e) {}
  const roster = ((_G.state.village || {}).roster) || [];
  const armored = [];
  for (const vid of roster) {
    try {
      const p = person(vid);
      if (!p || p.dead) continue;
      const holder = (vid === _G.villagerId)
        ? { equipped: ((_G.state.scholar || {}).equipped || {}) }
        : { equipped: (p.equipped || {}) };
      let ap = 0, torsoId = null;
      if (eq && typeof eq.armorOf === 'function') ap = eq.armorOf(holder, itemDefs) || 0;
      try { const t = (holder.equipped || {}).torso || {}; torsoId = t.itemId || t.id || null; } catch (e2) {}
      if (ap > 0) armored.push({ vid, name: vname(vid), ap, torso: torsoId, scholar: vid === _G.villagerId });
    } catch (e) {}
  }
  // crafted armor items floating around (scholar pack, pantry, villager packs)
  const crafted = { bark_armor: 0, hide_armor: 0, other: 0 };
  try {
    const isArmorId = (it) => {
      const id = (it && (it.itemId || it.id)) || '';
      if (!id) return null;
      const d = itemDefs.find(x => x && x.id === id);
      return (d && d.armor) ? id : null;
    };
    const scan = (arr) => {
      for (const it of (arr || [])) {
        const id = isArmorId(it);
        if (!id) continue;
        if (id === 'bark_armor') crafted.bark_armor++;
        else if (id === 'hide_armor') crafted.hide_armor++;
        else crafted.other++;
      }
    };
    scan((_G.state.scholar || {}).inventory);
    scan(((_G.state.village || {}).pantry) || []);
    for (const vid of roster) { try { scan((person(vid) || {}).items); } catch (e) {} }
  } catch (e) {}
  return { day, havenTier, scholarArmor, scholarSlots, armoredVillagers: armored, crafted };
}
// Readiness snapshot for the wave gate (waves 4-5 are readiness-gated;
// 1-3 always ready). Which of the four bars is short?
function readinessSnap(w) {
  try {
    const r = (_G.waveCombatReadiness && typeof _G.waveCombatReadiness === 'function') ? _G.waveCombatReadiness(w) : null;
    if (!r) return null;
    return { day: gday(), wave: w, ready: !!r.ready, armored: r.armored, armed: r.armed, tricks: r.tricks, veterans: r.veterans, demand: r.demand || null, short: r.short || [] };
  } catch (e) { return { err: String(e && e.message) }; }
}

// ---- R12 M7 mood-honesty audit ----
// Per living roster villager: the census mood, the needs snapshot npcMood
// actually consults, the 10-day memory history (gift/saved/ignored/
// promise_broken...), their own 10-day disease/cured/trust events, plus the
// village-wide 10-day death and contest context and the village grief/cheer
// fields that npcMood consults. Verdicts are a human sense-read afterwards.
function moodAudit() {
  const day = gday();
  const v = (_G.state && _G.state.village) || {};
  const tel = (_G.state && _G.state.telemetry) || [];
  const in10 = (e) => e && (day - ((e.day || 0))) <= 10;
  const deaths10 = tel.filter(e => e && e.type === 'death' && in10(e))
    .map(e => ({ day: e.day, who: e.who, cause: String(e.cause || '').slice(0, 80), kind: e.kind, player: !!e.player }));
  const contests10 = tel.filter(e => e && (e.type === 'contest_fired' || e.type === 'contest_end') && in10(e))
    .map(e => ({ day: e.day, type: e.type, id: e.contestId || e.id }));
  return (v.roster || []).map(id => {
    const p = person(id);
    let mood = null, n = null;
    try { mood = _G.npcMood ? _G.npcMood(id) : null; } catch (e) {}
    try { const nn = _G.npcNeeds(id); n = { hunger: nn.hunger, fear: nn.fear, social: nn.social, energy: nn.energy }; } catch (e) {}
    const mem = (((v.memory || {})[id] || []).filter(in10))
      .map(m => ({ t: m.t, day: m.day, note: String(m.note || '').slice(0, 120) }));
    const mine = (e) => e && e.target === id;
    return {
      id, name: vname(id), alive: !p.dead, mood, needs: n,
      trust: (v.trust || {})[id],
      memories10d: mem,
      disease10d: tel.filter(e => e && e.type === 'disease' && in10(e) && mine(e)).map(e => ({ day: e.day, id: e.id, pool: e.pool })),
      cured10d: tel.filter(e => e && e.type === 'cured' && in10(e) && mine(e)).map(e => ({ day: e.day, id: e.id })),
      trust10d: tel.filter(e => e && e.type === 'trust' && in10(e) && e.who === id).map(e => ({ day: e.day, delta: e.delta, reason: String(e.reason || '').slice(0, 60) })),
      deaths10d: deaths10, contests10d: contests10,
      villageGrief: v.grief || 0, villageCheer: v.cheer || 0,
    };
  });
}

async function runSeed(seed) {
  _currentSeed = seed;
  capture = [];
  captureDays = []; // r212: reset in lockstep with capture
  _goalLineScanIdx = 0; // R116 Q2: goal-line scan restarts with the capture
  console.log(`\n########## SEED ${seed} POLICY=${POLICY} (PROBE_W3=${PROBE_W3}) ##########`);
  const { Game } = await loadGame({ seed, mode: 'journey-deepening-' + TAG + '-POLICYX', fullTelemetry: true });
  _G = Game;
  // wrap say/sysSay/emit for text capture (sim-harness silences say/sysSay)
  const _say = Game.say, _sys = Game.sysSay, _emit = Game.emit;
  // R235 Q1-REFUSAL-HEARD: count the spoken muster-gate refusal line
  // ("You cannot face this alone") per titan per day. The fix dedupes the
  // SPOKEN line to once per titan per day while the outcomes log still
  // records every refusal — so the join of this count to the outcomes
  // log is the wild verification. The line text is unique to the
  // muster gate (the campaign-gate refusal says its own reason).
  const REFUSALHEARD = [];
  const _rhDay = () => { try { return (Game.state.scholar || {}).day || 0; } catch (e) { return 0; } };
  // R236 Q1-GROWTH-HEARD: count the spoken muster-growth line ("The fires
  // have warmed since the call") per titan-day. The fix says the line once
  // per growth (dedupe lives on the muster); the join of this count to the
  // daily growthWatch series + the musterLog is the wild verification.
  // The line text is unique to the growth voice (no other line carries it).
  const GROWTHHEARD = [];
  // R245 Q1-COOLED: the cooled line ("The fires have cooled since dawn")
  // is the fix's honest voice — captured like GROWTHHEARD so the
  // analyzer can exempt a line day the call cooled on, and the people
  // check can quote it. _cooledHeardDay mirrors _growthHeardDay.
  const COOLEDHEARD = [];
  Game.say = function (...a) { cap(a[0]); try { if (typeof a[0] === 'string' && a[0].indexOf('You cannot face this alone') !== -1) REFUSALHEARD.push({ day: _rhDay(), line: String(a[0]).slice(0, 300), spokenHave: (function (m) { return m ? parseInt(m[1], 10) : null; })(/\(you have (\d+)\)/.exec(String(a[0]))) }); } catch (e) {} try { if (typeof a[0] === 'string' && a[0].indexOf('The fires have warmed since the call') !== -1) { GROWTHHEARD.push({ day: _rhDay(), line: String(a[0]).slice(0, 240) }); if (typeof _ctx !== 'undefined' && _ctx) _ctx._growthHeardDay = _rhDay(); } } catch (e) {} try { if (typeof a[0] === 'string' && a[0].indexOf('The fires have cooled since dawn') !== -1) { COOLEDHEARD.push({ day: _rhDay(), line: String(a[0]).slice(0, 240) }); if (typeof _ctx !== 'undefined' && _ctx) _ctx._cooledHeardDay = _rhDay(); } } catch (e) {} try { return _say.apply(this, a); } catch (e) { return a[0]; } };
  Game.sysSay = function (...a) { cap(a[0]); try { return _sys.apply(this, a); } catch (e) { return a[0]; } };
  if (typeof _emit === 'function') {
    Game.emit = function (...a) { cap(a[0]); try { return _emit.apply(this, a); } catch (e) { return a[0]; } };
  }
  // R269 Q2-MOOTED: count mooted joint-run closes (the r269 moot-close
  // fix). convoCloseMootedRun teles favor_forage_return /
  // favor_water_return with mooted:true and 0 delivered; the wrap
  // records only those two event names with mooted:true, then calls the
  // original. Zero behavior change.
  const MOOTEDRETURNS = [];
  if (typeof Game.tele === 'function') {
    const _tele = Game.tele;
    Game.tele = function (...a) {
      try {
        if ((a[0] === 'favor_forage_return' || a[0] === 'favor_water_return') && a[1] && a[1].mooted === true) {
          MOOTEDRETURNS.push({ day: _rhDay(), event: a[0], favorId: a[1].favorId || null, partner: a[1].partner || null });
        }
      } catch (e) {}
      try { return _tele.apply(this, a); } catch (e) { return undefined; }
    };
  }
  // R189 Q1 FAVOR-TRACE: driver-side wraps (zero src/js change, no behavior
  // change — each wrapper records one event then calls the original).
  // Purpose: adjudicate the Stan r188 true-no-thread re-ask orphan. A favor
  // is born state 'asked' at build time, so birth != spoken; the trace
  // records builds, seed plants, and every convoFavorFollowup call with its
  // call site parsed from the stack (opener-fromSeed / opener-inherited /
  // stage0-guard / other). The analyzer joins each re-ask firing to its
  // build + prior sittings to classify SPOKEN-BEFORE vs NEVER-SPOKEN.
  const FAVORTRACE = { builds: [], seeds: [], followups: [] };
  const _ftDay = () => { try { return (Game.state.scholar || {}).day || 0; } catch (e) { return 0; } };
  const _ftSite = () => {
    try {
      const st = (new Error('trace').stack || '').split('\n').slice(1);
      for (const fr of st) {
        const m = /at .* \((.*):(\d+):\d+\)/.exec(fr) || /at (.*):(\d+):\d+/.exec(fr);
        if (!m) continue;
        const file = String(m[1]).split('/').pop();
        const line = Number(m[2]);
        if (file === 'convo-wants.js' && line >= 2440 && line <= 2500) continue; // the followup def itself
        if (file === 'journey-deepening-r236-20261117.js') continue; // this wrapper
        return file + ':' + line;
      }
    } catch (e) {}
    return 'unknown';
  };
  try {
    if (typeof Game.convoBuildFavor === 'function') {
      const _bf = Game.convoBuildFavor.bind(Game);
      Game.convoBuildFavor = function (vid, need) {
        const f = _bf(vid, need);
        try { if (f) FAVORTRACE.builds.push({ day: _ftDay(), vid: String(vid), favorId: f.id, short: f.short, kind: f.kind, state: f.state }); } catch (e) {}
        return f;
      };
    }
    if (typeof Game.convoPlantSeed === 'function') {
      const _ps = Game.convoPlantSeed.bind(Game);
      Game.convoPlantSeed = function (vid, seed) {
        try { if (seed) FAVORTRACE.seeds.push({ day: _ftDay(), vid: String(vid), wantId: seed.wantId, favorId: seed.favorId || null, note: seed.note || '' }); } catch (e) {}
        return _ps(vid, seed);
      };
    }
    if (typeof Game.convoFavorFollowup === 'function') {
      const _ff = Game.convoFavorFollowup.bind(Game);
      Game.convoFavorFollowup = function (vid, favor) {
        const line = _ff(vid, favor);
        try { FAVORTRACE.followups.push({ day: _ftDay(), vid: String(vid), favorId: favor && favor.id, short: favor && favor.short, state: favor && favor.state, line: line ? String(line).slice(0, 200) : null, site: _ftSite() }); } catch (e) {}
        return line;
      };
    }
  } catch (e) { console.log('favor-trace wrap ERROR: ' + (e && e.message)); }
  // r244 Q1-F8: record every endConvo that closes with the cautious
  // confide line ("This stays between us, right? Right.") with the
  // sitting's secret state. The wrapper calls the original and returns
  // its result unchanged; it only records. The analyzer joins each hit
  // to the sitting: a hit with secretShared false is a NO-GO on the fix.
  const F8EXIT = [];
  try {
    if (typeof Game.endConvo === 'function') {
      const _ec = Game.endConvo.bind(Game);
      Game.endConvo = function (vid, how) {
        const r = _ec(vid, how);
        try {
          const line = (r && typeof r.line === 'string') ? r.line : null;
          if (line && line.indexOf('This stays between us') !== -1) {
            let ss = null;
            try { const cv = ((Game.state || {}).village || {}).conv || {}; ss = !!(cv[String(vid)] && cv[String(vid)].secretShared); } catch (e2) {}
            F8EXIT.push({ day: _ftDay(), vid: String(vid), how: String(how || ''), line: line.slice(0, 200), secretShared: ss });
          }
        } catch (e) {}
        return r;
      };
    }
  } catch (e) { console.log('f8-exit wrap ERROR: ' + (e && e.message)); }
  // R10 death-honesty (carried from landing r14): wrap playerDeath on the
  // instance, record the cause, verify the epitaph line carries it.
  const DEATHS = { causes: {}, playerDeaths: [], mislabels: [], trustDeaths: [] };
  try {
    if (typeof Game.playerDeath === 'function') {
      const _pd = Game.playerDeath.bind(Game);
      Game.playerDeath = function (cause) {
        const c = String(cause || 'the wild');
        const mark = capture.length;
        // R119 Q2-TRUST: the trust-before/after around the call IS the
        // payment (the agency wrap pays inside _pd, before the base
        // playerDeath sorts by trust). Record the per-member delta.
        let trustBefore = {}, oldBearer = null, expected = {};
        try {
          oldBearer = Game.villagerId || null;
          const t = ((Game.state || {}).village || {}).trust || {};
          for (const k of Object.keys(t)) trustBefore[k] = t[k];
          // The agency wrap's payment, recomputed BEFORE the call (the
          // base playerDeath overwrites the successor's entry via the
          // mantle inheritance formula, so the net delta around the call
          // conflates payment + inheritance — record both).
          const roster = ((Game.state || {}).village || {}).roster || [];
          for (const id of roster) {
            if (id === oldBearer) continue;
            let bonus = 0;
            try { bonus = Math.min(12, Math.floor((Game.agencyScore ? Game.agencyScore(id) : 0) / 4)); } catch (e2) { bonus = 0; }
            if (bonus > 0) expected[String(id)] = bonus;
          }
        } catch (e) {}
        const r = _pd(cause);
        try {
          const trustAfter = ((Game.state || {}).village || {}).trust || {};
          const deltas = {};
          const ids = new Set(Object.keys(trustBefore).concat(Object.keys(trustAfter)));
          for (const id of ids) { const d = (trustAfter[id] || 0) - (trustBefore[id] || 0); if (d !== 0) deltas[id] = d; }
          DEATHS.trustDeaths.push({ day: gday(), cause: c, oldBearer, newBearer: Game.villagerId || null, deltas, expected });
        } catch (e) { DEATHS.trustDeaths.push({ day: gday(), cause: c, err: String(e && e.message) }); }
        DEATHS.playerDeaths.push({ day: gday(), cause: c });
        DEATHS.causes[c] = (DEATHS.causes[c] || 0) + 1;
        const epitaph = capture.slice(mark, mark + 14).map(x => String(x));
        const epLine = epitaph.find(x => /is dead —/.test(x)) || '';
        const honest = !/starvat/i.test(epLine) || /starvat/i.test(c);
        if (!honest) {
          DEATHS.mislabels.push({ day: gday(), recorded: c, epitaph: epLine.slice(0, 200) });
          console.log(`*** MISLABEL day ${gday()}: recorded=${c} epitaph=${epLine.slice(0, 120)}`);
        } else {
          console.log(`*** PLAYER DEATH day ${gday()}: cause=${c} epitaph=${epLine.slice(0, 120)}`);
        }
        return r;
      };
    }
  } catch (e) { console.log('playerDeath wrap ERROR: ' + (e && e.message)); }
  await setupGame(Game);
  // r227 Q1 TITAN-MUSTER: driver-side wraps (zero src/js change, no behavior
  // change — each wrapper records one call then calls the original and
  // returns / rethrows exactly what it did). Purpose: prove whether the
  // competent policy EVER sounds the titan call, commits Haven's blades,
  // sits the war council, or touches the titan self bar. A 0 with a working
  // counter is data (the r223 blank), not absence of instrument. Note the
  // router path: titanSelfDo routes to Game.titanWarCouncil /
  // Game.soundTitanCall (wrapped, so counted) but calls the bare
  // titanCommitOwn (unwrapped) — wrapping titanSelfDo as well catches any
  // self-bar invocation even when the inner call bypasses the Game wrap.
  const TITANVERBS = { calls: [], errors: [] };
  try {
    const _tvDay = () => { try { return (Game.state.scholar || {}).day || 0; } catch (e) { return 0; } };
    ['soundTitanCall', 'titanCommitOwn', 'titanWarCouncil', 'titanSelfDo'].forEach(function (fn) {
      if (typeof Game[fn] !== 'function') { TITANVERBS.errors.push(fn + ':missing'); return; }
      const _orig = Game[fn].bind(Game);
      Game[fn] = function (a) {
        let r, caught = null;
        try { r = _orig(a); } catch (e) { caught = e; }
        try { TITANVERBS.calls.push({ day: _tvDay(), fn, arg: String(a), ok: caught === null, err: caught ? String(caught && caught.message || caught).slice(0, 120) : null }); } catch (e2) {}
        if (caught) throw caught;
        return r;
      };
    });
  } catch (e) { TITANVERBS.errors.push('wrap:' + String(e && e.message)); }
  // W3TRACE: log exactly how each wave-3 startCombat is reached (to a FILE —
  // runDays silences console.log inside the day loop)
  if (process.env.W3TRACE) {
    const _sc = Game.startCombat;
    const traceFp = `/tmp/journey-deep-r5-w3trace-${seed}.txt`;
    try { fs.writeFileSync(traceFp, ''); } catch (e) {}
    const tlog = (s) => { try { fs.appendFileSync(traceFp, s + '\n'); } catch (e) {} };
    Game.startCombat = function (mid) {
      try {
        if (waveOf(mid) === 3) {
          const s = Game.state.scholar || {};
          let tileType = '?';
          try { tileType = (Game.playerTile() || {}).type || '?'; } catch (e) {}
          const wm = (Game.worldMonsters ? Game.worldMonsters() : []).map(m => `${m.id}@${m.tx},${m.ty}`);
          tlog(`### W3 startCombat: ${mid} day=${s.day} map=${Game.map.px},${Game.map.py} tileType=${tileType} exiled=${!!s.exiled} insideHaven=${!!s.insideHaven} insideTent=${!!s.insideTent}`);
          tlog('    wanderer: ' + JSON.stringify(Game.wanderer || null));
          tlog('    activeContest: ' + (Game.state.activeContest ? (Game.state.activeContest.contestId + ' suspended=' + !!Game.state.activeContest.arenaSuspended) : null));
          tlog('    pendingEncounter: ' + !!Game.pendingEncounter + ' pendingId: ' + Game.pendingMonsterId);
          tlog('    worldMonsters: ' + JSON.stringify(wm));
          tlog('    stack: ' + new Error('trace').stack.split('\n').slice(2, 10).join(' | '));
        }
      } catch (e) { tlog('wtrace err ' + e.message); }
      return _sc.call(this, mid);
    };
  }
  const policy = makePolicy();
  const result = await runDays(Game, policy, { days: DAYCAP, manifest: { seed, mode: 'journey-deepening-' + TAG + '-POLICYX', date: new Date().toISOString().slice(0, 10), node: process.version, probe: PROBE_W3 } });
  if (policy._ctx && policy._ctx._fr) finalizeFight(policy._ctx);
  const ctx = policy._ctx || {};
  try { if (ctx.bondInst) ctx.bondInst.uninstall(); } catch (e) {}
  // R110 DEBRIEF-CAPTURE (r109 instrument proposal): loss-trigger flags +
  // villageDebrief lines, read in-run (r109 proved re-run probes diverge).
  let debriefLines = [], lossTrigger = 'n/a', lossFlags = {};
  try {
    const vv = (Game.state && Game.state.village) || {};
    const schDead = (() => { try { const pp = (typeof Game.getPerson === 'function') ? Game.getPerson(Game.villagerId) : null; return !!(pp && pp.dead); } catch (e) { return null; } })();
    const livingN = (() => { try { return ((vv.roster || []).filter(id => { const c = (typeof Game.vpOf === 'function') ? Game.vpOf(id) : null; return c && c.id === id && !c.dead && c.alive !== false; })).length; } catch (e) { return null; } })();
    lossFlags = { scattered: !!vv.scattered, extinct: !!vv.extinct, scholarDead: schDead, livingN, pantryKcal: pantryKcal(), endReason: result.endReason };
    if (result.endReason === 'village-lost') {
      lossTrigger = vv.scattered ? 'scatter-hunger' : vv.extinct ? 'extinction' : (schDead ? 'scholar-death-no-successor' : 'village-lost-unclassified');
    }
  } catch (e) { lossFlags.err = String(e && e.message); }
  try { debriefLines = (typeof Game.villageDebrief === 'function') ? (Game.villageDebrief() || []) : []; } catch (e) { debriefLines = ['debrief-error: ' + String(e && e.message)]; }
  // wave-3 kills (player + villager, by type) and fights-by-wave summary
  let waveKills = null;
  try { waveKills = JSON.parse(JSON.stringify(Game.state.waveKills || {})); } catch (e) {}
  let villageSlain = null;
  try { villageSlain = JSON.parse(JSON.stringify(Game.state.villageSlain || {})); } catch (e) {}
  let wavesFaced = null;
  try {
    const ds = Game.deedState ? Game.deedState() : null;
    wavesFaced = JSON.parse(JSON.stringify((ds && ds.wavesFaced) || {}));
  } catch (e) {}
  // r7: knowledge-economy markers over the captured text
  const capText = capture.join('\n');
  const knowCounts = {};
  for (const [k, marks] of Object.entries(KNOW_MARKERS)) {
    knowCounts[k] = 0;
    for (const mk of marks) {
      let ix = 0, n = 0;
      const low = capText.toLowerCase(), mkl = mk.toLowerCase();
      while ((ix = low.indexOf(mkl, ix)) >= 0) { n++; ix += mkl.length; }
      knowCounts[k] += n;
    }
  }
  // r227 Q1-MUSTER-POLICY: muster say-line counts over the captured text —
  // refusals ("REFUSES"), answers ("answers!"), Haven commits. Substring
  // counts, same honesty caveat as knowCounts (narration frequency).
  const musterSayCounts = {
    refuses: (capText.match(/REFUSES/g) || []).length,
    answers: (capText.match(/answers!/g) || []).length,
    havenCommits: (capText.match(/Haven commits its own/g) || []).length,
  };
  // r212 (moot-events metric correction): distinct game days on which a
  // moot marker fired in the capture. knowMoot counts substring hits with
  // overlapping markers (r192: 57 hits on 100077) — narration frequency,
  // not a pile. mootEventDays counts distinct days, so one gathering that
  // narrates three lines on one day is one event. Days <= 0 are pre-day-1
  // (gday() unknown) and excluded.
  const mootDaySet = new Set();
  for (let i = 0; i < capture.length; i++) {
    const d = captureDays[i] || 0;
    if (d > 0 && String(capture[i]).toLowerCase().includes('moot')) mootDaySet.add(d);
  }
  const mootEventDays = [...mootDaySet].sort((a, b) => a - b);
  const w3fights = (ctx.fightsLog || []).filter(f => (f.monsters || []).some(m => (m.wave || 1) === 3));
  // R11 (r10 metric review): the ledger is authoritative — state.waveKills
  // missed player wave-3 wins in r10. Read ledgerState()[3].perType directly.
  const w3killsByType = {};
  try {
    const L3 = (Game.ledgerState && Game.ledgerState()[3]) || {};
    for (const [mid, pts] of Object.entries(L3.perType || {})) w3killsByType[mid] = pts;
    const L3x = L3.perTypeX || {};
    for (const [mid, pts] of Object.entries(L3x)) {
      if (pts) w3killsByType[mid + '+x'] = pts;
    }
  } catch (e) {}
  const sigFired = {};
  for (const f of w3fights) {
    for (const mid of Object.keys(f.sigHits || {})) {
      sigFired[mid] = (sigFired[mid] || []).concat(f.sigHits[mid]);
    }
  }
  // R9: social/text markers over captured text
  const R9_MARKERS = { exile: ['cast out', 'exiled', 'exile'], moot: ['moot'], theft: ['theft', 'stealing', 'stole'], confrontation: ['confront'] };
const R40_MARKERS = { palisade: ['palisade', 'PALISADE'], raid: ['🐗 RAID', 'raiders hit Haven'] };
  const markerCounts = {};
  for (const [k, marks] of Object.entries(R9_MARKERS)) {
    markerCounts[k] = 0;
    for (const mk of marks) {
      let ix = 0; const low = capText.toLowerCase(), mkl = mk.toLowerCase();
      while ((ix = low.indexOf(mkl, ix)) >= 0) { markerCounts[k]++; ix += mkl.length; }
    }
  }
  // R40: palisade/raid text markers over captured text
  const r40MarkerCounts = {};
  for (const [k, marks] of Object.entries(R40_MARKERS)) {
    r40MarkerCounts[k] = 0;
    for (const mk of marks) {
      let ix = 0; const low = capText.toLowerCase(), mkl = mk.toLowerCase();
      while ((ix = low.indexOf(mkl, ix)) >= 0) { r40MarkerCounts[k]++; ix += mkl.length; }
    }
  }
  // R10: counter-parity telemetry — the engine teles counter_observed (bar
  // fills) and counter_discovered (trick learned, via=trick|taught|
  // scholar-observed|observed). 'observed' = villager non-lethal path.
  let counterObservedEvents = [];
  let counterDiscoveredEvents = [];
  try {
    for (const e of (Game.state.telemetry || [])) {
      if (!e || !e.type) continue;
      if (e.type === 'counter_observed') counterObservedEvents.push({ day: e.day, id: e.id, n: e.n, vid: e.vid });
      else if (e.type === 'counter_discovered') counterDiscoveredEvents.push({ day: e.day, id: e.id, via: e.via });
    }
  } catch (e2) {}
  let villageCounterObs = null, monsterCountersKnown = null, villagerTricks = null;
  try { villageCounterObs = JSON.parse(JSON.stringify(Game.state.villageCounterObs || {})); } catch (e2) {}
  try { monsterCountersKnown = Object.keys(Game.state.monsterCounters || {}); } catch (e2) {}
  try { villagerTricks = Object.keys(Game.state.villagerTricks || {}); } catch (e2) {}
  // R15 (r14 metric review a): audit-at-final-day -- seeds that never reach
  // gd===100 (early end, 86-96d) still count toward the M1 lonely fraction.
  // The gd===100 checkpoint above is kept; this fills the gap at seed end.
  if (!ctx.moodAudit100) {
    try { ctx.moodAudit100 = moodAudit(); ctx.moodAudit100._auditDay = gday(); }
    catch (e) { ctx.moodAudit100 = { err: String(e && e.message || e) }; }
  }
  // R40: final armor census + readiness at seed end (day-100 checkpoint may
  // never fire on early-ending seeds).
  try { ctx.armorSnaps.push(armorCensus()); } catch (e) {}
  try { ctx.meatCensuses.push(meatCensus()); } catch (e) { ctx.meatWrapErrors.push('meatCensus:' + String(e && e.message)); }
  try { (ctx.ladderSnaps = ctx.ladderSnaps || []).push(ladderSnapOf(_G)); } catch (e) {}
  try { (ctx.trustSnaps = ctx.trustSnaps || []).push(trustSnapOf(_G)); } catch (e) {}
  try { const rs = readinessSnap(4); if (rs) ctx.readinessSnaps.push(rs); } catch (e) {}
  try { ctx.shipDeadChecks.push(deadCheck(gday())); } catch (e) { ctx.shipWrapErrors.push('deadCheck-end:' + String(e && e.message)); }
  const out = {
    seed, policy: POLICY, probe: PROBE_W3, maxGameDay: result.gameDays, endReason: result.endReason,
    exileLog: ctx.exileLog || [], exiledAtEnd: !!((Game.state.scholar || {}).exiled),
    deathHonesty: { causes: DEATHS.causes, playerDeaths: DEATHS.playerDeaths, mislabels: DEATHS.mislabels },
    counterParity: { observedEvents: counterObservedEvents, discoveredEvents: counterDiscoveredEvents,
      obsBar: villageCounterObs, known: monsterCountersKnown, villagerTricks },
    // R110 BOND-TELEMETRY + DEBRIEF-CAPTURE (see prereg).
    // R113 Q1: convoEvents serialized too — r110's output dropped them,
    // and the request-telemetry join needs talkTo targets per day.
    bond: ctx.bondInst ? {
      tele: ctx.bondInst.t.bondTeleEvents,
      proposals: ctx.bondInst.t.proposalEvents,
      decisions: ctx.bondInst.t.decisionEvents,
      links: ctx.bondInst.t.linkEvents,
      sayLines: ctx.bondInst.t.sayLines,
      daily: ctx.bondInst.t.daily,
      convoEvents: ctx.bondInst.t.convoEvents,
      errors: ctx.bondInst.t.instrumentErrors,
      wrapCounts: ctx.bondInst.t.wrapCounts,
    } : { errors: ['bond instrument not installed'] },
    // R113 Q1 REQUEST-TELEMETRY: daily staged-map snapshots.
    talkReqSnaps: ctx.talkReqSnaps || [],
    // R114 Q1-LANGGATE: offer + decision comm snapshots.
    langGateOffers: ctx.langGateOffers || [],
    langGateDecisions: ctx.langGateDecisions || [],
    langGrants: ctx.langGrants || [],
    // R119 Q1-LADDER + Q2-TRUST instruments.
    ladderSnaps: ctx.ladderSnaps || [],
    trustSnaps: ctx.trustSnaps || [],
    trustDeaths: DEATHS.trustDeaths || [],
    // R120 Q1-SECRET instrument.
    secretSittings: ctx.secretSittings || [],
    // R184 Q1-PLACEPROBE instrument.
    placeProbeSittings: ctx.placeProbeSittings || [],
    // R187 Q1-SECRETPROBE instrument.
    secretProbeSittings: ctx.secretProbeSittings || [],
    // R187 Q1-SECRETPROBE (Amendment A1, smoke finding): game-level
    // confession count — villagers whose secret fired ANYWHERE in the
    // run, driver sittings + policy talkTo conversations (competent.js
    // calls Game.talkTo during daily play; the driver never transcribes
    // those). The only setter of c.secretShared is the secret branch
    // itself (conversation.js:3458), so the flag is an exact game-level
    // firing count. Smoke seed 100040 (r187): 1 villager shared outside driver
    // sittings while driver sittings fired 0 — the path fires in policy
    // play. Read-only.
    secretSharedEnd: secretSharedEnd(),
    // R116 Q1-LANGARC: per-sitting exposure/comm before/after + per-day
    // exposure snapshots + end state (learned languages).
    langArcSittings: ctx.langArcSittings || [],
    langArcDays: ctx.langArcDays || [],
    talkedSittings: ctx.talkedSittings || [],
    langArcEnd: { langs: langArcSnapshot(), learned: scholarLangs() },
    // R116 Q2-GOALJOIN: per convo day, goal-line hits in new capture lines.
    goalLineDays: ctx.goalLineDays || [],
    debrief: { lines: debriefLines, trigger: lossTrigger, flags: lossFlags },
    markerCounts,
    r40MarkerCounts,
    // r212: moot-events correction — distinct days with moot narration.
    mootEventDays: mootEventDays.length,
    mootEventDayList: mootEventDays,
    waveLog: ctx.waveLog || [], deedLog: ctx.deedLog || [],
    standingTrace: ctx.standingTrace || [], lastLivingCensus: ctx.lastLivingCensus || null,
    finalWave: waveNow(), finalScale: scaleNow(), probed: !!ctx.probed,
    engaged: { w1: waveEngaged(1), w2: waveEngaged(2), w3: waveEngaged(3), w4: waveEngaged(4), w5: waveEngaged(5) },
    wavesFaced,
    w3fights: w3fights.map(f => ({
      day: f.day, rounds: f.rounds, result: f.result, tileType: f.tileType,
      monsters: f.monsters, endHp: f.endHp, sigHits: f.sigHits,
      sample: (f.lines || []).slice(0, 12),
    })),
    // r92: condensed wild-fight tables (W4 judged, W3 comparison base).
    // partySize counts non-monster fighters at fight start (leader + allies).
    wildFightTable: (ctx.fightsLog || []).map(f => ({
      day: f.day, rounds: f.rounds, result: f.result, over: !!f.over, tileType: f.tileType,
      waves: (f.monsters || []).map(m => m.wave || 1),
      monsters: (f.monsters || []).map(m => ({ mid: m.mid, wave: m.wave || 1, name: m.name, veteran: !!m.veteran })),
      partySize: ((f.party || []).filter(x => x.kind !== 'monster')).length,
      party: f.party || null, weapon: f.weapon || null, armor: (f.armor == null ? null : f.armor),
      hp0Total: f.hp0Total || 0, endMonsterHp: f.endMonsterHp || 0,
      dmgFrac: (f.dmgFrac == null ? null : +f.dmgFrac.toFixed(3)),
      outcomeClass: f.outcomeClass || classifyFightOutcome(f),
    })),
    w4ship: ((ctx.shipFights || []).filter(x => (x.wave || 1) === 4)).map(x => ({ day: x.day, mid: x.mid, outcome: x.outcome, fleeClass: x.fleeClass, fleeKind: x.fleeKind, lastLine: x.lastLine })),
    w3killsByType,
    sigFired,
    fightsByWave: ctx.fightsByWave || {},
    fightsTotal: (ctx.fightsLog || []).length,
    foughtWaves: (ctx.fightsLog || []).map(f => ({ day: f.day, waves: (f.monsters || []).map(m => m.wave || 1), result: f.result })),
    census: buildCensus(),
    moodAudit100: ctx.moodAudit100 || null,
    deaths: deathsSoFar().map(d => ({ day: d.day, who: d.who, cause: d.cause, kind: d.kind })),
    regionalLog: ctx.regionalLog || [],
    convoFiles: ctx.convoFiles || [],
    // R189 Q1 FAVOR-TRACE: build/seed/followup event log + per-sitting ledger snapshots.
    favorTrace: FAVORTRACE,
    favorTraceSittings: ctx.favorTraceSittings || [],
    // r103 villager-goal instruments
    goalSnaps: ctx.goalSnaps || [],
    goalLines: goalLineCounts(),
    // r103 inviter-seeking + revisit instruments (r95 lineage)
    inviterHistory: ctx.inviterHistory || [],
    sittingLog: ctx.sittingLog || [],
    revisitAttempts: ctx.revisitAttempts || [],
    contestStuck: ctx.contestStuck || 0, contestCalls: ctx.contestCalls || 0, contestNote: ctx.contestNote || null,
    ctxSummary: {
      struck: ctx.struck || 0, fled: ctx.fled || 0, fledDeepening: ctx.fledDeepening || 0,
      stalemateFled: ctx.stalemateFled || 0, standoffs: ctx.standoffs || 0,
      fleeBlocked: ctx.fleeBlocked || 0, fleeBoxed: ctx.fleeBoxed || 0,
      fightsStarted: ctx.fightsStarted || 0, geared: ctx.geared || 0, armored: ctx.armored || 0,
      beasttricksAsked: ctx.beasttricksAsked || 0, beasttricksTaught: ctx.beasttricksTaught || 0,
      beastAsks: ctx.beastAsks || [],
    },
    notes: ctx.notes || [],
    // r7 knowledge economy
    // r40 armor census
    armor: {
      absorbs: ctx.armorAbsorbs || [],
      tierLog: ctx.tierLog || [],
      raids: ctx.raidLog || [],
      pillage: ctx.pillageLog || [],
      shawlAvoids: ctx.shawlAvoids || [],
      snaps: ctx.armorSnaps || [],
      readiness: ctx.readinessSnaps || [],
      tacticalAbsorbLines: (capText.match(/gear absorbs/g) || []).length,
      schEquipped: (() => { try { return _G.state.scholar.equipped; } catch (e) { return null; } })(),
    },
    // r87 ship wraps, carried unchanged (r88 judges only M4-LOOP + M5)
    ship: {
      fights: (ctx.shipFights || []).filter(f => f.outcome),
      fightCalls: (ctx.shipFights || []).length,
      loot: ctx.shipLoot || [],
      ammo: ctx.shipAmmo || [],
      ammoCalls: ctx.shipAmmoCalls || 0,
      ammoOpp: ctx.shipAmmoOpp || [],
      ammoOppScans: ctx.shipAmmoOppScans || 0,
      lessons: ctx.shipLessons || [],
      applicants: ctx.shipApplicants || [],
      arrivals: ctx.shipArrivals || [],
      deadChecks: ctx.shipDeadChecks || [],
      wrapErrors: ctx.shipWrapErrors || [],
    },
    meat: { kills: ctx.meatKills || [], reveals: ctx.meatReveals || [], tests: ctx.meatTests || [], dinners: ctx.meatDinners || [], censuses: ctx.meatCensuses || [], wrapErrors: ctx.meatWrapErrors || [] },
    counterEvents: ctx.counterEvents || [],
    // r222 Q1 TRICK-PIPELINE: end-state snapshot of the knowledge pipeline.
    // villagerTricks is {mid:true} (wave-3 signature tricks, set by
    // _trickObservation — discoverMonsterCounter is NOT called for them, so
    // counterEvents alone misses them); villageSlain + monsterCounters give
    // the slain-unknown set; villageCounterObs gives observation counts
    // toward the 2-encounter threshold. Pure reads; zero gameplay effect.
    trickEnd: (() => {
      try {
        const slain = _G.state.villageSlain || {};
        const known = _G.state.monsterCounters || {};
        const vt = _G.state.villagerTricks || {};
        const obs = _G.state.villageCounterObs || {};
        const slainUnknown = Object.keys(slain).filter(t => (slain[t] || 0) >= 1 && !known[t]);
        return { slainUnknown: slainUnknown.slice(),
          countersKnown: Object.keys(known).filter(k => known[k]),
          tricksHeld: Object.keys(vt).filter(k => vt[k]),
          obsCounts: Object.assign({}, obs) };
      } catch (e) { return { err: String(e && e.message) }; }
    })(),
    // r227 Q1 TITAN-MUSTER: end-state snapshot of the titan system + daily
    // world-monster census + muster-verb call log. titanMusterReady is a
    // pure read (never creates a muster); every call is guarded so a
    // missing function records an error instead of failing the seed.
    // state.titans holds {omens, musters, slain, cast}; minAllies lives in
    // src/data/titans.json (herald 10) and is read by the analyzer.
    titanEnd: (() => {
      try {
        const st = _G.state.titans || {};
        const ready = {};
        try {
          ['herald', 'nielsen', 'finale'].forEach(function (tid) {
            if (typeof _G.titanMusterReady === 'function') ready[tid] = !!_G.titanMusterReady(tid);
          });
        } catch (e) { ready.err = String(e && e.message); }
        return { omens: JSON.parse(JSON.stringify(st.omens || {})),
          musters: JSON.parse(JSON.stringify(st.musters || {})),
          slain: JSON.parse(JSON.stringify(st.slain || {})),
          cast: st.cast || null, ready,
          // r232 Q1-SLAIN-FIELD: the outcomes log (incl. 'slain-field'),
          // the death telemetry for titan monster ids, and the
          // villageSlain kill ledger for those ids — the analyzer joins
          // them to find field kills and judge the reconciliation.
          outcomes: JSON.parse(JSON.stringify(st.outcomes || [])),
          titanDeathTele: titanDeathTele(_G),
          villageSlainTitan: villageSlainTitan(_G) };
      } catch (e) { return { err: String(e && e.message) }; }
    })(),
    // r248 Q3 BOW WATCH: end-state snapshot of the bow economy.
    // r247 FIX (r246 instrument gap), carried: bow-knowers count bow OR crude_bow
    // (BOW_RUNGS in villager-build.js) + the split is reported, so a
    // crude_bow-only knower is no longer invisible.
    // BOWCRAFT is TURNED ON in live play; BOWKNOW/BOWOPEN are flag-gated
    // OFF. Telemetry type counts (weapon_teach must be 0 with the flag
    // off; weapon_craft/ammo_craft/craft are the generic keys bow
    // crafting emits) + equipped bows at end (ranged slot id matching
    // /bow|crossbow/i) + bow-knowers (weaponCraft.bow >= 1). Pure reads.
    bowWatch: (() => {
      try {
        const tel = (_G.state && _G.state.telemetry) || [];
        const counts = { weapon_teach: 0, weapon_craft: 0, ammo_craft: 0, craft: 0 };
        for (const e of tel) { if (e && e.type && Object.prototype.hasOwnProperty.call(counts, e.type)) counts[e.type]++; }
        const bowRe = /bow|crossbow/i;
        const equipped = [];
        let held = 0;
        const scanPerson = (p, who) => {
          try {
            const rw = (p.equipped || {}).ranged || null;
            const rid = rw && (rw.itemId || rw.id);
            if (rid && bowRe.test(String(rid))) equipped.push({ who, item: String(rid) });
            for (const it of (p.items || [])) {
              const eid = (typeof it === 'string') ? it : (it && (it.itemId || it.id));
              if (eid && bowRe.test(String(eid))) held += (typeof it === 'string') ? 1 : (it.units || 1);
            }
          } catch (e2) {}
        };
        try {
          const roster = ((_G.state.village || {}).roster || []);
          for (const id of roster) { try { const p = person(id); if (p && !p.dead) scanPerson(p, String(id)); } catch (e2) {} }
        } catch (e2) {}
        try { scanPerson((_G.state || {}).scholar || {}, 'scholar'); } catch (e2) {}
        let knowers = 0; const byKey = { bow: 0, crude_bow: 0 };
        try {
          const wc = ((_G.state.village || {}).weaponCraft || {});
          for (const vid of Object.keys(wc)) {
            const rec = wc[vid] || {};
            const hasBow = (rec.bow || 0) >= 1, hasCrude = (rec.crude_bow || 0) >= 1;
            if (hasBow) byKey.bow++;
            if (hasCrude) byKey.crude_bow++;
            if (hasBow || hasCrude) knowers++;
          }
        } catch (e2) {}
        return { teleCounts: counts, equippedBows: equipped, bowItemsHeld: held, bowKnowers: knowers, bowKnowersByKey: byKey };
      } catch (e) { return { err: String(e && e.message) }; }
    })(),
    // r249 Q2-WINPLAN (first deepening read; r269 re-reads): a read-only raw-state snapshot
    // of village.winPlanStats + the plan table (stages, targets, party
    // sizes). NEVER call Game.winPlanStats(): its stateOf() materializes
    // the winPlan store, and the store's EXISTENCE is the ignition gate
    // (winPlanHavenTick) — calling it would ignite the plan system in a
    // village where it sleeps and change the run. A plain property read
    // creates nothing: null stats = the system never ignited.
    winPlanEnd: (() => {
      try {
        const vv = (_G.state && _G.state.village) || {};
        const wps = vv.winPlanStats || null;
        const plans = vv.winPlan || null;
        return {
          ignited: !!plans,
          stats: wps ? { ...wps } : null,
          plans: plans ? Object.entries(plans).map(([vid, p]) => ({ vid: String(vid), name: vname(vid), stage: (p && p.stage) || null, target: (p && p.target) || null, partySize: (p && p.party ? p.party.length : 0) })) : [],
        };
      } catch (e) { return null; }
    })(),
    monsterWatch: ctx.monsterWatch || [],
    titanVerbCalls: TITANVERBS.calls,
    titanVerbErrors: TITANVERBS.errors,
    musterLog: ctx.musterLog || [],
    probeLog: ctx.probeLog || [],
    musterResets: ctx.musterResets || [],
    marchWatch: ctx.marchWatch || [],
    strandedFavorLog: ctx.strandedFavorLog || [],
    favorLedgerSnaps: ctx.favorLedgerSnaps || [],
    mootedReturns: MOOTEDRETURNS,
    refusalHeard: REFUSALHEARD,
    f8ExitLines: F8EXIT,
    growthHeard: GROWTHHEARD,
    cooledHeard: COOLEDHEARD,
    growthWatch: ctx.growthWatch || [],
    coalitionWatch: ctx.coalitionWatch || [],
    musterReadyDay: ctx._musterReadyDay || null,
    titanFightsStood: ctx.titanFightsStood || 0,
    musterSayCounts,
    combineFires: ctx.combineFires || [],
    teachableDays: ctx.teachableDays || [],
    traderDeepSnaps: ctx.traderDeepSnaps || [],
    knowCounts,
    pacing: result.pacing,
    ms: result.ms,
  };
  // r244: the probe seed's JSON carries a -probe-seed infix so the analyzer's
  // panel glob (journey-deepening-r244-seed*.json) never scores it as a
  // panel seed; the probe section reads the probe files separately.
  const fp = path.join(EVIDIR, `journey-deepening-${TAG}-${ctx._probeSeed ? 'probe-' : ''}seed${seed}.json`);
  if (!writeFileRetry(fp, JSON.stringify(out, null, 1))) throw new Error('seed JSON write failed after retries: ' + fp);
  if (process.env.CAPTURE_DUMP) {
    try {
      let txt = capture.join('\n');
      if (txt.length > 1500 * 1024) txt = txt.slice(0, 1500 * 1024) + '\n[TRUNCATED at 1.5MB]';
      fs.writeFileSync(`/tmp/r9-cap-${POLICY}-${seed}.txt`, txt);
    } catch (e) {}
  }
  const w3n = w3fights.length;
  console.log(`SEED ${seed} DONE: day=${result.gameDays} end=${result.endReason} wave=${waveNow()} w3fights=${w3n} engagedW3=${waveEngaged(3)} pop=${popAlive()} meatK=${(ctx.meatKills||[]).length} meatTest=${(ctx.meatTests||[]).length} meatReveal=${(ctx.meatReveals||[]).length} meatDinner=${(ctx.meatDinners||[]).length} bondTele=${(ctx.bondInst && ctx.bondInst.t.bondTeleEvents || []).length} langDec=${(ctx.langGateDecisions || []).length} langGrants=${(ctx.langGrants || []).length} langArcSit=${(ctx.langArcSittings || []).length} bondProp=${(ctx.bondInst && ctx.bondInst.t.proposalEvents || []).length} secrets=${(ctx.secretSittings||[]).length} ladderStage=${((ctx.ladderSnaps || []).slice(-1)[0] || {}).stage} trustDeaths=${(DEATHS.trustDeaths || []).length} debrief=${lossTrigger} ms=${result.ms} -> ${fp}`);
  return out;
}

async function main() {
  const summary = [];
  // r243: the probe seed runs after the panel (its JSON carries the
  // -probe-seed infix; runSeed sets ctx._probeSeed from PROBE_SEED).
  // Q6 (r287): RUN_PROBE=0 skips the probe append — the seed-isolation
  // wrapper invokes the driver once per seed and runs the probe as its own
  // single-seed invocation. Default (unset) preserves panel behavior.
  for (const seed of SEEDS.concat(process.env.RUN_PROBE === '0' ? [] : [PROBE_SEED])) {
    try { summary.push(await runSeed(seed)); }
    catch (e) { console.log(`SEED ${seed} FATAL: ` + (e && e.stack || e)); summary.push({ seed, fatal: String(e && e.message || e) }); }
  }
  console.log('\n########## ALL SEEDS COMPLETE ##########');
  for (const s of summary) {
    const par = s.counterParity || {};
    const obsN = (par.observedEvents || []).length, discN = (par.discoveredEvents || []).length;
    const dh = (s.deathHonesty || {}).mislabels || [];
    console.log(`seed ${s.seed}: day=${s.maxGameDay} end=${s.endReason} wave=${s.finalWave} w3fights=${(s.w3fights || []).length} engagedW3=${(s.engaged || {}).w3} pop=${(s.census || []).filter(c => c.alive).length}/${(s.census || []).length} counterObs=${obsN} counterDisc=${discN} mislabels=${dh.length} titanVerbs=${(s.titanVerbCalls || []).length} titanDays=${(s.monsterWatch || []).filter(d => (d.monsters || []).some(m => m.id === 'herald')).length}${s.fatal ? ' FATAL: ' + s.fatal : ''}`);
  }
}
if (require.main === module) main().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });

module.exports = { deepeningFlee, pickChoice, beginSitting, classifyFightOutcome, classifyBeastAsk, orderSittingCandidates, liveRequestHolders, favorEndUrgentLedger, answerFavorEnd, ladderSnapOf, trustSnapOf, isSecretOpener, SECRET_ROTATION, musterDecision, musterDissolveReset, musterPlay, musterCounts, marchStep, titanMonsterIds, titanDeathTele, villageSlainTitan, TITAN_IDS };
