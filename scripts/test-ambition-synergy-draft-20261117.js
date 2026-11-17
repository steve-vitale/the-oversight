#!/usr/bin/env node
// test-ambition-synergy-draft-20261117.js — ambition.js A2b on the live
// runtime (shared kit, seeded harness). THE BUILD IS THE GATE (Steve
// 2026-11-17: "Once they get enough built in the same path with enough
// synergy they can ascend."): the whole-game bot drafts the missing legs of
// its path's synergies right after the payoff, and works no deed while the
// deeds do not gate (godpaths.json rules.capstone.deedGates false).
// Failing controls: AMBITION_SYN=0 drops the partners; a discovered synergy
// is not chased again; with deedGates on the forager lean returns.
// Never writes into the repo.
'use strict';
const K = require('./godpath/lib'), T = K.reporter('ambition-synergy-draft-20261117');
global.__policyRandom = K.H.mulberry32(1117);
const A = require('./policies/ambition');

function withEnv(name, value, fn) {
  const old = process.env[name];
  if (value == null) delete process.env[name]; else process.env[name] = value;
  try { return fn(); } finally { if (old == null) delete process.env[name]; else process.env[name] = old; }
}

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const s = G.state.scholar;
  G.state.systemArrived = true; s.day = 30;
  s.backgroundAbilities = []; s.synergies = []; s.activeSynergies = [];
  s.abilities = ['second_wind', 'survivor', 'back_from_the_brink'].map(id => ({ id, level: 1 }));
  const cap = G.data.godpaths.rules.capstone;
  T.ok('live data: deeds do not gate, 2 path synergies do', cap.deedGates === false && cap.synergiesNeeded === 2);

  T.section('partners after the payoff');
  const pri = A.priorityFor(G, 'survivalist', 'undying');
  const pay = G.data.godpaths.paths.survivalist.subclasses.undying.payoff;
  T.ok('the payoff leads', pri[0] === pay, pri.slice(0, 4).join(','));
  T.ok('Rage (Undying Fury with Second Wind, one leg missing) comes next', pri.indexOf('rage') > 0 && pri.indexOf('rage') <= 2, pri.slice(0, 5).join(','));
  T.ok('Rage is a brawler ability: only the synergy puts it on the survivalist list', G.data.abilities.find(a => a.id === 'rage').path === 'brawler');
  const off = withEnv('AMBITION_SYN', '0', () => A.priorityFor(G, 'survivalist', 'undying'));
  T.ok('FAILING CONTROL: AMBITION_SYN=0 leaves Rage off the list', off.indexOf('rage') < 0, off.slice(0, 5).join(','));
  s.synergies = ['undying_fury'];
  const after = A.priorityFor(G, 'survivalist', 'undying');
  T.ok('CONTROL: once Undying Fury is discovered, Rage is not chased', after.indexOf('rage') < 0, after.slice(0, 5).join(','));

  T.section('no deed work while deeds do not gate');
  G.recognizeClass('player');
  T.ok('setup: the System names a survivalist class', ((G.godpathClass('player') || {}).path) === 'survivalist');
  const ctx = {};
  A.workTheDeed(G, ctx);
  T.ok('workTheDeed reads no deed (nothing recorded)', ctx.ambDeedEvent === undefined, JSON.stringify(ctx));
  K.deedGates(G, true);
  const ctx2 = {};
  A.workTheDeed(G, ctx2);
  T.ok('CONTROL: with deedGates on, the deed is read again', ctx2.ambDeedEvent !== undefined, JSON.stringify(ctx2));
  K.deedGates(G, false);

  T.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
