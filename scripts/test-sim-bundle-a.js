// test-sim-bundle-a: proof for bundle classifier (prereg
// evidence/2026-12-19/sim-bundle-a-prereg.md). Staged fixtures
// for every frozen class, both bundles + unclassified detection.
'use strict';
const { classifyFeast, classifyCharter, timing } = require('./bundle-classify-a');
let pass = 0, fail = 0;
function eq(name, got, want) {
  if (got === want) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + ': got ' + got + ' want ' + want); }
}
function row(day, over) {
  const r = { day, rank: 'regional', seat: 'lesser', tableDone: false, ladderStage: 3,
    capstones: {}, delivered: null,
    feast: { pantryKcal: 9000, bundleFlag: false, feastLog: [],
      potentialStrict: { count: 4, contributions: ['foraged_feast','guest_of_honor','kept_recipe','cooked_meat'] },
      potentialUpper: { count: 5, contributions: [] }, drawPreview: { count: 3, contributions: [] } },
    charter: { tradeActive: 0, tradeSeasoned: 0, chartered: 0, tradeLinks: [],
      polities: { lead: null, belong: null, covenant: null, trade: null },
      pendingShape: null, nationalLive: false } };
  return Object.assign(r, over || {});
}
const rows = (list) => list;
// FEAST classes
eq('feast delivered', classifyFeast(rows([row(90, { delivered: 'feast_embassy' })]), []).verdict, 'delivered-feast_embassy');
eq('feast assembled-ready-undelivered', classifyFeast(rows([row(80), (() => { const r = row(81); r.feast.bundleFlag = true; return r; })()]), []).verdict, 'assembled-ready-undelivered');
eq('feast assembled-stage-short', classifyFeast(rows([(() => { const r = row(80, { ladderStage: 2 }); r.feast.bundleFlag = true; return r; })(), row(81, { ladderStage: 2 })]), []).verdict, 'assembled-stage-short');
eq('feast supply-exists', classifyFeast(rows([(() => { const r = row(80); r.feast.potentialStrict = { count: 7, contributions: [] }; return r; })()]), []).verdict, 'supply-exists-never-assembled');
eq('feast supply-never', classifyFeast(rows([row(80), row(81)]), []).verdict, 'supply-never-exists');
eq('feast delivered-other still classifies', classifyFeast(rows([row(90, { delivered: 'military_tribute' })]), []).tags.deliveredOther, 'military_tribute');
eq('feast unclassified empty', classifyFeast([], []).unclassified, true);
eq('feast unclassified err row', classifyFeast([{ day: 1, err: 'x' }], []).unclassified, true);
const fTags = classifyFeast(rows([row(80)]), [
  { fn: 'hostFeast', ok: true, bundleCount: 5 }, { fn: 'hostFeast', ok: false, why: 'pantry' }]).tags;
eq('feast host attempts counted', fTags.hostFeastAttempts, 2);
eq('feast max served sheet', fTags.maxServedSheet, 5);
eq('feast buyout affordable', fTags.buyoutAffordableDays, 1);
eq('feast missing slots named', fTags.missingAtMaxPotential.includes('monster_meat'), true);
// CHARTER classes
eq('charter delivered', classifyCharter(rows([row(90, { delivered: 'trade_charter' })]), []).verdict, 'delivered-trade_charter');
eq('charter sealed-ready', classifyCharter(rows([(() => { const r = row(90, { rank: 'national' }); r.charter.chartered = 3; return r; })()]), []).verdict, 'sealed-ready-undelivered');
eq('charter sealed-scale-short', classifyCharter(rows([(() => { const r = row(90); r.charter.chartered = 1; return r; })()]), []).verdict, 'sealed-scale-short');
eq('charter polity-never-sealed', classifyCharter(rows([(() => { const r = row(90); r.charter.polities.trade = { shape: 'trade', size: 4 }; r.charter.tradeActive = 3; r.charter.tradeSeasoned = 3; return r; })()]), []).verdict, 'trade-polity-qualified-never-sealed');
eq('charter active3-never-seasoned3', classifyCharter(rows([(() => { const r = row(90); r.charter.tradeActive = 4; r.charter.tradeSeasoned = 2; return r; })()]), []).verdict, 'trade-links-active3-never-seasoned3');
eq('charter sparse', classifyCharter(rows([(() => { const r = row(90); r.charter.tradeActive = 2; return r; })()]), []).verdict, 'trade-links-sparse');
eq('charter never-formed', classifyCharter(rows([row(90)]), []).verdict, 'trade-links-never-formed');
eq('charter unclassified empty', classifyCharter([], []).unclassified, true);
// priority: sealed beats polity; bundle beats potential
eq('charter priority sealed>polity', classifyCharter(rows([(() => { const r = row(90, { rank: 'global' }); r.charter.chartered = 2; r.charter.polities.trade = { shape: 'trade', size: 4 }; return r; })()]), []).verdict, 'sealed-ready-undelivered');
eq('timing lesser', timing(rows([row(30), row(95, { tableDone: true })])).satDay, 95);
console.log(pass + '/' + (pass + fail) + ' passed');
process.exit(fail ? 1 : 0);
