#!/usr/bin/env node
'use strict';
// test-light-fingers.js — the thief gift without a coin (agent decision w9
// 2026-12-25, OPEN-QUESTIONS.md). Through the real runtime (foodStore.js
// lightFingersTake/lightFingersWatch/lightFingersSharp; game.js
// takeFromPantry, takeFromPantryBulk):
//   1. nobody in the hall: a lift past the allowance is never seen.
//   2. a dull watcher lets more by than a sharp one; a hungry watcher and one
//      with a grudge are sharper than the same person fed and at peace.
//   3. what counts is everything lifted past the allowance that day: ten
//      small lifts are seen when their sum would be, as one big one.
//   4. caught costs -20 and is the only reaction; unseen, nobody reacts.
//   5. within the day's allowance a take is free and never theft, seen or not.
//   6. the hall and how watchful each is show before the press, in words, as
//      far as the bearer knows them; someone they don't know well, say so.
//   7. the gift draws nothing from the shared random stream.
//   Failing control (fails on 16c02fab6d): "No one sees" is never followed by
//   a confrontation or a judge line in the same take.
// PREPARED (labelled): the gift is given; the take is made in the hall; who
// is in the hall, their temperament, hunger and grudge are set per case.
const K = require('./godpath/lib');

(async () => {
  const T = K.reporter('test-light-fingers');
  const G = await K.load({ seed: 11 });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar, vid = G.villagerId;
  const others = (v.roster || []).filter(id => id !== vid);
  T.ok('scene: at least three others at Haven', others.length >= 3, String(others.length));
  const [A, B, C] = others;
  const said = [];
  const realSay = G.say;
  G.say = function (m) { said.push(String((m && m.text) || m)); return realSay.apply(this, arguments); };
  const has0 = G.hasAbility;
  G.hasAbility = function (id) { return id === 'thief' ? true : has0.apply(this, arguments); };
  G.havenStoresAccess = () => 'inside';
  let eyes = [];
  G.witnesses = () => eyes.slice();
  const temper = {}, hunger = {}, grudge = {};
  const t0 = G.npcTemper, n0 = G.npcNeeds, g0 = G.grievanceBetween;
  G.npcTemper = function (id) { return temper[id] || t0.apply(this, arguments); };
  G.npcNeeds = function (id) { const r = Object.assign({}, n0 ? n0.apply(this, arguments) : {}); if (hunger[id] != null) r.hunger = hunger[id]; return r; };
  G.grievanceBetween = function (a, b) { return grudge[a] != null && b === vid ? grudge[a] : (g0 ? g0.apply(this, arguments) : 0); };
  const day = () => s.day || 0;
  const allowance = (a, taken) => { v.takeDay = { day: day(), taken: taken || 0, allow: a, past: false }; };
  const fresh = () => { v.trust = v.trust || {}; v.trust[vid] = 50; said.length = 0; for (const o of [temper, hunger, grudge]) for (const k of Object.keys(o)) delete o[k]; };
  // A lift `over` kcal past the allowance, in one take.
  const lift = (over) => { allowance(1000); return G.lightFingersTake(1000 + over); };

  // 1. nobody there
  fresh(); eyes = [];
  const r1 = lift(9000);
  T.ok('nobody in the hall: even a big lift is not seen', r1 && r1.unseen && v.trust[vid] === 50 && said.some(l => /No one sees/.test(l)), JSON.stringify(r1));

  // 2. dull vs sharp
  fresh(); eyes = [A]; temper[A] = 'withdrawn';
  const r2a = lift(3000);
  T.ok('a dull watcher misses a 3000 kcal lift', r2a && r2a.unseen && v.trust[vid] === 50, JSON.stringify(r2a));
  fresh(); eyes = [A]; temper[A] = 'cautious';
  const r2b = lift(3000);
  T.ok('a sharp watcher catches the same lift: -20', r2b && r2b.caught && r2b.by === A && v.trust[vid] === 30, JSON.stringify(r2b));
  T.ok('the caught line names who saw it', said.some(l => /^Caught red-handed! .* saw you take it\. Trust -20\.$/.test(l) && l.indexOf(G.displayName(A)) >= 0), JSON.stringify(said));
  fresh(); eyes = [A]; temper[A] = 'cautious';
  const r2c = lift(1000);
  T.ok('a small lift slips past even a sharp watcher', r2c && r2c.unseen, JSON.stringify(r2c));
  fresh(); eyes = [A, B]; temper[A] = 'withdrawn'; temper[B] = 'cautious';
  const r2d = lift(3000);
  T.ok('with two in the hall, the sharper one is the one who sees', r2d && r2d.caught && r2d.by === B, JSON.stringify(r2d));

  // hungry, grudge
  fresh(); eyes = [A]; temper[A] = 'gentle';
  const r3a = lift(2600);
  fresh(); eyes = [A]; temper[A] = 'gentle'; hunger[A] = 80;
  const r3b = lift(2600);
  T.ok('a fed gentle watcher misses it; the same one hungry sees it', r3a && r3a.unseen && r3b && r3b.caught, JSON.stringify([r3a, r3b]));
  fresh(); eyes = [A]; temper[A] = 'gentle'; grudge[A] = 40;
  const r3c = lift(2600);
  T.ok('the same one with a grudge against you sees it too', r3c && r3c.caught, JSON.stringify(r3c));

  // 3. the day's sum
  fresh(); eyes = [A]; temper[A] = 'cautious';
  allowance(1000, 1000);
  const ten = [];
  for (let i = 0; i < 10; i++) ten.push(G.lightFingersTake(300));
  const firstCaught = ten.findIndex(r => r && r.caught);
  T.ok('ten small lifts: unseen while the day\'s sum is small, then seen', firstCaught > 0 && ten.slice(0, firstCaught).every(r => r.unseen), JSON.stringify(ten.map(r => r.caught ? 'C' : r.unseen ? 'u' : '?').join('')));
  fresh(); eyes = [A]; temper[A] = 'cautious';
  allowance(1000, 1000);
  const big = G.lightFingersTake(300 * (firstCaught + 1));
  T.ok('one lift the size of that sum is seen the same', big && big.caught, JSON.stringify(big));
  // control: counting only the single press, no small lift would ever be seen
  T.ok('control: each small lift alone slips past this watcher', (() => { fresh(); eyes = [A]; temper[A] = 'cautious'; return !!(lift(300) || {}).unseen; })());

  // 5. within the allowance
  fresh(); eyes = [A]; temper[A] = 'cautious'; hunger[A] = 90; grudge[A] = 40;
  allowance(1e9);
  const w = G.lightFingersTake(5000);
  T.ok('within the allowance: free, under the sharpest eyes', w && w.within && v.trust[vid] === 50 && !said.length, JSON.stringify(w));
  fresh(); eyes = [A]; temper[A] = 'bold'; hunger[A] = 90;
  allowance(1e9);
  v.pantry = v.pantry || []; v.pantry.push({ name: 'Test Stew', kcalEach: 5000, units: 3, kg: 0.01, foodState: 'cooked', edible: true });
  s.inventory = [];
  G.recordTakeHist(vid, 30000);
  G.takeFromPantry(v.pantry.length - 1);
  T.ok('a real take within the share is never called theft, even big and seen', v.trust[vid] === 50 && !said.some(l => /share|hoard|Caught|Trust -|count bites|second pantry|We count|Every day|eaten for two/i.test(l)), JSON.stringify(said));

  // 6. what the bearer can judge before pressing
  fresh(); eyes = [A, B]; temper[A] = 'cautious'; temper[B] = 'withdrawn';
  v.knownNames = v.knownNames || {}; v.knownNames[A] = true; delete v.knownNames[B];
  v.trust[A] = 40;
  const watch = G.lightFingersWatch() || [];
  const wa = watch.find(e => e.id === A), wb = watch.find(e => e.id === B);
  T.ok('the hall is listed before the press', watch.length === 2, JSON.stringify(watch));
  T.ok('someone known: how watchful, in words', wa && wa.known && wa.words === 'watches everything', JSON.stringify(wa));
  T.ok('someone not known well: says so, reveals nothing', wb && !wb.known && /don't know them well enough/.test(wb.words), JSON.stringify(wb));
  T.ok('no numbers in the words', watch.every(e => !/\d/.test(e.words)));
  T.ok('without the gift, nothing is shown', (() => { const h = G.hasAbility; G.hasAbility = has0; const r = G.lightFingersWatch(); G.hasAbility = h; return r === null; })());

  // 7. no draws
  fresh(); eyes = [A, B, C]; temper[A] = 'cautious';
  const rnd = Math.random; let draws = 0;
  Math.random = function () { draws++; return rnd(); };
  for (const o of [500, 2000, 4000]) lift(o);
  Math.random = rnd;
  T.ok('the gift draws nothing from the shared stream', draws === 0, String(draws));

  // Failing control: the old contradiction, through the real take.
  fresh(); eyes = [A]; temper[A] = 'bold'; hunger[A] = 90; grudge[A] = 40; v.trust[A] = 0;
  G.recordTakeHist(vid, 60000);
  allowance(4000, 3800);
  v.pantry.push({ name: 'Test Bread', kcalEach: 500, units: 5, kg: 0.01, foodState: 'cooked', edible: true });
  s.inventory = [];
  const rnd2 = Math.random; Math.random = () => 0.1; // the old coin's clean side, if a coin is drawn
  try { G.takeFromPantry(v.pantry.length - 1); } finally { Math.random = rnd2; }
  const at = said.findIndex(l => /No one sees/.test(l));
  const after = at >= 0 ? said.slice(at + 1) : [];
  T.ok('"No one sees" is never followed by a confrontation or a judge line in the same take', at >= 0 && !after.some(l => /share|hoard|count bites|second pantry|We count|Every day|eaten for two|Trust -/i.test(l)), JSON.stringify(said));

  // The gift's own action (Light Fingers: steal_pantry) goes the same way.
  s.abilities = s.abilities || []; if (!s.abilities.some(a => a && a.id === 'thief')) s.abilities.push({ id: 'thief' });
  const ham = () => { v.pantry.push({ name: 'Test Ham', kcalEach: 30000, units: 4, kg: 0.01, foodState: 'cooked', edible: true }); s.inventory = []; };
  fresh(); eyes = [A]; temper[A] = 'cautious'; ham(); allowance(0);
  try { G.useAbility('thief', 'steal_pantry'); } catch (e) { T.ok('the lift ran', false, e.message); }
  T.ok('the gift\'s lift under sharp eyes: caught, -20', v.trust[vid] === 30 && said.some(l => /^Caught red-handed!/.test(l)), JSON.stringify(said));
  fresh(); eyes = []; ham(); allowance(0);
  const rnd3 = Math.random; let d3 = 0; Math.random = function () { d3++; return rnd3(); };
  try { G.useAbility('thief', 'steal_pantry'); } finally { Math.random = rnd3; }
  T.ok('the gift\'s lift in an empty hall: unseen, no trust lost, no coin', v.trust[vid] === 50 && said.some(l => /No one sees/.test(l)) && d3 === 0, JSON.stringify({ said, d3 }));

  G.say = realSay;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
