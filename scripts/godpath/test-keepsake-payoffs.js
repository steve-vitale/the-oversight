#!/usr/bin/env node
// scripts/godpath/test-keepsake-payoffs.js — keepsakes that pay off, follow
// play, pass on, and work for villagers (2026-11-14).
//
// Steve 2026-10-14: "Sentimental items need to compete with accessory gear
// for the extra slots ... each must grow into evolving levels of what act
// like skills or abilities. They start off doing nothing, they start doing a
// little, but they displace gear or accessories".
//
// kinfirst 2026-11-11 measured: 0 L3 offers, 0 L2 presses, Lucky Break 0
// fired, Hold 0 fired, all bond buried at every mantle, villagers get none
// of it. Each section proves one repair through the real runtime and then
// runs a CONTROL with the actual new hook removed, which must fail to show
// the effect.
'use strict';
const K = require('./lib');
const T = K.reporter('keepsake-payoffs');
const ACC = ['acc1', 'acc2', 'acc3', 'acc4'];

(async () => {
  const Game = await K.load({ seed: 20261114 });
  const s = K.newRun(Game);
  const defOf = id => Game.data.items.find(i => i.id === id) || {};
  const mk = (id, extra) => Object.assign({ itemId: id, name: defOf(id).name || id, units: 1, kcalEach: 0, kg: 0.1,
    owner: Game.villagerId, bonded: true, bond: 0, bondOffered: [], enhancements: [] }, extra || {});
  const clearAcc = () => { for (const sl of ACC) delete Game.state.scholar.equipped[sl]; };
  const wear = (id, extra) => {
    const sc = Game.state.scholar;
    const it = mk(id, extra);
    sc.inventory.push(it);
    const slot = Game.equipAccessory(sc.inventory.indexOf(it));
    return sc.equipped[slot];
  };
  const reset = () => { clearAcc(); const sc = Game.state.scholar; sc.inventory = sc.inventory.filter(i => !Game.isKeepsake(i)); sc.relicChoices = null; };
  // remove one hook for the length of fn, then put it back
  const without = (name, stub, fn) => { const real = Game[name]; Game[name] = stub; try { return fn(); } finally { Game[name] = real; } };
  Game.state.systemArrived = true;
  // K.fight (no party) empties the roster for a clean duel; put the village back after.
  const roster0 = (Game.state.village.roster || []).slice();
  if (Game.ensureVillagerPositions) Game.ensureVillagerPositions();
  const pos0 = JSON.stringify(Game.state.village.positions || {});
  const village = () => { Game.state.village.roster = roster0.slice(); Game.state.village.positions = JSON.parse(pos0); };
  const KS = Game.data.keepsakes;

  T.section('0. data: nine lanes, every keepsake on one, every action and evolution real');
  const lanes = Object.keys(KS.lanes);
  T.ok('nine lanes (three original + six new)', lanes.length === 9, lanes.join(','));
  const allKs = Game.data.items.filter(i => i.class === 'sentimental');
  T.ok('every sentimental item is assigned a lane in data', allKs.every(i => KS.lanes[KS.items[i.id]]), allKs.filter(i => !KS.lanes[KS.items[i.id]]).map(i => i.id).join(','));
  T.ok('every lane has a registered action implementation', lanes.every(l => typeof globalThis.AbilityActionImpls['keepsake.' + KS.lanes[l].action.id] === 'function'));
  T.ok('every lane evolution exists in relicEnhancements.json', lanes.every(l => (Game.data.relicEnhancements || []).some(e => e.id === KS.lanes[l].evolution.id)));
  T.ok('every lane lists deeds that feed it', lanes.every(l => (KS.lanes[l].deeds || []).length >= 3));
  T.ok('the old green-list lanes are unchanged', Game.keepsakeLane(mk('daughters_drawing')) === 'resolve' && Game.keepsakeLane(mk('lucky_coin')) === 'quiet_luck' && Game.keepsakeLane(mk('home_key')) === 'anchor');

  T.section('1a. ROOT CAUSE, L3 offers: one unanswered sheet blocked every later offer');
  reset();
  const ring = wear('mothers_ring', { bond: 49 });
  // a bonded relic that is not a keepsake (the opening five can be all keepsakes)
  const tool = mk('hatchet', { bond: 10 });
  Game.state.scholar.inventory.push(tool);
  T.ok('fixture: the bearer holds a bonded non-keepsake relic', !!tool, 'no bonded tool in the opening five');
  const heldSheet = () => ({ itemId: tool.itemId || tool.id, itemName: tool.name, threshold: 10, options: [{ id: 'many_pockets', name: 'x', description: 'x' }] });
  Game.state.scholar.relicChoices = heldSheet();
  Game.keepsakeGrow(ring, 1, 'test');
  T.ok('a sheet for a held relic still waits for its answer (one at a time)', ring.bond === 50 && Game.state.scholar.relicChoices.itemId === (tool.itemId || tool.id));
  T.ok('...so the keepsake reached L3 with no offer — the kinfirst condition', !(ring.bondOffered || []).includes(50));
  Game.chooseRelicEnhancement('many_pockets'); // what a player does; what the competent policy now does
  Game.keepsakeGrow(ring, 1, 'test');
  T.ok('once the sheet is answered, the L3 offer fires', !!Game.state.scholar.relicChoices && Game.state.scholar.relicChoices.itemId === 'mothers_ring' && Game.state.scholar.relicChoices.threshold === 50);
  T.ok('the L3 sheet carries the lane evolution (anchor -> evo_hold)', Game.state.scholar.relicChoices.options.some(o => o.id === 'evo_hold'), JSON.stringify(Game.state.scholar.relicChoices.options.map(o => o.id)));
  Game.state.scholar.relicChoices = null;
  // a sheet for an item nobody holds any more (buried with a dead bearer)
  reset();
  const ring2 = wear('mothers_ring', { bond: 49 });
  Game.state.scholar.relicChoices = { itemId: 'no_such_item_buried', itemName: 'gone', threshold: 10, options: [{ id: 'many_pockets', name: 'x', description: 'x' }] };
  Game.keepsakeGrow(ring2, 1, 'test');
  T.ok('a stale sheet (its item is gone) is cleared and the offer fires', !!Game.state.scholar.relicChoices && Game.state.scholar.relicChoices.itemId === 'mothers_ring');
  // CONTROL: with the stale check gone, the same sheet blocks forever
  reset();
  const ring3 = wear('mothers_ring', { bond: 49 });
  const stale = { itemId: 'no_such_item_buried', itemName: 'gone', threshold: 10, options: [{ id: 'many_pockets', name: 'x', description: 'x' }] };
  Game.state.scholar.relicChoices = stale;
  without('relicItems', () => [{ itemId: 'no_such_item_buried' }, ring3], () => Game.keepsakeGrow(ring3, 1, 'test'));
  T.ok('CONTROL (sheet counted as held): still blocked, no offer', Game.state.scholar.relicChoices === stale);
  Game.state.scholar.relicChoices = null;

  T.section('1b. ROOT CAUSE, L2 presses: the bot never pressed; now both bots do');
  const competent = require('../policies/competent');
  const capable = require('../policies/capable');
  reset();
  wear('daughters_drawing', { bond: 26 });
  Game.state.scholar.kcal = 2000;
  K.fight(Game, 'hushwolf');
  let pf = Game.tbFighter('p');
  T.ok('not the moment: Steady is not wanted while calm', Game.keepsakeActionWanted('steady', pf) === false);
  Game.applyStatus(pf, 'fear', { chance: 1, source: 'test' });
  T.ok('afraid: Steady is wanted', Game.hasStatus(pf, 'fear') && Game.keepsakeActionWanted('steady', pf) === true);
  let ended = 0;
  const ctx = {};
  // CONTROL first: the keepsake surface hidden from the policy -> no press
  const noPress = without('keepsakeActivatables', () => [], () => competent.abilityPressPlay(Game, Game.tbfight, ctx, pf, () => { ended++; }));
  T.ok('CONTROL (no keepsake surface): competent does not press, fear stays', !noPress && Game.hasStatus(pf, 'fear') && !(Game.tbfight.ksUsed || {}).steady);
  const pressed = competent.abilityPressPlay(Game, Game.tbfight, ctx, pf, () => { ended++; });
  T.ok('competent presses Steady through the real useAbility', pressed === true && (Game.tbfight.ksUsed || {}).steady === 1 && !Game.hasStatus(pf, 'fear'), JSON.stringify(Game.tbfight.ksUsed));
  T.ok('...and counts it', (ctx.abilityPresses || {})['keepsake.steady'] === 1);
  T.ok('the press is a telemetry event', K.teleEvents(Game, 'keepsake_action').some(e => (e.id || (e.data || {}).id) === 'steady') || K.teleEvents(Game, 'keepsake_action').length > 0);
  Game.tbEnd('fled');

  T.section('1c. ROOT CAUSE, Lucky Break / Hold: nothing consulted them; now a real blow does');
  reset();
  wear('lucky_coin', { bond: 30 });
  Game.state.scholar.kcal = 2000;
  K.fight(Game, 'hushwolf', { hp: 200 });
  pf = Game.tbFighter('p');
  T.ok('Lucky Break fires through useAbility', Game.useAbility('keepsake', 'lucky_break') === true && pf.ksGuard === true && Game.tbfight.ksLucky === true);
  const says = K.captureSays(Game);
  let hp0 = pf.hp;
  // CONTROL: the incoming hook removed -> the blow lands
  const ctl = without('keepsakeIncoming', (id, d) => d, () => Game.tbDamage('p', 20, 'test claw', 'm_0', { undodgeable: true }));
  T.ok('CONTROL (incoming hook removed): the blow lands and the guard is unspent', ctl > 0 && pf.hp < hp0 && pf.ksGuard === true, 'dealt=' + ctl);
  hp0 = pf.hp;
  const dealt = Game.tbDamage('p', 20, 'test claw', 'm_0', { undodgeable: true });
  T.ok('the next real blow goes wide: 0 damage, guard spent', dealt === 0 && pf.hp === hp0 && pf.ksGuard === false, 'dealt=' + dealt);
  T.ok('...and it is said aloud', says.some(l => /Lucky Break — it should have hit you/.test(l)));
  says.restore();
  Game.tbEnd('fled');

  T.section('2. bond follows play: deeds on the keepsake\'s lane');
  reset(); village();
  const cup = wear('tin_cup', { bond: 3 });          // hearth: cooking, feed, preserving, gardening
  const draw = wear('daughters_drawing', { bond: 3 }); // resolve: fight_survived, death_in_family, comfort
  const day0 = Game.state.scholar.day;
  Game.creditDeed('player', 'cooking');
  T.ok('cooking feeds the hearth keepsake (+1)', cup.bond === 4, 'bond=' + cup.bond);
  T.ok('...and not the resolve one', draw.bond === 3);
  Game.creditDeed('player', 'cooking');
  T.ok('same day: no second deed bond (cooldown)', cup.bond === 4);
  Game.state.scholar.day = day0 + KS.deedCooldownDays;
  Game.checkPromises('food', Game.npcIds()[0]);
  T.ok('feeding someone (the promise ledger\'s food act) feeds it again after the cooldown', cup.bond === 5, 'bond=' + cup.bond);
  Game.creditDeed('player', 'fight_survived');
  T.ok('a fight survived while worn feeds the resolve keepsake', draw.bond === 4, 'bond=' + draw.bond);
  Game.state.scholar.day = day0 + 2 * KS.deedCooldownDays;
  const cupBefore = cup.bond;
  without('keepsakeDeed', () => 0, () => Game.creditDeed('player', 'cooking'));
  T.ok('CONTROL (deed hook removed): no bond from the same deed', cup.bond === cupBefore);
  Game.unequip(ACC.find(sl => Game.state.scholar.equipped[sl] === cup));
  const packedCup = Game.state.scholar.inventory.find(i => i.itemId === 'tin_cup');
  Game.creditDeed('player', 'cooking');
  T.ok('CONTROL (in the pack): dormant, the deed does nothing', packedCup.bond === cupBefore);
  Game.state.scholar.relicChoices = null;
  Game.accrueRelicBond();
  T.ok('worn-day growth stays (+1/day on the worn one)', draw.bond === 5, 'bond=' + draw.bond);
  T.ok('pacing numbers are data', KS.levels.join(',') === '0,10,25,50' && KS.deedGain === 1 && KS.deedCooldownDays === 3);
  Game.state.scholar.day = day0;

  T.section('4. villager parity: wear, grow, act, take the same blows');
  reset(); village();
  const vid = Game.npcIds()[0];
  // a party fight with this villager standing at the bearer's side
  const partyFight = (o) => {
    village();
    o = Object.assign({ party: true, px: 2, py: 4 }, o || {});
    Game.state.village.positions[vid] = { mx: o.px, my: o.py };
    K.fight(Game, 'hushwolf', o);
    const vf0 = Game.tbfight.fighters.find(x => x.villagerId === vid);
    if (vf0) { vf0.fled = false; vf0.alive = true; }
    return vf0;
  };
  const person = Game.getPerson(vid);
  person.items = (person.items || []).filter(x => x !== 'whetstone' && x !== 'lucky_coin');
  person.items.push('whetstone'); // craft lane
  person.equipped = Object.assign({}, person.equipped, { acc1: { itemId: 'whetstone', name: 'Whetstone' } });
  person.keepsakeOwner = Object.assign({}, person.keepsakeOwner, { whetstone: vid });
  person.ksBond = {};
  T.ok('wornKeepsakes(vid) reads a villager\'s worn keepsake', Game.wornKeepsakes(vid).some(x => x.itemId === 'whetstone' && x.bond === 0));
  T.ok('...and the bearer\'s list is untouched by it', !Game.wornKeepsakes().some(x => x.itemId === 'whetstone'));
  Game.keepsakeVillagersDay();
  T.ok('a villager\'s worn keepsake grows +1 a day (person.ksBond)', person.ksBond.whetstone === 1);
  Game.creditDeed(vid, 'crafting');
  T.ok('a villager\'s own deed feeds it too', person.ksBond.whetstone === 2, 'bond=' + person.ksBond.whetstone);
  T.ok('old saves: a villager with no ksBond reads as bond 0, no crash', (() => { const p2 = Game.getPerson(Game.npcIds().find(x => x !== vid)); delete p2.ksBond; return Array.isArray(Game.wornKeepsakes(p2.id)); })());
  // L1 in the tactical engine: craft = the first blow of each fight 2 lighter
  person.ksBond.whetstone = 12;
  let vf = partyFight();
  T.ok('fixture: the villager is in the fight', !!vf);
  if (vf) {
    const c1 = without('keepsakeIncoming', (id, d) => d, () => Game.wornDamage(vid, 10, { scene: 'tactical', body: vf }));
    T.ok('CONTROL (incoming hook removed): 10 stays 10', c1 === 10);
    T.ok('tactical L1 craft: a villager\'s first blow lands 2 lighter', Game.wornDamage(vid, 10, { scene: 'tactical', body: vf }) === 8);
    T.ok('...only the first', Game.wornDamage(vid, 10, { scene: 'tactical', body: vf }) === 10);
    T.ok('a bleed tick (no body) is not a blow', Game.wornDamage(vid, 10, { scene: 'tactical' }) === 10);
  }
  Game.tbEnd('fled');
  // L2 in the field engine: the wearer reaches for it once per field fight
  person.ksBond.whetstone = 30;
  const log = [];
  const cF = without('keepsakeIncoming', (id, d) => d, () => Game.wornDamage(vid, 20, { scene: 'field', log, rng: () => 0.99 }));
  T.ok('CONTROL (incoming hook removed): a field blow of 20 stays 20', cF === 20);
  const f1 = Game.wornDamage(vid, 20, { scene: 'field', log, rng: () => 0.99 });
  T.ok('field engine: L1 (−2) then the L2 reach (half) on the first blow: 20 -> 9', f1 === 9, 'got ' + f1);
  T.ok('...said in the fight log', log.some(l => /lands lighter/.test(l)));
  T.ok('...once per field fight', Game.wornDamage(vid, 20, { scene: 'field', log, rng: () => 0.99 }) === 20);
  T.ok('a new field fight (new log) reaches again', Game.wornDamage(vid, 20, { scene: 'field', log: [], rng: () => 0.99 }) === 9);
  T.ok('world damage (hunger, sickness) is never softened', Game.wornDamage(vid, 20, { scene: 'starvation' }) === 20);
  // L2 action on a villager's own turn, tactical engine
  person.items.push('daughters_drawing');
  person.equipped.acc2 = { itemId: 'daughters_drawing', name: 'Drawing' };
  person.keepsakeOwner.daughters_drawing = vid;
  person.ksBond.daughters_drawing = 30; // resolve L2: Steady
  vf = partyFight();
  T.ok('fixture: the villager is in the second fight', !!vf);
  if (vf) {
    Game.applyStatus(vf, 'fear', { chance: 1, source: 'test' });
    T.ok('fixture: the villager is afraid', Game.hasStatus(vf, 'fear'));
    const vs = K.captureSays(Game);
    const acted = Game.keepsakeVillagerAct(vf);
    T.ok('a villager presses Steady on their own turn and it works', acted === true && !Game.hasStatus(vf, 'fear') && (vf.ksUsed || {}).steady === 1);
    T.ok('...said aloud, by name', vs.some(l => l.indexOf(vf.name) !== -1 && /\(Steady\)/.test(l)), vs.slice(-1)[0]);
    vs.restore();
    Game.applyStatus(vf, 'fear', { chance: 1, source: 'test' });
    T.ok('once per fight for villagers too', Game.keepsakeVillagerAct(vf) === false && Game.hasStatus(vf, 'fear'));
    T.ok('tbVillagerAbility is the caller (the real turn path)', (() => { vf.ksUsed = {}; return Game.tbVillagerAbility(vf) === true && !Game.hasStatus(vf, 'fear'); })());
    Game.applyStatus(vf, 'fear', { chance: 1, source: 'test' });
    vf.ksUsed = {};
    person.ksBond.daughters_drawing = 12; // L1 only: no action
    T.ok('CONTROL (bond below L2): no action, the fear stays', Game.keepsakeVillagerAct(vf) === false && Game.hasStatus(vf, 'fear'));
    // forced movement: Hold / wayfinding for a villager fighter
    vf.ksHold = true;
    T.ok('Hold refuses forced movement for a villager fighter', Game.keepsakeHoldsGround(vf) === true);
    vf.ksHold = false;
    T.ok('CONTROL (no Hold, no wayfinding keepsake): the shove moves them', Game.keepsakeHoldsGround(vf) === false);
  }
  Game.tbEnd('fled');
  // slot scoring: the +1000 lock is now a data lever read through real code
  // (choosePersonalFive -> keepsakeKeepValue -> keepsakes.json slotValue.keep).
  // The shipped value is still 1000: lowering it re-deals every seeded
  // villager kit, which needs a matched-seed panel first. Both settings are
  // proved here.
  const POOL = ['daughters_drawing', 'lucky_coin', 'locket', 'tote_bag', 'home_key', 'military_vest', 'machete', 'tin_cup'];
  T.ok('shipped lever: keep is 1000 (unchanged kits until measured)', KS.slotValue.keep === 1000 && KS.slotValue.keepKin === 0);
  const locked = Game.choosePersonalFive({ id: 'ks_test_locked', personality: {} }, POOL);
  T.ok('CONTROL (lever at 1000): five keepsakes lock out the vest and the machete', locked.every(id => defOf(id).class === 'sentimental'), locked.join(','));
  const lever0 = Object.assign({}, KS.slotValue);
  KS.slotValue.keep = 110; KS.slotValue.keepKin = 40;
  const chooser = { id: 'ks_test_chooser', personality: {} };
  const five = Game.choosePersonalFive(chooser, POOL);
  T.ok('choosing five: real armor and a real weapon displace keepsakes', five.includes('military_vest') && five.includes('machete'), five.join(','));
  T.ok('...but three keepsakes still make the cut over nothing', five.filter(id => defOf(id).class === 'sentimental').length === 3);
  T.ok('...and what they left behind is still theirs (stashed)', chooser.stashed.length === 3 && chooser.stashed.every(id => defOf(id).class === 'sentimental'));
  const weak = Game.choosePersonalFive({ id: 'ks_test_chooser2', personality: {} }, ['daughters_drawing', 'lucky_coin', 'locket', 'tote_bag', 'home_key', 'tin_cup', 'rope_50ft', 'whetstone'].slice(0, 6).concat(['sharp_stick', 'boots']).filter(id => defOf(id).id));
  T.ok('weak gear does not displace a keepsake', weak.filter(id => defOf(id).class === 'sentimental').length >= 4, weak.join(','));
  Object.assign(KS.slotValue, lever0);
  const EQ = globalThis.Scattering.equipment;
  const wearer = { id: 'ks_test_wearer', personality: {}, items: ['tin_cup', 'beastcall_horn', 'horizon_compass', 'sanctuary_bell', 'memory_lantern', 'lucky_coin'], ksBond: {} };
  // (tin_cup comes first so the improvised-headwear fallback takes it, not the coin: a
  // pre-existing quirk pinned by the occupation roster audit — see the report)
  EQ.autoEquip(wearer, Game.data.items);
  T.ok('accessory slots: an L0 keepsake loses the slot to accessory gear', !ACC.some(sl => wearer.equipped[sl] && wearer.equipped[sl].itemId === 'lucky_coin'), JSON.stringify(wearer.equipped));
  wearer.ksBond.lucky_coin = 30;
  EQ.autoEquip(wearer, Game.data.items);
  T.ok('...and a grown one (L2) displaces gear', ACC.some(sl => wearer.equipped[sl] && wearer.equipped[sl].itemId === 'lucky_coin'), JSON.stringify(wearer.equipped));

  T.section('5. identity: the new actions change the board');
  reset(); village();
  Game.state.scholar.kcal = 3000;
  const key = wear('trail_compass', { bond: 30 });   // wayfinding: Find the Gap
  wear('wedding_ring', { bond: 30 });                // promise: Come For You
  wear('dog_tags', { bond: 30 });                    // vigil: Stand In
  wear('tin_cup', { bond: 30 });                     // hearth: Pass the Cup
  const ally = partyFight({ px: 4, py: 4, mx: 5, my: 4 });
  pf = Game.tbFighter('p');
  for (const x of Game.tbfight.fighters) if (x.kind === 'villager' && x !== ally) x.fled = true; // one ally, so the targets are unambiguous
  const acts = Game.activatableAbilities().filter(a => a.keepsake).map(a => a.actionId).sort();
  T.ok('four different keepsakes offer four different actions', acts.join(',') === 'come_for_you,find_the_gap,pass_the_cup,stand_in', acts.join(','));
  T.ok('fixture: an ally stands in the fight', !!ally);
  if (ally) {
    // Pass the Cup: the ally beside you
    ally.mx = pf.mx; ally.my = pf.my + 1; ally.hp = Math.round(ally.maxHp * 0.4);
    Game.applyStatus(ally, 'fear', { chance: 1, source: 'test' });
    const h0 = ally.hp;
    T.ok('Pass the Cup: +6 health and the fear gone, on the ally beside you', Game.useAbility('keepsake', 'pass_the_cup') === true && ally.hp === h0 + 6 && !Game.hasStatus(ally, 'fear'), 'hp ' + h0 + '->' + ally.hp);
    pf.acted = false;
    // Stand In: a real blow at the ally lands on you
    T.ok('Stand In arms through useAbility', Game.useAbility('keepsake', 'stand_in') === true && Game.tbfight.ksStandIn === 'p');
    pf.acted = false;
    const a0 = ally.hp, p0 = pf.hp;
    const got = Game.tbDamage(ally.key, 15, 'test claw', 'm_0', { undodgeable: true, noIntercept: true });
    T.ok('Stand In: the ally takes nothing, you take the blow', got === 0 && ally.hp === a0 && pf.hp < p0, 'ally ' + a0 + '->' + ally.hp + ' you ' + p0 + '->' + pf.hp);
    const a1 = ally.hp;
    Game.tbDamage(ally.key, 5, 'test claw', 'm_0', { undodgeable: true, noIntercept: true });
    T.ok('...once: the next blow at the ally lands on the ally', ally.hp < a1);
    // Come For You: trade places
    ally.hp = Math.round(ally.maxHp * 0.2);
    ally.mx = pf.mx + 2; ally.my = pf.my;
    const pos = [pf.mx, pf.my, ally.mx, ally.my];
    T.ok('Come For You: you and the hurt ally trade places', Game.useAbility('keepsake', 'come_for_you') === true &&
      pf.mx === pos[2] && pf.my === pos[3] && ally.mx === pos[0] && ally.my === pos[1] && Game.state.scholar.mx === pf.mx);
    pf.acted = false;
  }
  // Find the Gap: more distance from the nearest monster
  const near = () => Math.min.apply(null, Game.tbfight.fighters.filter(x => x.kind === 'monster' && x.alive).map(m => Math.max(Math.abs(m.mx - pf.mx), Math.abs(m.my - pf.my))));
  const d0 = near();
  const moved = Game.useAbility('keepsake', 'find_the_gap');
  T.ok('Find the Gap: you end further from the nearest monster', moved === true && near() > d0, d0 + ' -> ' + near());
  pf.acted = false;
  T.ok('once per fight (not evolved)', Game.useAbility('keepsake', 'find_the_gap') === false);
  // L3 evolution: second nature — twice a fight, free
  key.bond = 50; key.enhancements = ['evo_find_the_gap'];
  T.ok('evolved: a second use this fight is allowed', Game._ksUses(pf, 'find_the_gap').max === 2 && Game.keepsakeActionDef('find_the_gap').action.cost.kcal === 0);
  key.enhancements = [];
  T.ok('CONTROL (evolution not chosen): one use, 40 kcal', Game._ksUses(pf, 'find_the_gap').max === 1 && Game.keepsakeActionDef('find_the_gap').action.cost.kcal === 40);
  Game.tbEnd('fled');
  // vigil L1: fear does not take hold above half health
  reset();
  wear('dog_tags', { bond: 12 });
  K.fight(Game, 'hushwolf');
  pf = Game.tbFighter('p');
  T.ok('vigil L1: fear is refused above half health', Game.applyStatus(pf, 'fear', { chance: 1, source: 'test' }) === false && !Game.hasStatus(pf, 'fear'));
  pf.hp = Math.round(pf.maxHp * 0.3);
  T.ok('...and takes hold below it', Game.applyStatus(pf, 'fear', { chance: 1, source: 'test' }) !== false && Game.hasStatus(pf, 'fear'));
  Game.cureStatus(pf, 'fear', 'test');
  pf.hp = pf.maxHp;
  without('keepsakeRefusesFear', () => null, () => Game.applyStatus(pf, 'fear', { chance: 1, source: 'test' }));
  T.ok('CONTROL (fear hook removed): the fear takes', Game.hasStatus(pf, 'fear'));
  // wayfinding L1: the first shove of a fight
  Game.tbEnd('fled');
  reset();
  wear('bus_map', { bond: 12 });
  K.fight(Game, 'hushwolf');
  pf = Game.tbFighter('p');
  T.ok('wayfinding L1: the first forced move is refused, the second is not', Game.keepsakeHoldsGround(pf) === true && Game.keepsakeHoldsGround(pf) === false);
  Game.tbEnd('fled');
  // the clue panel reads keepsakeTakenKin
  reset();
  const vp = Game.vpOf(Game.villagerId);
  vp.lifeseed = vp.lifeseed || {};
  vp.lifeseed.people = [{ name: 'Mara Okafor', relation: 'spouse', fate: 'was taken. They said boring. She was never boring' }];
  const wr = wear('wedding_ring', { bond: 12, flashbackPlayed: true });
  const kin = Game.keepsakeTakenKin();
  T.ok('fixture: keepsakeTakenKin names the Taken spouse', kin.length === 1 && kin[0].name === 'Mara Okafor', JSON.stringify(kin));
  const clues = Game.keepsakeClues();
  T.ok('the clue panel\'s source (keepsakeClues) now carries that person', clues.some(c => c.kind === 'kin' && c.itemId === 'wedding_ring' && /Mara Okafor/.test(c.text)), JSON.stringify(clues));
  T.ok('THE HOSTS ending brings them home by name (table.js tableHostsLines)', Game.tableHostsLines('beloved', 'light').some(l => /And Mara Okafor\. Your spouse\./.test(l)));
  T.ok('CONTROL (keepsakeTakenKin removed): the ending does not name them', without('keepsakeTakenKin', () => [], () => !Game.tableHostsLines('beloved', 'light').some(l => /Mara Okafor/.test(l))));
  wr.bond = 4;
  T.ok('"If you don\'t know, it doesn\'t show": below L1 the keepsake says nothing', !Game.keepsakeClues().some(c => c.itemId === 'wedding_ring') && !Game.tableHostsLines('beloved', 'light').some(l => /And Mara Okafor/.test(l)));
  T.ok('derived on read: nothing new is saved for it', !((Game.state.keepsakeThread || {}).clues || []).some(c => c.kind === 'kin'));

  T.section('6. bot: the slot trade-off is exercised');
  reset();
  const sc6 = Game.state.scholar;
  for (const id of ['beastcall_horn', 'horizon_compass', 'sanctuary_bell', 'memory_lantern']) {
    const g = { itemId: id, name: defOf(id).name, units: 1, kcalEach: 0, kg: 0.3 };
    sc6.inventory.push(g);
    Game.equipAccessory(sc6.inventory.indexOf(g));
  }
  T.ok('fixture: four pieces of accessory gear worn', ACC.every(sl => sc6.equipped[sl] && !Game.isKeepsake(sc6.equipped[sl])));
  const grown = mk('lucky_coin', { bond: 30 });
  sc6.inventory.push(grown);
  const bctx = {};
  capable.wearKeepsakes(Game, bctx);
  T.ok('capable swaps a grown keepsake in over accessory gear', ACC.some(sl => sc6.equipped[sl] && sc6.equipped[sl].itemId === 'lucky_coin') && bctx.capKeepsakeSwapsOverGear === 1, JSON.stringify(bctx));
  T.ok('...the gear it displaced is back in the pack, not lost', ACC.filter(sl => sc6.equipped[sl]).length === 4 && sc6.inventory.filter(i => !Game.isKeepsake(i) && defOf(i.itemId).slot === 'acc').length === 1);
  const second = mk('home_key', { bond: 30 });
  sc6.inventory.push(second);
  capable.wearKeepsakes(Game, bctx);
  T.ok('one swap a day (a decision, not a churn)', !ACC.some(sl => sc6.equipped[sl] && sc6.equipped[sl].itemId === 'home_key'));
  T.ok('the saved worn keepsake carries no view-only field', (() => { const w = ACC.map(sl => sc6.equipped[sl]).find(x => x.itemId === 'lucky_coin'); return w && !('_ksHolder' in w); })());

  T.section('3. inheritance: the mantle passes a share of the bond (real playerDeath)');
  reset(); village();
  const a = wear('daughters_drawing', { bond: 60 });
  const b = wear('lucky_coin', { bond: 30 });
  T.ok('fixture: the dying bearer wears bond 60 and 30', a.bond === 60 && b.bond === 30);
  Game.state.scholar.relicChoices = { itemId: 'daughters_drawing', itemName: 'x', threshold: 50, options: [{ id: 'resolve', name: 'x', description: 'x' }] };
  const old = Game.villagerId;
  const ml = K.captureSays(Game);
  Game.playerDeath('test');
  ml.restore();
  const heir = Game.state.scholar;
  T.ok('the mantle passed (run continues)', !Game.over && Game.villagerId !== old);
  const hw = Game.wornKeepsakes().slice().sort((x, y) => (y.inheritedBond || 0) - (x.inheritedBond || 0));
  const share = KS.inheritShare;
  if (hw.length >= 1) T.ok(`the successor's deepest worn keepsake inherits ${share} of 60 = ${Math.floor(60 * share)}`, hw[0].inheritedBond === Math.floor(60 * share), JSON.stringify(hw.map(x => [x.itemId, x.bond, x.inheritedBond])));
  if (hw.length >= 2) T.ok(`...the next inherits ${share} of 30 = ${Math.floor(30 * share)}`, hw[1].inheritedBond === Math.floor(30 * share));
  T.ok('fixture: the successor wears at least one keepsake of their own', hw.length >= 1, 'successor wears no keepsake — pick another seed');
  T.ok('the dead bearer\'s keepsakes themselves stay buried', !heir.inventory.concat(Object.values(heir.equipped)).some(i => i && i.owner === old));
  T.ok('it is said aloud', ml.some(l => /Your own .+ sits heavier for it/.test(l) && !/\d/.test(l)));
  T.ok('a sheet left open for a buried keepsake is gone', !heir.relicChoices);
  T.ok('inherited bond is real bond: levels answer to it', hw.length >= 1 && Game.keepsakeLevel(hw[0]) >= 1);
  // CONTROL: the same death with the inheritance hook removed -> bond 0
  for (const it of Game.wornKeepsakes()) it.bond = 40;
  const old2 = Game.villagerId;
  without('keepsakeInherit', () => 0, () => Game.playerDeath('test'));
  if (!Game.over && Game.villagerId !== old2) {
    const hw2 = Game.wornKeepsakes();
    T.ok('CONTROL (inherit hook removed): the next successor starts at 0, as kinfirst measured', hw2.every(x => !(x.inheritedBond > 0) && (x.bond || 0) <= 3), JSON.stringify(hw2.map(x => [x.itemId, x.bond, x.inheritedBond])));
  } else {
    T.ok('CONTROL fixture: a second successor exists', false, 'village had no second successor');
  }

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
