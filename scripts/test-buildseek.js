#!/usr/bin/env node
// The broken-build search's tools (w14, 2026-12-17; Steve: "i want to hear
// aout all the cool builds that break game in ways i never onssidered."),
// proved on prepared cases:
// - the build-committed policy (policies/buildseek.js) reaches the game only
//   through its surface and the play loop's, and every name is a real Game
//   function;
// - its plan steers what a player decides: the System's offer (the plan's
//   ability is taken from a sheet that holds it), the day's kind on a focus
//   day, the Feed row, the meal line, the first strike on an unaware monster;
// - its view of the Game never leaks a layer's writes onto the real Game
//   (the leak that once looped the staffing asks 34,000 times in three days);
// - on the real engine it plays three days without errors;
// - the exploit detector (lib/exploit-detector.js) flags a planted free
//   repeatable action, planted actions that make food out of nothing or
//   out of almost nothing (twenty to one), a
//   stat past its cap, a same-tick loop, a fight system that never costs HP
//   and a belly that never runs low, and flags none of these on the honest
//   controls beside them;
// - the search's power score ranks a won, fed, unhurt run above a lost one.
// Usage: node scripts/test-buildseek.js [seed]
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const BS = require(path.join(ROOT, 'scripts', 'lib', 'build-space.js'));
const XD = require(path.join(ROOT, 'scripts', 'lib', 'exploit-detector.js'));
const BSP = require(path.join(ROOT, 'scripts', 'policies', 'buildseek.js'));
const { buildseek, SURFACE, view } = BSP;
const PLS = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js')).SURFACE;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const plan = over => Object.assign(JSON.parse(JSON.stringify(BS.REFERENCE)), over || {});

(async () => {
  const seed = Number(process.argv[2]) || 9403;
  global.__policyRandom = (() => { let a = 7; return () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; })();

  // ---- 1. The surface ----
  const src = fs.readFileSync(path.join(ROOT, 'scripts', 'policies', 'buildseek.js'), 'utf8').replace(/\/\/.*$/gm, '');
  const reach = [...new Set([...src.matchAll(/\bGame\.(\w+)/g)].map(m => m[1]))];
  const READS = ['state', 'data', 'over', 'dayPart'];
  const outside = reach.filter(k => !SURFACE.includes(k) && !READS.includes(k));
  ok('the policy reaches Game only through its surface and the screen reads', !outside.length, outside.join(', '));

  // ---- 2. The space is read from data ----
  const sz = BS.size(), sp = BS.space();
  const gp = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'godpaths.json'), 'utf8'));
  ok('the space has every god path and every occupation in the data', Object.keys(sp.paths).length === Object.keys(gp.paths).length && sp.occupations.length === JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'characterGen.json'), 'utf8')).occupations.length, JSON.stringify(sz.dims));
  const pr = BS.priority(plan({ path: 'survivalist', subclass: 'furnace' }));
  ok('a path plan drafts its subclass payoff first', pr[0] === 'feast_engine' && pr.every(id => sp.draft.includes(id)), pr.join(','));

  // ---- 3. The plan steers the choices (prepared cases on stubs) ----
  {
    const calls = [];
    const stub = {
      state: { scholar: { day: 3, health: 100 }, journey: null }, dayPart: 0, data: {},
      journeyKinds: () => [{ id: 'forage', plans: [{}] }, { id: 'explore', plans: [{}] }],
      status: () => ({ kcal: 1500, kcalCap: 3000, pantryDays: 5 }),
      feedOptions: () => [{ kind: 'ability', id: 'feast_engine', kcal: 100 }, { kind: 'ability', id: 'blink', kcal: 50 }, { kind: 'skill', id: 'x', kcal: 10 }],
      eat: () => { calls.push('eat'); return true; },
      standoffRead: () => ({ mid: 'wolf', aware: 'unaware', moves: [] }),
      standoffGoPlan: () => { calls.push('goplan'); return { kind: 'caught' }; },
      standoffStrike: () => { calls.push('strike'); return { ok: true }; },
      standoffWalkOut: () => { calls.push('walkout'); return { ok: true }; },
    };
    const vf = view(stub, { buildPlan: plan({ focus: { kind: 'explore', w: 1 } }) });
    const ks = vf.journeyKinds();
    ok('a focus day shows only the build\'s day kind', ks.length === 1 && ks[0].id === 'explore', JSON.stringify(ks.map(k => k.id)));
    const v0 = view(stub, { buildPlan: plan() });
    ok('with no focus every kind is shown', v0.journeyKinds().length === 2);
    const fb = view(stub, { buildPlan: plan({ path: 'survivalist', subclass: 'furnace', feed: 'build' }) }).feedOptions('player');
    ok('feed "build" shows only the plan\'s abilities', fb.length === 1 && fb[0].id === 'feast_engine', JSON.stringify(fb));
    ok('feed "none" shows nothing', view(stub, { buildPlan: plan({ feed: 'none' }) }).feedOptions('player').length === 0);
    calls.length = 0;
    view(stub, { buildPlan: plan({ eatAt: 0.3 }) }).eat();
    const skipped = !calls.includes('eat');
    view(stub, { buildPlan: plan({ eatAt: 0.85 }) }).eat();
    ok('a meal happens only under the plan\'s line', skipped && calls.includes('eat'), calls.join(','));
    calls.length = 0;
    const sv = view(stub, { buildPlan: plan({ strike: { p: 1, hp: 40 } }) });
    const sd = sv.standoffRead(); const go = sv.standoffGoPlan(); sv.standoffWalkOut();
    ok('a plan that strikes first strikes an unaware monster', go.kind === 'walk' && calls.includes('strike') && !calls.includes('walkout') && sd.aware === 1, calls.join(','));
    calls.length = 0;
    const nv = view(stub, { buildPlan: plan({ strike: { p: 0, hp: 40 } }) });
    nv.standoffRead(); nv.standoffGoPlan();
    ok('a plan that never strikes takes the standoff\'s own way out', calls.includes('goplan') && !calls.includes('strike'), calls.join(','));
    stub.state.scholar.health = 30; calls.length = 0;
    const hv = view(stub, { buildPlan: plan({ strike: { p: 1, hp: 70 } }) });
    hv.standoffRead(); hv.standoffGoPlan();
    ok('below its health line the plan does not strike', !calls.includes('strike'), calls.join(','));
    // A layer over the view keeps its writes (askThroughCard's pattern).
    const real = { assignTask: () => 'real', state: {} };
    const layer = Object.create(view(real, { buildPlan: plan() }));
    layer.assignTask = () => 'layer';
    ok('a layer\'s write stays on the layer, never on the real Game', real.assignTask() === 'real' && layer.assignTask() === 'layer');
  }

  // ---- 4. On the real engine ----
  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const missing = SURFACE.concat(PLS).filter(k => typeof Game[k] !== 'function');
  ok('every surface name is a real Game function', !missing.length, missing.join(', '));
  {
    // The System's offer: a prepared sheet holding the plan's payoff and two
    // others, answered by the policy's own choice path.
    const s = Game.state.scholar;
    const held = new Set((s.abilities || []).map(a => a.id || a));
    const defs = Game.data.abilities;
    const want = 'feast_engine';
    const others = defs.filter(d => d.lane === 'magic' && d.unlock && d.unlock.type === 'system_offer' && d.path !== 'survivalist' && !held.has(d.id)).slice(0, 2);
    const sheet = () => [defs.find(d => d.id === want), ...others].map(e => ({ id: e.id, name: e.name, description: e.description, flavor: e.flavor, src: 'gift' }));
    s.abilities = (s.abilities || []).slice(0, 3);
    const ctx = { buildPlan: plan({ path: 'survivalist', subclass: 'furnace' }) };
    buildseek.setup(Game, ctx);
    ok('setup hands the plan\'s draft order to the offer card', JSON.stringify(ctx.capOfferPriority) === JSON.stringify(BS.priority(ctx.buildPlan)), JSON.stringify(ctx.capOfferPriority));
    s.abilityChoices = sheet();
    require(path.join(ROOT, 'scripts', 'policies', 'capable.js')).chooseOffers(Game, ctx);
    const got = (s.abilities || []).map(a => a.id || a);
    ok('from a sheet holding it, the plan takes its payoff', got.includes(want) && !s.abilityChoices, got.join(','));
    // The other plan, the same sheet: it takes its own first.
    s.abilities = s.abilities.filter(a => (a.id || a) !== want);
    const other = others[1].id;
    const ctx2 = { buildPlan: plan({ path: 'none', splash: [other] }) };
    buildseek.setup(Game, ctx2);
    s.abilityChoices = sheet();
    require(path.join(ROOT, 'scripts', 'policies', 'capable.js')).chooseOffers(Game, ctx2);
    const got2 = (s.abilities || []).map(a => a.id || a);
    ok('another plan takes its own pick from the same sheet', got2.includes(other) && !got2.includes(want), got2.join(','));
  }
  {
    process.env.BUILD_PLAN = JSON.stringify(plan({ path: 'hunter', subclass: 'stalker', strike: { p: 1, hp: 40 }, press: 'all', gear: 'wear' }));
    const pol = Object.assign({}, buildseek);
    await quietLog(() => runDays(Game, pol, { days: 3 }));
    const c = buildseek.lastCtx || {};
    ok('on the real engine it plays three days (journeys, no errors)', (c.plJourneys || 0) + (c.plStayed || 0) >= 2 && !(c.bsErrors || []).length && !(c.plErrors || []).length, JSON.stringify({ j: c.plJourneys, st: c.plStayed, e: (c.bsErrors || []).concat(c.plErrors || []).slice(0, 3) }));
    ok('the staffing asks stay a handful (no write leak loop)', (c.plStaffAsk || 0) < 400, String(c.plStaffAsk));
    delete process.env.BUILD_PLAN;
  }

  // ---- 5. The exploit detector on planted cases ----
  {
    const G = Game;
    const s = G.state.scholar;
    // Planted: a place ability that puts 600 kcal of food in the pack for
    // no time and no food (a free loop); an honest control that costs the
    // belly more than it gives.
    const realPSD = G.placeSkillDo, realLA = G.landmarkAct, realCD = G.clearBlockage;
    G.placeSkillDo = function (id) { s.inventory.push({ id: 'planted_meat', name: 'meat', kcalEach: 600, units: 1, kg: 0.5 }); return { ok: true }; };
    G.landmarkAct = function () { s.kcal = Math.max(0, (s.kcal || 0) - 500); s.inventory.push({ id: 'honest_root', name: 'root', kcalEach: 100, units: 1, kg: 0.2 }); return { ok: true }; };
    G.clearBlockage = function () { return { ok: true }; };
    // Planted: a held-ground take that costs 50 kcal of effort and gives
    // 1,000 kcal of food (twenty to one: food out of almost nothing).
    const realHA = G.heldAct;
    G.heldAct = function () { s.kcal = Math.max(0, (s.kcal || 0) - 50); s.inventory.push({ id: 'planted_cache', name: 'cache', kcalEach: 1000, units: 1, kg: 1 }); return { ok: true }; };
    const det = XD.attach(G);
    s.kcal = 2000;
    for (let i = 0; i < 4; i++) G.placeSkillDo('planted.free');
    for (let i = 0; i < 4; i++) G.landmarkAct('poi', 'dig');
    s.kcal = 2000;
    for (let i = 0; i < 3; i++) G.heldAct('h1', 'take');
    for (let i = 0; i < 160; i++) G.clearBlockage(0, 0);
    // A stat past its cap.
    const hp0 = s.health; s.health = G.maxHealth() + 40; G.landmarkAct('poi', 'dig'); s.health = hp0;
    // Five fights won without a scratch; thirty fed days.
    for (let i = 0; i < 5; i++) { G.tele('combat_start', {}); G.tele('combat_end', { result: 'won' }); }
    const st0 = G._fullStatus;
    G._fullStatus = function () { return Object.assign(st0.call(this), { kcal: 3000, kcalCap: 3000, hydration: 90 }); };
    for (let i = 0; i < 30; i++) det.onDaily();
    G._fullStatus = st0;
    const rep = det.report();
    const has = (kind, re) => rep.flags.some(f => f.kind === kind && re.test(f.key));
    ok('a planted free repeatable action is flagged zero_cost_repeat', has('zero_cost_repeat', /^placeSkillDo:planted/), JSON.stringify(rep.flags.map(f => f.kind + ':' + f.key)));
    ok('a planted food-from-nothing action is flagged resource_creation', has('resource_creation', /^placeSkillDo:planted/), JSON.stringify(rep.flags.map(f => f.kind + ':' + f.key)));
    ok('a planted twenty-to-one action is flagged resource_creation', has('resource_creation', /^heldAct:take/) && !has('zero_cost_repeat', /^heldAct/), JSON.stringify(rep.flags.filter(f => /^heldAct/.test(f.key))));
    ok('the honest costly action is not flagged', !rep.flags.some(f => /^landmarkAct/.test(f.key) && f.kind !== 'over_cap'), JSON.stringify(rep.flags.filter(f => /^landmarkAct/.test(f.key))));
    ok('health past maxHealth is flagged over_cap', has('over_cap', /^health$/), JSON.stringify(rep.flags.map(f => f.kind + ':' + f.key)));
    ok('160 presses on one tick are flagged as a loop', has('loop', /^same_tick:clearBlockage/), JSON.stringify(rep.flags.map(f => f.kind + ':' + f.key)));
    ok('five fights with no HP lost flag fights irrelevant', has('irrelevant_fights', /combat/), JSON.stringify(rep.flags.map(f => f.kind)));
    ok('thirty days never low on food flag food irrelevant', has('irrelevant_food', /belly/), JSON.stringify({ low: rep.lowBellyDays, meals: rep.meals, days: rep.days }));
    // Controls: a fresh detector, honest play: a fight that costs HP, hungry days, caps kept.
    G.placeSkillDo = realPSD; G.landmarkAct = realLA; G.clearBlockage = realCD; G.heldAct = realHA;
  }
  {
    const { Game: G2 } = await loadGame({ seed: seed + 1 });
    await quietLog(() => setupGame(G2, 'Columbus, Ohio'));
    const s = G2.state.scholar;
    const det = XD.attach(G2);
    for (let i = 0; i < 5; i++) { G2.tele('combat_start', {}); s.health -= 3; G2.tele('combat_end', { result: 'won' }); }
    const st0 = G2._fullStatus;
    G2._fullStatus = function () { return Object.assign(st0.call(this), { kcal: 600, kcalCap: 3000, hydration: 40 }); };
    for (let i = 0; i < 30; i++) { s.kcal = 600 + i; det.onDaily(); }
    G2._fullStatus = st0;
    const rep = det.report();
    ok('controls: fights that cost HP, hungry and thirsty days that move raise no flag', !rep.flags.length, JSON.stringify(rep.flags));
  }
  // A pack far past its cap: a whole carcass is the designed soft overload
  // (never refused, paid by the burden tier), anything else still flags.
  for (const [what, item, want] of [
    ['a 40 kg carcass on a 24 kg pack is the designed haul, not flagged', { name: 'Elk (carcass)', foodKind: 'meat', foodState: 'carcass', kcalEach: 40000, units: 1, kg: 40 }, false],
    ['control: 40 kg of stone on a 24 kg pack is flagged over_cap', { itemId: 'stone', name: 'Stone', units: 40, kg: 1 }, true],
  ]) {
    const { Game: G3 } = await loadGame({ seed: seed + 2 });
    await quietLog(() => setupGame(G3, 'Columbus, Ohio'));
    const s = G3.state.scholar;
    const det = XD.attach(G3);
    s.inventory.push(Object.assign({ spoilDay: 9999 }, item));
    det.onDaily();
    const packed = det.report().flags.some(f => f.kind === 'over_cap' && f.key === 'pack');
    ok(what, packed === want, JSON.stringify({ packKg: G3.packWeight(), cap: G3.packCapacity(), flags: det.report().flags.map(f => f.kind + ':' + f.key) }));
  }

  // A belly a fallen cap left above it keeps what it holds and burns it down
  // (settleBodyCaps): draining over the cap is not flagged; rising over it is.
  for (const [what, path2, want] of [
    ['a belly over a fallen cap that burns down is not flagged', [12000, 9000, 7000], false],
    ['control: a belly that rises while over its cap is flagged over_cap', [12000, 9000, 9500], true],
  ]) {
    const { Game: G4 } = await loadGame({ seed: seed + 3 });
    await quietLog(() => setupGame(G4, 'Columbus, Ohio'));
    const s = G4.state.scholar;
    s.kcal = path2[0];
    G4.kcalCap = () => 12000;
    const det = XD.attach(G4);
    det.onDaily();
    G4.kcalCap = () => 2400;
    for (const k of path2.slice(1)) { s.kcal = k; det.onDaily(); }
    const over = det.report().flags.some(f => f.kind === 'over_cap' && f.key === 'kcal');
    ok(what, over === want, JSON.stringify(det.report().flags.map(f => f.kind + ':' + f.key)));
  }

  // ---- 6. The search's power score ----
  {
    const { power } = require(path.join(ROOT, 'scripts', 'buildseek-search.js'));
    const base = { days: 60, won: false, class: null, gods: [], classDay: null, fights: { dealt: 50, taken: 80 }, detector: { fights: 4, fightsNoLoss: 0, days: 60, lowBellyDays: 30, flags: [] }, food: { made: 500, eaten: 3000, abilityKcal: 0 }, villageLost: true, roster: 0, roster0: 10, playerDead: true, pantry0: 20000, pantryEnd: 0 };
    const good = Object.assign({}, base, { won: true, class: { path: 'hunter' }, classDay: 20, fights: { dealt: 900, taken: 60 }, detector: { fights: 10, fightsNoLoss: 8, days: 60, lowBellyDays: 0, flags: [] }, food: { made: 9000, eaten: 3000, abilityKcal: 500 }, villageLost: false, roster: 12, playerDead: false, pantryEnd: 30000 });
    const a = power([good]), b = power([base]);
    ok('the power score ranks a won, fed, unhurt run above a lost one', a.score > b.score + 50, JSON.stringify({ good: a.score, lost: b.score }));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
