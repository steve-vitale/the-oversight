// bundle-classify-a: frozen taxonomy classifier (prereg
// evidence/2026-12-19/sim-bundle-a-prereg.md). Pure functions
// over daily bundle census rows + verb attempt log; used by
// analyzer (verdicts) and proof test (staged fixtures).
'use strict';
function firstDay(rows, pred) { const r = rows.find(pred); return r ? r.day : null; }
function classifyFeast(rows, attempts) {
  if (!rows || !rows.length || rows.some(r => !r || r.err || !r.feast || !r.capstones))
    return { verdict: 'unclassified:missing-rows', unclassified: true };
  attempts = attempts || [];
  const bundleDay = firstDay(rows, r => r.feast.bundleFlag);
  const potentialDay = firstDay(rows, r => (r.feast.potentialStrict.count | 0) >= 6);
  const drawDay = firstDay(rows, r => (r.feast.drawPreview.count | 0) >= 6);
  const deliveredKind = (rows.find(r => r.delivered) || {}).delivered || null;
  const stage3After = bundleDay != null && rows.some(r => r.day >= bundleDay && (r.ladderStage | 0) >= 3);
  const host = attempts.filter(a => a.fn === 'hostFeast');
  const buy = attempts.filter(a => a.fn === 'feastBundleBuyOut');
  const tags = {
    feastsHeld: rows.length ? Math.max(...rows.map(r => (r.feast.feastLog || []).filter(f => !f.buyout).length)) : 0,
    feastLogEntries: rows.length ? (rows[rows.length - 1].feast.feastLog || []).length : 0,
    maxPotentialStrict: Math.max(...rows.map(r => r.feast.potentialStrict.count | 0)),
    maxPotentialUpper: Math.max(...rows.map(r => r.feast.potentialUpper.count | 0)),
    maxDrawPreview: Math.max(...rows.map(r => r.feast.drawPreview.count | 0)),
    potentialDays: rows.filter(r => (r.feast.potentialStrict.count | 0) >= 6).length,
    drawCompleteDays: rows.filter(r => (r.feast.drawPreview.count | 0) >= 6).length,
    buyoutAffordableDays: rows.filter(r => (r.feast.pantryKcal | 0) >= 8000).length,
    buyoutAttempts: buy.length, buyoutOk: buy.filter(a => a.ok).length,
    hostFeastAttempts: host.length, hostFeastOk: host.filter(a => a.ok).length,
    hostFeastRefusals: host.filter(a => !a.ok).map(a => a.why || a.reason || '?'),
    maxServedSheet: host.reduce((m, a) => Math.max(m, (a.bundleCount | 0)), 0),
    firstPotentialDay: potentialDay, firstDrawCompleteDay: drawDay, firstBundleDay: bundleDay,
    deliveredOther: deliveredKind && deliveredKind !== 'feast_embassy' ? deliveredKind : null,
    potentialContributionsAtMax: (rows.reduce((b, r) => (r.feast.potentialStrict.count > (b ? b.feast.potentialStrict.count : -1) ? r : b), null) || {}).feast
      ? rows.reduce((b, r) => (r.feast.potentialStrict.count > b.feast.potentialStrict.count ? r : b), rows[0]).feast.potentialStrict.contributions : [],
    missingAtMaxPotential: (() => { const ALL = ['crafted_centrepiece','monster_meat','hunted_meat','cooked_meat','preserved_food','garden_harvest','medicine_brewed','explorers_rare','foraged_feast','guest_of_honor','kept_recipe','keepsake_channel'];
      const have = new Set(tags0(rows)); return ALL.filter(x => !have.has(x)); function tags0(rs){ const b = rs.reduce((bb, r) => (r.feast.potentialStrict.count > bb.feast.potentialStrict.count ? r : bb), rs[0]); return b.feast.potentialStrict.contributions || []; } })(),
  };
  let verdict;
  if (deliveredKind === 'feast_embassy') verdict = 'delivered-feast_embassy';
  else if (bundleDay != null && stage3After) verdict = 'assembled-ready-undelivered';
  else if (bundleDay != null) verdict = 'assembled-stage-short';
  else if (potentialDay != null) verdict = 'supply-exists-never-assembled';
  else verdict = 'supply-never-exists';
  return { verdict, unclassified: false, tags };
}
function classifyCharter(rows, attempts) {
  if (!rows || !rows.length || rows.some(r => !r || r.err || !r.charter || !r.capstones))
    return { verdict: 'unclassified:missing-rows', unclassified: true };
  attempts = attempts || [];
  const sealedDay = firstDay(rows, r => (r.charter.chartered | 0) >= 1);
  const polityDay = firstDay(rows, r => !!r.charter.polities.trade);
  const deliveredKind = (rows.find(r => r.delivered) || {}).delivered || null;
  const scaleAfter = sealedDay != null && rows.some(r => r.day >= sealedDay && (r.rank === 'national' || r.rank === 'global'));
  const maxActive = Math.max(...rows.map(r => r.charter.tradeActive | 0));
  const maxSeasoned = Math.max(...rows.map(r => r.charter.tradeSeasoned | 0));
  const shapeDays = { lead: 0, belong: 0, covenant: 0, trade: 0 };
  for (const r of rows) for (const k of Object.keys(shapeDays)) if (r.charter.polities[k]) shapeDays[k]++;
  const pendingShapes = {};
  for (const r of rows) if (r.charter.pendingShape) pendingShapes[r.charter.pendingShape] = (pendingShapes[r.charter.pendingShape] || 0) + 1;
  const tags = {
    maxTradeActive: maxActive, maxTradeSeasoned: maxSeasoned,
    maxTradeTrust: Math.max(0, ...rows.flatMap(r => (r.charter.tradeLinks || []).map(l => l.trust | 0))),
    maxTradeAge: Math.max(0, ...rows.flatMap(r => (r.charter.tradeLinks || []).map(l => l.age | 0))),
    polityQualifiedDays: shapeDays, pendingShapeDays: pendingShapes,
    firstTradeLinkDay: firstDay(rows, r => (r.charter.tradeActive | 0) >= 1),
    firstSeasoned3Day: firstDay(rows, r => (r.charter.tradeSeasoned | 0) >= 3),
    firstTradePolityDay: polityDay, firstSealedDay: sealedDay,
    nationalDay: firstDay(rows, r => r.charter.nationalLive),
    proposeTradeAttempts: attempts.filter(a => a.fn === 'proposeTrade').length,
    proposeTradeOk: attempts.filter(a => a.fn === 'proposeTrade' && a.ok).length,
    courtAnswers: attempts.filter(a => a.fn === 'answerNationalChoice').map(a => ({ day: a.day, arg: a.arg, ok: a.ok })),
    deliveredOther: deliveredKind && deliveredKind !== 'trade_charter' ? deliveredKind : null,
  };
  let verdict;
  if (deliveredKind === 'trade_charter') verdict = 'delivered-trade_charter';
  else if (sealedDay != null && scaleAfter) verdict = 'sealed-ready-undelivered';
  else if (sealedDay != null) verdict = 'sealed-scale-short';
  else if (polityDay != null) verdict = 'trade-polity-qualified-never-sealed';
  else if (maxActive >= 3) verdict = 'trade-links-active3-never-seasoned3';
  else if (maxActive >= 1) verdict = 'trade-links-sparse';
  else verdict = 'trade-links-never-formed';
  return { verdict, unclassified: false, tags };
}
function timing(rows) {
  if (!rows || !rows.length) return {};
  return {
    lesserPricedDay: firstDay(rows, r => r.seat === 'lesser' || r.seat === 'full'),
    fullPricedDay: firstDay(rows, r => r.seat === 'full'),
    satDay: firstDay(rows, r => r.tableDone),
    endDay: rows[rows.length - 1].day,
    nationalRankDay: firstDay(rows, r => r.rank === 'national' || r.rank === 'global'),
  };
}
module.exports = { classifyFeast, classifyCharter, timing };
