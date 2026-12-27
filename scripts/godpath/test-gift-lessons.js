#!/usr/bin/env node
// Gifts nobody presses that act inside a fight or on a keepsake (2026-12-25):
// Trophy Room, Nowhere Man, Mourner's Bond. They did their work and learned
// nothing, so no villager could ever see their second depth. Each now reaches
// it through play, for the bearer and a villager. The control beside each is
// the same person, holding the same gift, on days it changed nothing.
// Usage: node scripts/godpath/test-gift-lessons.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('gift-lessons');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;

(async () => {
  const G = await K.load({ seed });
  const S = globalThis.Scattering, BA = S.buildarounds;
  let s, v, me, id, other;
  function fresh(held, who) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    [id, other] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18).slice(0, 2);
    s.day = 85; s.health = 100; s.kcal = 3000; s.abilities = []; s.backgroundAbilities = []; s.inventory = []; s.equipped = {}; s.activeSynergies = []; s.buildaround = {}; s.giftDays = {}; s.pendingEvolution = null;
    (G.state.codex || {}).skills = {}; G.state.systemArrived = true;
    v.roster = [me, id, other]; v.party = [id]; v.health = { [id]: 100, [other]: 100 }; v.npcSynergies = {}; v.npcGifts = {}; v.npcGiftDays = {}; v.npcSkills = {}; v.buildaroundNpc = {};
    v.npcAbilities = { [id]: [], [other]: [] };
    for (const x of [id, other]) { G.npcNeeds(x).hunger = 10; const p = G.vpOf(x); p.items = []; p.equipped = {}; p.ksBond = {}; p.backgroundAbilities = []; }
    if (who === 'p') s.abilities = held.map(h => ({ id: h, name: h, level: 1, xp: 0 })); else v.npcAbilities[id] = held.slice();
  }
  const at = (who, g) => who === 'p' ? G.abilityLevel(g) : G.npcAbilityLevel(id, g);
  const xp = (who, g) => who === 'p' ? (s.abilities.find(a => a.id === g).xp || 0) : (((v.npcGifts[id] || {})[g] || {}).xp || 0);
  // A new fight, the holder beside one beast that outlives it.
  function board(who) {
    v.party = [id]; v.health[id] = 100; s.health = 100; G.npcNeeds(id).hunger = 10; // whole again for each fight
    G.tbfight = null; let m; for (let i = 0; i < 5 && !(G.tbfight && !G.tbfight.over); i++) m = K.fight(G, 'hushwolf', { party: true, px: 0, py: 0, mx: 6, my: 4 });
    const f = G.tbfight, p = G.tbFighter('p'), n = f.fighters.find(x => x.villagerId === id), h = who === 'p' ? p : n, far = who === 'p' ? n : p;
    for (const x of f.fighters) if (x.kind === 'monster' && x !== m) { x.alive = false; x.hp = 0; }
    h.mx = 5; h.my = 4; far.mx = 0; far.my = 0; m.mx = 6; m.my = 4; m.hp = m.maxHp = 50000; m.statuses = [];
    for (const x of [p, n]) { x.hp = x.maxHp = 100; x.varmor = 0; }
    f.round = 2; f.buildaround = {}; f.turn = Math.max(0, f.order.indexOf(h.key));
    return { f, p, n, h, m, L: { id: who === 'p' ? me : id, isPlayer: who === 'p', fighter: h } };
  }
  const C = S.combat, decide = C.villagerDecide, rnd = Math.random;
  const roll = (n, fn) => { let c = 0; Math.random = () => { c++; return n; }; try { fn(); } finally { Math.random = rnd; } return c; };
  function strike(who, b) {
    const hp = b.m.hp;
    if (who === 'p') { b.p.acted = false; b.p.done = false; G.tbPlayerStrike(b.m.key); }
    else { C.villagerDecide = () => ({ moves: [], action: { type: 'strike', target: b.m.key, targetKey: b.m.key } }); try { G.tbVillagerTurn(b.n); } finally { C.villagerDecide = decide; } }
    return hp - b.m.hp;
  }
  const mark = (who, L, kind) => who === 'p' ? BA.mark(G, kind) : BA.trophyKill(G, L, { monsterId: kind });
  const people = [['p', 'the bearer'], ['v', 'a villager']];

  // ---- TROPHY ROOM ----
  for (const [who, name] of people) {
    const run = (kind, fights) => { fresh(['trophy_room'], who); const seen = []; let hits = 0;
      for (let i = 0; i < fights; i++) { const b = board(who); s.buildaround = {}; v.buildaroundNpc = {}; mark(who, b.L, kind); if (roll(0.5, () => { if (strike(who, b) > 0) hits++; }) && who === 'p') strike(who, b); if (who === 'v') strike(who, b); seen.push(at(who, 'trophy_room') + '.' + xp(who, 'trophy_room')); }
      return { seen, hits }; };
    const on = run('hushwolf', 6), off = run('moderator', 8);
    T.ok(`Trophy Room, ${name}: once a fight, and the sixth fight against a marked kind deepens it`, on.hits === 6 && on.seen.join(' ') === '1.1 1.2 1.3 1.4 1.5 2.0', JSON.stringify(on));
    T.ok(`control: ${name}, the wall holds another kind, and eight fights teach nothing`, off.hits === 8 && off.seen.pop() === '1.0', JSON.stringify(off));
  }
  { const W = { ...G.data.monsters.find(m => m.id === 'hushwolf'), hp: [400, 400], pack: 1 };
    const run = kind => { fresh(['trophy_room'], 'v'); const seen = []; for (let i = 0; i < 6; i++) { v.buildaroundNpc = { [id]: { trophyMark: kind } }; v.health[id] = 100; G.fieldFight(id, W, null, { rng: () => 0.5 }); seen.push(at('v', 'trophy_room') + '.' + xp('v', 'trophy_room')); } return seen.join(' '); };
    const on = run('hushwolf'), off = run('moderator');
    T.ok('Trophy Room, away from Haven: the same, once a fight', on === '1.1 1.2 1.3 1.4 1.5 2.0', on);
    T.ok('control: away, another kind on the wall teaches nothing', off.endsWith('1.0'), off); }

  // ---- NOWHERE MAN ----
  for (const [who, name] of people) {
    const blow = (steps, r, extra) => { const b = board(who); if (steps) BA.nowhereMove(G, b.L, steps); const hp = b.h.hp; const n = roll(r, () => G.tbDamage(b.h.key, 10, 'test', b.m.key)); return { hit: b.h.hp < hp, n, b }; };
    fresh(['nowhere_man'], who); if (who === 'p') { s.stats = Object.assign({}, s.stats, { agi: 5 }); }
    const seen = []; let missed = 0;
    for (let i = 0; i < 6; i++) { const x = blow(10, 0.1); if (!x.hit) missed++; if (i === 0) { BA.nowhereMove(G, x.b.L, 10); roll(0.1, () => G.tbDamage(x.b.h.key, 10, 'test', x.b.m.key)); } seen.push(at(who, 'nowhere_man') + '.' + xp(who, 'nowhere_man')); }
    T.ok(`Nowhere Man, ${name}: a blow the steps turned aside teaches it, once a fight; the sixth fight deepens it`, missed === 6 && seen.join(' ') === '1.1 1.2 1.3 1.4 1.5 2.0', JSON.stringify([missed, seen]));
    fresh(['nowhere_man'], who); let hits = 0; for (let i = 0; i < 8; i++) if (blow(0, 0.1).hit) hits++; for (let i = 0; i < 8; i++) if (blow(10, 0.99).hit) hits++;
    T.ok(`control: ${name}, standing still, or moving and hit all the same, learns nothing`, hits === 16 && xp(who, 'nowhere_man') === 0 && at(who, 'nowhere_man') === 1, JSON.stringify([hits, xp(who, 'nowhere_man')]));
    fresh(['nowhere_man', 'adrenaline_surge'], who); const own = blow(10, 0.01), k = xp(who, 'nowhere_man'), theirs = blow(10, 0.2);
    T.ok(`control: ${name}, a blow they would have slipped anyway is not the gift's doing; the next one is`, !own.hit && k === 0 && !theirs.hit && xp(who, 'nowhere_man') === 1, JSON.stringify([own.hit, k, theirs.hit, xp(who, 'nowhere_man')]));
    fresh(['adrenaline_surge'], who); const bare = blow(0, 0.01);
    T.ok(`${name}: the same number of rolls as without the gift`, own.n === bare.n, JSON.stringify([own.n, bare.n]));
  }

  // ---- MOURNER'S BOND ----
  { const drawing = G.data.items.find(i => i.class === 'sentimental'), item = () => ({ itemId: drawing.id, id: drawing.id, name: drawing.name, bonded: true, bond: 0 });
    for (const [who, name] of people) {
      const run = (worn, days) => { fresh(['mourners_bond'], who); const seen = [];
        if (worn) { if (who === 'p') s.equipped = { acc1: item() }; else G.getPerson(id).equipped = { acc1: item() }; }
        for (let i = 0; i < days; i++) { s.day++; for (let twice = 0; twice < 2; twice++) { if (who === 'p') for (const r of G.wornKeepsakes()) G.keepsakeGrow(r, 1, 'day'); else G.keepsakeVillagersDay(); } seen.push(at(who, 'mourners_bond') + '.' + xp(who, 'mourners_bond')); }
        return seen.join(' '); };
      const on = run(true, 6), off = run(false, 8);
      T.ok(`Mourner's Bond, ${name}: a keepsake that grew more teaches it, once a day; the sixth day deepens it`, on === '1.1 1.2 1.3 1.4 1.5 2.0', on);
      T.ok(`control: ${name}, with nothing worn, eight days teach nothing`, off.endsWith('1.0'), off);
    } }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
