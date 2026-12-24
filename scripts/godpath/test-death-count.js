#!/usr/bin/env node
'use strict';
// The balance panel says how many PEOPLE died, apart from slain monsters.
// Real deaths are planted through the game's own death hook inside a real
// sweep case, and read back the way the panel reads them. Until 2026-12-24 a
// person who died in a fight (kind 'person') blanked the whole run's count.
const K = require('./lib'), T = K.reporter('death count');
const S = require('../sweep-compare'), B = require('../balance-panel');

const PLANT = 'planted by test-death-count';
const planted = [
  { kind: 'monster', monsterId: 'herald', name: 'a planted beast' },
  { kind: 'monster', monsterId: 'herald', name: 'a second planted beast' },
  { kind: 'villager', villagerId: 'planted_villager', name: 'a planted villager' },
  { kind: 'person', villagerId: 'planted_person', name: 'a planted person' },
];
const only = (deaths) => Object.fromEntries(Object.entries(deaths || {}).filter(([k]) => k.endsWith(':' + PLANT)));

(async () => {
  let done = false;
  S.POLICY_REGISTRY['planted-deaths'] = { id: 'planted-deaths', daily(G) {
    if (done) return;
    done = true;
    for (const d of planted) G.registerDeath(Object.assign({ cause: PLANT, killerId: null, witnesses: [] }, d));
  } };
  const log = console.log;
  console.log = () => {};
  let report;
  try { report = await S.runComparison({ label: 'death count', policies: ['planted-deaths'], seeds: [77301], days: 2 }); }
  finally { console.log = log; }
  const row = (report.runs || [])[0] || {}, mine = only(row.deaths), m = B.deathMetrics(row.deaths), p = B.deathMetrics(mine);

  T.section('a real case with two monsters and two people planted');
  T.ok('the case recorded all four planted deaths', done && Object.values(mine).reduce((a, b) => a + b, 0) === 4, JSON.stringify(row.deaths));
  T.ok('two people died, however the game filed them', p.humanDeaths === 2, String(p.humanDeaths));
  T.ok('the old series counts the monsters with them', p.villageDeaths === 4, String(p.villageDeaths));
  T.ok('the whole run reports a number of people, not a blank', Number.isInteger(m.humanDeaths) && m.humanDeaths >= 2 && m.humanDeaths <= m.villageDeaths - 2, JSON.stringify(m));

  T.section('unknown stays unknown');
  T.ok('a death of no known kind blanks the count', B.deathMetrics(Object.assign({ 'other:x': 1 }, mine)).humanDeaths === null);
  T.ok('a run nobody counted is null, not deathless', S.deathCounts(undefined) === null && B.deathMetrics(S.deathCounts(undefined)).humanDeaths === null);
  T.ok('a counted run without deaths is zero', B.deathMetrics(S.deathCounts([])).humanDeaths === 0);

  T.section('the contract says which is which');
  const M = Object.fromEntries(require('../balance-metrics.json').metrics.map(x => [x.id, x]));
  T.ok('both monster-inclusive series say so', ['villageDeaths', 'villageDeaths100Days'].every(id => /including monsters/.test(M[id].label)));
  T.ok('the people series say people, and that they are not Haven\'s alone', ['humanDeaths', 'humanDeaths100Days'].every(id => /^People who died/.test(M[id].label) && /other villages' together/.test(M[id].label) && M[id].direction === 'lower'));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
