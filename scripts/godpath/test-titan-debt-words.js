// test-titan-debt-words.js: a fire that will not answer a titan call
// because of a debt says so, which way the debt runs and how much
// (src/js/titans.js titanRefuseWhy; w8 2026-12-25, the lead: "they still
// owe, or we do").
//
//   1. the call: a village under Haven that owes says "they still owe Haven
//      N kcal"; a master Haven owes says "Haven still owes them N kcal";
//      a village refusing for two reasons names both
//   2. the war council's plan line says the same
//   3. no debt, no debt words
//
// Run: node scripts/godpath/test-titan-debt-words.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-titan-debt-words');
(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const said = K.captureSays(G);
  const vs = G.state.otherVillages.slice(0, 4);
  T.ok('four other villages to ally with', vs.length === 4, vs.length);
  vs.forEach(v => { G.genVillageRoster(v); v.opinion = 30; });
  const links = G.hierarchyState(); links.length = 0;
  const sp = v => ({ id: v.roster.find(r => r.age >= 18).id, name: 'Speaker' });
  links.push({ id: 'la', primary: 'haven', subordinate: vs[0].id, status: 'active', trust: 90, arrears: 3000, theirSpeaker: sp(vs[0]) });
  links.push({ id: 'lb', primary: vs[1].id, subordinate: 'haven', status: 'active', trust: 90, arrears: 4000, theirSpeaker: sp(vs[1]) });
  links.push({ id: 'lc', primary: 'haven', subordinate: vs[2].id, status: 'active', trust: 10, arrears: 1250, theirSpeaker: sp(vs[2]) });
  links.push({ id: 'ld', primary: 'haven', subordinate: vs[3].id, status: 'active', trust: 90, arrears: 0, theirSpeaker: sp(vs[3]) });
  G.state.titans = { omens: { herald: { stage: 2 } }, musters: {}, slain: {}, cast: null };
  G.spawnWorldMonster('herald', 7, 4, { titan: true });
  const [A, B, C, D] = vs.map(v => v.name);

  T.section('2. the war council names the debt and its direction');
  said.length = 0;
  G.titanWarCouncil('herald');
  const plan = said.find(x => /The call, sounded now/.test(x)) || '';
  T.ok('a village under Haven: "they still owe Haven 3,000 kcal"', plan.indexOf(A + ' cannot answer while they still owe Haven 3,000 kcal of tribute.') >= 0, plan);
  T.ok('a master Haven owes: "Haven still owes them 4,000 kcal"', plan.indexOf(B + ' cannot answer while Haven still owes them 4,000 kcal of tribute.') >= 0, plan);
  T.ok('two reasons, both named', plan.indexOf(C + ' cannot answer while they do not trust this coalition with their people and they still owe Haven 1,250 kcal of tribute.') >= 0, plan);

  T.section('1. the call: each refusal says which way the debt runs');
  said.length = 0;
  G.soundTitanCall('herald');
  const line = n => said.find(x => x.indexOf('— ' + n + ' REFUSES.') === 0) || '';
  T.ok('they owe Haven', /REFUSES\. they still owe Haven 3,000 kcal of tribute\./.test(line(A)), line(A));
  T.ok('Haven owes them', /REFUSES\. Haven still owes them 4,000 kcal of tribute\./.test(line(B)), line(B));
  T.ok('distrust and debt, both named', /REFUSES\. they do not trust this coalition with their people and they still owe Haven 1,250 kcal of tribute\./.test(line(C)), line(C));

  T.section('3. no debt, no debt words');
  T.ok('the village with no debt does not refuse', !line(D), said.filter(x => x.indexOf(D) >= 0));
  T.ok('no line speaks of a debt between Haven and it', !said.some(x => x.indexOf(D) >= 0 && /owe/.test(x)), said.filter(x => x.indexOf(D) >= 0));
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
