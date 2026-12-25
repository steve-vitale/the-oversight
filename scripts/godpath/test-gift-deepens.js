#!/usr/bin/env node
// A villager's gift deepens with use, as the bearer's does (2026-12-24;
// Steve: "Villagers and players should get the same XP, when in doubt we
// treat them the same way"). Their gifts used to stay as they came for the
// whole run. Proves, through real casts:
//   - the same casts take a villager's gift and the bearer's to the same depth;
//   - a deeper gift does what its card says, for the villager who holds it;
//   - it is theirs: it stays through the mantle, a move and a save, and goes
//     when the gift is lost; a human skill never enters this book;
//   - Haven feels it and nothing names it;
//   - and the two credits only villagers had are the bearer's too: binding
//     your own wound, and coaxing a bed on.
// Usage: node scripts/godpath/test-gift-deepens.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('gift-deepens');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;

(async () => {
  const saves = new Map();
  globalThis.localStorage = { getItem: k => saves.get(k) ?? null, setItem: (k, v) => saves.set(k, String(v)), removeItem: k => saves.delete(k), key: i => [...saves.keys()][i] ?? null, get length() { return saves.size; } };
  const G = await K.load({ seed });
  let s, v, me, id, other;
  function fresh(held) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    [id, other] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18).slice(0, 2);
    s.day = 85; s.health = 100; s.kcal = 3000; s.abilities = []; s.backgroundAbilities = []; s.equipped = {}; s.activeSynergies = []; s.godhood = { recognized: {}, active: [] };
    G.state.systemArrived = true;
    v.roster = [me, id, other]; v.party = [id]; v.followers = []; v.health = { [id]: 100, [other]: 100 }; v.npcGodhood = {}; v.npcSynergies = {}; v.npcGifts = {};
    v.npcAbilities = { [id]: held.slice(), [other]: [] };
    v.pantry = [{ name: 'Prepared stores', units: 200, kcalEach: 500, safe: true, spoilDay: 9999 }];
    for (const x of [id, other]) { G.npcNeeds(x).hunger = 0; const p = G.vpOf(x); p.items = []; p.equipped = {}; p.backgroundAbilities = []; }
  }
  const depth = (vid, ab) => ((v.npcGifts || {})[vid] || {})[ab] || { level: 1, xp: 0 };
  const deepen = (ab, level) => { (v.npcGifts[id] = v.npcGifts[id] || {})[ab] = { level, xp: 0 }; };
  function board() {
    const m = K.fight(G, 'moderator', { party: true, px: 0, py: 0, mx: 6, my: 4 });
    m.hp = m.maxHp = 5000;
    const n = G.tbfight.fighters.find(x => x.villagerId === id);
    n.mx = 5; n.my = 4; n.hp = n.maxHp = 100;
    return { n, m };
  }
  // One Stoke by each, on the board, paid from their own belly.
  function stokeVillager() { const { n } = board(); G.npcNeeds(id).hunger = 0; G.tbVillagerAbility(n); return n; }
  function stokeBearer() { board(); s.kcal = 3000; s._gpDay = {}; return G.useAbility('stoke', 'stoke'); }

  // ---- the same casts, the same depth ----
  fresh(['stoke']); s.abilities = [{ id: 'stoke', name: 'Stoke', level: 1, xp: 0 }];
  const track = [];
  for (let i = 0; i < 9; i++) {
    stokeVillager(); const a = depth(id, 'stoke'); G.tbfight = null;
    stokeBearer(); const b = s.abilities.find(x => x.id === 'stoke' || x.evolvedFrom === 'stoke'); G.tbfight = null;
    track.push([a.level, a.xp, b.level, b.xp]);
  }
  T.ok('cast for cast, a villager\'s gift is as deep as the bearer\'s', track.every(r => r[0] === r[2] && r[1] === r[3]) && track[0][1] > 0, JSON.stringify(track));
  T.ok('and it gets to the bottom', track[2][0] === 2 && track[8][0] === 3, JSON.stringify(track[8]));
  T.ok('someone else who holds nothing has nothing', G.npcAbilityLevel(other, 'stoke') === 0 && !v.npcGifts[other]);

  // ---- every kind of use ----
  fresh(['static_toss']);
  const beast = { ...G.data.monsters.find(m => m.id === 'hushwolf'), hp: [400, 400], pack: 1 };
  G.fieldFight(id, beast, null, { rng: () => 0.5 });
  T.ok('a gift used in a fight out in the world is practice', depth(id, 'static_toss').xp === 2, JSON.stringify(v.npcGifts));
  fresh(['unbreakable']);
  { const { n, m } = board(); n.hp = 60; G.tbDamage(n.key, 20, 'test', m.key, { undodgeable: true }); }
  T.ok('a brace is practice', depth(id, 'unbreakable').xp === 2);
  fresh(['long_table']); v.trust = { [id]: 100, [other]: 100 }; G.npcNeeds(other).hunger = 60;
  { const sh = G.sharesThePot; G.sharesThePot = () => true; try { globalThis.Scattering.Godpath.villagerFeedCamp(G); } finally { G.sharesThePot = sh; } }
  T.ok('setting out the pot is practice', depth(id, 'long_table').xp === 2, JSON.stringify(v.npcGifts));
  // 2026-12-24: a gift nobody presses now learns when it changed the work
  // (test-passive-gifts.js). Holding it, or being asked about it, is still nothing.
  fresh(['the_touch']); G.magicTarget(id, 'healing.amount', 10); G.magicDid(id, 'healing.amount', {}); G.magicHeal(id, 1, { room: 0 });
  T.ok('control: a gift that only sits in them is not practised by being there', !v.npcGifts[id]);
  fresh([]); G.npcLearnSkill(id, 'field_medicine'); G.practiceGift(id, 'field_medicine', 2);
  T.ok('control: a human skill deepens as a skill, never here', !v.npcGifts[id]);

  // ---- what deeper means ----
  fresh(['stoke']); let n = stokeVillager();
  const shallow = JSON.stringify([n._nextStrikes.mult, n._nextStrikes.n]);
  deepen('stoke', 3); n = stokeVillager();
  T.ok('Stoke: +60% for two, then +80% for three', shallow === '[1.6,2]' && n._nextStrikes.mult === 1.8 && n._nextStrikes.n === 3, shallow + ' ' + JSON.stringify(n._nextStrikes));
  fresh(['the_touch']); const at1 = G.magicTarget(id, 'healing.amount', 10); deepen('the_touch', 2);
  T.ok('a number on a card grows as the bearer\'s does', Math.abs(at1 - 13) < 1e-9 && Math.abs(G.magicTarget(id, 'healing.amount', 10) - 16.9) < 1e-9);
  fresh(['ember_heart']); v.health[id] = 5; G.hurtVillager(id, 60, 'monster');
  const shallowEmber = [v.health[id], G.npcNeeds(id).hunger];
  fresh(['ember_heart']); deepen('ember_heart', 3); v.health[id] = 5; G.hurtVillager(id, 60, 'monster');
  T.ok('Ember Heart: stands higher, for less', shallowEmber.join() === '20,24' && v.health[id] === 30 && G.npcNeeds(id).hunger === 18, JSON.stringify([shallowEmber, v.health[id], G.npcNeeds(id).hunger]));
  for (const lv of [1, 3]) {
    fresh(['stoke', 'mending_hands']); deepen('stoke', lv); deepen('mending_hands', lv); v.health[id] = 45;
    const rec = G.fieldFight(id, beast, null, { rng: () => 0.5 }), log = rec.log.join('\n');
    T.ok('out in the world at depth ' + lv + ': the card\'s own numbers', lv === 1 ? /next 2 strikes \+60%/.test(log) : /next 3 strikes \+80%/.test(log), log.slice(0, 300));
  }
  fresh(['raise_earth']); { const { n, m } = board(); m.mx = 8; n.hp = 40; const cast = () => { G.npcNeeds(id).hunger = 0; return G.tbVillagerAbility(n); };
    const once = [cast(), cast()]; deepen('raise_earth', 3); const again = cast();
    T.ok('Raise Earth: once a fight, twice when it is deep', once[0] === true && !once[1] && again === true, JSON.stringify([once, again])); }

  // ---- felt, not named ----
  fresh(['stoke']); const home = G.playerAtHaven; const said = [];
  for (const at of [true, false]) {
    G.playerAtHaven = () => at; G.tbfight = null; v.npcGifts = {};
    const heard = said[at ? 0 : 1] = K.captureSays(G); for (let i = 0; i < 9; i++) G.practiceGift(id, 'stoke', 2); heard.restore();
  }
  G.playerAtHaven = home;
  const lines = said[0];
  T.ok('Haven feels it twice, with no name, level or number', lines.length === 2 && lines.every(l => !/stoke|level|\bL[23]\b|\d|XP|abilit|gift/i.test(l)), JSON.stringify(lines));
  T.ok('control: not told when you are not there', said[1].length === 0);

  // ---- a full plate grows it ----
  fresh(['stoke']); v.npcDeedDay = {}; G.practiceGift(id, 'stoke', 2);
  const before = depth(id, 'stoke').xp; v.wellFedCarry = { [id]: 5 }; const cfg = G.wellFedCfg;
  G.wellFedCfg = () => Object.assign(cfg.call(G), { on: true, plate: 2 }); // a plate past full is on the table tonight
  try { G.wellFedGrow(id, 2, s.day); } finally { G.wellFedCfg = cfg; }
  T.ok('a night past a full plate grows the gift they used that day', depth(id, 'stoke').xp > before || depth(id, 'stoke').level > 1, JSON.stringify(v.npcGifts));

  // ---- it is theirs ----
  fresh(['stoke', 'the_touch']); deepen('stoke', 2); v.npcGifts[id].stoke.xp = 5;
  const moved = { npcGifts: {} }; G.carryPersonKnowledge(v, moved, id);
  T.ok('it walks with them to another house', moved.npcGifts[id].stoke.level === 2 && moved.npcGifts[id].stoke !== v.npcGifts[id].stoke);
  G.save(); const loaded = G.load(G.state.runKey); s = G.state.scholar; v = G.state.village;
  T.ok('and through Continue', loaded && G.npcAbilityLevel(id, 'stoke') === 2);
  const refuses = G.villagerRefusesSystem; G.villagerRefusesSystem = () => ({ refuses: false }); // some people take nothing from the System; this one does
  G.npcRevokeAbility(id, 'stoke'); const lost = !G.npcHasAbility(id, 'stoke'), again = G.npcGrantAbility(id, 'stoke') === true; G.villagerRefusesSystem = refuses;
  T.ok('a gift lost and given again starts over', lost && again && G.npcAbilityLevel(id, 'stoke') === 1, lost + ' ' + again + ' ' + G.npcAbilityLevel(id, 'stoke'));
  deepen('the_touch', 3); G.state.scholar.evoFlags = { intercept_ally: 'combat__iron_warden' }; { const old = G.villagerId; G.villagerId = id; G.mantleBecome(old, id); }
  T.ok('they carry it into the mantle', G.abilityLevel('the_touch') === 3 && !(v.npcGifts || {})[id]);
  T.ok('and what the dead bearer\'s gifts had turned into ends with them', !G.hasEvoFlag('intercept_ally'));
  T.ok('where what it becomes is theirs to choose', !G.evolutionChoicesFor('the_touch').length || G.state.scholar.pendingEvolution === 'the_touch');

  // ---- the bearer's two credits ----
  const deeds = d => (s.deedDay || {})[d] ? s.deedDay[d].n : 0;
  fresh([]); s.abilities = []; s.health = 60; s.deedDay = {};
  G._activateAbilityInner('field_medicine');
  T.ok('binding your own wound is healing', s.health === 80 && deeds('healing') === 1, JSON.stringify(s.deedDay));
  fresh([]); s.health = G.maxHealth(); s.deedDay = {}; G._activateAbilityInner('field_medicine');
  T.ok('control: with no wound it is not', deeds('healing') === 0);
  for (const who of ['bearer', 'villager']) {
    fresh(['green_thumb']); s.deedDay = {}; v.npcDeedDay = {};
    if (who === 'bearer') K.giveAbility(G, 'green_thumb');
    const plot = { pid: null, dead: false }; G.gardenPlant(plot, 'lambs_quarters', s.day);
    const plots = G.gardenPlots, takes = G.gardenMagicTakes, cold = G.gardenWorkGate;
    G.gardenPlots = () => [plot]; G.gardenMagicTakes = () => true; G.gardenWorkGate = () => ({ ok: true });
    try { if (who === 'bearer') G.cultivateGarden(); else G.cultivateGarden(id); } finally { G.gardenPlots = plots; G.gardenMagicTakes = takes; G.gardenWorkGate = cold; }
    const book = who === 'bearer' ? s.deedDay : (v.npcDeedDay[id] || {});
    T.ok('coaxing a bed on is a gardening deed for the ' + who, !!book.gardening && book.gardening.n === 1, JSON.stringify(book));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
