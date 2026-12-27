'use strict';
// HAVEN'S HEARTH, FORM A (w11 2026-12-21). Steve, verbatim (STEVE-ANSWERS,
// "Haven's fire"): "Warm work needs it but don't let this get tedious. We
// don't want this game to feel like a grind." The lead's build: nearFire()
// at Haven is true only while the hearth has fuel (pile, then stash); cold,
// the counter's fire work, the villagers' cook and preserver chores and the
// boiling stop and the hall sleeps cold, bearer included; talk and
// gatherings are never gated; the separate upkeep burn goes (the burn is
// the cooking, the boiling and the night's heat); wood asks lose the
// R(5,9) roll. One line when it goes cold, one when it is back, a warning a
// day or more ahead while there is still a choice. Proven on the live
// runtime, each claim beside a control:
//  1. the burn is the hearth's own: night heat and cooking at the field
//     fire's rate, one hearth per seatsPerHearth, twice the heat in a cold
//     season, nothing scaled by the day;
//  2. a night the fuel cannot feed: the hearth goes cold, said once with
//     its cause; nearFire at Haven is false; the counter's cooking says the
//     hearth is cold; the cook duty and a specialist cook nothing; the
//     counter's hands still clean but neither cook nor smoke; nothing
//     boils, without a nightly line; the hall sleeps cold; talk is offered;
//  3. wood reaching Haven lights it again, said once;
//  4. a warning a day or more ahead when nobody can cut, said once;
//  5. villagers keep the fire: short of fuel, a lone fit hand at home cuts;
//  6. a wood ask's yield is the person's: no roll, skill, body and edge;
//  7. a cold season's cold hearth hurts everyone at home, the bearer too;
//     out of season it does not.
const K = require('./lib'), T = K.reporter('haven-hearth');

(async () => {
  const G = await K.load({ seed: 20261221 });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const heard = []; const say0 = G.say; G.say = function (t) { heard.push(String(t)); return say0.apply(this, arguments); };
  const people = G.npcIds().filter(id => id !== G.villagerId);
  T.ok('a village with people', people.length >= 6, `${people.length}`);
  v.health = v.health || {}; v.away = {}; v.sick = {}; v.party = [];
  for (const id of people) v.health[id] = 100;
  const mats = G.stashState().materials;
  const noDice = f => { const r = Math.random; let drew = 0; Math.random = () => { drew++; return r(); }; try { return [f(), drew]; } finally { Math.random = r; } };
  const coldNow0 = G.havenColdNow;
  const season = c => { G.havenColdNow = () => c; };
  // In the hall, by the hearth.
  G.map.px = hx; G.map.py = hy;
  const enterHall = () => { try { if (G.enterHaven) G.enterHaven(); } catch (e) { console.warn('enter', e && e.message); } };
  enterHall();
  const allAway = () => { for (const id of people) v.away[id] = { purpose: 'forage', sinceDay: s.day }; };
  const allHome = () => { v.away = {}; };
  const night = () => { heard.length = 0; return G.havenUpkeepDay(); };

  T.section('1. the burn is the hearth\'s own');
  season(false);
  const hb = G.havenHearthBurn(90);
  const logT = G.FIRE_BURN_TICKS, f = G.data.havenWork.fire;
  T.ok('night heat and cooking at the field fire\'s rate', Math.abs(hb.heat - f.nightTicks / logT) < 1e-9 && Math.abs(hb.cook - f.cookTicks / logT) < 1e-9 && hb.logs === hb.heat + hb.cook, JSON.stringify(hb));
  T.ok('nothing scaled by the day: day 1 burns as day 90', G.havenHearthBurn(1).logs === hb.logs);
  season(true);
  T.ok('a cold season doubles the heat, not the cooking', Math.abs(G.havenHearthBurn(90).heat - 2 * hb.heat) < 1e-9 && G.havenHearthBurn(90).cook === hb.cook);
  season(false);
  const ids0 = G.npcIds; G.npcIds = () => Array.from({ length: 25 }, (_, i) => people[i % people.length]);
  T.ok('one hearth per seatsPerHearth people: 25 keep three', G.havenHearthBurn(90).hearths === 3);
  G.npcIds = ids0;
  T.ok('control: no separate upkeep burn remains', typeof G.havenFireBurn !== 'function');

  T.section('2. a night the fuel cannot feed');
  s.day = 90; v.hearth = { cold: false, owed: 0 };
  v.wood = 0; mats.wood = 0; mats.branch = 0; v.water = { clean: 20, dirty: 0 };
  T.ok('control: a lit hearth is a fire at Haven', G.nearFire() && G.havenHearthLit() && G.sleepQuality() !== 'coldhall', G.sleepQuality());
  allAway();
  const o1 = night();
  const coldLines = () => heard.filter(t => /hearth has gone cold/.test(t));
  T.ok('nobody home, no fuel: the hearth goes cold, with its cause', o1.cold && o1.coldCause === 'no-hands' && v.hearth.cold && G.havenHearthCold(), JSON.stringify(o1));
  T.ok('said once, with why and what stops', coldLines().length === 1 && /nobody fit is home/.test(coldLines()[0]) && /no boiling/.test(coldLines()[0]) && /sleeps cold/.test(coldLines()[0]), JSON.stringify(heard));
  const o2 = night();
  T.ok('the next cold night says nothing more', o2.cold && coldLines().length === 0, JSON.stringify(heard));
  T.ok('the night is on the hearth\'s log with its cause', (v.hearthLog || []).filter(e => e.cause === 'no-hands').length >= 2);
  T.ok('nearFire at Haven is false while it is cold', !G.nearFire());
  T.ok('the counter says why there is no fire', G.fireBlockWhy() === 'the hearth is cold');
  // A fire the bearer lights at Haven is theirs and burns.
  const fires0 = (G.state.fires || []).slice();
  const det = G.genDetail(G.map.px, G.map.py);
  let fx = -1, fy = -1;
  for (let y = 0; y < 9 && fx < 0; y++) for (let x = 0; x < 9; x++) if (det[y] && det[y][x] === 'fire') { fx = x; fy = y; break; }
  G.state.fires = fires0.concat([{ tx: G.map.px, ty: G.map.py, cx: fx, cy: fy, till: G._absTick() + 500 }]);
  T.ok('control: a fire the bearer lit there burns, hearth or no', fx >= 0 && G.nearFire());
  G.state.fires = fires0;
  // The cook duty.
  const cook = people[0];
  v.gives = v.gives || {}; const g0 = v.gives[cook] || 0;
  heard.length = 0;
  G.resolveOneAssignment(cook, { task: 'cook' });
  T.ok('the cook has no fire: no meals stretched, no credit, said', (v.gives[cook] || 0) === g0 && heard.some(t => /no fire to cook on/.test(t)) && !heard.some(t => /cooked for the haven/.test(t)), JSON.stringify(heard));
  // A specialist and the counter's hands.
  const chef = people[1];
  const pc = G.getPerson(chef); const occ0 = pc.formerOccupation; pc.formerOccupation = 'chef';
  const meat = () => ({ id: 'meat_deer', itemId: 'meat_deer', plantId: 'meat_deer', name: 'Deer meat', foodKind: 'meat', foodState: 'cleaned', kcalEach: 900, units: 1, rawKcal: 900, spoilDay: s.day + 5 });
  heard.length = 0;
  const inv = [meat()];
  const r1 = G.askSpecialist(chef, 0, inv, 'cook');
  T.ok('a specialist cooks nothing at a cold Haven, and says why', r1 === null && inv.length === 1 && inv[0].foodState === 'cleaned' && heard.some(t => /hearth is cold/.test(t)), JSON.stringify(heard));
  allHome();
  const ps = G.prepStash(); ps.length = 0;
  ps.push(meat());
  ps.push({ id: 'carcass_rabbit', itemId: 'carcass_rabbit', plantId: 'meat_rabbit', name: 'Rabbit carcass', foodKind: 'meat', foodState: 'carcass', hiddenKcal: 1200, units: 1, spoilDay: s.day + 3 });
  const pb = G.getPerson(people[2]); const occB = pb.formerOccupation; pb.formerOccupation = 'butcher';
  v.counterHands = { mode: 'cook' };
  const cr = G.counterHandsTurn();
  T.ok('the counter\'s hands still clean the carcass, cook nothing, and no cook gives a part to it', (cr.done.butcher || 0) >= 1 && !(cr.done.cook || cr.done.preserver) && !(cr.hands || []).includes(chef) && !(cr.held || []).includes(chef) && ps.some(it => it.plantId === 'meat_deer' && it.foodState === 'cleaned'), JSON.stringify({ cr, ps: ps.map(it => it.plantId + ':' + it.foodState) }));
  // The counter keeps the meat in the bearer's view: no hand takes it to
  // a cold hearth (counterOptions hides what the hands will see to).
  ps.length = 0; ps.push(meat());
  const co = G.counterOptions();
  T.ok('the counter still shows the meat, its cooking and smoking, by you or someone asked, blocked by the cold hearth', co && co.item && co.item.plantId === 'meat_deer' && (co.options || []).filter(o => /^(ask)?(cook|smoke)$/.test(o.verb)).length >= 2 && (co.options || []).filter(o => /^(ask)?(cook|smoke)$/.test(o.verb)).every(o => /hearth is cold/.test(String(o.blocked || ''))), JSON.stringify(co && { item: co.item && co.item.plantId, options: co.options }));
  // Control: the same counter with the hearth lit, the cook hand cooks it.
  const hc0 = v.hearth, wood0 = v.wood;
  v.hearth = { cold: false, owed: 0 }; v.wood = 5;
  ps.length = 0; ps.push(meat());
  const cl = G.counterHandsTurn();
  T.ok('control: with the hearth lit the counter\'s hands cook the meat', (cl.done.cook || 0) >= 1, JSON.stringify({ cl, ps: ps.map(it => it.plantId + ':' + it.foodState) }));
  v.hearth = hc0; v.wood = wood0; ps.length = 0;
  // The boiling, without a nightly line.
  v.water = { clean: 0, dirty: 30 };
  heard.length = 0;
  G.hearthBoil();
  T.ok('nothing boils, and no nightly line on top of the cold one', v.water.clean === 0 && v.water.dirty === 30 && heard.length === 0, JSON.stringify(heard));
  // Sleep.
  T.ok('the hall sleeps cold', G.sleepQuality() === 'coldhall' && G.sleepPreview().heal < 30 && /hearth is cold/i.test(G.sleepPreview().note), JSON.stringify(G.sleepPreview()));
  // Talk is never gated.
  const acts = G.havenPersonActs(people[3]);
  T.ok('talk is offered at a cold hearth', acts.some(a => a.id === 'talk' && a.ok), JSON.stringify(acts.map(a => a.id + ':' + a.ok)));

  T.section('3. wood reaching Haven lights it again, said once');
  const access = G.havenStoresAccess; G.havenStoresAccess = () => 'full';
  G.addWood(2);
  heard.length = 0;
  G.donateMaterial('wood', 2);
  const back = heard.filter(t => /hearth is lit again/.test(t));
  T.ok('logs set in the stash light it, said once', G.havenHearthLit() && !v.hearth.cold && back.length === 1 && G.nearFire() && G.sleepQuality() !== 'coldhall', JSON.stringify(heard));
  heard.length = 0; G.havenHearthRelight();
  T.ok('control: a lit hearth is not lit again aloud', !heard.some(t => /lit again/.test(t)));
  // The cook works again.
  heard.length = 0;
  G.resolveOneAssignment(cook, { task: 'cook' });
  T.ok('control: with the hearth lit the cook cooks', heard.some(t => /cooked for the haven/.test(t)), JSON.stringify(heard));
  G.havenStoresAccess = access;
  // A wood ask brings the hearth back too.
  v.hearth = { cold: true, owed: 0 }; v.wood = 0; mats.wood = 0; mats.branch = 0;
  heard.length = 0;
  G.resolveOneAssignment(people[4], { task: 'wood' });
  T.ok('a wood ask\'s logs light a cold hearth', !v.hearth.cold && heard.some(t => /lit again/.test(t)), JSON.stringify(heard));

  T.section('4. a warning a day or more ahead');
  const w4 = (G.data.monsters || []).find(m => (m.wave || 1) === 4);
  G.state.worldMonsters = []; G.spawnWorldMonster(w4, hx, hy, {});
  const shel = G.isSheltered; G.isSheltered = () => true;
  v.shelterMustered = { threat: 'test', day: s.day };
  v.hearth = { cold: false, owed: 0 }; v.water = { clean: 50, dirty: 0 };
  v.wood = Math.ceil(hb.logs * 3); mats.wood = 0; mats.branch = 0;
  const warns = () => heard.filter(t => /hearth has wood for/.test(t));
  // Night by night until it goes cold: the warning comes once, on a night
  // still lit, with at least a lit night after it.
  const seq = [];
  for (let i = 0; i < 8; i++) { const o = night(); seq.push({ warn: warns().length, cold: o.cold, cause: o.coldCause, said: coldLines().length, line: warns()[0] || coldLines()[0] || '' }); if (o.cold) break; }
  const wi = seq.findIndex(x => x.warn), ci = seq.findIndex(x => x.cold);
  T.ok('the woodlot in the beast\'s reach: warned once, a day or more before it goes cold', wi >= 0 && seq.filter(x => x.warn).length === 1 && !seq[wi].cold && ci > wi && ci - wi >= 1 && /within reach of the woodlot/.test(seq[wi].line) && !/and The /.test(seq[wi].line), JSON.stringify(seq));
  T.ok('it goes cold for the muster, said once with that cause', ci >= 0 && seq[ci].cause === 'muster' && seq[ci].said === 1 && /within reach of the woodlot/.test(seq[ci].line), JSON.stringify(seq));
  delete v.shelterMustered; G.state.worldMonsters = []; G.isSheltered = shel;
  v.hearth = { cold: false, owed: 0 }; v.wood = Math.ceil(hb.logs * 3);
  allHome(); night();
  T.ok('control: the same pile with hands at home and the yard open: no warning', warns().length === 0);

  T.section('5. villagers keep the fire themselves');
  v.hearth = { cold: false, owed: 0 }; v.wood = 0; mats.wood = 0; mats.branch = 0;
  allAway(); delete v.away[people[5]];
  const lone = night();
  T.ok('short of fuel, a lone fit hand at home cuts, and the night stays lit', lone.cut > 0 && lone.workers.includes(people[5]) && !lone.cold, JSON.stringify(lone));
  allHome();
  // Ordinary well-led days: the hearth never goes cold.
  v.hearth = { cold: false, owed: 0 }; v.wood = 10;
  let coldDays = 0;
  for (let d = 0; d < 30; d++) { s.day = 120 + d; if (night().cold) coldDays++; }
  T.ok('thirty ordinary days with hands at home: never cold, never a press', coldDays === 0, `${coldDays}`);

  T.section('6. a wood ask\'s yield is the person\'s');
  const cutter = people[0];
  v.health[cutter] = 100;
  const eff = G.villagerCompetence(cutter, 'wood') * G.trustTaskMult(cutter);
  v.wood = 0;
  const [, drew] = noDice(() => G.resolveOneAssignment(cutter, { task: 'wood' }));
  const got = v.wood;
  T.ok('no roll decides it', drew === 0, `draws ${drew}`);
  T.ok('one part of the upkeep cut, by skill', got === G.havenCutLogs(cutter, 1, eff) && G.havenCutLogs(cutter, 2, 1) === Math.round((G.data.havenWork.cut.logsPerWorkerDay[0] + G.data.havenWork.cut.logsPerWorkerDay[1]) / 2), `${got}`);
  v.health[cutter] = 50;
  T.ok('a hurt body cuts less', G.havenCutLogs(cutter, 1, eff) < got);
  v.health[cutter] = 100;
  const axe = (G.data.items || []).find(i => i.tool && i.tool.woodcut === 'fell');
  const tools = G.stashState().tools; const t0 = tools.slice();
  tools.push({ itemId: axe.id, name: axe.name, units: 1 });
  T.ok('an axe in the hall\'s stash cuts more', G.havenCutTool(cutter).tier === 'fell' && G.havenCutLogs(cutter, 2, 1) > G.havenCutLogs(cutter, 2, 1) / G.havenCutTool(cutter).mult, JSON.stringify(G.havenCutTool(cutter)));
  tools.length = 0; for (const t of t0) tools.push(t);
  T.ok('control: bare hands, no edge', G.havenCutTool(cutter).tier === 'none' || G.havenCutTool(cutter).mult >= 1);

  T.section('7. a cold season\'s cold hearth hurts everyone at home');
  const nf0 = G.nightFreezes;
  const hurt = (c) => {
    season(c); allHome();
    G.nightFreezes = () => c; // PREPARED: the night freezes by dawn, or does not (lead 2026-12-27: that is the cold night, not the season's label)
    v.hearth = { cold: false, owed: 0 }; v.wood = 0; mats.wood = 0; mats.branch = 0;
    for (const id of people) { v.health[id] = 100; v.away[id] = { purpose: 'stay', sinceDay: s.day }; }
    const home = people[0]; delete v.away[home]; v.health[home] = 30; // home, too hurt to cut
    s.health = 80;
    const o = night();
    return { o, home: v.health[home], bearer: s.health };
  };
  const winter = hurt(true), summer = hurt(false);
  T.ok('on a night that freezes the cold hearth hurts those at home and the bearer', winter.o.cold && winter.home < 30 && winter.bearer < 80, JSON.stringify(winter));
  T.ok('control: on a night above freezing the same cold hearth hurts nobody', summer.o.cold && summer.home === 30 && summer.bearer === 80, JSON.stringify(summer));
  allHome(); G.havenColdNow = coldNow0; G.nightFreezes = nf0;
  pc.formerOccupation = occ0; pb.formerOccupation = occB;

  T.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
