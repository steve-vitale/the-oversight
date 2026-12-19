// fullprice-classify-a: frozen taxonomy classifier (prereg
// evidence/2026-12-19/sim-fullprice-a-prereg.md). Pure functions
// over daily census rows; used by driver (blocking terms),
// analyzer (verdicts) and proof test (staged fixtures).
'use strict';
const NEED = { w1: 5, w2: 5, w3: 4, w4: 3, w5: 2 };
const ORDER = [
  'deed-w1-short', 'deed-w2-short', 'deed-w3-short', 'deed-w4-short', 'deed-w5-short',
  'deed-contests-short', 'deed-crises-short', 'deed-scale-short', 'deed-stage-short',
  'deed-food-missing', 'ladder-peak-short', 'capstone-undelivered',
];
// blockingTerms(row): exact code terms preventing seat='full'
// on that day. Empty iff full-priced conditions all hold.
function blockingTerms(row) {
  const t = [];
  if (!row || !row.deed || !row.ladder || !row.capstones) return ['unclassified:missing-row-fields'];
  const d = row.deed;
  for (let w = 1; w <= 5; w++) if ((d['w' + w] | 0) < NEED['w' + w]) t.push('deed-w' + w + '-short');
  if ((d.contestsN | 0) < 3) t.push('deed-contests-short');
  if ((d.crisesN | 0) < 3) t.push('deed-crises-short');
  if (!d.scale) t.push('deed-scale-short');
  if (!d.stageOk) t.push('deed-stage-short');
  if (!d.foodDeeds) t.push('deed-food-missing');
  if ((row.ladder.peakStage | 0) < 3) t.push('ladder-peak-short');
  if (!row.delivered) {
    t.push('capstone-undelivered');
    for (const kind of ['military_tribute', 'trade_charter', 'feast_embassy']) {
      const c = row.capstones[kind] || {};
      if (c.ready) t.push('capstone-ready-undelivered:' + kind);
      else t.push('bundle-incomplete:' + kind + ':' + (c.reason || 'unknown'));
    }
  }
  if ((row.unlockedWaveDerived | 0) < 5) t.push('wave5-locked');
  if ((d.w5 | 0) === 0) t.push('wave5-unfaced');
  return t;
}
function orderKey(term) {
  const i = ORDER.indexOf(term);
  if (i >= 0) return i;
  if (term.startsWith('capstone-ready-undelivered')) return 12;
  if (term.startsWith('bundle-incomplete')) return 13;
  if (term === 'wave5-locked') return 14;
  if (term === 'wave5-unfaced') return 15;
  return 99;
}
// classifyVillage(rows): rows daily census for one seed, sorted.
// Returns verdict object; unclassified flagged honestly.
function classifyVillage(rows) {
  if (!rows || !rows.length) return { verdict: 'unclassified:no-rows', unclassified: true, eligible: false };
  const lesserDay = (rows.find(r => r.seat === 'lesser' || r.seat === 'full') || {}).day ?? null;
  const fullDay = (rows.find(r => r.seat === 'full') || {}).day ?? null;
  const nationalDay = (rows.find(r => r.rank === 'national' || r.rank === 'global') || {}).day ?? null;
  const deliveredRow = rows.find(r => r.delivered) || null;
  const eligible = nationalDay != null || !!deliveredRow || lesserDay != null;
  const startDay = lesserDay != null ? lesserDay : (nationalDay != null ? nationalDay : (deliveredRow ? deliveredRow.day : rows[0].day));
  const window = rows.filter(r => r.day >= startDay);
  const counts = {};
  let unclassifiedDays = 0;
  for (const r of window) {
    const terms = r.blocking || blockingTerms(r);
    if (r.seat !== 'full' && (!terms.length || terms.some(x => x.startsWith('unclassified')))) unclassifiedDays++;
    if (r.seat === 'full' && terms.length && fullDay === r.day) { /* priced day must be term-free */ unclassifiedDays++; }
    for (const term of terms) counts[term] = (counts[term] || 0) + 1;
  }
  const satFull = rows.some(r => r.tableDone && fullDay != null && r.day >= fullDay) && rows.some(r => r.won);
  const tags = [];
  const stall199 = rows.filter(r => r.standing && r.standing.gatedDerived === 199).length;
  if (stall199) tags.push('standing-199-stall:' + stall199 + 'd');
  const satDay = (rows.find(r => r.tableDone) || {}).day ?? null;
  if (lesserDay != null && (nationalDay == null || (satDay != null && nationalDay > satDay))) tags.push('national-late');
  let verdict;
  if (fullDay != null) verdict = satFull ? 'priced-full-sat' : 'priced-but-unsat';
  else {
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1] || orderKey(a[0]) - orderKey(b[0]));
    verdict = sorted.length ? sorted[0][0] : 'unclassified:empty-blocking';
    if (!eligible) verdict = 'never-eligible:' + verdict;
  }
  const finalRow = rows[rows.length - 1];
  return {
    verdict, eligible, lesserDay, fullDay, nationalDay,
    delivered: deliveredRow ? { kind: deliveredRow.delivered, day: deliveredRow.day } : null,
    windowStart: startDay, windowDays: window.length,
    termCounts: counts, finalTerms: finalRow.blocking || blockingTerms(finalRow),
    stall199Days: stall199, tags,
    unclassified: unclassifiedDays > 0 || verdict.startsWith('unclassified'),
    unclassifiedDays,
  };
}
module.exports = { blockingTerms, classifyVillage, NEED };
