#!/usr/bin/env node
// test-burial.js (w9 2026-12-26, the lead's call; ours under Steve's "Design
// through people, not mechanics" and "If you don't know, it doesn't show"):
// residents bury their own dead.
//   1. who wants to: those close to the dead when they died, fixed then;
//      others do not; a death at Haven is no walk;
//   2. they set out only knowing where the body lies (a carrier, or word
//      come home), within reach, fit (hurt, sick or hungry stay);
//   3. the evening row tells you they are going (dusk, at Haven, once an
//      evening, several dead named together); it is not there at dawn;
//   4. said nothing: they pick BURY at their own dawn pick (objPick), go
//      out (objMaybeDepart), walk and bury the body where it lies
//      (objAwayStep): one keepsake comes home, the rest goes into the
//      ground; the marker rises at the fire when they are home, not before;
//   5. danger as they know it: a beast's kill on the word, a cautious
//      temper, grief below fear: no row and no walk; a bold one goes;
//   6. asked to wait: high trust stays, low trust goes anyway; asking the
//      same person again costs trust;
//   7. go with them: they wait at the door at first light (a dawn line with
//      a go), walk beside the bearer, bury at the body, the keepsake set by
//      the marker at home; home without reaching it, they are free again;
//   8. the bearer buries the body: nobody walks for it;
//   9. a death on a burial walk is counted by cause;
//  10. BURIAL=0 (the A/B arm): no plans, no row.
// Prepared scenes on non-goal seed 64064. Usage: node scripts/test-burial.js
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
  const Game = await K.load({ seed: 64064 });
  K.newRun(Game);
  const v = Game.state.village;
  Game.state.systemArrived = true;
  const hav = Game.havenNodeXY();
  const said = []; const say0 = Game.say; Game.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const since = (n) => said.slice(n).join(' | ');
  const nameOf = (id) => String(Game.displayName(id));
  const callOf = (id) => String(Game.callName ? Game.callName(id) : nameOf(id));
  const bearerTo = (x, y) => { Game.map.px = x; Game.map.py = y; };
  const tick = (n) => { for (let i = 0; i < (n || 1); i++) Game.deathNewsTick(); };
  const plans = () => (Game.burialPlans ? Game.burialPlans() : {});
  const plan = (id) => plans()[id] || { m: {}, state: null, cid: null };
  const body = (id) => Game.corpses().find(c => c.id === plan(id).cid) || Game.corpses().find(c => c.villagerId === id) || { items: [] };
  const stats = () => (Game.burialStats ? Game.burialStats() : { answers: {}, walkDeaths: {} });
  const ready = () => (Game.burialReady ? Game.burialReady() : []).map(r => r.mid + '>' + r.plan.dead);
  const asks = () => (Game.havenAsks() || []).filter(a => a.kind === 'bury');
  const fit = (id) => { v.health = v.health || {}; v.health[id] = 100; if (v.sick) delete v.sick[id]; Game.npcNeeds(id).hunger = 0; Game.npcNeeds(id).energy = 90; };
  const home = (id) => { Game.npcSetNode(id, hav.x, hav.y); if (v.away) delete v.away[id]; if (v.engaged) delete v.engaged[id]; fit(id); };
  const temper = {}; const temp0 = Game.npcTemper; Game.npcTemper = function (id) { return temper[id] || temp0.apply(this, arguments); };
  const reach0 = Game.npcMaxDist; const reach = {}; Game.npcMaxDist = function (id) { return reach[id] != null ? reach[id] : reach0.apply(this, arguments); };
  const close = (a, b, n) => { v.groups = v.groups || []; for (let i = 0; i < (n || 1); i++) v.groups.push({ id: 'g_test_' + a + b + i, members: [a, b] }); };
  // Each person's errand state from their dawn pick, the way objTick runs it.
  const pickAndGo = (id) => { const o = Game.objPick(id, hav.x, hav.y); const kind = o.kind; Game.objMaybeDepart(id, Game.npcNode(id), true, hav.x, hav.y); return kind; };
  const walkTo = (id, until, max) => { for (let i = 0; i < (max || 30) && !until(); i++) { const aw = (v.away || {})[id]; if (!aw) break; Game.objAwayStep(id, Game.npcNode(id), aw, hav.x, hav.y); } return until(); };
  const setPart = (p) => { Game.dayPart = p; };
  const walkStep = () => { if (Game._burialWalkStep) Game._burialWalkStep(); };
  const nextDay = () => { Game.state.scholar.day++; setPart(0); };
  bearerTo(hav.x, hav.y);
  setPart(0);

  const roster0 = (v.roster || []).filter(id => id !== Game.villagerId);
  ok('scene: residents', roster0.length >= 10, J(roster0.length));
  // No one starts close to anyone in these scenes but whom we make close.
  v.groups = []; v.conflicts = []; v.bonds = {};
  const [D1, M1, X1, D2, M2, D3, M3, M4, D4, M5, D5] = roster0;
  const M6 = X1; // free again after scene 1
  for (const id of roster0) { reach[id] = 3; temper[id] = 'steady'; fit(id); home(id); }
  const spot = { x: hav.x + 1, y: hav.y };
  const kill = (id, cause, extra) => {
    Game.registerDeath(Object.assign({ kind: 'villager', villagerId: id, name: nameOf(id), cause }, extra || {}));
    try { Game.removeVillager(id, 'killed'); } catch (e) { console.log('remove ' + e.message); }
  };

  // 1. Who wants to bury them: fixed at the death.
  close(D1, M1, 2);
  Game.npcSetNode(D1, spot.x, spot.y); Game.npcSetNode(M1, spot.x, spot.y);
  kill(D1, 'a fall', { witnesses: [M1] });
  const p1 = plans()[D1] || null;
  ok('close at the death: the plan names who was close', !!p1 && !!p1.m[M1], J(p1));
  ok('close at the death: one with no closeness is not listed', !!p1 && !p1.m[X1], J(p1 && Object.keys(p1.m)));
  ok('close at the death: the body is where they fell', !!p1 && p1.x === spot.x && p1.y === spot.y, J(p1 && [p1.x, p1.y]));
  ok('close at the death: a fall is not deadly ground', !!p1 && p1.deadly === false, J(p1 && p1.deadly));
  close(D1, X1, 2);
  ok('close at the death: closeness after it changes nothing', !!p1 && !p1.m[X1], J(p1 && Object.keys(p1.m)));

  // 2. Knowing where, reach, fitness.
  ok('out at the body: not ready while away', ready().indexOf(M1 + '>' + D1) < 0, J(ready()));
  home(M1); tick();
  ok('a carrier home: ready', ready().indexOf(M1 + '>' + D1) >= 0, J(ready()));
  v.health[M1] = 40;
  ok('hurt: not ready', ready().indexOf(M1 + '>' + D1) < 0, J(ready()));
  fit(M1); Game.npcNeeds(M1).hunger = 80;
  ok('hungry: not ready', ready().indexOf(M1 + '>' + D1) < 0, J(ready()));
  fit(M1); v.sick = v.sick || {}; v.sick[M1] = { day: Game.state.scholar.day };
  ok('sick: not ready', ready().indexOf(M1 + '>' + D1) < 0, J(ready()));
  delete v.sick[M1]; reach[M1] = 0;
  ok('out of reach: not ready', ready().indexOf(M1 + '>' + D1) < 0, J(ready()));
  reach[M1] = 3;
  // A mourner who was not there: not before word comes home.
  close(D2, M2, 2);
  Game.npcSetNode(D2, hav.x, hav.y + 1);
  kill(D2, 'a fall');
  ok('word not home: they do not know where', ready().indexOf(M2 + '>' + D2) < 0, J(ready()));

  // 3. The evening row.
  setPart(2);
  let a = asks();
  ok('dusk at Haven: one row', a.length === 1, J(a.map(x => x.id)));
  ok('the row says who wants to bury whom', a[0] && a[0].text.includes(callOf(D1)) && new RegExp(callOf(M1), 'i').test(a[0].text) && /wants to bury/.test(a[0].text), a[0] && a[0].text);
  ok('the row has the three answers', a[0] && J(a[0].choices.map(c => c.id)) === J(['with', 'wait', 'say']), a[0] && J(a[0].choices));
  ok('a fall: the row says nothing of danger', a[0] && !/still be out there/.test(a[0].text), a[0] && a[0].text);
  bearerTo(hav.x + 2, hav.y);
  ok('the bearer away: no row', asks().length === 0, J(asks()));
  bearerTo(hav.x, hav.y);

  // 4. Said nothing: they go at first light and bury the body.
  const c1 = body(D1);
  c1.items = [{ itemId: 'knife', name: 'a bone knife', units: 1 }, { itemId: 'berries', name: 'berries', units: 3, kcalEach: 40 }, { itemId: 'cord', name: 'a cord', units: 1 }];
  let r = Game.havenAnswer('bury', 'say');
  ok('say nothing: answered', r && r.ok, J(r));
  ok('say nothing: the row is gone this evening', asks().length === 0, J(asks()));
  nextDay();
  let n1 = said.length;
  const k1 = pickAndGo(M1);
  ok('their own dawn pick: BURY', k1 === 'BURY', J(k1));
  ok('out: away to bury', ((v.away || {})[M1] || {}).purpose === 'bury', J((v.away || {})[M1]));
  ok('out: the door line names the dead', /goes to bury/.test(since(n1)) && since(n1).includes(callOf(D1)), since(n1));
  ok('out: no marker yet', !(Game.graveFor && Game.graveFor(D1)), J(Game.graves().map(g => g.villagerId)));
  ok('the walk: buried where they lie', walkTo(M1, () => c1.buried), J([Game.npcNode(M1), c1.buried]));
  ok('the dig: one keepsake out of the ground, the rest in it', (p1 || {}).keepsake === 'bone knife' && J(c1.items.map(i => i.itemId)) === J(['berries', 'cord']), J([(p1 || {}).keepsake, c1.items]));
  ok('the dig: no marker until they are home', !(Game.graveFor && Game.graveFor(D1)), J(Game.graves().map(g => g.villagerId)));
  ok('the dig: they turn for home', Game.objOf(M1).state === 'returning', J(Game.objOf(M1).state));
  n1 = said.length;
  home(M1); tick();
  const g1 = Game.graveFor ? Game.graveFor(D1) : null;
  ok('home: the marker at the fire, with the keepsake', !!g1 && g1.keepsake === 'bone knife' && g1.node.x === hav.x && g1.node.y === hav.y, J(g1));
  ok('home: Haven hears it from them', since(n1).includes('brought home the bone knife'), since(n1));
  ok('home: counted', stats().digs === 1 && stats().marks === 1 && stats().departs === 1, J(stats()));
  ok('done: no row for them again', (setPart(2), asks().length === 0), J(asks()));

  // 5. Danger as they know it.
  setPart(0);
  close(D3, M3, 1); close(D3, M4, 1);
  temper[M3] = 'cautious'; temper[M4] = 'bold';
  Game.npcSetNode(D3, spot.x, spot.y); Game.npcSetNode(M3, spot.x, spot.y); Game.npcSetNode(M4, spot.x, spot.y);
  kill(D3, 'a Black Bear', { witnesses: [M3, M4] });
  home(M3); home(M4); tick();
  const p3 = plan(D3);
  ok('a beast killed them: deadly ground on the word', !!p3 && p3.deadly === true, J(p3 && p3.deadly));
  setPart(2);
  a = asks();
  ok('deadly: the row says so', a[0] && /still be out there/.test(a[0].text), a[0] && a[0].text);
  ok('deadly, cautious, grief below fear: not on the row', a[0] && !new RegExp(callOf(M3), 'i').test(a[0].text) && new RegExp(callOf(M4), 'i').test(a[0].text), a[0] && a[0].text);
  const weigh = (p, id) => (Game.burialWeigh && p.m[id] ? Game.burialWeigh(p, id, false) : {});
  const w3 = weigh(p3, M3), w4 = weigh(p3, M4);
  ok('the weighing: cautious fear outweighs grief, bold grief outweighs fear', !w3.go && w4.go && w3.fear > w3.grief && w4.grief > w4.fear, J([w3, w4]));
  Game.havenAnswer('bury', 'say');
  nextDay();
  ok('deadly: the cautious one does not go', pickAndGo(M3) !== 'BURY' && ((v.away || {})[M3] || {}).purpose !== 'bury', J(Game.objOf(M3).kind));
  ok('deadly: the bold one goes', pickAndGo(M4) === 'BURY', J(Game.objOf(M4).kind));

  // 6. Asked to wait.
  close(D4, M5, 1); close(D4, M6, 2);
  Game.npcSetNode(D4, spot.x, spot.y); Game.npcSetNode(M5, spot.x, spot.y); Game.npcSetNode(M6, spot.x, spot.y);
  kill(D4, 'a fall', { witnesses: [M5, M6] });
  home(M5); home(M6); tick();
  v.trust[M5] = 80; v.trust[M6] = 5;
  setPart(2);
  a = asks();
  ok('two mourners named together', a[0] && new RegExp(callOf(M5), 'i').test(a[0].text) && new RegExp(callOf(M6), 'i').test(a[0].text) && /want to bury/.test(a[0].text), a[0] && a[0].text);
  const t5 = v.trust[M5];
  Game.havenAnswer('bury', 'wait');
  ok('asked once: no trust cost', v.trust[M5] === t5, J([t5, v.trust[M5]]));
  nextDay();
  ok('asked to wait, trusting: stays', pickAndGo(M5) !== 'BURY', J(Game.objOf(M5).kind));
  ok('asked to wait, little trust, more grief: goes anyway', pickAndGo(M6) === 'BURY', J(Game.objOf(M6).kind));
  ok('counted: one stayed, one went', stats().waitsStayed >= 1 && stats().waitsWent >= 1, J(stats()));
  setPart(2);
  const t5b = v.trust[M5];
  a = asks();
  ok('the next evening: asked again', a.length === 1 && new RegExp(callOf(M5), 'i').test(a[0].text), J(a.map(x => x.text)));
  Game.havenAnswer('bury', 'wait');
  ok('asked again and again: it costs trust', v.trust[M5] < t5b, J([t5b, v.trust[M5]]));

  // 7. Go with them.
  nextDay(); setPart(2);
  a = asks();
  r = a.length ? Game.havenAnswer('bury', 'with') : null;
  ok('go with them: answered', r && r.ok, J(r));
  nextDay();
  ok('first light: they wait at the door', pickAndGo(M5) !== 'BURY' && !(v.away || {})[M5], J(Game.objOf(M5)));
  const dw = (Game.nightWord() || []).find(x => x.go && x.go.kind === 'bury');
  ok('the dawn line: they are at the door, with a go', !!dw && dw.go.vid === M5 && dw.go.target.x === spot.x && /at the door/.test(dw.text), J(dw));
  const gw = Game.burialGoWith ? Game.burialGoWith(M5) : {};
  ok('go: beside you', gw.ok && Game.travelingWith().includes(M5), J([gw, Game.travelingWith()]));
  const c4 = body(D4);
  c4.items = [{ itemId: 'ring', name: 'a copper ring', units: 1 }];
  n1 = said.length;
  const tr0 = Game.state.scholar.trauma || 0;
  bearerTo(spot.x, spot.y); walkStep();
  ok('at the body together: buried', c4.buried && plan(D4).withBearer && since(n1).includes('You and ' + callOf(M5)), since(n1));
  ok('together: the bearer sees it (trauma)', (Game.state.scholar.trauma || 0) > tr0, J([tr0, Game.state.scholar.trauma]));
  ok('together: no marker until home', !Game.graveFor(D4), J(Game.graveFor(D4)));
  bearerTo(hav.x, hav.y); walkStep();
  ok('home together: the marker, the keepsake by it', !!Game.graveFor(D4) && Game.graveFor(D4).keepsake === 'copper ring', J(Game.graveFor(D4)));
  ok('home together: they go their own way', !Game.travelingWith().includes(M5), J(Game.travelingWith()));
  // Home without reaching it: free to go again.
  close(D5, M2, 2);
  Game.npcSetNode(D5, spot.x, spot.y); Game.npcSetNode(M2, spot.x, spot.y);
  kill(D5, 'a fall', { witnesses: [M2] });
  home(M2); tick(); setPart(2);
  Game.havenAnswer('bury', 'with'); nextDay();
  if (Game.burialGoWith) Game.burialGoWith(M2);
  bearerTo(hav.x - 1, hav.y); walkStep(); bearerTo(hav.x, hav.y); walkStep();
  ok('home without reaching them: free again, not beside you', plan(D5).m[M2].state === 'wants' && !Game.travelingWith().includes(M2), J([plan(D5).m[M2], Game.travelingWith()]));

  // 8. The bearer buries the body.
  const c5 = body(D5);
  bearerTo(spot.x, spot.y);
  Game.buryCorpse(c5.id);
  bearerTo(hav.x, hav.y);
  ok('the bearer buried them: nobody walks for it', ready().indexOf(M2 + '>' + D5) < 0 && plan(D5).state === 'gone', J(plan(D5).state));

  // 9. A death on the burial walk, by cause.
  const wd0 = J(stats().walkDeaths);
  kill(M4, 'a Black Bear');
  ok('a death on a burial walk is counted by cause', (stats().walkDeaths['a Black Bear'] || 0) === 1, J([wd0, stats().walkDeaths]));

  // A death at Haven is no walk.
  const freeIds = () => (v.roster || []).filter(id => id !== Game.villagerId && !plans()[id]);
  const HD = freeIds()[0], HM = freeIds()[1];
  close(HD, HM, 2); Game.npcSetNode(HD, hav.x, hav.y);
  kill(HD, 'a fever', { witnesses: [HM] });
  // A death at Haven: no walk and no row; the close mourner at Haven buries
  // the body there the next morning, at a work part and the rot dose.
  home(HM);
  const NB = freeIds().filter(id => id !== HM)[0];
  Game.npcSetNode(NB, hav.x, hav.y); kill(NB, 'a fever'); // nobody close: nobody buries them
  const cH = body(HD), cN = body(NB);
  ok('a death at Haven: a plan, no walk', !!HD && !!HM && plan(HD).atHaven === true && ready().every(r => r.indexOf('>' + HD) < 0), J([plan(HD), ready()]));
  setPart(2);
  ok('a death at Haven: no row', asks().every(x => !new RegExp(callOf(HD)).test(x.text)), J(asks().map(x => x.text)));
  setPart(0); tick();
  ok('a death at Haven: not buried the same day', !cH.buried, J(cH.buried));
  nextDay(); n1 = said.length; const hd0 = stats().havenDigs || 0; const pa0 = stats().partsAway;
  tick();
  ok('the next morning: the close mourner buries them at Haven', cH.buried && (stats().havenDigs || 0) === hd0 + 1 && plan(HD).dugBy === HM, J([cH.buried, stats(), plan(HD).dugBy]));
  ok('the next morning: it costs them a work part', Game.objOf(HM).kind === 'HAVEN_CHORE' && Game.objOf(HM).chore === 'bury' && stats().partsAway === pa0 + 1, J([Game.objOf(HM), stats().partsAway, pa0]));
  ok('the next morning: the marker at the fire, and Haven hears it', !!Game.graveFor(HD) && since(n1).includes('by Haven this morning'), since(n1));
  ok('nobody close: the body stays', !cN.buried && Object.keys(plan(NB).m).length === 0, J([cN.buried, plan(NB)]));
  // The bearer's body stays the successor's act.
  // A resident with a close mourner: the same body as the bearer's gets no plan;
  // without the bearer's mark it would get one (the control).
  const BX = (v.roster || []).filter(id => id !== Game.villagerId && id !== HM && !plans()[id])[0];
  close(BX, HM, 2);
  const bc = { kind: 'villager', villagerId: BX, node: hav, cause: 'a fall', id: 'x' };
  const pb = Game.burialSnapshot ? Game.burialSnapshot(bc, { player: true }) : 'none';
  ok('the bearer: no plan', pb === null && !plans()[BX], J([pb, plans()[BX]]));
  const pc = Game.burialSnapshot(bc, {});
  ok('the bearer control: the same body unmarked gets mourners', !!(pc && pc.m && pc.m[HM]), J(pc));
  delete plans()[BX];

  // 10. BURIAL=0.
  process.env.BURIAL = '0';
  const n0 = Object.keys(plans()).length;
  const D6 = (v.roster || []).filter(id => id !== Game.villagerId && !plans()[id])[0], M7 = (v.roster || []).filter(id => id !== Game.villagerId && id !== D6)[0];
  close(D6, M7, 2); Game.npcSetNode(D6, spot.x, spot.y);
  kill(D6, 'a fall', { witnesses: [M7] });
  setPart(2);
  ok('BURIAL=0: no plan, no row', Object.keys(plans()).length === n0 && asks().length === 0, J([n0, Object.keys(plans()).length, asks().length]));
  delete process.env.BURIAL;

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
