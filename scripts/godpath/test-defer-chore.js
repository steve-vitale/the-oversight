'use strict';
// ROLLS 1-3 (w12 2026-12-26, the lead's picks): a trip given up for the day
// is one rule with a day kept at a post (objPostChore): the parts left until
// evening, at the chore Haven is short of; never a roll. A tightened trip's
// one step out is the best near ground the person knows, else the way they
// were heading. Through the game's own paths:
//   - medDepartDefer (the medicine errand deferred at a gate);
//   - objMaybeDepart's danger read saying 'defer';
//   - objTightenOrDefer for a trip that cannot shrink, and for one that can.
// Usage: node scripts/godpath/test-defer-chore.js
const K = require('./lib'), T = K.reporter('defer-chore');

(async () => {
  const G = await K.load({ seed: 72611 });
  K.newRun(G);
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const rid = v.roster.find(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  G.map.px = 0; G.map.py = 0; // the player away: nobody narrates
  const fresh = () => ({ kind: 'FORAGE', purpose: 'forage', state: 'ready', tx: hx, ty: Math.max(0, hy - 3), tightness: 3, partsLeft: 3 });
  const real = { build: G.storageBuildActive, wf: G.workFoodOn, fresh: G.pantryFreshKcal };
  const restore = () => { G.storageBuildActive = real.build; G.workFoodOn = real.wf; G.pantryFreshKcal = real.fresh; };
  const noCooks = () => { for (const id of v.roster) { const ob = (v.objectives || {})[id]; if (ob && ob.chore === 'cook') ob.chore = 'fire'; } };

  T.section('the chore Haven is short of');
  noCooks();
  G.storageBuildActive = () => true; G.workFoodOn = () => true; G.pantryFreshKcal = () => 5000;
  T.ok('the bins being built: the build', G.objShortChore() === 'build');
  G.storageBuildActive = () => false;
  T.ok('fresh food in and nobody at the racks: the cooking', G.objShortChore() === 'cook');
  const other = v.roster.find(id => id !== G.villagerId && id !== rid);
  v.objectives = v.objectives || {};
  const was = v.objectives[other];
  v.objectives[other] = { kind: 'HAVEN_CHORE', chore: 'cook', state: 'indoor' };
  T.ok('someone already at the racks: the fire', G.objShortChore() === 'fire');
  v.objectives[other] = was;
  G.pantryFreshKcal = () => 0;
  T.ok('nothing fresh to put by: the fire', G.objShortChore() === 'fire');
  G.workFoodOn = () => false; G.pantryFreshKcal = () => 5000;
  T.ok('work food off: the fire', G.objShortChore() === 'fire');
  restore();

  T.section('the parts until evening, never a roll');
  const dp0 = G.dayPart;
  const parts = [0, 1, 2, 3].map(dp => { G.dayPart = dp; return G.objDeferChore(fresh(), hx, hy).partsLeft; });
  T.ok('dawn 3, morning 2, afternoon 1, evening 1 (objPostChore\'s count)', JSON.stringify(parts) === '[3,2,1,1]', parts);
  G.dayPart = 0;
  const many = Array.from({ length: 20 }, () => { const o = G.objDeferChore(fresh(), hx, hy); return o.chore + ':' + o.partsLeft; });
  T.ok('the same day gives the same answer twenty times', new Set(many).size === 1, many.slice(0, 4));
  const o0 = G.objDeferChore(fresh(), hx, hy);
  T.ok('home, indoors, at Haven', o0.kind === 'HAVEN_CHORE' && o0.indoor && o0.state === 'indoor' && o0.tx === hx && o0.ty === hy && o0.tightness === 0);

  T.section('the three paths go through it');
  G.dayPart = 1; noCooks();
  G.storageBuildActive = () => true;
  const m = G.medDepartDefer(rid, fresh(), hx, hy, 'duty', null, false);
  T.ok('the medicine errand deferred: the build, until evening', m.kind === 'HAVEN_CHORE' && m.chore === 'build' && m.partsLeft === 2, m);
  const e = Object.assign(fresh(), { kind: 'EXPLORE', purpose: 'explore' });
  G.objTightenOrDefer(rid, e, hx, hy, false);
  T.ok('a trip that cannot shrink: the build, until evening', e.kind === 'HAVEN_CHORE' && e.chore === 'build' && e.partsLeft === 2, e);
  const dangerWas = G.objDanger;
  G.objDanger = () => ({ verdict: 'defer' });
  v.objectives[rid] = fresh();
  delete (v.away || {})[rid]; if (v.sick) delete v.sick[rid];
  try { G.objMaybeDepart(rid, G.npcNode(rid), true, hx, hy); } finally { G.objDanger = dangerWas; }
  const dv = G.objOf(rid);
  T.ok('the danger read says defer: the build, until evening', dv.kind === 'HAVEN_CHORE' && dv.chore === 'build' && dv.partsLeft === 2, dv);
  restore(); G.dayPart = dp0;

  T.section('a tightened trip: the best near ground they know');
  const tight = (o) => { const departWas = G.objDepart; G.objDepart = function () {}; try { G.objTightenOrDefer(rid, o, hx, hy, false); } finally { G.objDepart = departWas; } return o; };
  const steps = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: hx + dx, y: hy + dy })).filter(t => t.x >= 0 && t.x <= 8 && t.y >= 0 && t.y <= 8);
  // heading south, where they know nothing better than the ground they know
  const south = () => Object.assign(fresh(), { tx: hx, ty: Math.min(8, hy + 3) });
  const nb = G.vbrainNearBest(rid, 'forage', hx, hy, { x: hx, y: Math.min(8, hy + 3) });
  T.ok('the near best is ground they know, one step out, and not just the way they were heading', !!nb && /^knows|foraged/.test(nb.why) && Math.abs(nb.tx - hx) + Math.abs(nb.ty - hy) === 1 && !(nb.tx === hx && nb.ty === hy + 1), JSON.stringify(nb));
  const t1 = tight(south());
  T.ok('tightened to the near best they know', t1.tx === nb.tx && t1.ty === nb.ty && t1.tightness === 1 && t1.tightened, JSON.stringify({ t1: [t1.tx, t1.ty], nb }));
  const again = Array.from({ length: 12 }, () => { const o = tight(south()); return o.tx + ',' + o.ty; });
  T.ok('the same knowledge gives the same step every time', new Set(again).size === 1, again.slice(0, 3));

  T.section('no knowledge to go on: the way they were heading');
  G.vbrainDisableSpatial = true;
  try {
    const north = tight(fresh());
    T.ok('heading north: one step north', north.tx === hx && north.ty === hy - 1, [north.tx, north.ty]);
    const east = tight(Object.assign(fresh(), { tx: Math.min(8, hx + 3), ty: hy }));
    T.ok('heading east: one step east', east.tx === Math.min(8, hx + 1) && east.ty === hy, [east.tx, east.ty]);
    // water comes only from water ground (w12 2026-12-26): a short water run
    // searches a step only where they do not know the ground is dry. This
    // person grew up here and knows the step south (origin memory), so the
    // case clears that one record to keep its premise: no knowledge to go on.
    const sk = hx + ',' + Math.min(8, hy + 1), pl = ((v.vbrain || {}).places || {})[rid] || {}, known = pl[sk];
    delete pl[sk];
    const water = tight(Object.assign(fresh(), { kind: 'WATER', purpose: 'water', tx: hx, ty: Math.min(8, hy + 2) }));
    T.ok('water, heading south, the ground unknown to them: one step south', water.tx === hx && water.ty === Math.min(8, hy + 1) && water.tightened, [water.tx, water.ty]);
    pl[sk] = known || { terrain: 'ruin', visits: 0, lastDay: 0, src: 'origin' };
    const dryStep = tight(Object.assign(fresh(), { kind: 'WATER', purpose: 'water', tx: hx, ty: Math.min(8, hy + 2) }));
    T.ok('water, heading south onto ground they know is dry (' + pl[sk].terrain + '): no walk there, it waits at Haven', dryStep.kind === 'HAVEN_CHORE' && dryStep.tx === hx && dryStep.ty === hy, [dryStep.kind, dryStep.tx, dryStep.ty]);
  } finally { G.vbrainDisableSpatial = false; }

  T.section('control: the old rolls would differ');
  const R0 = [];
  for (let i = 0; i < 12; i++) R0.push(['fire', 'repair', 'sweep', 'cook'][Math.floor(Math.random() * 4)] + ':' + (2 + Math.floor(Math.random() * 2)));
  T.ok('control: a roll over the same twelve asks does not give one answer', new Set(R0).size > 1, R0.slice(0, 4));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
