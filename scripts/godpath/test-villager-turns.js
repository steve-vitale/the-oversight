#!/usr/bin/env node
// A villager's gift reaches its third level and turns, as the bearer's does
// (2026-12-24; Steve: "when in doubt we treat them the same way"). They choose
// by what they used it for, their trade and their temperament, never a draw.
// Proves, through real casts and blows:
//   - use, trade and temperament each change the choice, and the same person
//     with the same record always makes the same one;
//   - every gift that can turn is leaned over by every temperament;
//   - what it turned into works for them: strike, blow taken, bus, stepping in,
//     answering a miss; and lies still with the gift;
//   - the bearer sees a changed person, with no name and no number; one who is
//     away is seen when the bearer is there; one close to them may say so;
//   - it goes with them through a save and the mantle.
// Usage: node scripts/godpath/test-villager-turns.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('villager-turns');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;

(async () => {
  const saves = new Map();
  globalThis.localStorage = { getItem: k => saves.get(k) ?? null, setItem: (k, v) => saves.set(k, String(v)), removeItem: k => saves.delete(k), key: i => [...saves.keys()][i] ?? null, get length() { return saves.size; } };
  const G = await K.load({ seed });
  const said = [];
  const realSay = G.say;
  G.say = function (m) { said.push(String(m)); return realSay.apply(this, arguments); };
  const EV = G.data.evolutions.evolutions, evo = id => EV.find(e => e.id === id);
  const occ = track => G.data.characterGen.occupations.find(o => o.trackLean && Object.keys(o.trackLean).length === 1 && o.trackLean[track]).id;
  let s, v, me, id, other;
  // o: {gift, temper, trade}
  function fresh(o) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    [id, other] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18).slice(0, 2);
    s.day = 85; s.health = 100; s.kcal = 3000; s.abilities = []; s.backgroundAbilities = []; s.equipped = {}; s.activeSynergies = []; s.godhood = { recognized: {}, active: [] };
    G.state.systemArrived = true;
    v.roster = [me, id, other]; v.party = [id, other]; v.followers = []; v.health = { [id]: 100, [other]: 100 }; v.npcGodhood = {}; v.npcSynergies = {}; v.npcGifts = {}; v.memory = {};
    v.npcAbilities = { [id]: [o.gift], [other]: [] };
    for (const x of [id, other]) { G.npcNeeds(x).hunger = 0; const p = G.vpOf(x); p.items = []; p.equipped = {}; p.backgroundAbilities = []; p.occupationId = 'none'; }
    const p = G.vpOf(id); p.personality = Object.assign({}, p.personality, { temperament: o.temper || 'none', sharing: 'fair' }); if (o.trade) p.occupationId = occ(o.trade);
    v.trust = v.trust || {}; v.trust[id] = 80; said.length = 0;
  }
  const rec = g => ((v.npcGifts || {})[id] || {})[g];
  const use = (g, n, kind) => { for (let i = 0; i < n && !(rec(g) || {}).evo; i++) G.practiceGift(id, g, 2, kind); };
  const turnTo = (g, e) => { v.npcGifts[id] = { [g]: { level: 3, xp: 0, evo: e } }; };
  function board() {
    // beside it from the start: a fight nobody is near can break off before anyone acts
    v.positions = { [id]: { mx: 5, my: 5 }, [other]: { mx: 5, my: 3 } };
    // Your party acts as the fight opens (one fight loop, 2026-12-24), and both of these would
    // run at the sight of it, or stare it down, which ends the fight. They hold their ground until it is set up.
    const C = globalThis.Scattering.combat, decide = C.villagerDecide, gifts = G.tbVillagerAbility; G.tbVillagerAbility = () => false; C.villagerDecide = () => ({ moves: [], action: { type: 'wait' } });
    let m; try { m = K.fight(G, 'moderator', { party: true, px: 0, py: 0, mx: 6, my: 4 }); } finally { C.villagerDecide = decide; G.tbVillagerAbility = gifts; }
    m.hp = m.maxHp = 5000;
    const at = x => G.tbfight.fighters.find(f => f.villagerId === x), n = at(id), o = at(other);
    n.mx = 5; n.my = 4; n.hp = n.maxHp = 100; n.fled = false; if (o) { o.hp = o.maxHp = 100; o.fled = false; } // some run at the sight of it
    return { n, o, m };
  }

  // ---- the choice ----
  fresh({ gift: 'war_cry' }); use('war_cry', 20, 'strike');
  T.ok('a gift used nine times turns', !!rec('war_cry').evo && rec('war_cry').level === 3, JSON.stringify(rec('war_cry')));
  T.ok('used to hurt, it turns to hurting', rec('war_cry').evo === 'combat__red_mist', rec('war_cry').evo);
  fresh({ gift: 'war_cry' }); use('war_cry', 20, 'guard');
  T.ok('used to keep people standing, it turns to that', rec('war_cry').evo === 'combat__iron_warden', rec('war_cry').evo);
  const even = o => { fresh(Object.assign({ gift: 'war_cry' }, o)); G.practiceGift(id, 'war_cry', 1, 'strike'); G.practiceGift(id, 'war_cry', 1, 'guard'); const r = rec('war_cry'); r.how = { strike: 5, guard: 5 }; r.level = 3; G.giftTurns(id, 'war_cry', r); return r.evo; };
  T.ok('used both ways, a fighter\'s trade decides', even({ trade: 'combat' }) === 'combat__red_mist' && even({ trade: 'social' }) === 'combat__iron_warden');
  T.ok('or who they are', even({ temper: 'bold' }) === 'combat__red_mist' && even({ temper: 'gentle' }) === 'combat__iron_warden');
  { // a guard's trade leans the other way, but not all of it does
    const mixed = G.data.characterGen.occupations.find(o => o.trackLean && o.trackLean.field === 12 && o.trackLean.combat === 6), real = G.occupationLean;
    G.occupationLean = () => mixed.trackLean;
    const bold = even({ temper: 'bold' }), gentle = even({ temper: 'gentle' }); G.occupationLean = real;
    T.ok('who they are can outweigh a trade that pulls both ways', bold === 'combat__red_mist' && gentle === 'combat__iron_warden', bold + ' ' + gentle);
  }
  T.ok('what they did with it outweighs trade and temperament together', (() => { fresh({ gift: 'war_cry', trade: 'combat', temper: 'bold' }); use('war_cry', 20, 'guard'); return rec('war_cry').evo; })() === 'combat__iron_warden');
  const draw = Math.random; let rolled = 0;
  fresh({ gift: 'war_cry', temper: 'gentle' }); const r0 = { level: 3, xp: 0, how: { strike: 1, guard: 1 } }; v.npcGifts[id] = { war_cry: r0 };
  G.remember(id, 'x', 'x'); Math.random = () => { rolled++; return draw(); };
  try { G.giftTurns(id, 'war_cry', r0); } finally { Math.random = draw; }
  T.ok('and nothing is drawn for it', !!r0.evo && rolled === 0, String(rolled));
  T.ok('a gift turns once', G.giftTurns(id, 'war_cry', r0) === false);
  fresh({ gift: 'war_cry' }); v.npcGifts[id] = { war_cry: { level: 3, xp: 0 } }; G.practiceGift(id, 'war_cry', 2, 'guard');
  T.ok('an old save\'s gift, already at its bottom, turns at its next use', rec('war_cry').evo === 'combat__iron_warden', JSON.stringify(rec('war_cry')));

  // ---- the data ----
  const temps = G.data.characterGen.temperaments, fams = {};
  for (const a of G.data.abilities) if (a.lane === 'magic' && !a.off) for (const e of G.evolutionChoicesFor(a.id)) (fams[e.family] = fams[e.family] || new Set()).add(e);
  const bad = [];
  for (const [f, set] of Object.entries(fams)) {
    const pair = [...set];
    for (const e of pair) if (!e.leans || !e.felt || !e.said || !e.felt.includes('{name}') || /\d/.test(e.felt + e.said) || e.felt.includes(e.name)) bad.push(e.id);
    // A family of one (Herd Dream, opened beside latent_knack by beast_calm's
    // alsoEvolves, w13 2026-12-26) has no pair to split the leans with.
    if (pair.length < 2) continue;
    for (const [k, all] of [['nature', temps], ['use', ['strike', 'guard', 'food', 'table']], ['trade', ['combat', 'craft', 'field', 'social', 'strange']]])
      for (const x of all) if (pair.filter(e => e.leans && e.leans[k].includes(x)).length !== 1) bad.push(f + ':' + x);
  }
  T.ok('every temperament, trade and use leans one way in every family a gift belongs to', Object.keys(fams).length >= 8 && !bad.length, bad.join(' '));

  // ---- through a real cast ----
  fresh({ gift: 'stoke' });
  for (let i = 0; i < 9; i++) { const { n } = board(); G.npcNeeds(id).hunger = 0; G.tbVillagerAbility(n); G.tbfight = null; }
  T.ok('nine real casts turn a gift', !!(rec('stoke') || {}).evo && rec('stoke').how.strike >= 9, JSON.stringify(rec('stoke')));
  fresh({ gift: 'stoke' });
  { const { n, o } = board(); o.hp = 20; const k = G.giftUseKind(id, 'stoke'); o.hp = 100; T.ok('a use with someone beside them going down is for keeping them up', k === 'guard' && G.giftUseKind(id, 'stoke') === 'strike' && !!n); }

  // ---- what it does ----
  fresh({ gift: 'war_cry' });
  { const { n, m } = board(); const GP = globalThis.Scattering.Godpath, a = GP.villagerStrikeMult(G, n, m); turnTo('war_cry', 'combat__red_mist'); const b = GP.villagerStrikeMult(G, n, m); T.ok('turned to hurting, they hit harder', Math.abs(b / a - 1.3) < 0.01, a + ' ' + b); }
  fresh({ gift: 'war_cry' });
  { const { n, m } = board(); const a = G.tbDamage(n.key, 20, 'a blow', m.key); n.hp = 100; turnTo('war_cry', 'combat__iron_warden'); const b = G.tbDamage(n.key, 20, 'a blow', m.key); T.ok('turned to standing, less of a blow gets in', b < a && b > 0, a + ' ' + b); }
  function stepsIn(turned, hp) {
    fresh({ gift: 'war_cry' }); if (turned) turnTo('war_cry', 'combat__iron_warden');
    const { n, o, m } = board(); n.hp = hp || 100; const h = s.health;
    G.tbDamage(o.key, 20, 'a blow', m.key); const one = [n.hp, o.hp];
    G.tbDamage(o.key, 20, 'a blow', m.key);
    return { one, two: [n.hp, o.hp], h: s.health === h };
  }
  const w = stepsIn(true), nw = stepsIn(false), weak = stepsIn(true, 15);
  T.ok('they step in front of a blow meant for someone else, once a fight', w.one[1] === 100 && w.one[0] < 100 && w.two[1] < 100, JSON.stringify(w));
  T.ok('nobody does whose gift has not turned that way', nw.one[1] < 100 && nw.one[0] === 100, JSON.stringify(nw));
  T.ok('nor one the blow would kill', weak.one[1] < 100 && weak.one[0] === 15, JSON.stringify(weak));
  fresh({ gift: 'war_cry' }); turnTo('war_cry', 'combat__iron_warden');
  { const { n, m } = board(); G.tbDamage('p', 20, 'a blow', m.key); T.ok('and in front of the bearer', n.hp < 100 && said.some(x => /steps into the blow meant for you/.test(x)), String(n.hp)); }
  fresh({ gift: 'war_cry' });
  { const { n, m } = board(); const none = G.missCounter(n, m.key); turnTo('war_cry', 'combat__red_mist'); const hp = m.hp, d = G.missCounter(n, m.key); T.ok('a miss is answered, by them and only then', none === 0 && d > 0 && m.hp === hp - d, none + ' ' + d); }
  fresh({ gift: 'war_cry' }); v.npcAbilities[id].push('adrenaline_surge'); turnTo('war_cry', 'combat__red_mist');
  { const { n, m } = board(), real = Math.random; Math.random = () => 0.001; try { G.tbDamage(n.key, 20, 'a blow', m.key); } finally { Math.random = real; } T.ok('answered from a real blow slipped', n.hp === 100 && m.hp < 5000, n.hp + ' ' + m.hp); }
  fresh({ gift: 'stoke' });
  { const { n, m } = board(); G.trig('onMiss', { actor: n, target: m.key }); const before = m.hesitate || 0; turnTo('stoke', 'system_strange__beautiful_chaos'); G.trig('onMiss', { actor: n, target: m.key }); T.ok('what the evolution does on the board, it does for them', !before && (m.hesitate || 0) > 0, before + ' ' + m.hesitate); }
  { v.npcRest = { [id]: 1 }; const paid = (G.data.abilities.find(a => a.id === 'stoke').metabolic || {}).daily > 0; T.ok('a gift that lies still takes its turning with it', !paid || G.giftEvolution(id, 'stoke') === null); v.npcRest = {}; }
  fresh({ gift: 'retribution' }); turnTo('retribution', 'system_dark__ascendant');
  T.ok('lost with the gift', !!G.giftEvolution(id, 'retribution') && (G.npcRevokeAbility(id, 'retribution'), G.giftEvolution(id, 'retribution') === null));

  // ---- seen and said ----
  const names = EV.map(e => e.name);
  const clean = () => said.every(x => !names.some(n => x.includes(n)) && !/L3|level|evol/i.test(x));
  fresh({ gift: 'war_cry' }); const home = G.playerAtHaven; G.playerAtHaven = () => true;
  use('war_cry', 20, 'guard');
  const felt = evo('combat__iron_warden').felt.split('{name}').pop();
  T.ok('the bearer sees a changed person', said.filter(x => x.includes(felt)).length === 1, said.slice(-2).join(' | '));
  T.ok('with no name for it and no number', clean());
  T.ok('seen once', (G.settleGifts(id, 2000, 2000), said.filter(x => x.includes(felt)).length === 1));
  fresh({ gift: 'war_cry' }); G.playerAtHaven = () => false; use('war_cry', 20, 'guard');
  const away = said.some(x => x.includes(felt)); G.settleGifts(id, 2000, 2000); const still = said.some(x => x.includes(felt)); G.playerAtHaven = () => true; G.settleGifts(id, 2000, 2000);
  T.ok('while you are elsewhere you see nothing, and see it when you are back', !away && !still && said.some(x => x.includes(felt)));
  const ev = () => { const e = G.t2LatelyEvent(id); return e && e.kind; };
  v.heat = {}; v.npcNeeds && Object.values(v.npcNeeds).forEach(n => { n.hunger = 0; });
  T.ok('someone close to you may talk about it', ev() === 'changed' && G.t2gen_lately(id).join(' ').includes(evo('combat__iron_warden').said), JSON.stringify(G.t2LatelyEvent(id)));
  T.ok('and has more to say than one line', G.t2fol_lately(id).every(p => p.length === 3 && !p.some(x => /Ask me tomorrow|we endure|show up/.test(x))));
  v.trust[id] = 30; const cool = ev(); v.trust[id] = 80; G.vpOf(id).personality.sharing = 'secretive'; const shut = ev(); G.vpOf(id).personality.sharing = 'fair';
  T.ok('not to someone they are not close to, nor if they keep things to themselves', cool !== 'changed' && shut !== 'changed', cool + ' ' + shut);
  G.playerAtHaven = home;

  // ---- a bigger body, and hands that cost nothing ----
  const turn = (gift, e) => { v.npcGifts[id] = { [gift]: { level: 3, n: 0, evo: e } }; };
  const DARK = G.data.abilities.find(a => a.evolutionFamily === 'system_dark' || G.evolutionFamilyFor(a.id) === 'system_dark').id;
  fresh({ gift: DARK }); T.ok('an ordinary body is a hundred', G.villagerMaxHealth(id) === 100);
  turn(DARK, 'system_dark__titan'); T.ok('a titan\'s is thirty more', G.villagerMaxHealth(id) === 130 && G.villagerMaxHealth(other) === 100, String(G.villagerMaxHealth(id)));
  v.health[id] = 100; const body = G.tbHumanFighter(id, 'villager', { mx: 1, my: 1 }); T.ok('healed up to it, not handed it', body.hp === 100 && body.maxHp === 130, body.hp + '/' + body.maxHp);
  v.health[id] = 130; { const b = G.tbHumanFighter(id, 'villager', { mx: 1, my: 1 }); T.ok('whole, they bring all of it to a fight', b.hp === 130 && b.maxHp === 130); }
  { const shown = h => { v.health[id] = h; const m = G.partyMemberStatus(id); return m.hp + '/' + m.maxHp + ' ' + m.cond; };
    const sound = shown(100), whole = shown(130), hurt = shown(45); T.ok('sound at a hundred reads whole, whole reads bigger, hurt reads hurt', sound === '100/100 ok' && whole === '130/130 ok' && hurt === '45/100 hurt', [sound, whole, hurt].join(', ')); }
  { const day = h => { v.health[id] = h; return G.villagerExpectedDaily(G.vpOf(id), id, v); }; T.ok('and do no more than a day\'s work with it', day(130) === day(100) && day(50) < day(100)); }
  { v.health[id] = 60; v.health[other] = 100; const ch = G.campHealerId, mh = G.magicHeal; G.campHealerId = g => g === 'here' ? other : null; G.magicHeal = () => 90; s.healerRoundsDay = null; const at = G.campPeopleIds; G.campPeopleIds = () => [id, other]; G.healerRounds(); const got = v.health[id];
    v.npcGifts = {}; v.health[id] = 60; s.healerRoundsDay = null; G.healerRounds(); T.ok('a healer can fill it, and nobody else past a hundred', got === 130 && v.health[id] === 100, got + ' ' + v.health[id]); G.campHealerId = ch; G.magicHeal = mh; G.campPeopleIds = at; }
  const HANDS = 'the_touch'; fresh({ gift: HANDS }); v.npcAbilities[id] = [HANDS, 'triage'].filter(x => G.data.abilities.some(a => a.id === x)); const paid = G.giftUsePrice(id, 'healing.amount'); v.npcGifts[id] = { [v.npcAbilities[id][1] || HANDS]: { level: 3, n: 0, evo: 'care__surgeon' } };
  T.ok('a surgeon\'s hands tend others for nothing', paid > 0 && G.giftUsePrice(id, 'healing.amount') === 0, paid + ' ' + G.giftUsePrice(id, 'healing.amount'));
  s.abilities = [{ id: HANDS, name: HANDS, level: 1, xp: 0 }]; s.evoFlags = {}; const mine = G.giftUsePrice('player', 'healing.amount'); s.evoFlags = { treat_free: 'care__surgeon' };
  T.ok('the bearer\'s too', mine > 0 && G.giftUsePrice('player', 'healing.amount') === 0, String(mine)); s.evoFlags = {};
  fresh({ gift: 'war_cry' }); use('war_cry', 20, 'guard');

  // ---- it is theirs ----
  G.save({ immediate: true }); G.load(); v = G.state.village; s = G.state.scholar;
  T.ok('kept through a save', rec('war_cry').evo === 'combat__iron_warden');
  s.evoFlags = { counter_on_miss: 'combat__red_mist' };
  G.mantleBecome(G.villagerId, id);
  const ab = (G.state.scholar.abilities || []).find(a => a.evolvedFrom === 'war_cry');
  T.ok('they take up the mantle as they are', !!ab && ab.id === 'combat__iron_warden' && ab.level === 3 && G.hasEvoFlag('intercept_ally') && !G.state.scholar.pendingEvolution, JSON.stringify(ab));
  T.ok('and the dead bearer\'s own turning ends with them', !G.hasEvoFlag('counter_on_miss'));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
