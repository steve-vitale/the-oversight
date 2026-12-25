'use strict';
// Nobody judges the bearer on what nobody saw: another village's petition, the
// daily accuser, the price put on it, the mood at the fire (knownCrimes).
//   --control  every crime counts again: must fail
const K = require('./lib');
const CONTROL = process.argv.includes('--control');
const T = K.reporter('crimes-nobody-saw' + (CONTROL ? ' (control)' : ''));

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G, 'Columbus, Ohio');
  if (CONTROL) G.knownCrimes = function () { return this.justiceState().crimes || []; };
  const s = G.state.scholar, J = G.justiceState(), bs = G.betrayalState(), v = G.state.village;
  const who = G.npcIds()[0];
  const crime = (type, witnessed) => ({ type, witnessed, victim: who, day: s.day, key: type + witnessed });
  const cases = { none: [], hidden: [crime('murder', false), crime('attack', false)], seen: [crime('murder', true)] };
  const each = fn => { const out = {}; for (const k in cases) { J.crimes = cases[k].map(c => Object.assign({}, c)); out[k] = fn(); } J.crimes = []; return out; };

  T.section('asking another village to take you in');
  G.state.otherVillages = [{ id: 'ov', name: 'Millbrook', x: G.map.px, y: G.map.py, population: 10 }];
  const keep = {}; const stub = (k, f) => { keep[k] = G[k]; G[k] = f; };
  stub('villageRoom', () => 5); stub('catchUpSim', () => {}); stub('joinVillageReal', () => true); stub('rejoinMembership', () => {});
  stub('memberReputationAbroad', () => 20); // well spoken of: they take an exile, and not a known killer
  const g0 = v.gossip; v.gossip = []; s.exiled = true;
  let r = each(() => Array.from({ length: 12 }, () => G.petitionVillage('ov', {})).every(Boolean));
  T.ok('an exile is heard out', r.none === true);
  T.ok('a killing nobody saw is not held against them', r.hidden === true);
  T.ok('one that was seen is', r.seen === false);
  s.exiled = false; v.gossip = g0; for (const k in keep) G[k] = keep[k];

  T.section('somebody standing up at the fire');
  const m0 = G.strongestMotiveVsPlayer; G.strongestMotiveVsPlayer = () => ({ id: who, score: 0 });
  r = each(() => { bs.cases = []; J.stage = 3; J.mootDemanded = false; for (let i = 0; i < 40 && !bs.cases.length; i++) G.considerPlayerAccusation(); const c = bs.cases[0]; bs.cases = []; return c ? c.charge : null; });
  J.stage = 0; G.strongestMotiveVsPlayer = m0;
  T.ok('nobody is charged with what nobody saw', r.none === null && r.hidden === null, JSON.stringify(r));
  T.ok('what was seen is charged', r.seen === 'murder', JSON.stringify(r));

  T.section('what they ask for it, and their mood');
  r = each(() => G.justiceRestitutionOwed());
  T.ok('the price does not give a secret away', r.hidden === r.none && r.seen === r.none + 6000, JSON.stringify(r));
  r = each(() => G.villageMood());
  T.ok('nor does the mood', r.hidden === r.none && r.seen === r.none + 8, JSON.stringify(r));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
