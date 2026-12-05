// analyze-scholarshow-b.js — judges scholarshow diag vs
// prereg bars A-D (E sense-read in evidence). Conjunct funnel:
// scheduled -> pulled -> entered -> summons-vs-show -> outcome
// -> prize flag -> roll reached/pass/fail -> pool-null/
// vault-shy -> granted -> voiced, rates per seed/show/won/day.
// Usage: node scripts/analyze-scholarshow-b.js [plainDirs] [instrDirs] [outJson]
// dirs comma-listed for pooled pilot+confirm. --selftest.
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
const items = JSON.parse(fs.readFileSync(path.join(REPO, 'src/data/items.json'), 'utf8'));
const itemList = Array.isArray(items) ? items : (items.items || []);
const allNames = itemList.map(d => d.name || d.id).sort((a, b) => b.length - a.length);
const OPENERS = [['broadcast', 'The System sent me the'], ['broadcast', 'A viewer sent me the'],
  ['broadcast', 'They sent me the'], ['arena', 'They handed me the'],
  ['contest', 'I won the'], ['fan', 'The package held the'], ['kill', 'off the body']];
const openerOf = (line) => { const hit = OPENERS.find(([, s]) => line.includes(s)); return hit ? hit[0] : null; };

function loadDirs(dirs) {
  const out = [];
  for (const dir of String(dirs).split(',')) {
    const abs = path.isAbsolute(dir) ? dir : path.join(REPO, dir);
    for (const f of fs.readdirSync(abs).filter(x => x.endsWith('-field.json')).sort())
      out.push(JSON.parse(fs.readFileSync(path.join(abs, f), 'utf8')));
  }
  return out;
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
  'villageLost', 'gameDays', 'won', 'endReason', 'sayCount', 'sysSayCount', 'orderEvents', 'grantLines', 'grantLedger', 'tvLines'];
const speakerOf = (l) => String(l.line).split(': "')[0];
const itemOf = (l) => allNames.find(nm => l.line.includes(nm)) || null;

function judge(plain, instr) {
  const P = {}, I = {};
  for (const r of plain) P[r.seed] = r;
  for (const r of instr) I[r.seed] = r;
  const seeds = Object.keys(I).map(Number).sort((x, y) => x - y);
  const notes = [], perSeed = [], samples = [], prizeMoments = [];
  let identityOk = true, truthOk = true, reconcileOk = true;
  const D = { scheduled: {}, cast: {}, castWhy: {}, entered: {},
    scholarOutcomes: {}, villagerOutcomes: {}, togetherOutcomes: {},
    summonsOutcomes: {}, chooseIdx: {}, scholarChooseNext: {} };
  let scholarShows = 0, scholarWon = 0, prizeFlagEnds = 0, rollEligible = 0,
    rollPass = 0, rollFail = 0, poolNull = 0, vaultShy = 0, scholarPrizes = 0,
    scholarVoiced = 0, scholarUnvoiced = 0, villagerShows = 0, villagerFans = 0,
    villagerRollPass = 0, villagerGifts = 0, villagerVoiced = 0,
    togetherShows = 0, summons = 0, blockedChoices = 0, villagerVaultShy = 0;
  const prizeItems = [], villagerItems = [];
  const bump = (o, k) => { o[k] = (o[k] || 0) + 1; };

  for (const seed of seeds) {
    const p = P[seed], a = I[seed];
    if (!p || !a) { notes.push(seed + ': missing leg'); identityOk = false; continue; }
    const diffFields = IDENTITY_FIELDS.filter(f =>
      JSON.stringify(p[f]) !== JSON.stringify(a[f]));
    if (diffFields.length) { identityOk = false;
      notes.push(seed + ': identity diff ' + diffFields.join(',')); }
    // Bar C: grant lines join ledger; announcement per broadcast grant.
    const pool = (a.grantLedger || []).map(e => e.day + '|' + e.speaker + '|' + e.itemName + '|' + e.source);
    for (const l of (a.grantLines || [])) {
      const src = openerOf(l.line);
      const key = l.day + '|' + speakerOf(l) + '|' + itemOf(l) + '|' + src;
      const i = pool.indexOf(key);
      if (!src || !itemOf(l) || i < 0 || /\btier\b/i.test(l.line)) {
        truthOk = false; notes.push(seed + ' d' + l.day + ': untruthful grant line ' + l.line);
      } else pool.splice(i, 1);
    }
    // Bar C ordering/sender: every broadcast voice event must be
    // preceded (seq) by its announcement naming the same sender.
    const oe = a.orderEvents || [];
    for (let i = 0; i < oe.length; i++) {
      const ev = oe[i];
      if (ev.kind !== 'voice') continue;
      const sys = /The System sent me the/.test(ev.line);
      const viewer = /A viewer sent me the/.test(ev.line);
      if (!sys && !viewer) continue;
      const want = sys ? /presses something humming into your hands/ : /A viewer sends .* a gift:/;
      const prev = oe.slice(0, i).reverse().find(x => x.kind === 'announce' && x.day === ev.day && want.test(x.line));
      if (!prev) { truthOk = false;
        notes.push(seed + ' d' + ev.day + ': broadcast voice without prior sender announcement: ' + ev.line); }
    }
    const ge = a.gateEvents || [];
    const s = { seed: seed, scholarShows: 0, scholarWon: 0, scholarPrizes: 0,
      villagerShows: 0, villagerGifts: 0, together: 0, summons: 0,
      scheduledShows: 0, scheduledContests: 0, standing: a.standing,
      maxWave: a.maxWave, won: a.won, gameDays: a.gameDays,
      scaleRank: a.scaleRank, villageLost: a.villageLost, identityDiff: diffFields };
    for (const e of ge) {
      if (e.kind === 'scheduled') { bump(D.scheduled, e.cat);
        if (e.cat === 'show') s.scheduledShows++;
        if (e.cat === 'contest') s.scheduledContests++; }
      else if (e.kind === 'cast') { bump(D.cast, e.who); bump(D.castWhy, e.who + ':' + e.why); }
      else if (e.kind === 'fireShow') bump(D.entered, e.who || 'none');
      else if (e.kind === 'choose') { bump(D.chooseIdx, String(e.idx));
        if (e.blocked) blockedChoices++;
        if (e.who === 'player' && e.acKind === 'show')
          bump(D.scholarChooseNext, e.chosen ? e.chosen.next : 'none'); }
      else if (e.kind === 'showEnd') {
        const grants = e.grants || [], wacky = e.wacky || [], voice = e.voice || [];
        if (e.acKind === 'summons') { bump(D.summonsOutcomes, e.outcome); summons++; s.summons++;
          if (grants.length) { reconcileOk = false; notes.push(seed + ': summons curio grant (double-dip?)'); } }
        else if (e.who === 'player') {
          bump(D.scholarOutcomes, e.outcome); scholarShows++; s.scholarShows++;
          if (e.outcome === 'won') { scholarWon++; s.scholarWon++; }
          const rollPath = !e.prizeFlag && e.outcome === 'won';
          if (e.prizeFlag) prizeFlagEnds++;
          if (rollPath) { rollEligible++;
            if (wacky.length) rollPass++; else rollFail++; }
          if (!e.prizeFlag && !rollPath && wacky.length) {
            reconcileOk = false; notes.push(seed + ' d' + e.day + ': wacky call outside prize/roll path'); }
          if (wacky.length && !wacky[0].giftId) poolNull++;
          if (e.vaultShy) vaultShy++;
          scholarPrizes += grants.length; s.scholarPrizes += grants.length;
          for (const g of grants) prizeItems.push({ seed: seed, day: e.day, item: g.item,
            showId: e.showId, outcome: e.outcome, prizeFlag: e.prizeFlag });
          const fired = voice.filter(v => v.fired).length;
          scholarVoiced += Math.min(fired, grants.length);
          if (grants.length && !fired) scholarUnvoiced += grants.length;
          if (grants.length) prizeMoments.push({ seed: seed, day: e.day, showId: e.showId,
            outcome: e.outcome, prizeFlag: e.prizeFlag, grants: grants, voice: voice,
            tv: (a.tvLines || []).filter(l => l.day === e.day).map(l => l.line),
            grantLines: (a.grantLines || []).filter(l => l.day === e.day).map(l => l.line) });
          // announcement present?
          if (grants.length && !(a.tvLines || []).some(l => l.day === e.day &&
              /presses something humming into your hands/.test(l.line))) {
            truthOk = false; notes.push(seed + ' d' + e.day + ': scholar grant, no announcement'); }
        } else if (e.who === 'together') { bump(D.togetherOutcomes, e.outcome);
          togetherShows++; s.together++;
          if (grants.length) { reconcileOk = false; notes.push(seed + ': together grant'); } }
      }
      else if (e.kind === 'villagerEnd') {
        bump(D.villagerOutcomes, e.outcome); villagerShows++; s.villagerShows++;
        const grants = e.grants || [], wacky = e.wacky || [], voice = e.voice || [];
        if (e.outcome === 'fans') { villagerFans++;
          if (wacky.length) villagerRollPass++; }
        else if (wacky.length) { reconcileOk = false;
          notes.push(seed + ' d' + e.day + ': villager wacky outside fans'); }
        if (e.vaultShy) villagerVaultShy++;
        villagerGifts += grants.length; s.villagerGifts += grants.length;
        for (const g of grants) villagerItems.push({ seed: seed, day: e.day, item: g.item, showId: e.showId });
        villagerVoiced += Math.min(voice.filter(v => v.fired).length, grants.length);
        if (grants.length && !(a.tvLines || []).some(l => l.day === e.day &&
            /A viewer sends .* a gift:/.test(l.line))) {
          truthOk = false; notes.push(seed + ' d' + e.day + ': villager grant, no announcement'); }
      }
    }
    // Reconciliation per seed: entered vs ends (a show entered on the
    // final day may not land; allow entered >= ends, flag ends > entered).
    const entered = ge.filter(e => e.kind === 'fireShow' && e.entered).length;
    const ends = ge.filter(e => (e.kind === 'showEnd' && e.acKind === 'show') ||
      e.kind === 'villagerEnd').length;
    if (ends > entered) { reconcileOk = false;
      notes.push(seed + ': show ends ' + ends + ' > entered ' + entered); }
    s.entered = entered; s.ends = ends;
    perSeed.push(s);
    for (const l of (a.grantLines || []))
      if (/(The System|A viewer|They) sent me the/.test(l.line) && samples.length < 60)
        samples.push({ seed: seed, day: l.day, line: l.line });
  }
  // Global reconciliation: grants = prizeFlag-path grants + roll-pass
  // grants - pool-null; approximated by wacky accounting.
  const wackyScholar = prizeFlagEnds + rollPass;
  if (scholarPrizes > wackyScholar) { reconcileOk = false;
    notes.push('scholar prizes exceed wacky calls'); }
  const exposureDays = instr.reduce((x, r) => x + (r.gameDays || 0), 0);
  const commDelta = instr.reduce((x, r) => x + communityLost(r), 0)
    - plain.reduce((x, r) => x + communityLost(r), 0);
  const errors = plain.concat(instr).reduce((x, r) => x + (r.instrumentErrors || []).length, 0);
  const confirmTriggered = seeds.length <= 8 && (scholarPrizes === 0 || scholarShows < 8);
  const bars = {
    A: reconcileOk && errors === 0,
    B: identityOk,
    C: truthOk,
    D: commDelta === 0,
  };
  return {
    arm: 'scholarshow-b', seeds: seeds, pooled: seeds.length > 8,
    verdict: Object.values(bars).every(Boolean) ? 'DIAG-GO-pending-E' : 'DIAG-NO-GO',
    bars: bars, confirmTriggered: confirmTriggered,
    decomposition: D,
    scholar: { shows: scholarShows, won: scholarWon, prizeFlagEnds: prizeFlagEnds,
      rollReached: rollEligible, rollEligible: rollEligible, rollPass: rollPass, rollFail: rollFail,
      poolNull: poolNull, vaultShy: vaultShy, prizes: scholarPrizes,
      prizesPerSeed: seeds.length ? scholarPrizes / seeds.length : 0,
      prizesPerScholarShow: scholarShows ? scholarPrizes / scholarShows : null,
      prizesPerWonShow: scholarWon ? scholarPrizes / scholarWon : null,
      prizesPerExposureDay: exposureDays ? scholarPrizes / exposureDays : null,
      exposureDays: exposureDays,
      voiced: scholarVoiced, unvoiced: scholarUnvoiced, items: prizeItems },
    funnel: {
      scheduled: D.scheduled, castPulled: D.cast, castWhy: D.castWhy, entered: D.entered,
      scholarOutcomes: D.scholarOutcomes, villagerOutcomes: D.villagerOutcomes,
      togetherOutcomes: D.togetherOutcomes, summonsOutcomes: D.summonsOutcomes,
      scholarShows: scholarShows, scholarWon: scholarWon, prizeFlagEnds: prizeFlagEnds,
      rollReached: rollEligible, rollPass: rollPass, rollFail: rollFail,
      poolNull: poolNull, vaultShy: vaultShy, scholarPrizes: scholarPrizes,
      scholarVoiced: scholarVoiced, scholarUnvoiced: scholarUnvoiced,
      villagerShows: villagerShows, villagerFans: villagerFans,
      villagerRollPass: villagerRollPass, villagerGifts: villagerGifts,
      villagerVoiced: villagerVoiced, villagerVaultShy: villagerVaultShy,
      togetherShows: togetherShows, summons: summons, blockedChoices: blockedChoices },
    villager: { shows: villagerShows, fans: villagerFans, rollPass: villagerRollPass,
      gifts: villagerGifts, giftsPerSeed: seeds.length ? villagerGifts / seeds.length : 0,
      voiced: villagerVoiced, items: villagerItems },
    togetherShows: togetherShows, summons: summons, blockedChoices: blockedChoices,
    communityLostDelta: commDelta, wall: wall(instr),
    perSeed: perSeed, samples: samples, prizeMoments: prizeMoments,
    notes: notes, errors: errors,
  };
}

function selftest() {
  const mk = (seed, instr) => {
    const base = { seed: seed, grantLines: [{ day: 20, line: 'Ana: "The System sent me the Wrong bandage. Thank you."' }],
      grantLedger: [{ day: 20, speaker: 'Ana', itemName: 'Wrong bandage', source: 'broadcast', sender: 'system', isScholar: true }],
      orderEvents: [
        { seq: 1, day: 20, kind: 'announce', via: 'sysSay', line: '📺 The System presses something humming into your hands: Wrong bandage.' },
        { seq: 2, day: 20, kind: 'voice', via: 'say', line: 'Ana: "The System sent me the Wrong bandage. Thank you."' }],
      tvLines: [{ day: 20, line: '📺 The System presses something humming into your hands: Wrong bandage.' }],
      deaths: [], standing: 199, peakWave: 4, maxWave: 4, scaleRank: 'regional',
      villageLost: false, gameDays: 90, won: true, endReason: 'won', sayCount: 100,
      instrumentErrors: [], gateEvents: [] };
    if (instr) base.gateEvents = [
      { day: 20, kind: 'scheduled', id: 'tiny_door', cat: 'show' },
      { day: 20, kind: 'cast', who: 'player', why: 'star' },
      { day: 20, kind: 'fireShow', showId: 'tiny_door', who: 'player', entered: true },
      { day: 20, kind: 'showEnd', acKind: 'show', who: 'player', showId: 'tiny_door',
        outcome: 'won', prizeFlag: true,
        wacky: [{ giftId: 'wrong_bandage' }], grants: [{ item: 'wrong_bandage' }],
        voice: [{ fired: true }] }];
    return base;
  };
  const plain = [], instr = [];
  for (let i = 0; i < 8; i++) { plain.push(mk(1 + i, false)); instr.push(mk(1 + i, true)); }
  const out = judge(plain, instr);
  const ok = out.verdict === 'DIAG-GO-pending-E' && out.scholar.prizes === 8 &&
    out.scholar.voiced === 8 && out.confirmTriggered === false && out.funnel.rollReached === 0;
  const bad = JSON.parse(JSON.stringify(instr));
  bad[0].sayCount = 101;
  const ok2 = judge(plain, bad).bars.B === false;
  const badOrder = JSON.parse(JSON.stringify(instr));
  for (const r of badOrder) r.orderEvents = [r.orderEvents[1], r.orderEvents[0]];
  const plainOrder = JSON.parse(JSON.stringify(plain));
  for (const r of plainOrder) r.orderEvents = [r.orderEvents[1], r.orderEvents[0]];
  const ok3 = judge(plainOrder, badOrder).bars.C === false;
  console.log(JSON.stringify({ selftest: ok && ok2 && ok3 ? 'pass' : 'FAIL', verdict: out.verdict, bars: out.bars }));
  process.exit(ok && ok2 && ok3 ? 0 : 1);
}

if (require.main === module) {
  if (process.argv[2] === '--selftest') selftest();
  const plainDir = process.argv[2] || 'evidence/2026-12-05/perseed-scholarshow-b-plain';
  const instrDir = process.argv[3] || 'evidence/2026-12-05/perseed-scholarshow-b-instrumented';
  const outJson = process.argv[4] || 'evidence/2026-12-05/scholarshow-b-analysis.json';
  const out = judge(loadDirs(plainDir), loadDirs(instrDir));
  fs.writeFileSync(path.isAbsolute(outJson) ? outJson : path.join(REPO, outJson),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ verdict: out.verdict, bars: out.bars,
    confirmTriggered: out.confirmTriggered, decomposition: out.decomposition,
    scholar: out.scholar, villager: out.villager, togetherShows: out.togetherShows,
    summons: out.summons, blockedChoices: out.blockedChoices,
    communityLostDelta: out.communityLostDelta, wall: out.wall,
    errors: out.errors, notes: out.notes }, null, 2));
  for (const s of out.perSeed) console.log(JSON.stringify(s));
  for (const s of out.samples) console.log('BA ' + s.seed + ' d' + s.day + ' ' + s.line);
}
module.exports = { judge: judge };
