#!/usr/bin/env node
// Gifts whose deeper levels do something, but which had no way to be learned
// (2026-12-25), the ones about a fight or a hunt: Back from the Brink,
// Adrenaline Control, Adrenaline Surge, Prophecy, Rally Aura, Beast Calm,
// Night Eyes. Each reaches its second depth here through the game's own
// fights and hunts, only when it changed what happened. The control beside
// each is the same person with the same gift when it changed nothing. The
// comparison itself changes nothing and draws nothing.
// Usage: node scripts/godpath/test-gift-roads-fight.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('gift-roads-fight');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 12;

(async () => {
  const G = await K.load({ seed });
  const S = globalThis.Scattering, BA = S.buildarounds, GP = S.Godpath, CB = S.combat, decide = CB.villagerDecide;
  let s, v, me, id, other;
  const rnd = Math.random;
  const roll = (n, fn) => { let c = 0; Math.random = () => { c++; return n; }; try { fn(); } finally { Math.random = rnd; } return c; };
  function fresh(held, who) {
    G.over = false; G.won = false; G.tbfight = null;
    let z = seed; Math.random = () => (z = (z * 16807) % 2147483647) / 2147483647; // the same village every time
    try { K.newRun(G); } finally { Math.random = rnd; }
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    [id, other] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
    s.day = 60; s.health = 100; s.kcal = 6000; s.inventory = []; s.equipped = {}; s.abilities = []; s.backgroundAbilities = []; s.activeSynergies = []; s.buildaround = {}; s.giftDays = {}; s.pendingEvolution = null; s.stats = Object.assign({}, s.stats, { agi: 5 });
    G.state.systemArrived = true; K.openSlots(G, 6); G.isNight = () => false;
    v.npcSynergies = {}; v.npcGifts = {}; v.npcGiftDays = {}; v.buildaroundNpc = {}; v.npcAbilities = { [id]: [], [other]: [] }; v.health = Object.assign({}, v.health, { [id]: 100, [other]: 100 }); v.pantry = []; G.stockPantry(20000, 'test stock');
    for (const x of [id, other]) { G.npcNeeds(x).hunger = 40; const p = G.vpOf(x); p.items = []; p.equipped = {}; Object.assign(p.personality = p.personality || {}, { temperament: 'bold' }); }
    if (who === 'p') s.abilities = held.map(h => ({ id: h, name: h, level: 1, xp: 0 })); else v.npcAbilities[id] = held.slice();
  }
  const seen = (who, g) => (who === 'p' ? G.abilityLevel(g) : G.npcAbilityLevel(id, g)) + '.' + (who === 'p' ? (s.abilities.find(a => a.id === g) || {}).xp || 0 : ((v.npcGifts[id] || {})[g] || {}).xp || 0);
  const SIX = '1.1 1.2 1.3 1.4 1.5 2.0', people = [['p', 'the bearer'], ['v', 'a villager']];
  // A new fight: the bearer, two villagers, and one beast that outlives it.
  function board(who) {
    s.day++; s.health = 100; s.kcal = 6000; v.health[id] = v.health[other] = 100; v.party = [id, other]; G.npcNeeds(id).hunger = 40; G.npcNeeds(other).hunger = 40;
    v.positions[id] = { mx: 1, my: 1 }; v.positions[other] = { mx: 2, my: 2 }; G.tbfight = null;
    const vt = G.tbVillagerTurn, mt = G.tbMonsterTurn; let m; G.tbVillagerTurn = G.tbMonsterTurn = () => {}; // nobody moves until the board is set
    try { m = K.fight(G, 'hushwolf', { hp: 5000, party: true, px: 0, py: 0, mx: 6, my: 4 }); } finally { G.tbVillagerTurn = vt; G.tbMonsterTurn = mt; }
    const f = G.tbfight;
    for (const x of f.fighters) if (x.kind === 'monster' && x !== m) { x.alive = false; x.hp = 0; }
    m.hp = m.maxHp = 50000; m.statuses = [];
    const p = G.tbFighter('p'), n = f.fighters.find(x => x.villagerId === id), o = f.fighters.find(x => x.villagerId === other), h = who === 'p' ? p : n;
    for (const x of [p, n, o]) { x.hp = x.maxHp = 100; x.varmor = 0; x.fled = false; }
    for (const x of [p, n, o]) { x.mx = 0; x.my = x === p ? 0 : x === n ? 1 : 2; } h.mx = 5; h.my = 4; f.round = 2;
    return { f, p, n, o, h, m, key: h.key };
  }
  const blow = (b, x, n, r) => { const hp = x.hp; roll(r, () => G.tbDamage(x.key, n, 'test', b.m.key)); return x.hp === hp; };
  const fell = (b, x) => { roll(0.99, () => { x.hp = 5; G.tbDamage(x.key, 400, 'test', b.m.key, { bypassArmor: true }); if (x === b.p) G.tbEndCheck(); }); return x.alive && x.hp > 0; };
  // One swing by this fighter at the beast beside them; r is every draw in it.
  function strike(b, x, r) {
    const hp = b.m.hp; x.mx = 5; x.my = 4; b.f.turn = Math.max(0, b.f.order.indexOf(x.key));
    roll(r == null ? 0.5 : r, () => {
      if (x === b.p) { x.acted = false; x.done = false; G.tbPlayerStrike(b.m.key); }
      else { CB.villagerDecide = () => ({ moves: [], action: { type: 'strike', target: b.m.key, targetKey: b.m.key } }); try { G.tbVillagerTurn(x); } finally { CB.villagerDecide = decide; } }
    });
    return hp - b.m.hp;
  }
  const last = a => a[a.length - 1];
  const times = (n, fn) => { const xs = []; for (let i = 0; i < n; i++) xs.push(fn(i)); return xs; };
  const W = { ...G.data.monsters.find(m => m.id === 'hushwolf'), pack: 1 };
  const away = () => { s.day++; G.npcNeeds(id).hunger = 40; return GP.fieldBegin(G, id, v.npcAbilities[id]); };
  const ctx = (r, o) => Object.assign({ vName: 'Them', mName: 'beast', log: [], round: 2, vHp: 50, vHpMax: 100, members: [], RR: () => r }, o);

  // ---- BACK FROM THE BRINK ----
  T.section('Back from the Brink');
  for (const [who, name] of people) {
    const run = (n, hit, was) => { fresh(['ember_heart', 'back_from_the_brink'], who); return times(n, () => { const b = board(who); if (was) (who === 'p' ? s : b.h)._nextStrikes = { mult: was, n: 9, label: 'STOKE' }; const up = fell(b, b.h), hurt = hit ? strike(b, b.h) + strike(b, b.h) : 0; return { up, hurt, at: seen(who, 'back_from_the_brink') }; }); };
    const on = run(6, true), idle = run(8, false), had = run(8, true, 3);
    T.ok(`${name}: a harder strike after coming back teaches it, once a fight; the sixth deepens it`, on.every(x => x.up && x.hurt > 0) && on.map(x => x.at).join(' ') === SIX, JSON.stringify(on));
    T.ok(`control: ${name}, eight times back and no strike landed teach nothing`, idle.every(x => x.up) && last(idle).at === '1.0');
    T.ok(`control: ${name}, strikes that something else had loaded harder teach nothing`, had.every(x => x.up && x.hurt > 0) && last(had).at === '1.0', JSON.stringify(had));
  }
  { const back = g => { GP.fieldCheatDeath(g, ctx(0.5, { vHp: 0 })); return g; }; fresh(['ember_heart', 'back_from_the_brink'], 'v');
    const xs = times(6, () => { const g = back(away()); GP.fieldStrike(g, 20, ctx(0.5)); GP.fieldStrike(g, 20, ctx(0.5)); return seen('v', 'back_from_the_brink'); });
    T.ok('away from Haven: the same, once a fight', xs.join(' ') === SIX, xs.join(' '));
    fresh(['ember_heart', 'back_from_the_brink'], 'v'); times(8, () => { const g = away(); g.nextMult = 3; g.nextN = 9; back(g); GP.fieldStrike(g, 20, ctx(0.5)); });
    T.ok('control: away, strikes already loaded harder teach nothing', seen('v', 'back_from_the_brink') === '1.0', seen('v', 'back_from_the_brink')); }

  // ---- ADRENALINE CONTROL ----
  T.section('Adrenaline Control');
  for (const [who, name] of people) {
    const run = (n, r, armor) => { fresh(['adrenaline_control'], who); return times(n, () => { const b = board(who); const real = G.tbDamage, dealt = []; if (armor) G.tbDamage = function (k, d, ...a) { const n = real.call(this, k, 1, ...a); dealt.push(n); return n; }; let hurt; try { hurt = strike(b, b.h, r); strike(b, b.h, r); } finally { G.tbDamage = real; } return hurt + '/' + seen(who, 'adrenaline_control') + (armor ? ' of ' + dealt.join('+') : ''); }); };
    const on = run(6, 0.5), shell = run(8, 0.5, true);
    T.ok(`${name}: a strike that landed harder teaches it, once a fight; the sixth deepens it`, on.map(x => x.split('/')[1]).join(' ') === SIX, on.join(' '));
    T.ok(`control: ${name}, eight fights of scratches that are scratches either way teach nothing`, shell.every(x => +x.split('/')[0] <= 1) && seen(who, 'adrenaline_control') === '1.0', shell.join(' '));
  }
  { fresh(['adrenaline_control'], 'v'); const xs = times(6, () => { v.health[id] = 100; s.day++; G.fieldFight(id, { ...W, hp: [400, 400] }, null, { rng: () => 0.5 }); return seen('v', 'adrenaline_control'); });
    T.ok('away from Haven: the same, once a fight', xs.join(' ') === SIX, xs.join(' '));
    fresh(['adrenaline_control'], 'v'); times(8, () => GP.fieldStrike(away(), 1, ctx(0.5)));
    T.ok('control: away, a scratch that is a scratch either way teaches nothing', seen('v', 'adrenaline_control') === '1.0'); }

  // ---- ADRENALINE SURGE, PROPHECY ----
  for (const [gift, title, due, luck, set] of [
    ['adrenaline_surge', 'Adrenaline Surge', 0.1, 0.5, () => {}],
    ['prophecy', 'Prophecy', 0.2, 0.9, b => { b.f._foresightUntil = 99; b.n._foresightUntil = 99; }]]) {
    T.section(title);
    for (const [who, name] of people) {
      const run = (n, r, coins, how) => { fresh([gift], who); return times(n, () => { const b = board(who); (how || set)(b); if (coins) (who === 'p' ? s : b.h)._absorb = { hits: 9, cap: 15, label: 'Coin Guard' }; const miss = blow(b, b.h, 10, r); blow(b, b.h, 10, r); return miss + '/' + seen(who, gift); }); };
      const on = run(6, due), hit = run(8, luck), coins = run(8, due, true);
      T.ok(`${name}: a blow that missed because of it teaches it, once a fight; the sixth deepens it`, on.every(x => x.startsWith('true')) && on.map(x => x.split('/')[1]).join(' ') === SIX, on.join(' '));
      T.ok(`control: ${name}, eight blows that landed anyway teach nothing`, hit.every(x => x.startsWith('false')) && last(hit).endsWith('1.0'), hit.join(' '));
      T.ok(`control: ${name}, blows that coins would have taken teach nothing`, coins.every(x => x.startsWith('true')) && last(coins).endsWith('1.0'), coins.join(' '));
      if (gift === 'prophecy') { const blind = run(8, due, false, () => {}); T.ok(`control: ${name}, with no Foresight running it teaches nothing`, blind.every(x => x.startsWith('false')) && last(blind).endsWith('1.0'), blind.join(' ')); }
      else { fresh([gift, 'nowhere_man'], who); times(8, () => { const b = board(who); BA.nowhereMove(G, { id: who === 'p' ? me : id, isPlayer: who === 'p', fighter: b.h }, 6); return blow(b, b.h, 10, 0.05); });
        T.ok(`control: ${name}, blows their footwork had already slipped teach nothing`, seen(who, gift) === '1.0', seen(who, gift)); }
    }
    const field = (n, r, o) => { fresh([gift], 'v'); return times(n, () => { const g = away(); if (gift === 'prophecy') { g.missUntil = 99; g.missP = 0.35; } Object.assign(g, o); const left = GP.fieldIncoming(g, 12, ctx(r)); GP.fieldIncoming(g, 12, ctx(r)); return left + '/' + seen('v', gift); }); };
    const on = field(6, due), coins = field(8, due, { absorb: 9, absorbCap: 15 }), alone = gift === 'prophecy' ? field(8, 0.05) : field(8, luck);
    T.ok('away from Haven: the same, once a fight', on.map(x => x.split('/')[1]).join(' ') === SIX && on[0].startsWith('0/'), on.join(' '));
    T.ok('control: away, blows that coins would have taken teach nothing', last(coins).endsWith('1.0'));
    T.ok(gift === 'prophecy' ? 'control: away, blows Foresight alone would have slipped teach nothing' : 'control: away, blows that landed anyway teach nothing', last(alone).endsWith('1.0'), alone.join(' '));
  }

  // ---- RALLY AURA ----
  T.section('Rally Aura');
  for (const [who, name] of people) {
    const run = (n, tweak, by) => { fresh(['rally_aura'], who); return times(n, () => { const b = board(who), x = by === 'self' ? b.h : b.o; const up = b.o.rallyBuff || 0; if (tweak) tweak(b); const hurt = strike(b, x); return [up, hurt, seen(who, 'rally_aura')].join('/'); }); };
    const on = run(6), shout = run(8, b => { b.o.rallyBuff = 4; }), late = run(8, b => { b.o.rallyBuff = 1; b.o._aura.n = 1; }), self = run(8, null, 'self');
    T.ok(`${name}: an ally's strike that its courage made harder teaches it, once a fight; the sixth deepens it`, on.every(x => +x.split('/')[1] > 0) && on.map(x => x.split('/')[2]).join(' ') === SIX, on.join(' '));
    T.ok(`control: ${name}, courage that came from a War Cry teaches nothing`, last(shout).endsWith('1.0'), shout.join(' '));
    T.ok(`control: ${name}, strikes after it has worn off teach nothing`, last(late).endsWith('1.0'), late.join(' '));
    T.ok(`control: ${name}, their own strikes teach nothing`, self.every(x => +x.split('/')[1] > 0) && last(self).endsWith('1.0'), self.join(' '));
  }
  { const run = (n, hp, foe, held) => { fresh(held || ['rally_aura'], 'v'); return times(n, () => { s.day++; v.health[id] = hp; const r = G.fieldFight(id, { ...W, ...foe }, null, { rng: () => 0.5 }); return { how: r.outcome, rounds: r.rounds, at: seen('v', 'rally_aura') }; }); };
    // The same fight, walked into a little more hurt each time, until one
    // where their nerve is what keeps them standing.
    const even = { hp: [70, 70] }; let h = 100; while (h > 30 && run(1, h, even)[0].at === '1.0') h--;
    const on = run(6, h, even), bare = run(1, h, even, [])[0], easy = run(8, 100, { hp: [4, 4] });
    T.ok('away from Haven: still standing where they would have run teaches it, once a fight', on.map(x => x.at).join(' ') === SIX, h + ' ' + JSON.stringify(on));
    T.ok('and without it that same fight ends sooner, with them running', bare.how === 'vFlee' && bare.rounds < on[0].rounds, JSON.stringify([bare, on[0]]));
    T.ok('control: away, eight fights nobody would have run from teach nothing', last(easy).at === '1.0', JSON.stringify(easy)); }

  // ---- BEAST CALM ----
  T.section('Beast Calm');
  const deer = G.data.animals.find(a => a.behavior === 'wary'), grass = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
  // Walk up on one animal until something happens, then strike.
  function hunt(steps, before) {
    G.map.px = 5; G.map.py = 4; G.genDetail(5, 4); const t = G.playerTile(); Object.assign(t, { type: 'grove', detail: grass() });
    s.mx = 0; s.my = 4; s.equipped = {}; const a = s.animal = { id: deer.id, mx: 4, my: 4, aware: 0, hunger: 10, stamina: 3, pstate: 'graze', edgeTurns: 0 };
    const react = G.encStrikeReact, method = G.encHuntWeapon; G.encStrikeReact = () => false; G.encHuntWeapon = () => ({ name: 'bow', range: 8 }); const wind = G.encWindRate; G.encWindRate = () => 1;
    const log = [];
    try { roll(0.99, () => { for (let i = 0; i < steps && s.animal && a.pstate !== 'bolt'; i++) { s.mx = Math.min(3, s.mx + 1); G.animalTurn(); log.push(a.aware.toFixed(2)); } if (before) before(a); if (s.animal && a.pstate !== 'bolt') { log.push('struck'); G.huntAnimal(); } }); }
    finally { G.encStrikeReact = react; G.encHuntWeapon = method; G.encWindRate = wind; }
    return { ran: a.pstate === 'bolt' && !log.includes('struck'), log: log.join(',') };
  }
  { fresh(['beast_calm'], 'p'); const own = s.abilities; s.abilities = []; let n = 0; for (n = 1; n < 12; n++) { s.day++; if (hunt(n).ran) break; } // the step it bolts on, without the gift
    s.abilities = own; const xs = times(6, i => { s.day++; const r = hunt(n); if (i === 0) hunt(n); return [r.ran, r.log, seen('p', 'beast_calm')].join('/'); });
    T.ok('the bearer: striking an animal that would have been gone teaches it, once a day; the sixth day deepens it', n < 12 && xs.every(x => x.startsWith('false')) && xs.map(x => x.split('/')[2]).join(' ') === SIX, n + ' ' + xs.join(' '));
    fresh(['beast_calm'], 'p'); times(8, () => { s.day++; hunt(1); });
    T.ok('control: eight strikes at an animal that had not minded them yet teach nothing', seen('p', 'beast_calm') === '1.0');
    fresh(['beast_calm'], 'p'); times(8, () => { s.day++; hunt(n, a => { s.animal = null; }); });
    T.ok('control: eight approaches with no strike at the end teach nothing', seen('p', 'beast_calm') === '1.0');
    fresh(['beast_calm'], 'p'); times(8, () => { s.day++; hunt(n, a => { a.aware = Math.max(0, a.aware - 0.25); }); });
    T.ok('control: what the animal has forgotten since is forgotten here too', seen('p', 'beast_calm') === '1.0', seen('p', 'beast_calm')); }
  { const meet = (n, watch, held) => { fresh(held || ['beast_calm'], 'v'); return times(n, () => { s.day++; v.health[id] = 100; G.agencyOf(id).wary = { [id]: watch }; const r = G.fieldFight(id, W, null, { awareness: true, rng: () => 0.5 }); return [r.outcome, seen('v', 'beast_calm')].join('/'); }); };
    // How watchful they must be to see this beast first, with the gift and without.
    const need = held => { for (let w = 0; w <= 1.001; w += 0.01) if (meet(1, w, held)[0].startsWith('evade')) return w; return 9; };
    const bare = need([]), calm = need(['beast_calm']), on = meet(6, (bare + calm) / 2), sure = meet(8, bare + 0.05);
    T.ok('a villager away from Haven: a beast seen first because of it teaches it; the sixth day deepens it', calm < bare && on.every(x => x.startsWith('evade')) && on.map(x => x.split('/')[1]).join(' ') === SIX, JSON.stringify({ bare, calm, on }));
    T.ok('control: eight they would have seen first anyway teach nothing', sure.every(x => x.startsWith('evade')) && last(sure).endsWith('1.0'), sure.join(' ')); }

  // ---- NIGHT EYES (the bearer's; a villager's does nothing yet) ----
  T.section('Night Eyes');
  { const go = (held, night, at) => { fresh(held, 'p'); G.isNight = () => night; let nth = 0;
      return times(at.length, i => { s.day++; s.inventory = []; s.equipped = {}; s.mx = 4; s.my = 4; s.animal = { id: deer.id, mx: 4, my: 4, aware: 0, hunger: 10, stamina: 3, pstate: 'graze', edgeTurns: 0 };
        const R = Math.random, pr = G.encStrikeReact, lr = G.luckRoll, xb = G.encHuntXPBonus; let chance = null, n = 0; G.encHuntXPBonus = () => 0; G.encStrikeReact = () => false; const hw = G.encHuntWeapon; G.encHuntWeapon = () => ({ name: 'bow', range: 8 });
        G.luckRoll = function (k, c) { if (k === 'hunt') { chance = c; nth = n; } return lr ? lr.apply(this, arguments) : undefined; }; Math.random = () => (++n === nth ? at[i] : 0.999);
        // Since 2026-12-26 a hard shot lands by the per-species tally, not a roll (test-hunt-read): a tally of
        // 1 - at stands in for the old roll at 'at' (it lands exactly when its odds reach at).
        G.state.causeTally = G.state.causeTally || {}; (G.state.causeTally.hunt = G.state.causeTally.hunt || {})[deer.id] = Math.max(0, 1 - at[i]);
        try { G.huntAnimal(); } finally { Math.random = R; G.encStrikeReact = pr; G.luckRoll = lr; G.encHuntXPBonus = xb; G.encHuntWeapon = hw; }
        return { chance, got: !s.animal, at: seen('p', 'night_eyes') }; }); };
    const dark = go([], true, [0.999, 0.999])[1].chance, eyes = go(['night_eyes'], true, [0.999, 0.999])[1].chance, mid = (dark + eyes) / 2;
    const on = go(['night_eyes'], true, [0.999, mid, mid, mid, mid, mid, mid]).slice(1), any = go(['night_eyes'], true, [0.999, ...Array(8).fill(dark * 0.9)]).slice(1), day = go(['night_eyes'], false, [0.999, ...Array(8).fill(dark * 0.9)]).slice(1);
    T.ok('the bearer: a catch in the dark that it made teaches it; the sixth deepens it', eyes > dark && on.every(x => x.got) && on.map(x => x.at).join(' ') === SIX, JSON.stringify({ dark, eyes, on }));
    T.ok('control: eight catches they would have had anyway teach nothing', any.every(x => x.got) && last(any).at === '1.0', JSON.stringify(any));
    T.ok('control: eight catches by daylight teach nothing', last(day).at === '1.0'); }
  { const cover = G.placeCover, safe = G.isSafeTile, at = G.monsterAt, wm = G.worldMonsters, det = G.modTarget, tick = G.worldTick;
    const walk = (night, n, sharp) => { fresh(['night_eyes'], 'p'); G.isNight = () => night; G.map.px = 5; G.map.py = 4; const m = { id: 'hushwolf', tx: 6, ty: 4, stance: 'hungry' };
      G.worldMonsters = () => [m]; G.isSafeTile = () => false; G.worldTick = () => {}; G.monsterAt = () => null; G.placeCover = () => -20; if (sharp) G.modTarget = function (t, b, c) { return t === 'monster.detect_chance' ? 1 : det.call(this, t, b, c); };
      try { return times(n, () => { s.day++; m.tx = 6; m.ty = 4; m.id = sharp ? 'hushwolf' : m.id; const c = G.monsterComing(); G.checkEncounter(); return [!!(c && c.seen), seen('p', 'night_eyes')].join('/'); }); }
      finally { G.placeCover = cover; G.isSafeTile = safe; G.monsterAt = at; G.worldMonsters = wm; G.modTarget = det; G.worldTick = tick; } };
    const on = walk(true, 6), sharp = walk(true, 8, true), day = walk(false, 8);
    T.ok('the bearer: something in the dark given room because of it teaches it', on.every(x => x.startsWith('true')) && on.map(x => x.split('/')[1]).join(' ') === SIX, on.join(' '));
    T.ok('control: what they would have seen anyway teaches nothing', sharp.every(x => x.startsWith('true')) && last(sharp).endsWith('1.0'), sharp.join(' '));
    T.ok('control: by daylight it teaches nothing', last(day).endsWith('1.0'), day.join(' ')); }

  // ---- THE COMPARISON ----
  T.section('Reading the same sum without the gift');
  { fresh(['beast_calm', 'adrenaline_control', 'adrenaline_surge'], 'p'); v.npcAbilities[id] = ['beast_calm', 'rally_aura', 'adrenaline_control', 'adrenaline_surge']; const g = away(), a = { id: deer.id, aware: 0.5, pstate: 'wary', hunger: 80, calm: { spared: 0.1, at: 0.5, gone: false } };
    const was = JSON.stringify([G.state, g, a]); const draws = roll(0.5, () => { G.withoutGift('player', 'adrenaline_control', 'combat.strike_damage', 1); G.withoutGift('player', 'beast_calm', 'animal.notice_mult', 1); GP.fieldEvade(g, 0.4, true); GP.fieldSeenFirst(g, 0.9, 0.5); GP.fieldHeld(g, 0.9, 0.5); G.encWouldBolt(a, 'wary', 0.8, 1, 0); G.encCalmTaught(a); });
    T.ok('it changes nothing in the game and draws nothing', draws === 0 && JSON.stringify([G.state, g, a]) === was, draws);
    T.ok('it is the sum with that gift left out', G.withoutGift('player', 'adrenaline_control', 'combat.strike_damage', 1) === 1 && G.modTarget('combat.strike_damage', 1) === 1.3 && GP.fieldEvade(g, 0.4, true) === 0.4 && GP.fieldEvade(g, 0.4) > 0.4); }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
