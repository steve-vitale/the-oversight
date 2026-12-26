#!/usr/bin/env node
// Gifts whose deeper levels do something, but which had no way to be learned
// (2026-12-25), the ones about keeping people alive: Battlefield Grace,
// Lifeline, Ember Heart, Last Rites. Each reaches its second depth here
// through the game's own fights, only when it changed what happened. Last
// Rites learns from a blow the echo took and never from the death: nobody
// grows by losing people. The control beside each is the same person with
// the same gift when it changed nothing.
// Usage: node scripts/godpath/test-gift-roads-rescue.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('gift-roads-rescue');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 12;

(async () => {
  const G = await K.load({ seed });
  const S = globalThis.Scattering, BA = S.buildarounds, GP = S.Godpath;
  let s, v, me, id, other;
  const rnd = Math.random;
  const roll = (n, fn) => { let c = 0; Math.random = () => { c++; return n; }; try { fn(); } finally { Math.random = rnd; } return c; };
  function fresh(held, who) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    [id, other] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
    s.day = 85; s.health = 100; s.kcal = 6000; s.inventory = []; s.equipped = {}; s.abilities = []; s.backgroundAbilities = []; s.activeSynergies = []; s.buildaround = {}; s.giftDays = {}; s.pendingEvolution = null;
    G.state.systemArrived = true; K.openSlots(G, 6);
    v.npcSynergies = {}; v.npcGifts = {}; v.npcGiftDays = {}; v.buildaroundNpc = {}; v.npcAbilities = { [id]: [], [other]: [] }; v.health = Object.assign({}, v.health, { [id]: 100, [other]: 100 }); v.pantry = []; G.stockPantry(20000, 'test stock');
    for (const x of [id, other]) { G.npcNeeds(x).hunger = 5; const p = G.vpOf(x); p.items = []; p.equipped = {}; }
    if (who === 'p') s.abilities = held.map(h => ({ id: h, name: h, level: 1, xp: 0 })); else v.npcAbilities[id] = held.slice();
  }
  const seen = (who, g) => (who === 'p' ? G.abilityLevel(g) : G.npcAbilityLevel(id, g)) + '.' + (who === 'p' ? (s.abilities.find(a => a.id === g) || {}).xp || 0 : ((v.npcGifts[id] || {})[g] || {}).xp || 0);
  const SIX = '1.1 1.2 1.3 1.4 1.5 2.0', people = [['p', 'the bearer'], ['v', 'a villager']];
  // A new fight: the bearer, two villagers, and one beast that outlives it.
  function board(who) {
    if (!v.roster.includes(other)) { other = v.roster.find(x => x !== me && x !== id && G.npcAge(x) >= 18); v.npcAbilities[other] = []; const q = G.vpOf(other); q.items = []; q.equipped = {}; } // somebody else, when the last one died
    s.day++; s.health = 100; s.kcal = 6000; v.health[id] = v.health[other] = 100; v.party = [id, other]; G.npcNeeds(id).hunger = 5; G.npcNeeds(other).hunger = 5;
    delete s._absorb; G.tbfight = null; const m = K.fight(G, 'hushwolf', { hp: 5000, party: true, px: 0, py: 0, mx: 6, my: 4 }), f = G.tbfight;
    for (const x of f.fighters) if (x.kind === 'monster' && x !== m) { x.alive = false; x.hp = 0; }
    m.hp = m.maxHp = 5000;
    const p = G.tbFighter('p'), n = f.fighters.find(x => x.villagerId === id), o = f.fighters.find(x => x.villagerId === other), h = who === 'p' ? p : n;
    for (const x of [p, n, o]) { x.hp = x.maxHp = 100; x.varmor = 0; x.fled = false; }
    h.mx = 5; h.my = 4; o.mx = 4; o.my = 4; f.round = 2;
    return { f, p, n, o, h, m, key: h.key };
  }
  const fell = (b, x) => roll(0.99, () => { x.hp = 5; G.tbDamage(x.key, 400, 'test', b.m.key, { bypassArmor: true }); });

  // ---- BATTLEFIELD GRACE ----
  T.section('Battlefield Grace');
  for (const [who, name] of people) {
    const run = (heals, held, days) => { fresh(['battlefield_grace'], who); const xs = [];
      for (let i = 0; i < days; i++) { const b = board(who); if (held) { b.o._frozen = 9; b.o.stunned = 9; } for (let k = 0; k < heals; k++) BA.onHeal(G, b.o.key, 5, 0, b.key); xs.push(seen(who, 'battlefield_grace')); } return xs; };
    const on = run(3, false, 6), few = run(2, false, 8), stuck = run(3, true, 8);
    T.ok(`${name}: an ally up and moving on the turn it gave teaches it, once a fight; the sixth deepens it`, on.join(' ') === SIX, on.join(' '));
    T.ok(`control: ${name}, eight fights of healing that gave nobody a turn teach nothing`, few.pop() === '1.0', few.join(' '));
    T.ok(`control: ${name}, eight turns given to someone who could not use them teach nothing`, stuck.pop() === '1.0', stuck.join(' '));
  }
  { fresh(['battlefield_grace'], 'v'); const b = board('v'); b.p.mx = 4; b.p.my = 5; for (let k = 0; k < 3; k++) BA.onHeal(G, 'p', 5, 0, b.key);
    T.ok('a villager who gives the bearer a turn learns the same', seen('v', 'battlefield_grace') === '1.1' && (b.f.playerCommands || []).length === 1, seen('v', 'battlefield_grace')); }

  // ---- LIFELINE ----
  T.section('Lifeline');
  for (const [who, name] of people) {
    fresh(['lifeline'], who); const xs = [], up = []; for (let i = 0; i < 6; i++) { const b = board(who); fell(b, b.o); up.push(b.o.alive && b.o.hp > 0); xs.push(seen(who, 'lifeline')); }
    T.ok(`${name}: an ally held up teaches it; the sixth fight deepens it`, up.every(Boolean) && xs.join(' ') === SIX, JSON.stringify([up, xs]));
    fresh(['lifeline'], who); v.npcAbilities[other] = ['ember_heart']; const own = []; for (let i = 0; i < 8; i++) { const b = board(who); fell(b, b.o); own.push(b.o.alive); }
    T.ok(`control: ${name}, eight allies who got up by their own gift teach nothing`, own.every(Boolean) && seen(who, 'lifeline') === '1.0', JSON.stringify([own, seen(who, 'lifeline')]));
  }
  const away = () => { s.day++; G.npcNeeds(id).hunger = 5; return GP.fieldBegin(G, id, v.npcAbilities[id]); }, C = g => ({ vName: 'Them', mName: 'beast', log: [], round: 2, vHp: 50, vHpMax: 100, RR: () => 0.99 });
  { fresh(['lifeline'], 'v'); const xs = []; for (let i = 0; i < 6; i++) { const g = away(); GP.fieldAllyDown(g, C()); GP.fieldAllyDown(g, C()); xs.push(seen('v', 'lifeline')); }
    T.ok('away from Haven: the same, once a fight', xs.join(' ') === SIX, xs.join(' ')); }

  // ---- EMBER HEART ----
  T.section('Ember Heart');
  { fresh(['ember_heart'], 'p'); const xs = [], cost = []; for (let i = 0; i < 6; i++) { const b = board('p'), k = s.kcal; fell(b, b.p); roll(0.99, () => G.tbEndCheck()); cost.push(k - s.kcal); xs.push(seen('p', 'ember_heart')); }
    T.ok('the bearer: a death refused and paid for teaches it; the sixth deepens it', cost.every(c => c >= 600) && xs.join(' ') === SIX, JSON.stringify([cost, xs]));
    fresh(['ember_heart'], 'p'); for (let i = 0; i < 8; i++) { const b = board('p'); roll(0.99, () => G.tbDamage('p', 20, 'test', b.m.key)); }
    T.ok('control: eight blows that would not have killed teach nothing', seen('p', 'ember_heart') === '1.0'); }
  { fresh(['ember_heart'], 'v'); const xs = [], up = []; for (let i = 0; i < 6; i++) { const b = board('v'); fell(b, b.n); up.push(b.n.alive); xs.push(seen('v', 'ember_heart')); }
    T.ok('a villager: the same', up.every(Boolean) && xs.join(' ') === SIX, JSON.stringify([up, xs]));
    fresh(['ember_heart', 'second_wind'], 'v'); const wind = []; for (let i = 0; i < 8; i++) { const b = board('v'); b.n._emberUsed = true; fell(b, b.n); wind.push(b.n.alive); }
    T.ok('control: eight deaths another gift refused teach it nothing', wind.every(Boolean) && seen('v', 'ember_heart') === '1.0', JSON.stringify(wind)); }

  // ---- LAST RITES ----
  T.section('Last Rites');
  for (const [who, name] of people) {
    const run = (hit, days, coins) => { fresh(['last_rites'], who); const xs = [], kept = [];
      for (let i = 0; i < days; i++) { const b = board(who); if (coins) (who === 'p' ? s : b.h)._absorb = { hits: 3, cap: 15, label: 'Coin Guard' };
        fell(b, b.o); const after = seen(who, 'last_rites'); b.h.hp = 100; if (who === 'p') s.health = 100;
        for (let k = 0; k < hit; k++) { const hp = b.h.hp; roll(0.99, () => G.tbDamage(b.h.key, 10, 'test', b.m.key)); kept.push(b.h.hp === hp); } xs.push(after + '>' + seen(who, 'last_rites')); }
      return { xs, kept, dead: !v.roster.includes(other) }; };
    const on = run(1, 6), none = run(0, 8), coins = run(1, 8, true);
    T.ok(`${name}: a blow the echo took teaches it, and the death itself does not; the sixth deepens it`, on.kept.every(Boolean) && on.xs.map(x => x.split('>')[1]).join(' ') === SIX && on.xs[0].startsWith('1.0>'), JSON.stringify(on));
    T.ok(`control: ${name}, eight allies lost and no blow taken teach nothing`, none.xs.pop() === '1.0>1.0', JSON.stringify(none.xs));
    T.ok(`control: ${name}, blows that coins already up would have taken teach nothing`, coins.kept.every(Boolean) && coins.xs.pop() === '1.0>1.0', JSON.stringify(coins.xs));
  }
  { fresh(['last_rites'], 'v'); const xs = []; for (let i = 0; i < 6; i++) { const g = away(); GP.fieldAllyDown(g, C()); const was = seen('v', 'last_rites'), left = GP.fieldIncoming(g, 12, C()); GP.fieldIncoming(g, 12, C()); xs.push(left === 0 && was); xs.push(seen('v', 'last_rites')); }
    T.ok('away from Haven: the same, once a fight', xs.filter((_, i) => i % 2).join(' ') === SIX && xs[0] === '1.0', JSON.stringify(xs));
    fresh(['last_rites'], 'v'); for (let i = 0; i < 8; i++) GP.fieldAllyDown(away(), C());
    T.ok('control: away, eight allies lost and no blow taken teach nothing', seen('v', 'last_rites') === '1.0'); }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
