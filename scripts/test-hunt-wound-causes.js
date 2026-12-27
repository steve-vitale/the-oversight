#!/usr/bin/env node
// test-hunt-wound-causes.js (w9 2026-12-27, the lead's order): a hunt goes
// wrong by its causes, never a roll (game.js huntDutyWoundWhy). The animal's
// threat is its own close defense (animals.json closeDefense) by its
// difficulty, rising cornered at the kill, charging a hunter who missed,
// and in rut (days already spent stalking a kind add nothing: that is not
// a strike, lead 2026-12-27); the hunter's guard falls
// alone, tired and hurt. Each cause is turned on and off, alone, for a hunter
// whose guard is just over the threat, through the real trip home
// (npcNodeTravel -> huntWoundHome -> hurtVillager). Also: an animal with no
// close defense never wounds; the apex predators beat a skilled, armed lone
// hunter; the words name the cause; the ask card names only what Haven knows.
// The catch (foodStore.js takeGameNear) is set for the scene. Prepared scenes
// on non-goal seed 64066. Usage: node scripts/test-hunt-wound-causes.js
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
  const Game = await K.load({ seed: 64066 });
  K.newRun(Game);
  const v = Game.state.village, s = Game.state.scholar;
  const hav = Game.havenNodeXY();
  Game.map.px = hav.x; Game.map.py = hav.y;
  v.health = v.health || {}; v.needs = v.needs || {};
  const ids = (v.roster || []).filter(id => id !== Game.villagerId);
  const H = ids[0], mate = ids[1];
  const temp = ((((Game.vpOf(H) || {}).personality) || {}).temperament) || 'steady';
  const comp = Game.villagerCompetence(H, 'hunt');
  const stance = ((((Game.data.characterGen || {}).workFood || {}).huntWound || {}).stance || {})[temp] || 1;
  let said = []; const say0 = Game.say; Game.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const hurts = []; const hv0 = Game.hurtVillager; Game.hurtVillager = function (vid, dmg, cause) { hurts.push([vid, dmg, cause]); return hv0.apply(this, arguments); };
  const season0 = Game.season; let seasonId = 'summer';
  Game.season = function (d) { const r = season0.call(this, d); return Object.assign({}, r, { id: seasonId }); };
  // the real catch records who walked with them (mate), for the wound to
  // read; days already spent after a kind are not recorded as a strike
  {
    const sp = { x: hav.x + 2 <= 7 ? hav.x + 2 : hav.x - 2, y: hav.y };
    const saved = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = Game.tileAt(sp.x + dx, sp.y + dy); if (t) { saved.push([t, t.wildlife]); t.wildlife = { cottontail_rabbit: 3 }; } }
    const fit0 = Game.huntFit; Game.huntFit = () => () => true;
    v.huntStalk = v.huntStalk || {};
    v.huntStalk[H] = { cottontail_rabbit: { n: 0.3, day: (s.day || 1) - 1 } };
    const gA = Game.takeGameNear(H, sp.x, sp.y, 'hunt', 1, 0, 0.01);
    v.huntStalk[H] = {};
    const gB = Game.takeGameNear(H, sp.x, sp.y, 'hunt', 1, 0, 0.01);
    Game.huntFit = fit0; for (const [t, w] of saved) t.wildlife = w;
    ok('the real catch: a rabbit they were already after (stalking) is not made a struck quarry', gA.trailed === undefined && gB.trailed === undefined, J([gA.trailed, gB.trailed]));
    ok('the real catch: who walked with them is recorded (nobody here)', gA.mate === null, J(gA.mate));
  }
  let scene = null;
  Game.takeGameNear = function (vid, x, y, role) {
    const a = scene;
    const out = { kcal: a.killed ? 400 : 0, what: a.killed ? a.id : null, at: { x, y }, takes: a.killed ? 1 : 0, ids: a.killed ? [a.id] : [], faced: [a.id], gear: a.gear, fit: 1, unfit: [], role, mate: a.alone ? null : mate };
    return out;
  };
  const spot = { x: hav.x + 2, y: hav.y };
  // the trip home for H with this scene; health and needs as the scene says
  const hunt = (o) => {
    scene = Object.assign({ killed: true, alone: false, gear: 0 }, o);
    said = []; hurts.length = 0;
    seasonId = o.season || 'summer';
    v.health[H] = o.hp || 100;
    v.needs[H] = { hunger: 20, fear: 10, social: 40, energy: o.tired ? 10 : 90 };
    Game.npcSetNode(H, spot.x, spot.y);
    v.away = v.away || {};
    v.away[H] = { purpose: 'forage', role: 'hunt', nx: spot.x, ny: spot.y, sinceDay: s.day, sincePart: Game.dayPart - 4, duration: 4 };
    Game.npcNodeTravel();
    const w = hurts.filter(h => h[0] === H && h[2] === 'hunting');
    return { home: !v.away[H], hp: v.health[H], wound: w.length ? w[0][1] : 0, said: said.filter(t => t.includes('got hurt on the hunt')) };
  };
  // gear that sets their guard just over the threat met rested, with company,
  // at full health, out of season
  const why = (aid, o) => Game.huntDutyWoundWhy(Object.assign({ faced: aid, kcal: 1, gear: 0, alone: false, tired: false, hurt: false, season: 'summer' }, o), comp, temp);
  const gearFor = (aid, o) => Math.max(0, 1.1 * why(aid, o).threat / (comp * stance) - 1);
  ok('scene: a hunter with a hunting competence', comp > 0, J(comp));

  const lionGear = gearFor('lion');
  const r0 = hunt({ id: 'lion', gear: lionGear });
  ok('rested, with company, guard over the threat: a lion kill leaves them unhurt', r0.home && r0.wound === 0 && r0.hp === 100, J(r0));
  const r1 = hunt({ id: 'lion', gear: lionGear, alone: true });
  ok('alone: the same kill wounds them', r1.wound > 0 && r1.hp === 100 - r1.wound, J(r1));
  ok('alone: Haven hears the cause', r1.said.some(t => /cornered at the kill/.test(t) && /its claws found them/.test(t) && /alone/.test(t)), J(r1.said));
  const r2 = hunt({ id: 'lion', gear: lionGear, tired: true });
  ok('tired (energy under the going-home line): it wounds them', r2.wound > 0, J(r2));
  ok('tired: the words say so', r2.said.some(t => /tired/.test(t)), J(r2.said));
  const r3 = hunt({ id: 'lion', gear: lionGear, hp: 40 });
  ok('setting out hurt (under half their ceiling): it wounds them', r3.wound > 0, J(r3));
  // CORNERED AT THE KILL (the lead, 2026-12-27: mutant hunt-cause-cornered
  // lived, since every scene above sets its gear from the same threat): a
  // closed hunt's threat is the animal's own times threatBy.cornered. The
  // same lion read with cornered made to add nothing (the data's factor set
  // to 1, put back after) is the control the check must fail on.
  const tbc = (((Game.data.characterGen || {}).workFood || {}).huntWound || {}).threatBy || {};
  const corner0 = tbc.cornered;
  const wCorner = why('lion', { alone: true });
  tbc.cornered = 1;
  const wFlat = why('lion', { alone: true });
  tbc.cornered = corner0;
  const cornerAdds = (w, flat) => w.causes.includes('cornered') && flat.threat > 0 && w.threat > flat.threat && Math.abs(w.threat - flat.threat * corner0) < 1e-9;
  ok('cornered at the kill adds to the threat, by the data\'s own factor', corner0 > 1 && cornerAdds(wCorner, wFlat), J({ corner0, wCorner, wFlat }));
  ok('control: a read where cornered adds nothing fails that check', !cornerAdds(wFlat, wFlat), J(wFlat));
  // stalking is not a strike: days already after lions leave the threat as it is
  v.huntStalk = v.huntStalk || {};
  const stalk0 = v.huntStalk[H];
  v.huntStalk[H] = {};
  const wNo = Game.huntDutyWoundWhy({ faced: 'lion', kcal: 1, gear: lionGear, vid: H, alone: false, tired: false, hurt: false, season: 'summer' }, comp, temp);
  v.huntStalk[H] = { lion: { n: 0.6, day: (s.day || 1) - 1 } };
  const wYes = Game.huntDutyWoundWhy({ faced: 'lion', kcal: 1, gear: lionGear, vid: H, alone: false, tired: false, hurt: false, season: 'summer' }, comp, temp);
  ok('days already spent after lions do not make a lion fiercer (not a strike)', Game.huntTrail(H, 'lion') > 0 && wYes.threat === wNo.threat && wYes.dmg === 0, J([wNo, wYes]));
  const r4 = hunt({ id: 'lion', gear: lionGear });
  ok('the trip home after days stalking lions: rested, with company, unhurt', r4.wound === 0, J(r4));
  v.huntStalk[H] = stalk0 || {};
  const r5 = hunt({ id: 'lion', gear: 0, alone: true, tired: true, killed: false });
  ok('walked up on, not taken, with a way out: a lion breaks away, even from a tired lone hunter', r5.wound === 0, J(r5));

  // a charger comes at a hunter who walked up and missed
  const boarGear = Math.max(0, 1.1 * why('wild_boar', { kcal: 0 }).threat / (comp * stance) - 1);
  const r6 = hunt({ id: 'wild_boar', gear: boarGear, killed: false });
  ok('a missed boar, guard over its charge: unhurt', r6.wound === 0, J(r6));
  const r7 = hunt({ id: 'wild_boar', gear: boarGear, killed: false, alone: true });
  ok('a missed boar, alone: it comes, and its tusks find them', r7.wound > 0 && r7.said.some(t => /came at them when they missed/.test(t) && /tusks/.test(t)), J(r7));

  // the rut, only where the codex says so (moose, red deer: fall)
  const mooseGear = gearFor('moose');
  const r8 = hunt({ id: 'moose', gear: mooseGear, season: 'summer' });
  ok('a moose out of its rut, guard over the threat: unhurt', r8.wound === 0, J(r8));
  const r9 = hunt({ id: 'moose', gear: mooseGear, season: 'fall' });
  ok('a moose in its rut (fall): it wounds them, and the words say rut', r9.wound > 0 && r9.said.some(t => /in rut/.test(t)), J(r9));
  const elkGear = gearFor('roosevelt_elk');
  const r10 = hunt({ id: 'roosevelt_elk', gear: elkGear, season: 'fall' });
  ok('an elk in fall (no rutSeason in its data): no rise', r10.wound === 0, J(r10));

  // an animal with no close defense never wounds
  const r11 = hunt({ id: 'cottontail_rabbit', gear: 0, alone: true, tired: true, hp: 40 });
  ok('a rabbit (no close defense), alone, tired, hurt: never wounds', r11.wound === 0, J(r11));
  const wr = Game.huntDutyWoundWhy({ faced: 'cottontail_rabbit', kcal: 1, gear: 0, alone: true, tired: true, hurt: true, season: 'summer' }, 0.1, 'bold');
  ok('a rabbit cornered by the weakest bold hand, alone, tired and hurt: still no wound (nothing to wound with)', wr.dmg === 0 && wr.threat === 0, J(wr));

  // the apex predators beat a skilled, armed, lone hunter (guard 1.8 before
  // being alone: w15's apex kills saw 1.41-2.03)
  for (const aid of ['lion', 'amur_tiger', 'bengal_tiger', 'black_bear']) {
    const w = Game.huntDutyWoundWhy({ faced: aid, kcal: 1, gear: 0, alone: true, tired: false, hurt: false, season: 'summer' }, 1.8, 'steady');
    ok(aid + ': a skilled, armed hunter alone (guard 1.8) comes home hurt', w.dmg > 0, J(w));
  }
  const wc = Game.huntDutyWoundWhy({ faced: 'black_bear', kcal: 1, gear: 0, alone: false, tired: false, hurt: false, season: 'summer' }, 1.8, 'steady');
  ok('black bear: the same hunter with company is safe', wc.dmg === 0, J(wc));
  const ws = ['lion', 'amur_tiger', 'black_bear', 'gray_wolf'].map(aid => Game.huntDutyWoundWhy({ faced: aid, kcal: 1, gear: 0, alone: true, tired: false, hurt: false, season: 'summer' }, 1.0, 'steady').threat);
  ok('the threat varies by animal (lion over amur tiger over bear over wolf)', ws[0] > ws[1] && ws[1] > ws[2] && ws[2] > ws[3], J(ws));

  // one reading: the board's close defense is the hunt's
  ok('one reading: encReactRead and the hunt read the same close defense', Game.closeDefenseOf('snapping_turtle') === 'bite' && Game.closeDefenseOf('cottontail_rabbit') === null && Game.closeDefenseOf('lion') === 'claws', J([Game.closeDefenseOf('snapping_turtle'), Game.closeDefenseOf('lion')]));

  // the ask card: their own state, and a rut only when the codex tells of it
  const p = Game.getPerson(H);
  const pool0 = Game.regionAnimalPool, inHand0 = Game.gameInHand;
  Game.regionAnimalPool = () => new Set(['moose']); Game.gameInHand = () => true;
  v.needs[H] = { hunger: 20, fear: 10, social: 40, energy: 10 }; v.health[H] = 100;
  const rk = Game.huntRiskRead(H);
  ok('the ask card names the causes Haven knows (tired, alone)', rk && /tired/.test(rk.words) && /alone/.test(rk.words), J(rk));
  seasonId = 'fall';
  v.needs[H] = { hunger: 20, fear: 10, social: 40, energy: 90 };
  v.animals = v.animals || {}; delete v.animals.moose;
  const rkA = Game.huntRiskRead(H);
  v.animals.moose = { level: 3 };
  const rkB = Game.huntRiskRead(H);
  ok('a moose in rut, the codex not yet knowing it: the card does not say rut', rkA && !/rut/.test(rkA.words), J(rkA));
  ok('a moose in rut, known to the codex: the card says so', rkB && /moose in rut/.test(rkB.words), J(rkB));
  Game.regionAnimalPool = pool0; Game.gameInHand = inHand0; seasonId = 'summer';
  void p;

  process.stdout.write('\n' + pass + ' passed, ' + fail + ' failed\n');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
