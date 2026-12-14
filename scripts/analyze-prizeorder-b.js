// analyze-prizeorder-b.js — judges the paired prizeorder corpus
// against prereg bars A-E (evidence/2026-12-05/
// sim-prizeorder-b-prereg.md); F is the sense-read judgment in
// evidence. Usage:
// node scripts/analyze-prizeorder-b.js [beforeDir] [afterDir] [outJson]
// node scripts/analyze-prizeorder-b.js --selftest
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');

const items = JSON.parse(fs.readFileSync(path.join(REPO, 'src/data/items.json'), 'utf8'));
const itemList = Array.isArray(items) ? items : (items.items || []);
const allNames = itemList.map(d => d.name || d.id).sort((a, b) => b.length - a.length);
const SCOPED = ['broadcast', 'contest', 'arena'];

function loadDir(dir) {
  const abs = path.isAbsolute(dir) ? dir : path.join(REPO, dir);
  return fs.readdirSync(abs).filter(x => x.endsWith('-field.json')).sort()
    .map(f => JSON.parse(fs.readFileSync(path.join(abs, f), 'utf8')));
}
function wall(rows) {
  const n = rows.length;
  const days = rows.map(r => r.gameDays || 0).sort((x, y) => x - y);
  return {
    national: rows.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length + '/' + n,
    table: null,
    wins: rows.filter(r => r.won).length + '/' + n,
    wave4: rows.filter(r => (r.maxWave || 1) >= 4).length + '/' + n,
    wave5: rows.filter(r => (r.maxWave || 1) >= 5).length + '/' + n,
    medianSurvivalDays: days.length ? days[Math.floor(days.length / 2)] : null,
    villagesLost: rows.filter(r => r.villageLost).length + '/' + n,
    maxStanding: Math.max(0, ...rows.map(r => r.standing || 0)),
  };
}
const communityLost = (r) => ['village-lost', 'village-dead', 'pop-zero'].includes(r.endReason) ? 1 : 0;
const IDENTITY_FIELDS = ['deaths', 'standing', 'peakWave', 'maxWave', 'scaleRank',
  'villageLost', 'gameDays', 'won', 'endReason', 'pinDaily', 'takeLines', 'grantLedger'];
const speakerOf = (l) => String(l.line).split(': "')[0];
const itemOf = (line) => allNames.find(nm => line.includes(nm)) || null;
function sourceOf(line) {
  if (/(They sent me the|The System sent me the|A viewer sent me the)/.test(line)) return 'broadcast';
  if (/I won the/.test(line)) return 'contest';
  if (/They handed me the/.test(line)) return 'arena';
  if (/The package held the/.test(line)) return 'fan';
  if (/off the body\./.test(line)) return 'kill';
  return null;
}
function announceClass(line) {
  if (/presses something humming into/.test(line)) return 'presses';
  if (/A viewer sends .* a gift:/.test(line)) return 'viewer';
  if (/(You take the spear|You take a spear|Knife in hand)/.test(line)) return 'arena-note';
  return null;
}
// Pair each voiced scoped grant with its announcement (same
// seed/day; item-matched except arena notes, paired by day).
// Returns [{day, source, item, announceBefore, voiceLine, announceLine}]
function pairOrdering(row) {
  const events = (row.orderEvents || []).slice().sort((x, y) => x.seq - y.seq);
  const announces = events.filter(e => e.kind === 'announce')
    .map(e => ({ seq: e.seq, day: e.day, cls: announceClass(e.line), item: itemOf(e.line), line: e.line, used: false }));
  const out = [];
  for (const e of events) {
    if (e.kind !== 'voice') continue;
    const src = sourceOf(e.line);
    if (!SCOPED.includes(src)) continue;
    const item = itemOf(e.line);
    const cand = announces.filter(a => !a.used && a.day === e.day &&
      (src === 'arena' ? a.cls === 'arena-note'
        : src === 'broadcast' ? (a.cls === 'presses' || a.cls === 'viewer') && a.item === item
        : a.cls === 'presses' && a.item === item));
    const before = cand.filter(a => a.seq < e.seq).sort((x, y) => y.seq - x.seq)[0];
    const after = cand.filter(a => a.seq > e.seq).sort((x, y) => x.seq - y.seq)[0];
    const m = before || after || null;
    if (m) m.used = true;
    out.push({ day: e.day, source: src, item: item, announceBefore: !!before,
      matched: !!m, voiceLine: e.line, announceLine: m ? m.line : null });
  }
  return out;
}
// Announcement presence for every scoped ledger grant.
function announcementPresence(row) {
  const announces = (row.orderEvents || []).filter(e => e.kind === 'announce')
    .map(e => ({ day: e.day, cls: announceClass(e.line), item: itemOf(e.line), used: false }));
  let missing = 0; const missingRows = [];
  for (const g of (row.grantLedger || []).filter(e => SCOPED.includes(e.source))) {
    const wantCls = g.source === 'arena' ? 'arena-note'
      : (g.source === 'broadcast' && !g.isScholar) ? 'viewer' : 'presses';
    const m = announces.find(a => !a.used && a.day === g.day && a.cls === wantCls &&
      (wantCls === 'arena-note' || a.item === g.itemName));
    if (m) m.used = true;
    else { missing++; missingRows.push(g.day + '|' + g.source + '|' + g.itemName); }
  }
  return { missing: missing, missingRows: missingRows };
}

function judge(before, after) {
  const B = {}, A = {};
  for (const r of before) B[r.seed] = r;
  for (const r of after) A[r.seed] = r;
  const seeds = Object.keys(A).map(Number).sort((x, y) => x - y);
  const pooled = seeds.length > 8;
  const notes = [], perSeed = [], samples = [];
  let stagedScoped = 0, voicedScopedAfter = 0, voicedScopedSeeds = 0, broadcastVoicedAfter = 0;
  let orderAfterOk = 0, orderAfterTotal = 0, orderBeforeOk = 0, orderBeforeTotal = 0;
  let truthOk = true, identityOk = true, unvoicedUnexplained = 0, announceMissing = 0;
  const stagedBySource = {}, voicedBySource = {};
  for (const seed of seeds) {
    const b = B[seed], a = A[seed];
    if (!b || !a) { notes.push(seed + ': missing leg'); identityOk = false; continue; }
    const ledgerScoped = (a.grantLedger || []).filter(e => SCOPED.includes(e.source));
    stagedScoped += ledgerScoped.length;
    for (const e of (a.grantLedger || [])) stagedBySource[e.source] = (stagedBySource[e.source] || 0) + 1;
    // Ordering both legs.
    const pairA = pairOrdering(a), pairB = pairOrdering(b);
    voicedScopedAfter += pairA.length;
    if (pairA.length) voicedScopedSeeds++;
    broadcastVoicedAfter += pairA.filter(x => x.source === 'broadcast').length;
    for (const x of pairA) voicedBySource[x.source] = (voicedBySource[x.source] || 0) + 1;
    orderAfterTotal += pairA.length;
    orderAfterOk += pairA.filter(x => x.matched && x.announceBefore).length;
    orderBeforeTotal += pairB.length;
    orderBeforeOk += pairB.filter(x => x.matched && x.announceBefore).length;
    for (const x of pairA) if (!x.matched || !x.announceBefore)
      notes.push(seed + ' d' + x.day + ': after-leg ordering fail ' + x.source + ' ' + x.item);
    for (const x of pairB) if (!x.matched || x.announceBefore)
      notes.push(seed + ' d' + x.day + ': before-leg ordering not defect-shaped ' + x.source + ' ' + x.item);
    for (const x of pairA) if (samples.length < 80)
      samples.push({ seed: seed, day: x.day, source: x.source, announce: x.announceLine, voice: x.voiceLine });
    // Announcement presence both legs.
    for (const rows of [b, a]) {
      const pres = announcementPresence(rows);
      announceMissing += pres.missing;
      for (const m of pres.missingRows) notes.push(seed + ': announcement missing ' + m);
    }
    // Bar C: multiset join every grant line (both legs) to ledger;
    // sender check on broadcast lines.
    for (const [rows, leg] of [[b, 'before'], [a, 'after']]) {
      const pool = (rows.grantLedger || []).map(e => ({ key: e.day + '|' + e.speaker + '|' + e.itemName + '|' + e.source, row: e }));
      for (const l of (rows.grantLines || [])) {
        const src = sourceOf(l.line);
        const key = l.day + '|' + speakerOf(l) + '|' + itemOf(l.line) + '|' + src;
        const i = pool.findIndex(x => x.key === key);
        if (!src || !itemOf(l.line) || i < 0 || /\btier\b/i.test(l.line)) {
          truthOk = false; notes.push(seed + ' ' + leg + ' d' + l.day + ': untruthful grant line ' + l.line);
          continue;
        }
        const led = pool.splice(i, 1)[0].row;
        if (src === 'broadcast') {
          if (leg === 'before' && !/They sent me the/.test(l.line)) {
            truthOk = false; notes.push(seed + ' before d' + l.day + ': opener not old shape ' + l.line);
          }
          if (leg === 'after') {
            const wantViewer = led.sender === 'viewer' || (led.sender == null && !led.isScholar);
            const okSender = wantViewer ? /A viewer sent me the/.test(l.line)
              : /The System sent me the/.test(l.line);
            if (!okSender) {
              truthOk = false; notes.push(seed + ' after d' + l.day + ': sender mismatch (ledger sender=' + led.sender + ' isScholar=' + led.isScholar + ') ' + l.line);
            }
          }
        }
      }
      // Unvoiced scoped explanation (after leg): contest tier gate
      // or cadence cap (>=2 grant lines that seed-day).
      if (leg === 'after') {
        const grantDayCount = {};
        for (const l of (rows.grantLines || [])) grantDayCount[l.day] = (grantDayCount[l.day] || 0) + 1;
        for (const x of pool) {
          const e = x.row;
          if (!SCOPED.includes(e.source)) continue;
          const gateExplained = e.source === 'contest' && !e.tierWeapon;
          const capExplained = (grantDayCount[e.day] || 0) >= 2;
          if (!gateExplained && !capExplained) {
            unvoicedUnexplained++;
            notes.push(seed + ' d' + e.day + ': staged scoped grant unvoiced, no gate/cap explanation: ' + x.key);
          }
        }
      }
    }
    // Bar D identity.
    const isArenaLine = (l) => /: "They handed me the/.test(l.line);
    const gearFiltered = (r) => (r.gearLines || []).filter(l => !isArenaLine(l));
    const normGrant = (r) => (r.grantLines || []).map(l => ({
      day: l.day,
      line: l.line.replace(/(They sent me the|The System sent me the|A viewer sent me the)/, 'SENT-ME the'),
    })).sort((x, y) => (x.day - y.day) || x.line.localeCompare(y.line));
    const tvMultiset = (r) => (r.tvLines || []).map(l => l.day + '|' + l.line).sort();
    const diffFields = IDENTITY_FIELDS.filter(f => JSON.stringify(b[f]) !== JSON.stringify(a[f]));
    if (JSON.stringify(gearFiltered(b)) !== JSON.stringify(gearFiltered(a))) diffFields.push('gearLines(filtered)');
    if (JSON.stringify(normGrant(b)) !== JSON.stringify(normGrant(a))) diffFields.push('grantLines(normalized)');
    if (JSON.stringify(tvMultiset(b)) !== JSON.stringify(tvMultiset(a))) diffFields.push('tvLines(multiset)');
    const sayDiff = (a.sayCount || 0) - (b.sayCount || 0);
    const sysDiff = (a.sysSayCount || 0) - (b.sysSayCount || 0);
    if (diffFields.length || sayDiff !== 0 || sysDiff !== 0) {
      identityOk = false;
      notes.push(seed + ': identity diff fields=' + diffFields.join(',') + ' sayDiff=' + sayDiff + ' sysDiff=' + sysDiff);
    }
    perSeed.push({ seed: seed, stagedScoped: ledgerScoped.length,
      voicedScopedAfter: pairA.length, voicedScopedBefore: pairB.length,
      broadcastVoicedAfter: pairA.filter(x => x.source === 'broadcast').length,
      orderAfter: pairA.filter(x => x.matched && x.announceBefore).length + '/' + pairA.length,
      orderBefore: pairB.filter(x => x.matched && x.announceBefore).length + '/' + pairB.length,
      grantLinesBefore: (b.grantLines || []).length, grantLinesAfter: (a.grantLines || []).length,
      sayDiff: sayDiff, sysDiff: sysDiff, identityDiff: diffFields,
      standing: [b.standing, a.standing], maxWave: [b.maxWave, a.maxWave],
      scaleRank: [b.scaleRank, a.scaleRank], won: [b.won, a.won],
      villageLost: [b.villageLost, a.villageLost], gameDays: [b.gameDays, a.gameDays],
      endReason: [b.endReason, a.endReason] });
  }
  const commDelta = after.reduce((s, r) => s + communityLost(r), 0)
    - before.reduce((s, r) => s + communityLost(r), 0);
  const bars = {
    A: pooled
      ? (voicedScopedAfter >= 16 && voicedScopedSeeds >= 10 && broadcastVoicedAfter >= 4 && unvoicedUnexplained === 0)
      : (voicedScopedAfter >= 8 && voicedScopedSeeds >= 4 && broadcastVoicedAfter >= 2 && unvoicedUnexplained === 0),
    B: orderAfterTotal > 0 && orderAfterOk === orderAfterTotal &&
       orderBeforeTotal > 0 && orderBeforeOk === 0,
    C: truthOk && announceMissing === 0,
    D: identityOk,
    E: commDelta === 0,
  };
  const verdict = Object.values(bars).every(Boolean) ? 'GO-pending-F' : 'NO-GO';
  return {
    arm: 'prizeorder-b', seeds: seeds, pooled: pooled, verdict: verdict, bars: bars,
    stagedScoped: stagedScoped, stagedBySource: stagedBySource,
    voicedScopedAfter: voicedScopedAfter, voicedScopedSeeds: voicedScopedSeeds,
    broadcastVoicedAfter: broadcastVoicedAfter, voicedBySource: voicedBySource,
    ordering: { after: orderAfterOk + '/' + orderAfterTotal, before: orderBeforeOk + '/' + orderBeforeTotal },
    unvoicedUnexplained: unvoicedUnexplained, announceMissing: announceMissing,
    communityLostDelta: commDelta,
    wallBefore: wall(before), wallAfter: wall(after),
    perSeed: perSeed, samples: samples, notes: notes,
    errors: before.concat(after).reduce((s, r) => s + (r.instrumentErrors || []).length, 0),
    suspects: after.reduce((s, r) => s + (r.grantSuspects || []).length, 0),
  };
}

function selftest() {
  const mk = (seed, after) => {
    const ledger = [
      { day: 10, speaker: 'Ana', item: 'wrong_bandage', itemName: 'Wrong bandage', tierWeapon: false, source: 'broadcast', sender: 'viewer', isScholar: false },
      { day: 11, speaker: 'Ana', item: 'hunting_spear', itemName: 'Hunting spear', tierWeapon: false, source: 'arena', sender: null, isScholar: true },
      { day: 12, speaker: 'Ana', item: 'phase_blade', itemName: 'Phase blade', tierWeapon: true, source: 'contest', sender: null, isScholar: false },
      { day: 13, speaker: 'Ana', item: 'audience_token', itemName: 'Audience token', tierWeapon: false, source: 'broadcast', sender: 'system', isScholar: true }];
    const bLine = after ? 'Ana: "A viewer sent me the Wrong bandage. Thank you."' : 'Ana: "They sent me the Wrong bandage. Thank you."';
    const sLine = after ? 'Ana: "The System sent me the Audience token. Thank you."' : 'Ana: "They sent me the Audience token. Thank you."';
    const lines = [
      { day: 10, line: bLine },
      { day: 11, line: 'Ana: "They handed me the Hunting spear. Honest weight."' },
      { day: 12, line: 'Ana: "I won the Phase blade. Look at it."' },
      { day: 13, line: sLine }];
    const ann = [
      { day: 10, line: '📺 A viewer sends Ana a gift: Wrong bandage. It belongs to them.' },
      { day: 11, line: '📺 You take the spear. It feels honest.' },
      { day: 12, line: "📺 The System presses something humming into Ana's hands: Phase blade." },
      { day: 13, line: "📺 The System presses something humming into your hands: Audience token. It's wacky. It's yours." }];
    const orderEvents = [];
    let seq = 0;
    for (let i = 0; i < 4; i++) {
      const v = { seq: ++seq, day: lines[i].day, kind: 'voice', via: 'say', line: lines[i].line };
      const an = { seq: 0, day: ann[i].day, kind: 'announce', via: 'sysSay', line: ann[i].line };
      if (after) { an.seq = seq; v.seq = ++seq; orderEvents.push(an, v); }
      else { an.seq = ++seq; orderEvents.push(v, an); }
    }
    return { seed: seed, grantLines: lines, grantLedger: ledger,
      orderEvents: orderEvents,
      tvLines: ann.map(x => ({ day: x.day, line: x.line, sys: true })),
      takeLines: [], gearLines: [], deaths: [], standing: 199, peakWave: 4, maxWave: 4,
      scaleRank: 'regional', villageLost: false, gameDays: 90, won: true, endReason: 'won',
      pinDaily: [], sayCount: 100, sysSayCount: 50, instrumentErrors: [], grantSuspects: [] };
  };
  const before = [], after = [];
  for (let i = 0; i < 8; i++) { before.push(mk(1 + i, false)); after.push(mk(1 + i, true)); }
  const out = judge(before, after);
  const ok = out.verdict === 'GO-pending-F' && out.ordering.after === '32/32' && out.ordering.before === '0/32';
  const badAfter = after.map(r => JSON.parse(JSON.stringify(r)));
  badAfter[0].grantLines[0].line = 'Ana: "The System sent me the Wrong bandage. Thank you."';
  badAfter[0].orderEvents[1].line = badAfter[0].grantLines[0].line;
  const bad = judge(before, badAfter);
  const ok2 = bad.bars.C === false;
  console.log(JSON.stringify({ selftest: ok && ok2 ? 'pass' : 'FAIL', verdict: out.verdict, bars: out.bars, ordering: out.ordering }));
  process.exit(ok && ok2 ? 0 : 1);
}

if (require.main === module) {
  if (process.argv[2] === '--selftest') selftest();
  const beforeDir = process.argv[2] || 'evidence/2026-12-05/perseed-prizeorder-b-before';
  const afterDir = process.argv[3] || 'evidence/2026-12-05/perseed-prizeorder-b-after';
  const outJson = process.argv[4] || 'evidence/2026-12-05/prizeorder-b-analysis.json';
  const out = judge(loadDir(beforeDir), loadDir(afterDir));
  fs.writeFileSync(path.isAbsolute(outJson) ? outJson : path.join(REPO, outJson),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: out.verdict, bars: out.bars,
    stagedScoped: out.stagedScoped, stagedBySource: out.stagedBySource,
    voicedScopedAfter: out.voicedScopedAfter, voicedScopedSeeds: out.voicedScopedSeeds,
    broadcastVoicedAfter: out.broadcastVoicedAfter, voicedBySource: out.voicedBySource,
    ordering: out.ordering, unvoicedUnexplained: out.unvoicedUnexplained,
    announceMissing: out.announceMissing, communityLostDelta: out.communityLostDelta,
    wallBefore: out.wallBefore, wallAfter: out.wallAfter, errors: out.errors,
    suspects: out.suspects, notes: out.notes }, null, 2));
  for (const s of out.perSeed) console.log(JSON.stringify(s));
  for (const s of out.samples) console.log('MOMENT ' + s.seed + ' d' + s.day + ' ' + s.source + ' | ' + s.announce + ' || ' + s.voice);
}
module.exports = { judge: judge, pairOrdering: pairOrdering };
