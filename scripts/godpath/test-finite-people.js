#!/usr/bin/env node
'use strict';
// test-finite-people.js — PEOPLE ARE FINITE (Steve 2026-11-17: "People are
// finite. They must come from another village."). On the live runtime
// (shared kit, seeded harness): every newcomer to Haven leaves another
// village, which loses them (population and roster face); a village keeps
// MIGRANT_KEEP people; when no village can spare anyone, no one comes.
// Paths: application -> arrivalTick, invited visitor, wayfarer take-in.
// Failing controls: with takeMigrant replaced by a no-op that says yes, the
// source village keeps its people (the hook is what moves them); with every
// village at its keep, nobody arrives from nowhere.
// Never writes into the repo.
const K = require('./lib'), T = K.reporter('finite-people');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const said = [];
  const say0 = G.say; G.say = (m) => { said.push(String(m)); };
  const ovs = () => G.state.otherVillages || [];
  const total = () => ovs().reduce((n, v) => n + (v.population | 0), 0);
  const keep = G.MIGRANT_KEEP;
  T.ok('setup: other villages exist with people to spare', ovs().length >= 3 && G.migrantSources().length > 0, ovs().map(v => v.population).join('/'));
  T.ok('a village keeps 6 people', keep === 6);

  T.section('an accepted application takes a real person out of their village');
  const m = G.mshipState();
  const app = G.genApplicant();
  T.ok('the applicant names the village they live in', !!app && ovs().some(v => v.id === app.fromVillage), JSON.stringify(app && { from: app.fromVillage, name: app.name }));
  const src = ovs().find(v => v.id === app.fromVillage);
  if (!src.roster) G.genVillageRoster(src);
  src.roster[0].name = app.name; // their face in their village
  const pop0 = src.population, faces0 = src.roster.length, haven0 = G.state.village.roster.length;
  app.arriveDay = 0; m.arrivals.push(app);
  G.arrivalTick();
  T.ok('they join Haven', G.state.village.roster.length === haven0 + 1 && G.state.village.roster.includes(app.charId || app.id));
  T.ok('their village loses them: population -1', src.population === pop0 - 1, `${pop0} -> ${src.population}`);
  T.ok('their face leaves that village roster', src.roster.length === faces0 - 1 && !src.roster.some(p => p.name === app.name));
  T.ok('their village tells it as news', (src.news || []).some(n => n.includes(app.name) && n.includes('left for Haven')));
  T.ok('the arrival line names where they came from', said.some(l => l.includes('walks in from ' + src.name)));

  T.section('FAILING CONTROL: without the hook nobody leaves anywhere');
  {
    const real = G.takeMigrant;
    G.takeMigrant = (id) => ({ ok: true, id, name: 'nowhere' });
    const a2 = Object.assign(G.genApplicant(), { arriveDay: 0 });
    const s2 = ovs().find(v => v.id === a2.fromVillage);
    const before = total();
    m.arrivals.push(a2); G.arrivalTick();
    T.ok('CONTROL: the person joins but the region keeps its head-count (the old leak)', G.state.village.roster.includes(a2.charId || a2.id) && total() === before && !!s2);
    G.takeMigrant = real;
  }

  T.section('no village can spare anyone: no one comes');
  for (const v of ovs()) v.population = keep;
  T.ok('no source when every village is at its keep', G.migrantSources().length === 0 && G.migrantFrom(null) === null);
  T.ok('no applicant is invented', G.genApplicant() === null);
  const a3 = { id: 'app_test_none', charId: 'app_test_none', name: 'a lean cook', arriveDay: 0, fromVillage: ovs()[0].id };
  const h3 = G.state.village.roster.length, t3 = total();
  said.length = 0;
  m.arrivals.push(a3); G.arrivalTick();
  T.ok('an already-accepted arrival stays home', G.state.village.roster.length === h3 && !G.state.village.roster.includes('app_test_none') && total() === t3);
  T.ok('and the village hears why', said.some(l => /isn't coming\. No village could spare them/.test(l)));

  T.section('an invited visitor leaves their village, or declines');
  const v = G.state.village;
  v.visitors = [{ id: 'vis_t1', type: 'fleeing', name: 'a frightened family', day: 3, leavesDay: 4 }];
  const h4 = v.roster.length;
  G.visitorInteract('vis_t1', 'invite');
  T.ok('no village to spare them: the visitor goes home, Haven unchanged', v.roster.length === h4 && !(v.visitors || []).length);
  ovs()[1].population = keep + 1;
  v.visitors = [{ id: 'vis_t2', type: 'curious', name: 'a curious wanderer', day: 4, leavesDay: 5 }];
  G.visitorInteract('vis_t2', 'invite');
  T.ok('a village with one to spare: the visitor joins and that village drops to its keep', v.roster.length === h4 + 1 && ovs()[1].population === keep);

  T.section('wayfarers: the take-in button is honest');
  if (typeof G.wayfarerChoices === 'function' && typeof G.wayfarerState === 'function') {
    const ws = G.wayfarerState();
    ws.active = [{ id: 'wf_t1', arch: 'hungry_stranger', day: 5, leavesDay: 6, people: [{ id: 'wf_p1', name: 'Ana Ruiz', occ: 'cook' }] }];
    G.mshipState().housing = 40;
    const ti = () => (G.wayfarerChoices('wf_t1') || []).find(c => c.id === 'takein');
    T.ok('no village can spare them: take-in is off, and says why', ti() && ti().ok === false && /passing through/.test(ti().why), JSON.stringify(ti()));
    ovs()[2].population = keep + 1;
    T.ok('CONTROL: one to spare and a roof: take-in is on', ti() && ti().ok === true, JSON.stringify(ti()));
  } else T.ok('wayfarer runtime present', false);

  G.say = say0;
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
