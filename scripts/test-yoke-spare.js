#!/usr/bin/env node
// test-yoke-spare.js (F1b and F3, 2026-12-29). Steve: "Rivals need to play the
// game like any other village." A village Haven conquered gives what it
// actually has, and throws the yoke off or hides grain because of who and how
// it is, not on a roll (hierarchy.js linkTick, raidSources.js yokeSpare and
// yokeRises):
//   1. a fed village sends what it holds past the nights a master leaves a
//      hungry Haven (tributeWeek.hungryNights, 2,000 kcal a head a day): the
//      same rule both ways; the card's figure is what it sent
//   2. a village with no more than that sends nothing and owes nothing
//      (no arrears, no trust lost): said as such
//   3. under duress with its food failing (famine, or stores lower than at
//      last week's tribute) it hides what it could spare, "lost on the road":
//      trust -4 (the old sabotage's), no arrears; with stores holding, or out
//      from under duress, it sends it all
//   4. it rises when it hates Haven and those who would stand outnumber
//      Haven's strength; not if it does not hate, not if too few would stand
//   5. no roll: the same village does the same whatever the dice
//   6. a strike and a yield set the yoke from what they can spare, not 7,000
//      or 5,000
// CONTROLS: without yokeSpare the old flat tribute charges the hungry village
// arrears (1 fails); without yokeRises a hating, stronger village never rises
// (4 fails).
// Usage: node scripts/test-yoke-spare.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  const A = G.data.migration.raids;
  const TW = G.data.migration.tributeWeek;
  ok('the config is loaded', TW.hungryNights === 3 && A.yokeHideBelowDays === undefined, J([TW.hungryNights, A.yokeHideBelowDays]));
  const said = []; const say0 = G.say; G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const lw = G._linkedVillageWeek; G._linkedVillageWeek = function () {}; // their own week is not this test's
  const POP = 20, DAY = POP * 2000, WEEK = DAY * TW.hungryNights; // what a conquered fire keeps
  const roster = (temper) => Array.from({ length: POP }, (_, i) => ({ id: 'vs_' + i, name: 'Person' + i + ' Vs', age: 30, temperament: temper, alive: true }));
  let wk = 3;
  function week(o) {
    s.day = wk * 7; wk++;
    const vs = { id: 'vs', name: 'Birkenhain', population: POP, day: 1, pantryKcal: o.kcal, famine: !!o.famine, opinion: o.opinion == null ? 0 : o.opinion, generated: true, roster: roster(o.temper || 'gentle'), faces: null };
    G.state.otherVillages = [vs];
    const m = G.mshipState(); m.links = []; m.lastLinkWeek = null;
    const l = { id: 'lk_vs', primary: 'haven', subordinate: 'vs', status: 'active', kind: 'tribute', conquered: true, tributeKcalPerWeek: 7000, arrears: 0, trust: o.trust, history: [], day: 1, yokeLastKcal: o.last };
    m.links.push(l);
    said.length = 0;
    G.linkTick();
    return { vs, l, gone: !m.links.some(x => x.id === 'lk_vs' && x.status === 'active'), said: said.join(' | ') };
  }

  // 1. fed, out from under duress (trust 40): everything past its own week.
  const a = week({ kcal: WEEK + 30000, trust: 40 });
  ok('a fed village sends what it holds past what it keeps', a.vs.pantryKcal === WEEK && a.l.tributeKcalPerWeek === 30000 && a.l.arrears === 0 && a.l.trust === 41, J({ left: a.vs.pantryKcal, t: a.l.tributeKcalPerWeek, ar: a.l.arrears, tr: a.l.trust }));
  // 2. nothing past its own week.
  const b = week({ kcal: WEEK - 5000, trust: 40 });
  ok('no more than what it keeps: nothing sent, nothing owed, said as such', b.vs.pantryKcal === WEEK - 5000 && b.l.tributeKcalPerWeek === 0 && b.l.arrears === 0 && b.l.trust === 40 && /nothing to take that would not starve them/.test(b.said), J({ t: b.l.tributeKcalPerWeek, ar: b.l.arrears, tr: b.l.trust, said: b.said.slice(0, 160) }));
  // 3. under duress (trust 15): failing food hides it all; holding food sends it.
  const hungry = DAY * 5;
  const spare = hungry - WEEK;
  const c = week({ kcal: hungry, trust: 15, last: DAY * 6 });
  ok('stores lower than last week under the yoke: what it could spare is lost on the road, no arrears', c.vs.pantryKcal === hungry && c.l.tributeKcalPerWeek === 0 && c.l.arrears === 0 && c.l.trust === 11 && /lost on the road/.test(c.said) && c.said.includes(spare.toLocaleString()), J({ left: c.vs.pantryKcal, t: c.l.tributeKcalPerWeek, ar: c.l.arrears, tr: c.l.trust }));
  ok('the week remembers what they held, for the next', c.l.yokeLastKcal === hungry, J(c.l.yokeLastKcal));
  const cf = week({ kcal: hungry, trust: 15, famine: true });
  ok('in famine under the yoke it hides it too', cf.vs.pantryKcal === hungry && cf.l.trust === 11 && /lost on the road/.test(cf.said), J({ left: cf.vs.pantryKcal, tr: cf.l.trust }));
  const d = week({ kcal: DAY * 20, trust: 15, last: DAY * 18 });
  ok('stores holding under the yoke: it sends all it can spare', d.vs.pantryKcal === WEEK && d.l.tributeKcalPerWeek === DAY * 17 && d.l.trust === 16, J({ left: d.vs.pantryKcal, t: d.l.tributeKcalPerWeek, tr: d.l.trust }));
  const dn = week({ kcal: hungry, trust: 15 });
  ok('the first week under the yoke, with nothing to compare, it sends', dn.vs.pantryKcal === WEEK && dn.l.tributeKcalPerWeek === spare, J({ left: dn.vs.pantryKcal, t: dn.l.tributeKcalPerWeek }));
  const d40 = week({ kcal: hungry, trust: 40, last: DAY * 6 });
  ok('out from under duress, falling stores still pay what they can spare', d40.vs.pantryKcal === WEEK && d40.l.tributeKcalPerWeek === spare, J({ left: d40.vs.pantryKcal, t: d40.l.tributeKcalPerWeek }));
  // CONTROL 1: the old flat yoke charges the hungry village as a debt.
  const ys = G.yokeSpare; G.yokeSpare = undefined;
  const c0 = week({ kcal: WEEK - 5000, trust: 40 });
  G.yokeSpare = ys;
  ok('control: without yokeSpare the flat 7,000 is taken from a village with only what it keeps', c0.vs.pantryKcal === WEEK - 12000 && c0.l.tributeKcalPerWeek === 7000, J({ left: c0.vs.pantryKcal, t: c0.l.tributeKcalPerWeek }));

  // 4. the revolt: hate and numbers against Haven's strength.
  const hv = G.havenAsSeen().strength;
  ok('scene: Haven\'s strength is less than the twenty who would stand', hv < POP, J(hv));
  const e = week({ kcal: WEEK, trust: 15, opinion: -40, temper: 'bold' });
  ok('a hating village with more who would stand than Haven\'s strength throws off the yoke', e.gone && /rises/.test(e.said), J({ gone: e.gone, said: e.said.slice(0, 160) }));
  const f = week({ kcal: WEEK, trust: 15, opinion: 10, temper: 'bold' });
  ok('the same village without the hate stays under it', !f.gone, J(f.gone));
  const g = week({ kcal: WEEK, trust: 15, opinion: -40, temper: 'anxious' });
  const gStand = G.villageRaidParty(g.vs).length;
  ok('a hating village where too few would stand stays under it', !g.gone && gStand <= hv, J({ gone: g.gone, gStand, hv }));
  const yr = G.yokeRises; G.yokeRises = undefined;
  const e0 = week({ kcal: WEEK, trust: 15, opinion: -40, temper: 'bold' });
  G.yokeRises = yr;
  ok('control: without yokeRises the hating, stronger village never rises', !e0.gone, J(e0.gone));

  // 5. no roll.
  const rnd = Math.random;
  const both = (o) => { Math.random = () => 0.0001; const x = week(o); Math.random = () => 0.9999; const y = week(o); Math.random = rnd;
    return J([x.gone, x.vs.pantryKcal, x.l.trust, x.l.arrears]) === J([y.gone, y.vs.pantryKcal, y.l.trust, y.l.arrears]); };
  ok('no roll: the same hungry village under the yoke does the same whatever the dice', both({ kcal: hungry, trust: 15, last: DAY * 6 }));
  ok('no roll: the same hating, stronger village rises whatever the dice', both({ kcal: WEEK, trust: 15, opinion: -40, temper: 'bold' }));
  G._linkedVillageWeek = lw;

  // 6. a strike and a yield set the yoke from what they can spare.
  const set = (temper, kcal) => {
    const tv = { id: 'vt', name: 'Tannfeld', population: POP, day: 1, pantryKcal: kcal, opinion: 0, generated: true, roster: roster(temper), faces: null, x: 1, y: 1 };
    G.state.otherVillages = [tv]; G.mshipState().links = [];
    return tv;
  };
  let tv = set('gentle', DAY * 30);
  const fighters = (v.roster || []).filter(id => id !== G.villagerId).slice(0, 3);
  v.health = v.health || {}; fighters.forEach(id => { v.health[id] = 100; });
  const meet0 = G.strikeMeet; G.strikeMeet = () => ({ dead: [], wounded: [], fled: [], stood: [], theirFallen: [], loot: 6000, failed: false });
  const tk0 = G.takeCaptives; G.takeCaptives = () => null;
  G.state.pendingRaid = { target: 'vt', fighters: fighters.slice(), day: s.day };
  const sl = G.answerRaid('strike');
  G.strikeMeet = meet0;
  ok('a strike: the yoke is what they can spare once the spoils are gone', sl && sl.id && sl.tributeKcalPerWeek === DAY * 30 - 6000 - WEEK, J(sl && sl.tributeKcalPerWeek));
  tv = set('gentle', DAY * 3);
  const rs = G.regionalStanding, vso = G.villageStandingOf;
  G.regionalStanding = () => 100; G.villageStandingOf = () => 1;
  G.state.pendingRaid = { target: 'vt', fighters: fighters.slice(), day: s.day };
  const yl = G.answerRaid('terms');
  G.regionalStanding = rs; G.villageStandingOf = vso; G.takeCaptives = tk0;
  ok('a yield: a village with less than what it keeps owes nothing yet', yl && yl.id && yl.conquered && yl.tributeKcalPerWeek === 0, J(yl && yl.tributeKcalPerWeek));

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
