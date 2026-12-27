#!/usr/bin/env node
// test-bodies-playloop.js (w9 2026-12-24): the human dead on the map, in the
// play loop. The classic cell's five body actions (app.js CORPSE SYSTEM)
// were reachable only in the classic view: a resident's body lay where it
// fell, and a fallen bearer the village brought home lay by the dug grave,
// "the filling of it is yours", with no button for it. journeys bodiesHere /
// bodyItems / bodyDo now give them to the play loop's place screen, Haven's
// evening rows and the pack sheet, with the classic functions, the classic
// conditions (the dark one included) and the classic time, said before the
// press.
//   - not yet known: a body on ground nobody has walked shows nothing, on the
//     place or in its risk;
//   - found: arriving there finds it; the place shows the five actions, and
//     the ground's risk names the same death, by the same name or none;
//   - told: another bearer's account of it is enough;
//   - each action runs its classic function at its classic cost;
//   - buried: gone from the place, a marker at the fire;
//   - controls: an animal's carcass is not one of these; ashes are not
//     butchered; no blade, no butchering; an unknown name stays unknown.
// Prepared scenes on non-goal seed 64061.
// Usage: node scripts/test-bodies-playloop.js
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
  const Game = await K.load({ seed: 64061 });
  K.newRun(Game);
  const s = Game.state.scholar;
  const hx = Game.map.px, hy = Game.map.py;
  for (let y = hy - 3; y <= hy + 3; y++) for (let x = hx - 3; x <= hx + 3; x++) { const t = Game.tileAt(x, y); if (t) t.revealed = true; }
  const ticks = () => (s.day || 0) * 512 + (s.dayTicks || 0);
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  ok('scene: residents to lose', roster.length >= 6, J(roster));
  const pool = roster.slice();
  const next = () => pool.shift();
  // Two grounds next to Haven, walkable, not safe.
  const near = [];
  // Each ground a route's first leg reaches (any plan out to two tiles away).
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const q = Game.journeyPlanTo('explore', { x: hx + dx, y: hy + dy });
    const f = q && q.path && q.path[0];
    if (!f || near.some(n => n.x === f.x && n.y === f.y) || (Game.isSafeTile && Game.isSafeTile(f.x, f.y))) continue;
    const p = Game.journeyPlanTo('explore', { x: f.x, y: f.y });
    if (p && p.path && p.path.length === 1) near.push({ x: f.x, y: f.y, p });
  }
  // Then grounds further out, walked leg by leg (here Haven sits among creeks).
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const x = hx + dx, y = hy + dy;
    if (near.some(n => n.x === x && n.y === y) || (Game.isSafeTile && Game.isSafeTile(x, y))) continue;
    const p = Game.journeyPlanTo('explore', { x, y });
    if (p && p.path && p.path.length === 2) near.push({ x, y, p });
  }
  const walkTo = (at) => { Game.journeyStart(Game.journeyPlanTo('explore', { x: at.x, y: at.y })); let r = null; for (let i = 0; i < 4; i++) { r = Game.journeyLeg(); if (!r || !r.ok || r.done) break; } return r; };
  ok('scene: a ground a leg from Haven, and another', near.length >= 2, J(near.map(n => [n.x, n.y])));
  if (near.length < 2 || roster.length < 6) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }
  const A = near[0], B = near[1];
  const die = (vid, at, extra) => Game.registerDeath(Object.assign({ kind: 'villager', villagerId: vid, name: Game.displayName(vid), cause: 'a Black Bear', node: { x: at.x, y: at.y }, mx: 5, my: 4 }, extra || {}));
  const first = (n) => String(n || '').split(' ')[0];

  // A resident dies on ground A while the bearer is home: nobody saw.
  const vA = next();
  const cA = die(vA, A);
  ok('scene: the body lies on A', !!cA && cA.node.x === A.x && cA.node.y === A.y, J(cA && cA.node));
  // 1. Not yet known: nothing in A's risk, and standing there unarrived (the
  // map moved without the walk) shows no body.
  ok('not yet known: A\'s risk says nothing of it', !(Game.placeAccounts(A.x, A.y) || []).some(a => a.kind === 'body') && Game.placeRisk(A.x, A.y, 'light').level === 'none', J(Game.placeRisk(A.x, A.y, 'light')));
  const home = { x: Game.map.px, y: Game.map.py };
  Game.map.px = A.x; Game.map.py = A.y;
  ok('not yet known: no body on the place', Game.bodiesHere().length === 0, J(Game.bodiesHere()));
  ok('not yet known: nothing to do with it', Game.bodyDo(cA.id, 'bury').ok === false && !cA.buried, J(cA.buried));
  Game.map.px = home.x; Game.map.py = home.y;

  // 2. Found: the walk there.
  Game.journeyStart(Game.journeyPlanTo('explore', { x: A.x, y: A.y }));
  const leg = Game.journeyLeg();
  ok('scene: arrived on A', leg && leg.ok && Game.map.px === A.x && Game.map.py === A.y, J(leg));
  const here = Game.bodiesHere();
  ok('found: the body shows', here.length === 1 && here[0].id === cA.id, J(here));
  const b = here[0] || { rows: [] };
  const named = Game.nameKnown ? Game.nameKnown(vA) : true;
  ok('found: by the name the bearer knows, or none', b.who === (named ? Game.displayName(vA) : ''), J([b.who, named]));
  const verbs = b.rows.map(r => r.verb);
  ok('the five classic actions, in the classic order', J(verbs) === J(['look', 'search', 'words', 'bury', 'butcher']), J(verbs));
  const tw = (t) => { const w = Game.timeWords(t); return w.charAt(0).toUpperCase() + w.slice(1); };
  const row = (v) => b.rows.find(r => r.verb === v) || {};
  ok('each says its time before the press: words, bury, the first handling', row('words').sub === tw(4) && row('bury').sub.indexOf(tw(16)) === 0 && row('search').sub.indexOf(tw(8)) === 0, J(b.rows.map(r => r.sub)));
  ok('the ground\'s risk names the same death', (() => { const r = Game.placeRisk(A.x, A.y, 'light'); return r.level === 'high' && r.say === `${first(b.who) || 'someone'} found dead here`; })(), J(Game.placeRisk(A.x, A.y, 'light')));
  const dawnSay = (() => { try { const r = Game.placeRisk(A.x, A.y, 'light'); return r.say; } catch (e) { return String(e); } })();
  ok('the account was left by this bearer, finding it', (Game.placeAccounts(A.x, A.y).find(a => a.kind === 'body') || {}).by === Game.villagerId, J(Game.placeAccounts(A.x, A.y)));

  // 3. The actions, each through its classic function at its classic cost.
  let t0 = ticks();
  const look = Game.bodyDo(cA.id, 'look');
  ok('Look closely: examineCorpse, no time, the death known', look.ok && look.ran === 'examineCorpse' && cA.deathKnown === true && ticks() === t0, J([look, ticks() - t0]));
  const tr0 = s.trauma || 0; t0 = ticks();
  const words = Game.bodyDo(cA.id, 'words');
  ok('Say a few words: payRespects, its time, steadier', words.ok && words.ran === 'payRespects' && cA.respectsPaid && ticks() - t0 === 4 && (s.trauma || 0) === Math.max(0, tr0 - 3), J([words, ticks() - t0, tr0, s.trauma]));
  ok('said once: the row is gone after', !Game.bodiesHere()[0].rows.some(r => r.verb === 'words'), J(Game.bodiesHere()[0].rows.map(r => r.verb)));
  const s0 = Game.bodyDo(cA.id, 'search');
  ok('Search the body: the pack sheet opens on it', s0.ok === false && s0.ui === 'search' && s0.cid === cA.id, J(s0));
  const items0 = Game.bodyItems(cA.id);
  ok('scene: they carried something', items0.length > 0, J((cA.items || []).map(i => i.name)));
  if (items0.length) {
    const pick = items0[0];
    const inv0 = s.inventory.length; t0 = ticks();
    s.mx = 0; s.my = 0;
    const take = Game.bodyDo(cA.id, 'take', pick.idx);
    ok('Take: corpseTakeItem, after stepping to the body; the first handling takes its time', take.ok && take.ran === 'corpseTakeItem' && ticks() - t0 === 8 && Math.max(Math.abs(s.mx - cA.mx), Math.abs(s.my - cA.my)) <= 1, J([take.ran, ticks() - t0, s.mx, s.my]));
    ok('it is in the pack, gone from them', s.inventory.length >= inv0 && !(Game.bodyItems(cA.id).some(r => r.idx === pick.idx)), J(s.inventory.length));
    ok('the first handling is said only before it: the row no longer names its time', Game.bodiesHere()[0].rows.every(r => r.verb !== 'search' || r.sub.indexOf(tw(8)) < 0), J(Game.bodiesHere()[0].rows));
  }
  // Leave one, then bury: what they carry goes with them.
  const left = Game.bodyItems(cA.id);
  if (left.length) { Game.bodyDo(cA.id, 'leave', left[0].idx); ok('Leave: it stays with them, marked', cA.items[left[0].idx]._left === true, ''); }
  t0 = ticks();
  const bury = Game.bodyDo(cA.id, 'bury');
  ok('Bury them: buryCorpse, its time', bury.ok && bury.ran === 'buryCorpse' && cA.buried && ticks() - t0 === 16, J([bury, ticks() - t0]));
  ok('buried: gone from the place', Game.bodiesHere().length === 0, J(Game.bodiesHere()));
  const gr = (Game.graves ? Game.graves() : []).find(g => g.villagerId === vA);
  const hav = Game.havenNodeXY ? Game.havenNodeXY() : null;
  ok('buried: a marker at the fire', !!gr && !!hav && gr.node.x === hav.x && gr.node.y === hav.y, J([gr, hav]));
  ok('buried: the ground still remembers the death', Game.placeRisk(A.x, A.y, 'light').say === dawnSay, J(Game.placeRisk(A.x, A.y, 'light')));

  // 4. Told: another bearer's account of a body on B.
  const vB = next();
  const cB = die(vB, B);
  const teller = pool[pool.length - 1];
  Game.placeTell('body', cB.id, B.x, B.y, { who: '', by: teller });
  Game.map.px = B.x; Game.map.py = B.y;
  const hb = Game.bodiesHere();
  ok('told: the body shows on B without a walk of yours', hb.length === 1 && hb[0].id === cB.id, J(hb));
  ok('told: the risk there names the same death', Game.placeRisk(B.x, B.y, 'light').say === 'someone found dead here', J(Game.placeRisk(B.x, B.y, 'light')));
  // The dark one: no blade, no butchering (shown, not pressable).
  const blade = () => !!Game.hasCuttingTool();
  const bRow = (hb[0] || { rows: [] }).rows.find(r => r.verb === 'butcher') || {};
  ok('the dark one is offered as the classic offered it, its blade said first', bRow.dark === true && bRow.ok === blade() && (blade() ? bRow.sub === tw(4) : bRow.sub === 'Needs a blade'), J([bRow, blade()]));
  if (!blade()) s.inventory.push({ name: 'Kitchen knife', itemId: 'kitchen_knife', units: 1, kg: 0.2 });
  ok('scene: a blade in the pack', blade(), J(s.inventory.slice(-1)));
  // How much the knife takes is caused (butcherPortions), not rolled: the
  // body's size (who ate more than most), how fresh it is, and whether the
  // hands know how to clean a kill. Always within the old 2-4.
  {
    const vS = pool[0], vBig = pool[1];
    const pS = Game.vpOf(vS), pBig = Game.vpOf(vBig);
    const kS = pS.kcalPerDay, kBig = pBig.kcalPerDay, kt = Game.knowsTechnique;
    pS.kcalPerDay = 1900; pBig.kcalPerDay = 2300;
    const day = s.day || 0;
    const body = (vid, age) => ({ id: 'probe', kind: 'villager', villagerId: vid, dayDied: day - age });
    const with_ = (skilled, f) => { Game.knowsTechnique = (t) => t === 'clean' ? skilled : kt.call(Game, t); try { return f(); } finally { Game.knowsTechnique = kt; } };
    const got = {
      smallFresh: with_(false, () => Game.butcherPortions(body(vS, 0))),
      bigFresh: with_(false, () => Game.butcherPortions(body(vBig, 0))),
      smallSkilled: with_(true, () => Game.butcherPortions(body(vS, 0))),
      bigSkilledFresh: with_(true, () => Game.butcherPortions(body(vBig, 0))),
      bigSkilledStiff: with_(true, () => Game.butcherPortions(body(vBig, 1))),
      bigSkilledBloating: with_(true, () => Game.butcherPortions(body(vBig, 3))),
      bigSkilledRotting: with_(true, () => Game.butcherPortions(body(vBig, 5))),
      smallRotting: with_(false, () => Game.butcherPortions(body(vS, 5))),
    };
    ok('butcher portions: a small fresh body, unskilled hands, two', got.smallFresh === 2, J(got));
    ok('butcher portions: a big body gives one more', got.bigFresh === 3, J(got));
    ok('butcher portions: hands that know how to clean give one more', got.smallSkilled === 3, J(got));
    ok('butcher portions: both, fresh or stiff, four', got.bigSkilledFresh === 4 && got.bigSkilledStiff === 4, J(got));
    ok('butcher portions: a bloating body loses one, a rotting one two', got.bigSkilledBloating === 3 && got.bigSkilledRotting === 2, J(got));
    ok('butcher portions: never under two (the old floor)', got.smallRotting === 2, J(got));
    ok('butcher portions: the same body and hands give the same, every time', with_(true, () => [0, 1, 2, 3, 4].every(() => Game.butcherPortions(body(vBig, 0)) === 4)), '');
    pS.kcalPerDay = kS; pBig.kcalPerDay = kBig;
  }
  const expect = Game.butcherPortions(cB);
  t0 = ticks(); const meat0 = s.inventory.filter(i => i.plantId === 'meat_human').reduce((a, i) => a + (i.units || 1), 0);
  const but = Game.bodyDo(cB.id, 'butcher');
  const meat1 = s.inventory.filter(i => i.plantId === 'meat_human').reduce((a, i) => a + (i.units || 1), 0);
  ok('Butcher the body: corpseButcher, its time, the meat it was caused to give', but.ok && but.ran === 'corpseButcher' && cB.butchered && ticks() - t0 === 4 && meat1 - meat0 === expect, J([but.ran, ticks() - t0, meat0, meat1, expect]));
  ok('butchered once: the row is gone', !Game.bodiesHere()[0].rows.some(r => r.verb === 'butcher'), J(Game.bodiesHere()[0].rows.map(r => r.verb)));
  // PREPARED: human meat lies with them (a portion cut and left).
  cB.items.push(Game.humanMeatItem(2));
  const all = Game.bodyDo(cB.id, 'takeall');
  const meatLeft = cB.items.filter(i => i.plantId === 'meat_human').reduce((a, i) => a + (i.units == null ? 1 : i.units), 0);
  ok('Take all: corpseLootAll, never the human meat', all.ok && all.ran === 'corpseLootAll' && meatLeft === 2 && meat1 === s.inventory.filter(i => i.plantId === 'meat_human').reduce((a, i) => a + (i.units || 1), 0), J([all, meatLeft]));

  // 5. Controls.
  const ani = Game.registerDeath({ kind: 'animal', name: 'deer', node: { x: B.x, y: B.y }, mx: 2, my: 2 });
  Game.placeTell('body', ani.id, B.x, B.y, { who: '' });
  ok('control: an animal\'s carcass is not one of these', !Game.bodiesHere().some(x => x.id === ani.id), J(Game.bodiesHere().map(x => x.id)));
  const ash = die(next(), B, { ash: true });
  ash.ash = true;
  Game.placeTell('body', ash.id, B.x, B.y, { who: '' });
  const ha = Game.bodiesHere().find(x => x.id === ash.id) || { rows: [] };
  ok('control: ashes are sifted and buried, never butchered', ha.ash && !ha.rows.some(r => r.verb === 'butcher') && ha.rows.some(r => r.label === 'Bury the ashes') && (!ha.rows.some(r => r.verb === 'search') || ha.rows.some(r => r.label === 'Sift the ashes')), J(ha.rows.map(r => r.label)));
  // An unknown name stays unknown, on the body and in the risk.
  const nk = Game.nameKnown;
  Game.nameKnown = () => false;
  Game.map.px = home.x; Game.map.py = home.y;
  const C = near[2] || B;
  const cC = die(next(), C);
  walkTo(C);
  const hc = Game.bodiesHere().find(x => x.id === cC.id);
  ok('control: a stranger\'s body is no one by name, and the risk says the same', !!hc && hc.who === '' && Game.placeRisk(C.x, C.y, 'light').say === 'someone found dead here', J([hc && hc.who, Game.placeRisk(C.x, C.y, 'light')]));
  Game.nameKnown = nk;

  // 6. A death where the bearer stands is found there and then.
  const cD = die(next(), { x: Game.map.px, y: Game.map.py });
  ok('a death where the bearer stands is known at once', !!cD && Game.bodiesHere().some(x => x.id === cD.id), J(cD && cD.id));

  // 7. Haven: a bearer the village brought home lies by the dug grave.
  Game.map.px = home.x; Game.map.py = home.y;
  const vH = next();
  const cH = Game.registerDeath({ kind: 'villager', villagerId: vH, name: Game.displayName(vH), cause: 'the Jaguar', node: { x: home.x, y: home.y }, mx: 4, my: 4 });
  cH.recovered = true; cH.deathKnown = true;
  const gs = Game.havenGatherings().filter(x => /^body:/.test(x.id) && x.id.split(':')[1] === cH.id);
  const allG = Game.havenGatherings().map(x => x.id);
  const butAt = allG.indexOf(`body:${cH.id}:butcher`);
  ok('Haven: Butcher waits at the bottom of the fire\'s list, apart from Bury', butAt === allG.length - 1 && allG.indexOf(`body:${cH.id}:bury`) < butAt - 1, J(allG));
  ok('Haven: the fire offers the body\'s actions', gs.length >= 4 && gs.some(x => /:bury$/.test(x.id)) && gs.some(x => /:search$/.test(x.id) ? x.opens === true : false), J(gs.map(x => [x.id, x.label, x.sub])));
  const hb2 = Game.havenGatherDo(`body:${cH.id}:bury`);
  ok('Haven: Bury runs buryCorpse; the marker stands at the fire', hb2.ok && cH.buried && !!(Game.graves().find(g => g.villagerId === vH)), J(hb2));
  ok('Haven: the rows are gone with the body', !Game.havenGatherings().some(x => x.id.indexOf(cH.id) >= 0), '');

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
