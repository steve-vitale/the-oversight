// analyze-launchrepeat-b.js — judge for sim-launchrepeat-b
// (prereg evidence/2026-12-05/sim-launchrepeat-b-prereg.md §5).
// Primary: launch-voice repetition (same-speaker-consecutive rate,
// exact-line back-to-back rate, same-day exact duplicates) before
// LAUNCHREPEAT=0 vs after UNSET (default ON), capture ON both legs.
// Co-primary: trajectory identity byte-identical except voice/fires
// accounting (mode/leg, launchrepeatEnv, launchSays, pinSays,
// sayCount, holderLaunchFires — each explained, see identity()).
// Usage: node scripts/analyze-launchrepeat-b.js [--selftest]
//        node scripts/analyze-launchrepeat-b.js pilot|pooled [--out F]
// Dirs: evidence/2026-12-05/perseed-launchrepeat-b-{before,after}
//       + perseed-launchrepeat-b-confirm-{before,after}
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
const EV = path.join(REPO, 'evidence', '2026-12-05');
const PILOT = []; for (let s = 125301; s <= 125308; s++) PILOT.push(s);
const CONFIRM = []; for (let s = 125309; s <= 125316; s++) CONFIRM.push(s);
const LAUNCH_RE = /hefts the|someone says at the fire|carrying this, I'm carrying/;

function loadLeg(dirs, seeds) {
  const rows = [];
  for (const seed of seeds) {
    let fp = null;
    for (const d of dirs) {
      const cand = path.join(EV, d, 'launchrepeat-b-s' + seed + '-field.json');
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
// Repetition stats for one leg (launchcapture denominators:
// consecutive captured rows within a seed).
function legStats(rows) {
  const per = rows.map(r => ({
    seed: r.seed, fires: r.holderLaunchFires || 0,
    captured: (r.launchSays || []).length,
    delta: (r.launchSays || []).length - (r.holderLaunchFires || 0),
    sayCount: r.sayCount,
  }));
  let pairs = 0, consecSpeaker = 0, consecSpeakerWeapon = 0, exactBackToBack = 0;
  let sameDayExactDup = 0, sameDaySpeakerWeaponDup = 0, shapeDayBad = 0, parseBad = 0;
  const shapeCounts = [0, 0, 0];
  const speakers = {}, weapons = {};
  let total = 0;
  rows.forEach(r => {
    const ls = r.launchSays || [];
    total += ls.length;
    const seenLine = {}, seenSW = {};
    ls.forEach(x => {
      if (!x.speaker || !x.weapon || ![0, 1, 2].includes(x.shape)) parseBad++;
      else shapeCounts[x.shape]++;
      if (x.shape !== Math.abs(x.day) % 3) shapeDayBad++;
      speakers[x.speaker] = (speakers[x.speaker] || 0) + 1;
      weapons[x.weapon] = (weapons[x.weapon] || 0) + 1;
      const lk = x.day + '|' + x.line;
      if (seenLine[lk]) sameDayExactDup++; else seenLine[lk] = 1;
      const sk = x.day + '|' + x.speaker + '|' + x.weapon;
      if (seenSW[sk]) sameDaySpeakerWeaponDup++; else seenSW[sk] = 1;
    });
    for (let i = 1; i < ls.length; i++) {
      pairs++;
      if (ls[i].speaker === ls[i - 1].speaker) {
        consecSpeaker++;
        if (ls[i].weapon === ls[i - 1].weapon) consecSpeakerWeapon++;
      }
      if (ls[i].line === ls[i - 1].line) exactBackToBack++;
    }
  });
  return {
    per: per, total: total, pairs: pairs,
    consecSpeaker: consecSpeaker,
    consecSpeakerRate: pairs ? consecSpeaker / pairs : null,
    consecSpeakerWeapon: consecSpeakerWeapon,
    exactBackToBack: exactBackToBack,
    exactBackToBackRate: pairs ? exactBackToBack / pairs : null,
    sameDayExactDup: sameDayExactDup,
    sameDaySpeakerWeaponDup: sameDaySpeakerWeaponDup,
    shapeCounts: shapeCounts, shapeDayBad: shapeDayBad, parseBad: parseBad,
    distinctSpeakers: Object.keys(speakers).length,
    distinctWeapons: Object.keys(weapons).length,
    topSpeakers: Object.entries(speakers).sort((a, b) => b[1] - a[1]).slice(0, 8),
    weapons: weapons,
    overflow: rows.reduce((a, r) => a + (r.launchOverflow || 0) + (r.sysOverflow || 0), 0),
  };
}
// Identity: strip only mode/leg + voice/fires accounting fields,
// then explain every stripped field (prereg P-IDENTITY).
function stripped(r) {
  const c = JSON.parse(JSON.stringify(r));
  delete c.mode; delete c.leg; delete c.launchrepeatEnv;
  delete c.launchSays; delete c.pinSays;
  delete c.sayCount; delete c.holderLaunchFires;
  return JSON.stringify(c);
}
function identity(before, after) {
  const diffs = [], explainedBad = [];
  let dedupedTotal = 0, sayDiffTotal = 0;
  for (let i = 0; i < before.length; i++) {
    const b = before[i], a = after[i];
    if (stripped(b) !== stripped(a)) {
      const x = JSON.parse(stripped(b)), y = JSON.parse(stripped(a));
      const keys = Object.keys(x).filter(k => JSON.stringify(x[k]) !== JSON.stringify(y[k]));
      diffs.push({ seed: b.seed, keys: keys });
    }
    // pinSays: non-launch rows identical; pin launch rows == that
    // leg's launchSays lines; pin cap 600 not hit.
    for (const [r, leg] of [[b, 'before'], [a, 'after']]) {
      if ((r.pinSays || []).length >= 600) explainedBad.push(leg + ' ' + r.seed + ' pinSays cap hit');
      const pinLaunch = (r.pinSays || []).filter(x => LAUNCH_RE.test(x.line)).map(x => x.line);
      const launchLines = (r.launchSays || []).map(x => x.line);
      if (JSON.stringify(pinLaunch) !== JSON.stringify(launchLines))
        explainedBad.push(leg + ' ' + r.seed + ' pin launch rows != launchSays lines');
    }
    const pinNonB = (b.pinSays || []).filter(x => !LAUNCH_RE.test(x.line));
    const pinNonA = (a.pinSays || []).filter(x => !LAUNCH_RE.test(x.line));
    if (JSON.stringify(pinNonB) !== JSON.stringify(pinNonA))
      explainedBad.push(b.seed + ' pinSays non-launch rows differ');
    // sayCount / fires accounting: deduped = fires before-after >= 0,
    // sayCount delta equals it exactly.
    const deduped = (b.holderLaunchFires || 0) - (a.holderLaunchFires || 0);
    const sayDiff = (b.sayCount || 0) - (a.sayCount || 0);
    dedupedTotal += deduped; sayDiffTotal += sayDiff;
    if (deduped < 0) explainedBad.push(b.seed + ' after fires exceed before by ' + (-deduped));
    if (sayDiff !== deduped)
      explainedBad.push(b.seed + ' sayCount delta ' + sayDiff + ' != fires delta ' + deduped);
  }
  return { diffs: diffs, explainedBad: explainedBad,
    dedupedTotal: dedupedTotal, sayDiffTotal: sayDiffTotal };
}
function validity(before, after, seeds) {
  const bad = [];
  const check = (rows, leg) => rows.forEach((r, i) => {
    if (r.seed !== seeds[i]) bad.push(leg + ' seed order ' + r.seed);
    if (r.arm !== 'launchrepeat-b') bad.push(leg + ' arm ' + r.arm);
    if ((r.instrumentErrors || []).length) bad.push(leg + ' ' + r.seed + ' instrumentErrors ' + r.instrumentErrors.length);
    if (!Array.isArray(r.allFights)) bad.push(leg + ' ' + r.seed + ' no allFights');
    if (r.fleestayEnv !== 'narrow') bad.push(leg + ' ' + r.seed + ' fleestayEnv ' + r.fleestayEnv);
    ['stayvoiceEnv', 'stayseverityEnv', 'stayrepeatEnv', 'corpsegearEnv', 'grantvoiceEnv',
     'prizeorderEnv', 'gearvoiceEnv', 'sitverbEnv', 'courtAnswerEnv'].forEach(k => {
      if (r[k] !== null) bad.push(leg + ' ' + r.seed + ' ' + k + '=' + r[k]);
    });
    if (r.gearaccessEnv !== '1' || r.holderlaunchEnv !== '1') bad.push(leg + ' ' + r.seed + ' pair env');
    if (r.leadshieldEnv !== '0') bad.push(leg + ' ' + r.seed + ' leadshieldEnv ' + r.leadshieldEnv);
    if (!r.captureOn) bad.push(leg + ' ' + r.seed + ' captureOn false (capture both legs)');
    if (leg === 'before' && r.launchrepeatEnv !== '0')
      bad.push('before ' + r.seed + ' launchrepeatEnv ' + r.launchrepeatEnv);
    if (leg === 'after' && r.launchrepeatEnv !== null)
      bad.push('after ' + r.seed + ' launchrepeatEnv ' + r.launchrepeatEnv);
  });
  check(before, 'before'); check(after, 'after');
  return bad;
}
function judge(stage) {
  const pooled = stage === 'pooled';
  const seeds = pooled ? PILOT.concat(CONFIRM) : PILOT;
  const bDirs = pooled ? ['perseed-launchrepeat-b-before', 'perseed-launchrepeat-b-confirm-before'] : ['perseed-launchrepeat-b-before'];
  const aDirs = pooled ? ['perseed-launchrepeat-b-after', 'perseed-launchrepeat-b-confirm-after'] : ['perseed-launchrepeat-b-after'];
  const before = loadLeg(bDirs, seeds), after = loadLeg(aDirs, seeds);
  const bStats = legStats(before), aStats = legStats(after);
  const id = identity(before, after);
  const valBad = validity(before, after, seeds);
  const wB = wall(before), wA = wall(after);
  const minFires = pooled ? 40 : 20;
  const wallSame = ['national', 'wins', 'wave4', 'wave5', 'medianDays', 'lost', 'maxStanding']
    .every(k => wB[k] === wA[k]);
  const bars = {
    insufficient: wB.holderLaunchFires < minFires || wA.holderLaunchFires < minFires,
    mechanism: wB.holderLaunchFires > 0 && wA.holderLaunchFires > 0 &&
      bStats.per.every(p => p.delta === 0) && aStats.per.every(p => p.delta === 0) &&
      bStats.parseBad === 0 && aStats.parseBad === 0 &&
      bStats.overflow === 0 && aStats.overflow === 0 &&
      bStats.shapeDayBad === 0 &&
      aStats.sameDayExactDup === 0 && aStats.sameDaySpeakerWeaponDup === 0,
    identity: id.diffs.length === 0 && id.explainedBad.length === 0 && wallSame,
    validity: valBad.length === 0,
  };
  if (pooled) {
    bars.repeatSpeaker = aStats.consecSpeakerRate < bStats.consecSpeakerRate &&
      aStats.consecSpeakerRate <= 0.35;
    bars.repeatLine = aStats.exactBackToBackRate <= 0.10;
    bars.dedup = aStats.sameDayExactDup === 0;
    bars.guardrail = ['national', 'wins', 'lost', 'wave5']
      .every(k => Math.abs(wA[k] - wB[k]) <= 1);
  }
  const pilotPass = bars.validity && !bars.insufficient && bars.mechanism && bars.identity;
  const verdict = !bars.validity ? 'INVALID'
    : bars.insufficient ? 'INSUFFICIENT-DATA'
    : !pooled ? (pilotPass ? 'PILOT-GO (mechanism+identity; repetition judged pooled)'
                            : 'KILLED-AT-PILOT')
    : (bars.mechanism && bars.identity && bars.repeatSpeaker &&
       bars.repeatLine && bars.dedup && bars.guardrail)
      ? 'GO (numeric; sense bar judged in evidence)' : 'NO-GO';
  return { stage: stage, seeds: seeds, verdict: verdict, bars: bars,
    beforeStats: bStats, afterStats: aStats, identity: id,
    validityBad: valBad, wallBefore: wB, wallAfter: wA };
}
function selftest() {
  let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('SELFTEST FAIL: ' + m); process.exit(1); } };
  const row = (day, sp, wp, shape) => ({ day: day, speaker: sp, weapon: wp, shape: shape,
    line: sp + ' hefts the ' + wp + '. "x' + shape + '"' });
  const mk = (seed, leg, ls, fires, say) => ({ seed: seed, arm: 'launchrepeat-b',
    mode: leg, leg: leg, captureOn: true,
    launchrepeatEnv: leg === 'before' ? '0' : null,
    holderLaunchFires: fires, launchSays: ls, sayCount: say,
    pinSays: [{ day: 1, line: 'fifth draft beat' }].concat(ls.map(x => ({ day: x.day, line: x.line }))),
    launchOverflow: 0, sysOverflow: 0, instrumentErrors: [], allFights: [],
    fleestayEnv: 'narrow', stayvoiceEnv: null, stayseverityEnv: null, stayrepeatEnv: null,
    corpsegearEnv: null, grantvoiceEnv: null, prizeorderEnv: null, gearvoiceEnv: null,
    sitverbEnv: null, courtAnswerEnv: null, gearaccessEnv: '1', holderlaunchEnv: '1',
    leadshieldEnv: '0', days: 100, won: false, scaleRank: 'regional', maxWave: 5,
    standing: 500, villageLost: false, endReason: 'over-other' });
  // Before: same speaker+line same day twice + back-to-back repeat.
  const bLs = [row(3, 'Ana', 'Phase blade', 0), row(3, 'Ana', 'Phase blade', 0), row(6, 'Ana', 'Phase blade', 0)];
  const bStats = legStats([mk(1, 'before', bLs, 3, 100)]);
  ok(bStats.pairs === 2 && bStats.consecSpeaker === 2, 'before consec speaker');
  ok(bStats.exactBackToBack === 2, 'before exact back-to-back');
  ok(bStats.sameDayExactDup === 1 && bStats.sameDaySpeakerWeaponDup === 1, 'before same-day dup');
  ok(bStats.shapeDayBad === 0, 'before shape==day%3');
  // After: deduped (2 fires), rotated speaker + shape.
  const aLs = [row(3, 'Ana', 'Phase blade', 1), row(6, 'Bo', 'Phase sling', 2)];
  const aStats = legStats([mk(1, 'after', aLs, 2, 99)]);
  ok(aStats.consecSpeaker === 0 && aStats.exactBackToBack === 0, 'after no repeats');
  ok(aStats.sameDayExactDup === 0 && aStats.sameDaySpeakerWeaponDup === 0, 'after dedup clean');
  const id = identity([mk(1, 'before', bLs, 3, 100)], [mk(1, 'after', aLs, 2, 99)]);
  ok(id.diffs.length === 0 && id.explainedBad.length === 0, 'identity explained');
  ok(id.dedupedTotal === 1 && id.sayDiffTotal === 1, 'dedup accounting');
  const moved = mk(1, 'after', aLs, 2, 99); moved.standing = 501;
  ok(identity([mk(1, 'before', bLs, 3, 100)], [moved]).diffs.length === 1, 'identity detects move');
  const badSay = mk(1, 'after', aLs, 2, 98);
  ok(identity([mk(1, 'before', bLs, 3, 100)], [badSay]).explainedBad.length === 1, 'say delta mismatch caught');
  ok(validity([mk(1, 'before', bLs, 3, 100)], [mk(1, 'after', aLs, 2, 99)], [1]).length === 0, 'validity clean');
  ok(median([1, 3, 2]) === 2 && median([1, 2]) === 1.5, 'median');
  console.log('analyze-launchrepeat-b selftest: ' + n + ' checks PASS');
}
if (require.main === module) {
  if (process.argv.includes('--selftest')) { selftest(); process.exit(0); }
  const stage = process.argv[2] || 'pilot';
  const out = judge(stage);
  const outIdx = process.argv.indexOf('--out');
  if (outIdx >= 0) fs.writeFileSync(process.argv[outIdx + 1], JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify(out, null, 2));
}
module.exports = { judge, legStats, identity, wall, validity, median };
