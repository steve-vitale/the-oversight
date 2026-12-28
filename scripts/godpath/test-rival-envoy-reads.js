// test-rival-envoy-reads.js — a rival's envoy reads Haven's hunger and its
// own leader's temper before it answers a refusal (Steve's pick in the
// question UI, 2026-12-28; the option's wording is the lead's: "Read Haven's
// hunger and the rival leader's temper"). Work item C27.
//
// rivals.js answerRivalDemand / _rivalRefused. The envoy sees Haven's shelves
// as a master's wagons do (tributeWeek.js masterRead: Haven in famine, or
// under hungryNights of food). Haven fed: a refusal is an insult, as before
// (raid resolve +refuseIntent, regard -refuseOpinion), whoever leads them.
// Haven hungry, by who leads them (migration.json rivals.hungryRefusal):
//   bold       waits: there is nothing on the shelves to take yet
//   hotheaded  takes it as an insult all the same
//   reckless   hears weakness, not an insult: resolve grows, regard holds
// The same reading when the demand lapses unanswered. No roll.
//
// Run: node scripts/godpath/test-rival-envoy-reads.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-rival-envoy-reads');

(async () => {
  const G = await K.load({ seed: 64303 });
  K.newRun(G);
  const S = G.state;
  const C = G.data.migration.rivals;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct);
  for (const o of ovs) if (!Array.isArray(o.roster)) G.genVillageRoster(o);
  const ov = ovs[0];
  const day = () => (S.scholar || {}).day || 0;
  const said = [];
  const sh = G.sayHavenNews;
  G.sayHavenNews = function (t) { said.push(String(t)); return sh ? sh.apply(this, arguments) : undefined; };
  const intent = () => { const s = (G.raidState().villages || {})[ov.id]; return s ? +(s.intent || 0) : 0; };
  const fed = () => { S.village.famine = false; S.village.pantry = [{ id: 'dried_meat', name: 'dried meat', kcalEach: 1000, units: 400, day: day() }]; };
  const hungry = () => { S.village.famine = false; S.village.pantry = [{ id: 'dried_meat', name: 'dried meat', kcalEach: 1000, units: 1, day: day() }]; };
  const lead = t => { G.ensureFaces(ov); ov.faces.leaderTemper = t; };
  const ask = () => { const R = G.rivalsState(); R.demands[ov.id] = { villageId: ov.id, name: ov.name, kcal: 4000, day: day(), until: day() + 3, answered: null }; };
  const refuse = () => {
    ask();
    ov.opinion = 0;
    const RS = G.raidState(); RS.villages[ov.id] = { intent: 0, stage: 0, stageDay: 0, lastRaid: -999 };
    said.length = 0;
    const r = G.answerRivalDemand(ov.id, 'refuse');
    return { r, intent: intent(), opinion: Math.round(ov.opinion || 0), said: said.join(' | ') };
  };
  T.ok('setup: the envoy reads a temper (villageLeaderTemper)', (lead('bold'), G.villageLeaderTemper(ov)) === 'bold');
  fed();
  T.ok('setup: a stocked Haven is not hungry', !G._envoyHavenHungry(), G.pantryDaysEstimate());
  hungry();
  T.ok('setup: a Haven with a night or less is hungry', G._envoyHavenHungry(), G.pantryDaysEstimate());

  T.section('1. a fed Haven: a refusal is an insult, whoever leads them');
  for (const t of ['bold', 'hotheaded', 'reckless']) {
    fed(); lead(t);
    const x = refuse();
    T.ok(`${t}: resolve +${C.refuseIntent}, regard -${C.refuseOpinion}`, x.r.ok && Math.abs(x.intent - C.refuseIntent) < 1e-9 && x.opinion === -C.refuseOpinion, JSON.stringify(x));
    T.ok(`${t}: said as before`, /empty-handed/.test(x.said), x.said);
  }

  T.section('2. a hungry Haven: by who leads them');
  hungry(); lead('bold');
  let x = refuse();
  T.ok('bold: no resolve to raid, no regard lost (nothing to take)', x.r.ok && x.intent === 0 && x.opinion === 0, JSON.stringify(x));
  T.ok('bold: Haven hears the envoy saw the shelves and will ask again', /shelves/.test(x.said) && /ask again/.test(x.said), x.said);
  hungry(); lead('hotheaded');
  x = refuse();
  T.ok('hotheaded: an insult all the same (resolve and regard)', Math.abs(x.intent - C.refuseIntent) < 1e-9 && x.opinion === -C.refuseOpinion, JSON.stringify(x));
  T.ok('hotheaded: said', /insult/.test(x.said), x.said);
  hungry(); lead('reckless');
  x = refuse();
  T.ok('reckless: resolve grows, regard holds (weakness, not insult)', Math.abs(x.intent - C.refuseIntent) < 1e-9 && x.opinion === 0, JSON.stringify(x));
  T.ok('reckless: said', /weak/.test(x.said), x.said);
  const log = G.rivalsState().log.filter(e => e.kind === 'tribute-refused').slice(-1)[0];
  T.ok('the log records what the envoy read', log && log.read === 'press' && log.havenHungry === true, JSON.stringify(log));

  T.section('3. an unanswered demand lapses with the same reading');
  hungry(); lead('bold'); ask();
  ov.opinion = 0; G.raidState().villages[ov.id] = { intent: 0, stage: 0, stageDay: 0, lastRaid: -999 };
  ov.famine = false; ov.pantryKcal = (ov.population | 0) * 6000;
  S.scholar.day = day() + 4;
  G.rivalsDaily();
  const q = G.rivalsState().demands[ov.id];
  T.ok('lapsed: refused, and a bold leader waits on a hungry Haven', q && q.answered === 'refuse' && intent() === 0, JSON.stringify(q));
  fed(); lead('bold'); ask();
  ov.opinion = 0; G.raidState().villages[ov.id] = { intent: 0, stage: 0, stageDay: 0, lastRaid: -999 };
  S.scholar.day = day() + 4;
  G.rivalsDaily();
  T.ok('lapsed on a fed Haven: an insult', Math.abs(intent() - C.refuseIntent) < 1e-9);

  T.section('4. no roll');
  hungry(); lead('reckless'); ask();
  const mr = Math.random; let draws = 0;
  Math.random = function () { draws++; return mr(); };
  try { G.answerRivalDemand(ov.id, 'refuse'); } finally { Math.random = mr; }
  T.ok('a refusal draws nothing', draws === 0, draws);

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
