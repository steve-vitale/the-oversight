// analyze-launchcapture-b.js — judge for sim-launchcapture-b
// (prereg evidence/2026-12-05/sim-launchcapture-b-prereg.md §5).
// Primary: capture completeness (launchSays vs holderLaunchFires,
// sysSays vs sysSayCalls, parse + shape==day%3 truth).
// Co-primary: trajectory identity capture ON vs OFF byte-identical
// except captured arrays. Wall numbers both legs.
// Usage: node scripts/analyze-launchcapture-b.js [--selftest]
//        node scripts/analyze-launchcapture-b.js pilot|pooled [--out F]
// Dirs: evidence/2026-12-05/perseed-launchcapture-b-{before,after}
//       + perseed-launchcapture-b-confirm-{before,after}
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
const EV = path.join(REPO, 'evidence', '2026-12-05');
const PILOT = []; for (let s = 125201; s <= 125208; s++) PILOT.push(s);
const CONFIRM = []; for (let s = 125209; s <= 125216; s++) CONFIRM.push(s);
const LAUNCH_RE = /hefts the|someone says at the fire|carrying this, I'm carrying/;

function loadLeg(dirs, seeds) {
  const rows = [];
  for (const seed of seeds) {
    let fp = null;
    for (const d of dirs) {
      const cand = path.join(EV, d, 'launchcapture-b-s' + seed + '-field.json');
      if (fs.existsSync(cand)) { fp = cand; break; }
    }
    if (!fp) throw new Error('missing seed ' + seed + ' in ' + dirs.join(':'));
    rows.push(JSON.parse(fs.readFileSync(fp, 'utf8')));
  }
  return rows;
}
function median(a) {
  if (!a.length) return null;
  const b = a.slice().sort((x, y) => x - y);
  return b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2;
}
function wall(rows) {
  return {
    n: rows.length,
    national: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length,
    wins: rows.filter(r => r.won).length,
    wave4: rows.filter(r => (r.maxWave || 0) >= 4).length,
    wave5: rows.filter(r => (r.maxWave || 0) >= 5).length,
    medianDays: median(rows.map(r => r.days || 0)),
    lost: rows.filter(r => r.villageLost || ['village-lost', 'village-dead', 'pop-zero'].includes(r.endReason)).length,
    maxStanding: Math.max.apply(null, rows.map(r => r.standing || 0)),
    holderLaunchFires: rows.reduce((a, r) => a + (r.holderLaunchFires || 0), 0),
  };
}
// Identity: strip only mode/leg + capture fields (prereg P-IDENTITY).
function stripped(r) {
  const c = JSON.parse(JSON.stringify(r));
  delete c.mode; delete c.leg;
  delete c.launchSays; delete c.sysSays; delete c.captureOn;
  delete c.sysSayCalls; delete c.launchOverflow; delete c.sysOverflow;
  return JSON.stringify(c);
}
function identityDiffs(before, after) {
  const diffs = [];
  for (let i = 0; i < before.length; i++) {
    if (stripped(before[i]) !== stripped(after[i])) {
      const a = JSON.parse(stripped(before[i])), b = JSON.parse(stripped(after[i]));
      const keys = Object.keys(a).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
      diffs.push({ seed: before[i].seed, keys: keys });
    }
  }
  return diffs;
}
function captureStats(after) {
  const per = after.map(r => ({
    seed: r.seed, fires: r.holderLaunchFires || 0,
    captured: (r.launchSays || []).length,
    delta: (r.launchSays || []).length - (r.holderLaunchFires || 0),
    sys: (r.sysSays || []).length, sysCalls: r.sysSayCalls,
    sysDelta: (r.sysSays || []).length - (r.sysSayCalls == null ? -1 : r.sysSayCalls),
    vetLaunch: (r.vetSays || []).filter(x => LAUNCH_RE.test(x.line)).length,
    pinLaunch: (r.pinSays || []).filter(x => LAUNCH_RE.test(x.line)).length,
  }));
  const rows = [];
  after.forEach(r => (r.launchSays || []).forEach(x => rows.push(Object.assign({ seed: r.seed }, x))));
  const shapeCounts = [0, 0, 0];
  let parseBad = 0, shapeDayBad = 0;
  rows.forEach(x => {
    if (!x.speaker || !x.weapon || ![0, 1, 2].includes(x.shape)) parseBad++;
    else shapeCounts[x.shape]++;
    if (x.shape !== Math.abs(x.day) % 3) shapeDayBad++;
  });
  // Repetition: same speaker on consecutive captured rows within a
  // seed; same speaker+weapon; consecutive-day same speaker.
  let consecSpeaker = 0, consecSpeakerWeapon = 0, consecDaySpeaker = 0, pairs = 0;
  after.forEach(r => {
    const ls = r.launchSays || [];
    for (let i = 1; i < ls.length; i++) {
      pairs++;
      if (ls[i].speaker === ls[i - 1].speaker) {
        consecSpeaker++;
        if (ls[i].weapon === ls[i - 1].weapon) consecSpeakerWeapon++;
        if (ls[i].day === ls[i - 1].day + 1) consecDaySpeaker++;
      }
    }
  });
  const speakers = {}, weapons = {};
  rows.forEach(x => { speakers[x.speaker] = (speakers[x.speaker] || 0) + 1; weapons[x.weapon] = (weapons[x.weapon] || 0) + 1; });
  const sysRows = [];
  after.forEach(r => (r.sysSays || []).forEach(x => sysRows.push(Object.assign({ seed: r.seed }, x))));
  const sysBad = sysRows.filter(x => typeof x.day !== 'number' || !x.line).length;
  const sysKinds = {};
  sysRows.forEach(x => {
    const k = /fifth draft|FINAL DRAFT|MIRROR DRAFT|PRODUCERS|bread alone|blood your fighters|next act/i.test(x.line) ? 'standing-gate'
      : /RATINGS|draft/i.test(x.line) ? 'draft-other' : 'other';
    sysKinds[k] = (sysKinds[k] || 0) + 1;
  });
  return {
    per: per, rows: rows.length, shapeCounts: shapeCounts,
    parseBad: parseBad, shapeDayBad: shapeDayBad,
    distinctSpeakers: Object.keys(speakers).length,
    distinctWeapons: Object.keys(weapons).length,
    topSpeakers: Object.entries(speakers).sort((a, b) => b[1] - a[1]).slice(0, 8),
    weapons: weapons,
    repetition: { pairs: pairs, consecSpeaker: consecSpeaker, consecSpeakerWeapon: consecSpeakerWeapon, consecDaySpeaker: consecDaySpeaker },
    sysTotal: sysRows.length, sysBad: sysBad, sysKinds: sysKinds,
    sysSeedsNonEmpty: after.filter(r => (r.sysSays || []).length > 0).length,
    overflow: after.reduce((a, r) => a + (r.launchOverflow || 0) + (r.sysOverflow || 0), 0),
  };
}
function validity(before, after, seeds) {
  const bad = [];
  const check = (rows, leg) => rows.forEach((r, i) => {
    if (r.seed !== seeds[i]) bad.push(leg + ' seed order ' + r.seed);
    if (r.arm !== 'launchcapture-b') bad.push(leg + ' arm ' + r.arm);
    if ((r.instrumentErrors || []).length) bad.push(leg + ' ' + r.seed + ' instrumentErrors ' + r.instrumentErrors.length);
    if (!Array.isArray(r.allFights)) bad.push(leg + ' ' + r.seed + ' no allFights');
    if (r.fleestayEnv !== 'narrow') bad.push(leg + ' ' + r.seed + ' fleestayEnv ' + r.fleestayEnv);
    ['stayvoiceEnv', 'stayseverityEnv', 'stayrepeatEnv', 'corpsegearEnv', 'grantvoiceEnv',
     'prizeorderEnv', 'gearvoiceEnv', 'sitverbEnv', 'courtAnswerEnv'].forEach(k => {
      if (r[k] !== null) bad.push(leg + ' ' + r.seed + ' ' + k + '=' + r[k]);
    });
    if (r.gearaccessEnv !== '1' || r.holderlaunchEnv !== '1') bad.push(leg + ' ' + r.seed + ' pair env');
    if (r.leadshieldEnv !== '0') bad.push(leg + ' ' + r.seed + ' leadshieldEnv ' + r.leadshieldEnv);
    if (leg === 'before' && (r.captureOn || (r.launchSays || []).length || (r.sysSays || []).length))
      bad.push('before ' + r.seed + ' capture retained rows');
    if (leg === 'after' && !r.captureOn) bad.push('after ' + r.seed + ' captureOn false');
  });
  check(before, 'before'); check(after, 'after');
  return bad;
}
function judge(stage) {
  const pooled = stage === 'pooled';
  const seeds = pooled ? PILOT.concat(CONFIRM) : PILOT;
  const bDirs = pooled ? ['perseed-launchcapture-b-before', 'perseed-launchcapture-b-confirm-before'] : ['perseed-launchcapture-b-before'];
  const aDirs = pooled ? ['perseed-launchcapture-b-after', 'perseed-launchcapture-b-confirm-after'] : ['perseed-launchcapture-b-after'];
  const before = loadLeg(bDirs, seeds), after = loadLeg(aDirs, seeds);
  const cap = captureStats(after);
  const idDiffs = identityDiffs(before, after);
  const valBad = validity(before, after, seeds);
  const wB = wall(before), wA = wall(after);
  const fires = wA.holderLaunchFires;
  const minFires = pooled ? 40 : 20, minSys = pooled ? 40 : 20, minSysSeeds = pooled ? 12 : 6;
  const bars = {
    insufficient: fires < minFires || cap.sysTotal < minSys,
    capture: cap.per.every(p => p.delta === 0) && cap.parseBad === 0 && cap.shapeDayBad === 0 && cap.overflow === 0
      && before.every(r => (r.launchSays || []).length === 0) && fires > 0,
    sys: cap.per.every(p => p.sysDelta === 0) && cap.sysBad === 0 && cap.sysSeedsNonEmpty >= minSysSeeds && cap.overflow === 0,
    identity: idDiffs.length === 0 && JSON.stringify(wB) === JSON.stringify(wA),
    validity: valBad.length === 0,
  };
  const verdict = !bars.validity ? 'INVALID'
    : bars.insufficient ? 'INSUFFICIENT-DATA'
    : (bars.capture && bars.sys && bars.identity) ? 'GO (numeric; sense bar judged in evidence)' : 'NO-GO';
  return { stage: stage, seeds: seeds, verdict: verdict, bars: bars,
    capture: cap, identityDiffs: idDiffs, validityBad: valBad,
    wallBefore: wB, wallAfter: wA };
}
function selftest() {
  let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('SELFTEST FAIL: ' + m); process.exit(1); } };
  const mk = (seed, fires, ls, sys, calls) => ({ seed: seed, arm: 'launchcapture-b', mode: 'after', leg: 'after',
    captureOn: true, holderLaunchFires: fires, launchSays: ls, sysSays: sys, sysSayCalls: calls,
    launchOverflow: 0, sysOverflow: 0, vetSays: [], pinSays: [], instrumentErrors: [], allFights: [],
    fleestayEnv: 'narrow', stayvoiceEnv: null, stayseverityEnv: null, stayrepeatEnv: null,
    corpsegearEnv: null, grantvoiceEnv: null, prizeorderEnv: null, gearvoiceEnv: null,
    sitverbEnv: null, courtAnswerEnv: null, gearaccessEnv: '1', holderlaunchEnv: '1', leadshieldEnv: '0',
    days: 100, won: false, scaleRank: 'regional', maxWave: 5, standing: 500, villageLost: false, endReason: 'over-other' });
  const row = (day, sp, wp) => ({ day: day, speaker: sp, weapon: wp, shape: Math.abs(day) % 3, line: 'x' });
  const after = [mk(1, 2, [row(3, 'Ana', 'Phase blade'), row(4, 'Ana', 'Phase blade')], [{ day: 1, line: 'SYS' }], 1)];
  const cap = captureStats(after);
  ok(cap.per[0].delta === 0 && cap.per[0].sysDelta === 0, 'completeness join');
  ok(cap.shapeDayBad === 0 && cap.parseBad === 0, 'shape/parse');
  ok(cap.repetition.consecSpeaker === 1 && cap.repetition.consecDaySpeaker === 1, 'repetition');
  const before = [Object.assign({}, after[0], { mode: 'before', leg: 'before', captureOn: false, launchSays: [], sysSays: [], sysSayCalls: null })];
  ok(identityDiffs(before, after).length === 0, 'identity strip');
  const moved = [Object.assign({}, after[0], { standing: 501 })];
  ok(identityDiffs(before, moved).length === 1, 'identity detects move');
  ok(validity(before, after, [1]).length === 0, 'validity clean');
  ok(median([1, 3, 2]) === 2 && median([1, 2]) === 1.5, 'median');
  console.log('analyze-launchcapture-b selftest: ' + n + ' checks PASS');
}
if (require.main === module) {
  if (process.argv.includes('--selftest')) { selftest(); process.exit(0); }
  const stage = process.argv[2] || 'pilot';
  const out = judge(stage);
  const outIdx = process.argv.indexOf('--out');
  if (outIdx >= 0) fs.writeFileSync(process.argv[outIdx + 1], JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify(out, null, 2));
}
module.exports = { judge, captureStats, identityDiffs, wall, validity, median };
