'use strict';
// The reference player's rules, on plain fixtures: each rule answers from
// what the screen shows, refuses what a good-faith player would not press,
// and a removed rule is visible (failing controls). Registry wiring too.
const K = require('./lib'), T = K.reporter('reference-policy');
const R = require('../policies/reference');
const { competentBaseline } = require('../policies/competent-baseline');
const { competent } = require('../policies/competent');
const { POLICY_REGISTRY } = require('../sweep-compare');

// ---- registry ----
T.ok('reference is registered in the sweep', POLICY_REGISTRY.reference === R.reference && R.reference.id === 'reference');
T.ok('competent in the sweep is the fair baseline; the untouched object is competent-legacy',
  POLICY_REGISTRY.competent === competentBaseline && POLICY_REGISTRY['competent-legacy'] === competent && competentBaseline.id === 'competent');
T.ok('every hook the harness calls exists on reference', ['setup', 'upkeep', 'daily', 'fight', 'contest', 'diagnostics'].every(k => typeof R.reference[k] === 'function'));

// ---- a fixture Game: only what a rule reads ----
function game(o) {
  const calls = [];
  const G = Object.assign({
    over: false, tbfight: null, dayPart: 1, villagerId: 'me', map: { px: 4, py: 4 },
    state: { scholar: { day: 10, kcal: 2000, health: 100, inventory: [], equipped: {} }, village: { roster: ['me', 'a', 'b', 'c'], pantry: [{ kcalEach: 1000, units: 5 }], px: 4, py: 4 }, codex: { monsters: {}, plants: {} } },
    getPerson: (id) => ({ id }), playerAtHaven: () => true, kcalCap: () => 3000, maxHealth: () => 100,
  }, o || {});
  G.calls = calls;
  const rec = (name, ret) => function () { calls.push(name + ':' + [].slice.call(arguments).join(',')); return typeof ret === 'function' ? ret.apply(G, arguments) : ret; };
  G.rec = rec;
  return G;
}

// ---- R1 raiders ----
{
  const G = game();
  G.state.pendingRaidDefense = { raiders: ['x', 'y'], demand: 2000 }; // 4 of ours vs 3 of theirs
  G.answerRaidDefense = G.rec('raid', function (how) { G.state.pendingRaidDefense = null; return how; });
  R.answerBeats(G, {});
  T.ok('R1: outnumbering raiders, Haven holds the line', G.calls.indexOf('raid:hold') >= 0);
  const G2 = game();
  G2.state.village.roster = ['me', 'a'];
  G2.state.pendingRaidDefense = { raiders: ['x', 'y', 'z'], demand: 1000 };
  G2.answerRaidDefense = G2.rec('raid', function (how) { G2.state.pendingRaidDefense = null; return how; });
  R.answerBeats(G2, {});
  T.ok('R1: outnumbered with a deep pantry, Haven pays', G2.calls.indexOf('raid:give') >= 0);
  const G3 = game();
  G3.state.pendingRaidDefense = { raiders: ['x'], demand: 2000 };
  G3.challengeSiteOptions = (k) => (k === 'raid' ? [{ gated: 'raid_stare_down', locked: false }] : []);
  G3.answerRaidDefense = G3.rec('raid', function (how) { G3.state.pendingRaidDefense = null; return how; });
  R.answerBeats(G3, {});
  T.ok('R1: an unlocked build answer on screen is taken first', G3.calls[0] === 'raid:build.raid_stare_down');
  const G4 = game();
  G4.state.pendingRaidDefense = { raiders: ['x'], demand: 2000 };
  G4.challengeSiteOptions = () => [{ gated: 'raid_stare_down', locked: true }];
  G4.answerRaidDefense = G4.rec('raid', function (how) { G4.state.pendingRaidDefense = null; return how; });
  R.answerBeats(G4, {});
  T.ok('R1: a locked build answer is never pressed', G4.calls.every(c => c.indexOf('build.') < 0));
  // a refused build answer leaves the beat open: the plain answer follows
  const G5 = game();
  G5.state.pendingRaidDefense = { raiders: ['x'], demand: 2000 };
  G5.challengeSiteOptions = () => [{ gated: 'raid_stare_down', locked: false }];
  G5.answerRaidDefense = G5.rec('raid', function (how) { if (how.indexOf('build.') === 0) return null; G5.state.pendingRaidDefense = null; return how; });
  R.answerBeats(G5, {});
  T.ok('R1: a refused build answer falls back to a plain one the same day', G5.calls.join() === 'raid:build.raid_stare_down,raid:hold');
}
// ---- R2 beg ----
{
  const G = game();
  G.state.pendingBeg = { amount: 1500 };
  G.answerBeg = G.rec('beg', function () { G.state.pendingBeg = null; return true; });
  G.state.village.pantry = [{ kcalEach: 1000, units: 7 }];
  R.answerBeats(G, {});
  T.ok('R2: a pantry of four times the ask gives', G.calls[0] === 'beg:give');
  const G2 = game();
  G2.state.pendingBeg = { amount: 1500 };
  G2.answerBeg = G2.rec('beg', function () { G2.state.pendingBeg = null; return false; });
  G2.state.village.pantry = [{ kcalEach: 1000, units: 3 }];
  R.answerBeats(G2, {});
  T.ok('R2: a thin pantry refuses', G2.calls[0] === 'beg:refuse');
}
// ---- R5 lingerers ----
{
  const mk = (slain) => {
    const G = game();
    G.state.village.roster = ['me', 'a', 'b', 'c', 'd', 'e', 'f'];
    G.state.village.pantry = [{ kcalEach: 1000, units: 9 }];
    if (slain) G.state.codex.monsters.wolf = { stage: 'slain' };
    G.lingeringRaiders = () => [{ id: 'wolf', lingerKey: 'k1' }];
    G.answerLingerer = G.rec('ling', 'ok');
    R.answerBeats(G, {});
    return G.calls;
  };
  T.ok('R5: a creature Haven has killed before gets a sortie', mk(true)[0] === 'ling:sortie,k1');
  T.ok('R5: an unknown creature is endured, never sortied', mk(false).join() === 'ling:endure');
}
// ---- R9 justice ----
{
  const G = game();
  G.justiceState = () => ({ pendingConfront: true, confrontedBy: 'a' });
  G.justiceRespond = G.rec('justice', null);
  R.answerBeats(G, {});
  T.ok('R9: a confrontation is answered with restitution when no build answer is on screen', G.calls.join() === 'justice:pay');
}

// ---- R30 quiet abilities: a good-faith player's buttons only ----
{
  const G = game();
  G.playerAtHaven = () => true;
  G.activatableAbilities = () => [
    { abilityId: 'thief', actionId: 'steal_pantry', context: 'camp', available: true },
    { abilityId: 'trophy_room', actionId: 'mark', context: 'camp', available: true },
    { abilityId: 'tracker', actionId: 'track', context: 'explore', available: true },
    { abilityId: 'rage', actionId: 'unleash_rage', context: 'combat', combat: true, available: true },
  ];
  G.useAbility = G.rec('use', true);
  const ctx = {};
  R.quietAbilities(G, ctx);
  T.ok('R30: at Haven a camp action is pressed', G.calls.indexOf('use:trophy_room,mark') >= 0);
  T.ok('R30: stealing from the pantry is never pressed (and is counted as not played)', G.calls.every(c => c.indexOf('thief') < 0) && ctx.refQuietAbilityNotPlayed['thief.steal_pantry'] === 1);
  T.ok('R30: explore actions wait for the field; combat actions are never quiet', G.calls.every(c => c.indexOf('tracker') < 0 && c.indexOf('rage') < 0));
  R.quietAbilities(G, ctx);
  T.ok('R30: once per day part', G.calls.filter(c => c.indexOf('trophy_room') >= 0).length === 1);
  const H = game(); H.playerAtHaven = () => false; H.activatableAbilities = G.activatableAbilities; H.useAbility = H.rec('use', true);
  R.quietAbilities(H, {});
  T.ok('R30: in the field the explore action is pressed', H.calls.indexOf('use:tracker,track') >= 0 && H.calls.every(c => c.indexOf('trophy_room') < 0));
  const L = game(); L.activatableAbilities = G.activatableAbilities; L.useAbility = L.rec('use', true); L.state.scholar.kcal = 1100;
  R.quietAbilities(L, {});
  T.ok('R30: nothing is pressed under half the stomach', L.calls.length === 0);
}

// ---- R31 fight verbs ----
function fightGame(foes, allies, hp) {
  const G = game();
  const p = { key: 'p', kind: 'player', hp: hp == null ? 100 : hp, maxHp: 100, mx: 4, my: 4, alive: true };
  const f = { over: false, fighters: [p].concat(foes, allies) };
  G.tbfight = f;
  G.tbIsPlayerTurn = () => true;
  G.tbFighter = () => p;
  const act = (name) => G.rec(name, function () { p.acted = true; return true; });
  G.tbPlayerWarCry = act('warcry'); G.tbPlayerRally = act('rally'); G.tbPlayerStudy = act('study'); G.tbPlayerTalk = act('talk');
  G.tbEatRations = act('eat'); G.packKcal = () => 900;
  return G;
}
{
  const small = (k, x) => ({ key: k, kind: 'monster', hp: 30, maxHp: 30, mx: x, my: 1, alive: true, mdef: { id: 'rat' } });
  const ally = (k) => ({ key: k, kind: 'villager', hp: 100, maxHp: 100, mx: 4, my: 5, alive: true });
  const G = fightGame([small('m1', 1), small('m2', 2)], [ally('v1'), ally('v2')]);
  T.ok('R31: War Cry on turn one against a pack of small things with two allies', R.fightVerbs(G, {}) === true && G.calls[0] === 'warcry:');
  const big = { key: 'm9', kind: 'monster', hp: 1200, maxHp: 1200, mx: 1, my: 1, alive: true, mdef: { id: 'reunion' } };
  const G2 = fightGame([big, small('m2', 2)], [ally('v1'), ally('v2')]);
  R.fightVerbs(G2, {});
  T.ok('R31 control: never War Cry against something big (the cry marks the shouter)', G2.calls.indexOf('warcry:') < 0);
  T.ok('R31: Study an uncatalogued creature on turn one when nothing is adjacent', G2.calls.indexOf('study:') >= 0);
  const G3 = fightGame([{ key: 'h1', kind: 'hostile', hp: 50, maxHp: 50, mx: 1, my: 1, alive: true }], []);
  R.fightVerbs(G3, {});
  T.ok('R31: Talk (reason) to a human enemy', G3.calls[0] === 'talk:h1,reason');
  const G4 = fightGame([small('m1', 1)], [], 45);
  R.fightVerbs(G4, {});
  T.ok('R31: hurt with nothing adjacent, eat rations', G4.calls[0] === 'eat:');
  const G5 = fightGame([small('m1', 5)], [], 45);
  G5.tbfight.fighters[1].mx = 5; G5.tbfight.fighters[1].my = 4;
  R.fightVerbs(G5, {});
  T.ok('R31: never stop to eat with something adjacent', G5.calls.indexOf('eat:') < 0);
}

// ---- Outmatched at Haven: leave only through an edge you can reach ----
// The Haven node's board is walled on every side. The old branch walked at
// the wall, then set moveLeft 0 and ended the turn, every round, until the
// bearer died (44 of 47 reference 'the wild' deaths, 2026-11-15).
{
  const huge = () => ({ key: 'm9', kind: 'monster', hp: 2000, maxHp: 2000, mx: 6, my: 6, alive: true, mdef: { id: 'reunion' } });
  const haven = (open) => {
    const G = fightGame([huge()], []);
    const p = G.tbFighter('p'); p.moveLeft = 3;
    G.playerAtHaven = () => true; G.tbGridMax = () => 8;
    G.tbCanOccupy = (_q, x, y) => open || (x > 0 && y > 0 && x < 8 && y < 8);
    G.findPath = (x0, y0, tx, ty) => { const out = []; let x = x0, y = y0; while (x !== tx || y !== ty) { x += Math.sign(tx - x); y += Math.sign(ty - y); out.push([x, y]); } return out; };
    G.tbPlayerMove = G.rec('move', (x, y) => { p.mx = x; p.my = y; p.moveLeft = 0; return true; });
    G.tbBarrierExit = G.rec('exit', () => true);
    G.tbAfterPlayerAction = G.rec('endturn', () => true);
    return G;
  };
  const walled = haven(false), wctx = { study: true };
  const r = R.fightVerbs(walled, wctx);
  const wp = walled.tbFighter('p');
  T.ok('walled Haven board: the bearer never forfeits the turn against something huge', walled.calls.indexOf('endturn:') < 0 && wp.moveLeft === 3 && !wp.acted, JSON.stringify({ r, calls: walled.calls, moveLeft: wp.moveLeft }));
  T.ok('...and does not walk at the wall', walled.calls.indexOf('move:') < 0 && walled.calls.indexOf('exit:') < 0);
  const open = haven(true);
  R.fightVerbs(open, { study: true });
  T.ok('control: with a reachable edge it still walks out', open.calls.some(c => /^move:/.test(c)) || open.calls.some(c => /^exit:/.test(c)), JSON.stringify(open.calls));
}

// ---- R45 pull your weight: answer the freeloader talk before the vote ----
{
  const food = () => ({ itemId: 'jerky', name: 'Jerky', kcalEach: 400, units: 10, foodState: 'preserved' });
  const make = (stage) => {
    const G = game();
    G.state.scholar.inventory = [food()];
    G.state.village.freeload = stage == null ? {} : { me: { days: 4, stage } };
    G.state.village.gives = {};
    G.pantryCapKcal = () => 1e9; G.pantryKcal = () => 5000; G.isSpoiled = () => false; G.inCombat = () => false;
    G.pantryDonationOptions = (i) => ({ ok: true, units: G.state.scholar.inventory[i].units, maxUnits: 999 });
    G.donateToPantry = G.rec('donate', (i, n) => { const it = G.state.scholar.inventory[i]; it.units -= n; if (!it.units) G.state.scholar.inventory.splice(i, 1); G.state.village.gives.me = (G.state.village.gives.me || 0) + n * 400; return true; });
    return G;
  };
  const warned = make(1), wctx = {};
  T.ok('R45: warned for freeloading, the bearer gives the pack surplus to the pantry', R.pullYourWeight(warned, wctx) === true && warned.calls.some(c => /^donate:/.test(c)), JSON.stringify(warned.calls));
  T.ok('R45: ...keeping a day\'s eating back', warned.state.scholar.inventory.reduce((t, i) => t + i.kcalEach * i.units, 0) >= 1500);
  const quiet = make(null);
  T.ok('R45 control: no talk, no forced gifts', R.pullYourWeight(quiet, {}) === false && !quiet.calls.some(c => /^donate:/.test(c)));
  const voted = make(3);
  T.ok('R45: after the vote there is nothing left to answer', R.pullYourWeight(voted, {}) === false);
}

// ---- R14 favors: done on the spot when the game says ready ----
{
  const G = game();
  const f = { id: 'f1', vid: 'a', kind: 'food_share', state: 'asked' };
  G.state.village.favorLedger = { a: f };
  G.convoFavorAction = () => ({ ready: true, action: 'food' });
  G.convoPerformFavor = G.rec('perform', { ok: true });
  const ctx = {};
  R.favorRoad(G, ctx);
  T.ok('R14: a favor the game marks ready is done', G.calls.join() === 'perform:a,[object Object]' && ctx.refFavorsDone === 1);
  const H = game();
  H.state.village.favorLedger = { a: Object.assign({}, f) };
  H.convoFavorAction = () => ({ ready: false, reason: 'You need edible food in your pack.' });
  H.convoPerformFavor = H.rec('perform', { ok: true });
  R.favorRoad(H, {});
  T.ok('R14 control: a favor the game marks not ready is never forced', H.calls.length === 0);
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'policies', 'competent-baseline.js'), 'utf8');
  T.ok('competent baseline runs the same favor road and wear-finds rules before competent', /favorRoad\(Game, ctx\)/.test(src) && /wearFinds\(Game, ctx\)/.test(src) && /competent\.upkeep\(Game, ctx\)/.test(src));
}

// ---- errors are counted, not swallowed ----
{
  const G = game();
  G.state.pendingBeg = { amount: 1500 };
  G.answerBeg = () => { throw new Error('beg exploded'); };
  const ctx = {};
  R.answerBeats(G, ctx);
  T.ok('a throwing game function is named in the policy errors', ctx.refErrorCount === 1 && /beg exploded/.test((ctx.capErrors || [])[0]));
}
// ---- R48 accessories that act ----
{
  const mk = (rules) => {
    const G = game();
    G.data = { items: [{ id: 'idol', slot: 'acc', triggers: [{ on: 'onStatusApplied' }] }, { id: 'seal', slot: 'acc' }, { id: 'charm', slot: 'acc' }] };
    G.state.scholar.inventory = [{ itemId: 'charm' }, { itemId: 'seal' }, { itemId: 'idol' }];
    G.challengeData = () => ({ rules });
    G.equipAccessory = G.rec('wear', function (i) { const it = G.state.scholar.inventory.splice(i, 1)[0]; const sl = ['acc1', 'acc2', 'acc3', 'acc4'].find(s => !G.state.scholar.equipped[s]); G.state.scholar.equipped[sl] = it; return sl; });
    return G;
  };
  const G = mk([{ id: 'r', req: { item: 'seal' } }]);
  R.wearAccessories(G, {});
  const worn = Object.values(G.state.scholar.equipped).map(i => i.itemId).sort().join(',');
  T.ok('R48: a triggered or gear-gated accessory is worn; a plain charm is not', worn === 'idol,seal', worn);
  const G2 = mk([]);
  G2.state.scholar.equipped = { acc1: { itemId: 'k1' }, acc2: { itemId: 'k2' }, acc3: { itemId: 'k3' }, acc4: { itemId: 'k4' } };
  R.wearAccessories(G2, {});
  T.ok('R48: four full slots, nothing taken off', G2.calls.filter(c => /^wear/.test(c)).length === 0);
}
// ---- R49 a build-read reply ----
{
  const mk = (offered) => {
    const G = game();
    G.vpOf = () => ({});
    G.challengeOptions = () => ({ options: [{ gated: 'convo_mend', locked: false }] });
    G.startConvo = G.rec('talk');
    G.convoChoices = () => offered ? [{ id: 'build:convo_mend' }, { id: 'leave' }] : [{ id: 'leave' }];
    G.convoTurn = G.rec('turn');
    G.convoGet = () => ({ active: true });
    G.endConvo = G.rec('end');
    return G;
  };
  const G = mk(true); R.readTheRoom(G, {});
  T.ok('R49: the reply the menu offers is given, then the bearer leaves', G.calls.indexOf('turn:a,build:convo_mend') >= 0 && G.calls.some(c => /^end:a/.test(c)), G.calls.join(' '));
  const G2 = mk(false); const c2 = {}; R.readTheRoom(G2, c2);
  T.ok('R49: a reply the menu does not offer is never forced', !G2.calls.some(c => /^turn:a,build/.test(c)) && c2.refBuildReplyNotOffered === 1);
}
// ---- absent functions: tolerated ----
{
  const G = game();
  G.state.pendingRaidDefense = { raiders: [] }; // no answerRaidDefense in this build
  const ctx = {};
  R.answerBeats(G, ctx); R.quietAbilities(G, ctx); R.widerWorld(G, ctx); R.useThePack(G, ctx); R.makeTools(G, ctx); R.tendTheSick(G, ctx);
  T.ok('rules tolerate game functions being absent', !ctx.refErrorCount);
}
T.done();
