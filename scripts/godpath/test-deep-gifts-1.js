#!/usr/bin/env node
// What seven gifts promise deep down (2026-12-25): Trophy Room, Retribution,
// Cheese Wheel, Turncoat, Freeze Tag, Mourner's Bond, Nowhere Man. Their cards
// wrote a depth 2 and a depth 3 that nothing in the game read. Each is proven
// through a real cast or blow, for the bearer and for a villager, with the
// shallower depth as its control. Away fights too, where the gift works there.
// Usage: node scripts/godpath/test-deep-gifts-1.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('deep-gifts-1');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;

(async () => {
  const G = await K.load({ seed });
  const S = globalThis.Scattering, BA = S.buildarounds, GP = S.Godpath;
  let s, v, me, id, other;
  function fresh(held, level, who) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    [id, other] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18).slice(0, 2);
    s.day = 85; s.health = 100; s.kcal = 3000; s.abilities = []; s.backgroundAbilities = []; s.equipped = {}; s.activeSynergies = []; s.godhood = { recognized: {}, active: [] };
    s.buildaround = {}; s.trauma = 0; (G.state.codex || {}).skills = {};
    G.state.systemArrived = true;
    v.roster = [me, id, other]; v.party = [id]; v.followers = []; v.health = { [id]: 100, [other]: 100 }; v.npcGodhood = {}; v.npcSynergies = {}; v.npcGifts = {}; v.npcSkills = {};
    v.buildaroundNpc = {}; v.npcCheeseDay = {}; v.beastFeuds = {}; G.state.villageSlain = {};
    v.npcAbilities = { [id]: [], [other]: [] };
    v.pantry = [{ name: 'Prepared stores', units: 200, kcalEach: 500, safe: true, spoilDay: 9999 }];
    for (const x of [id, other]) { G.npcNeeds(x).hunger = 40; const p = G.vpOf(x); p.items = []; p.equipped = {}; p.backgroundAbilities = []; }
    if (who === 'p') s.abilities = held.map(h => ({ id: h, name: h, level, xp: 0 }));
    else { v.npcAbilities[id] = held.slice(); v.npcGifts[id] = {}; for (const h of held) v.npcGifts[id][h] = { level, xp: 0 }; }
  }
  // Two beasts beside the holder: a big one and a small one.
  function board(who, kind) {
    G.tbfight = null;
    let m; for (let i = 0; i < 5 && !(G.tbfight && !G.tbfight.over); i++) m = K.fight(G, kind || 'hushwolf', { party: true, px: 0, py: 0, mx: 6, my: 4 }); // an opening can end a fight on some seeds
    const f = G.tbfight, p = G.tbFighter('p'), n = f.fighters.find(x => x.villagerId === id);
    const mons = f.fighters.filter(x => x.kind === 'monster');
    let m2 = mons.find(x => x !== m);
    if (!m2) { m2 = Object.assign({}, m, { key: 'm_second', statuses: [] }); f.fighters.push(m2); f.order.push(m2.key); }
    for (const x of mons) if (x !== m && x !== m2) { x.alive = false; x.hp = 0; }
    const h = who === 'p' ? p : n, far = who === 'p' ? n : p;
    h.mx = 5; h.my = 4; far.mx = 0; far.my = 0; m.mx = 6; m.my = 4; m2.mx = 5; m2.my = 5;
    m.hp = m.maxHp = 5000; m2.hp = m2.maxHp = 4000;
    for (const x of [m, m2]) { x.stunned = 0; x.telegraph = null; x.hesitate = 0; x._frozen = 0; x.statuses = []; x.elderCalm = false; x.wolfLead = false; }
    for (const x of [p, n]) { x.hp = x.maxHp = 100; x.varmor = 0; }
    f.round = 2; f.buildaround = {}; f._feudMet = false; f._gpVUses = {}; s.buildaround = {}; v.buildaroundNpc = {}; v.npcCheeseDay = {}; G.npcNeeds(id).hunger = 40; // whoever moved first in the opening has not moved here
    return { f, p, n, h, m, m2 };
  }
  const heard = fn => { const c = K.captureSays(G); try { fn(); } finally { c.restore(); } return c.join('\n'); };
  const windup = m => { m.telegraph = { kind: 'squares', cells: [], dmg: [1, 2], attackName: 'x', pattern: {}, turnsLeft: 2 }; };
  const cast = (who, b, ab, act, target) => who === 'p' ? G.useAbility(ab, act, target) : G.tbVillagerAbility(b.n);
  const people = [['p', 'the bearer'], ['v', 'a villager']];
  const wolf = (over) => ({ ...G.data.monsters.find(m => m.id === 'hushwolf'), hp: [400, 400], pack: 1, ...over });

  // ---- CHEESE WHEEL ----
  for (const [who, name] of people) {
    const out = {};
    for (const lv of [1, 2, 3]) {
      fresh(['cheese_wheel'], lv, who); const b = board(who); windup(b.m);
      const said = heard(() => cast(who, b, 'cheese_wheel', 'hurl', b.m.key));
      out[lv] = { a: 5000 - b.m.hp, b: 4000 - b.m2.hp, stun: [b.m.stunned || 0, b.m2.stunned || 0], tel: !!b.m.telegraph, said };
    }
    T.ok(`Cheese Wheel, ${name}: the control, a wheel that only hits`, out[1].a > 0 && out[1].b === 0 && out[1].stun.join() === '0,0' && out[1].tel, JSON.stringify(out[1]));
    T.ok(`Cheese Wheel, ${name}, deep: what it hits loses a turn and its wind-up`, out[2].a > 0 && out[2].b === 0 && out[2].stun.join() === '1,0' && !out[2].tel && /ageing/.test(out[2].said), JSON.stringify(out[2]));
    T.ok(`Cheese Wheel, ${name}, deepest: two wheels, the second at the next loudest`, out[3].a > 0 && out[3].b > 0 && out[3].stun.join() === '1,1' && /two of them/.test(out[3].said), JSON.stringify(out[3]));
  }
  fresh(['cheese_wheel'], 2, 'p'); { const b = board('p'); G.useAbility('cheese_wheel', 'hurl', b.m.key); const t = heard(() => G.tbMonsterTurn(b.m)); T.ok('a beast stunned by the smell is not said to be hearing a scream', /gagging on the smell/.test(t) && !/scream/.test(t), t); }
  fresh(['cheese_wheel'], 3, 'p'); { const b = board('p'); b.m2.alive = false; b.m2.hp = 0; G.useAbility('cheese_wheel', 'hurl', b.m.key); const d = 5000 - b.m.hp; T.ok('one beast left takes both wheels', d >= 50, d); }

  // ---- TURNCOAT ----
  for (const [who, name] of people) {
    const out = {};
    for (const lv of [1, 2, 3]) {
      fresh(['turncoat'], lv, who); const b = board(who);
      cast(who, b, 'turncoat', 'persuade', b.m.key); out[lv] = b.m._turncoatRounds;
      const said = heard(() => GP.feudKept(G, b.f));
      out['kept' + lv] = Object.keys(v.beastFeuds).join(); out['said' + lv] = said;
    }
    T.ok(`Turncoat, ${name}: two rounds, three once it is deep`, out[1] === 2 && out[2] === 3 && out[3] === 3, JSON.stringify(out));
    T.ok(`Turncoat, ${name}: only the deepest quarrel outlasts the fight`, !out.kept1 && !out.kept2 && out.kept3 === 'hushwolf|hushwolf' && /snapping at each other/.test(out.said3), JSON.stringify(out));
  }
  { // through the real end of a fight, then the next one
    fresh(['turncoat'], 3, 'p'); let b = board('p'); G.useAbility('turncoat', 'persuade', b.m.key); G.tbEnd('fled');
    T.ok('the fight ending keeps it', v.beastFeuds['hushwolf|hushwolf'] === s.day, JSON.stringify(v.beastFeuds));
    v.beastFeuds = JSON.parse(JSON.stringify(v.beastFeuds)); // it is plain state: a save carries it
    let book = v.beastFeuds; const meet = () => { v.beastFeuds = {}; const x = board('p'); v.beastFeuds = book; return x; }; // the opening turns are not the ones on trial
    b = meet(); const hp = b.m2.hp, me0 = b.p.hp;
    const said = heard(() => G.tbTakeTurn(b.m));
    T.ok('next time they start with each other', b.m2.hp < hp && b.p.hp === me0 && /they remember it/.test(said), said);
    T.ok('and then it is settled', !Object.keys(v.beastFeuds).length && b.m2._turncoatRounds === 1);
    b = board('p'); G.tbTakeTurn(b.m); T.ok('control: a third meeting is an ordinary one', !b.m2._turncoatRounds && b.m2.hp === 4000);
    book = { 'hushwolf|hushwolf': 1 }; b = meet(); b.m2.alive = false; b.m2.hp = 0; G.tbTakeTurn(b.m);
    T.ok('control: one of them alone keeps waiting for the other', v.beastFeuds['hushwolf|hushwolf'] === 1);
    fresh(['turncoat'], 3, 'p'); b = board('p'); G.useAbility('turncoat', 'persuade', b.m.key); b.m2.alive = false; b.m2.hp = 0; G.tbEnd('fled');
    T.ok('control: a quarrel with a dead one is over', !Object.keys(v.beastFeuds).length);
  }

  // ---- FREEZE TAG ----
  for (const [who, name] of people) {
    const out = {};
    for (const lv of [1, 2, 3]) {
      fresh(['freeze_tag'], lv, who); const b = board(who); b.n.hp = 55; windup(b.m); windup(b.m2);
      const said = heard(() => cast(who, b, 'freeze_tag', 'tag', b.m.key));
      const got = [b.m, b.m2].map(m => (m._frozen || 0) + (m.telegraph ? 'w' : '-')); out[lv] = got.join() + ' ' + said;
    }
    T.ok(`Freeze Tag, ${name}: the control, one rooted and still winding up`, /^(2w,0w|0w,2w) /.test(out[1]), out[1]);
    T.ok(`Freeze Tag, ${name}, deep: the one tagged loses its wind-up`, /^(2-,0w|0w,2-) /.test(out[2]) && /lost the thread/.test(out[2]), out[2]);
    T.ok(`Freeze Tag, ${name}, deepest: everything in reach`, /^2-,2- /.test(out[3]) && /hide to hide/.test(out[3]), out[3]);
  }
  for (const lv of [1, 2]) { // it may not begin one on its next turn either
    fresh(['freeze_tag'], lv, 'p'); const b = board('p', 'moderator'); G.useAbility('freeze_tag', 'tag', b.m.key);
    const turn = G.tbMonsterTurn; let began = 0; G.tbMonsterTurn = function (m) { windup(m); began++; };
    try { G.tbTakeTurn(b.m); const first = !!b.m.telegraph; G.tbTakeTurn(b.m); T.ok(lv === 1 ? 'control: shallow, it winds up on its next turn' : 'deep, nothing it begins on its next turn comes, and the turn after it can', began === 2 && first === (lv === 1) && !!b.m.telegraph, JSON.stringify([began, first])); }
    finally { G.tbMonsterTurn = turn; }
  }
  fresh(['freeze_tag'], 2, 'p'); { const b = board('p'); b.m.mdef = { ...b.m.mdef, uninterruptible: true }; windup(b.m); G.useAbility('freeze_tag', 'tag', b.m.key); T.ok('a beast nothing interrupts is not interrupted', !!b.m.telegraph && b.m._frozen === 2); }

  // ---- NOWHERE MAN ----
  for (const [who, name] of people) {
    const dodge = [1, 2, 3].map(lv => { fresh(['nowhere_man'], lv, who); const b = board(who); const L = { id: who === 'p' ? me : id, isPlayer: who === 'p', fighter: b.h };
      BA.nowhereMove(G, L, 1); const one = BA.nowhereDodge(G, L); BA.nowhereMove(G, L, 40); return [one, BA.nowhereDodge(G, L)].map(x => +x.toFixed(3)).join('/'); });
    T.ok(`Nowhere Man, ${name}: 5% then 7% a tile; the cap opens at the bottom`, dodge.join(' ') === '0.05/0.2 0.07/0.2 0.07/0.3', dodge.join(' ')); // alone on its path a build-around works at half
  }
  { fresh(['nowhere_man'], 2, 'v'); const b = board('v'), L = { id, isPlayer: false, fighter: b.n }, rnd = Math.random;
    BA.nowhereMove(G, L, 10);
    try {
      Math.random = () => 0.1; const hp = b.n.hp; const said = heard(() => G.tbDamage(b.n.key, 20, 'test', b.m.key));
      T.ok('a villager who has kept moving is missed', b.n.hp === hp && /never quite there/.test(said), said);
      Math.random = () => 0.9; G.tbDamage(b.n.key, 20, 'test', b.m.key);
      T.ok('and one blow that lands ends the streak', b.n.hp < hp && BA.nowhereDodge(G, L) === 0);
      Math.random = () => 0.1; const hp2 = b.n.hp; G.tbDamage(b.n.key, 20, 'test', b.m.key);
      T.ok('control: standing still, the same roll does not save them', b.n.hp < hp2);
    } finally { Math.random = rnd; }
    fresh(['nowhere_man'], 1, 'v'); const c = board('v'); c.m.mx = 5; c.m.my = 1; c.m2.alive = false; c.m2.hp = 0; c.m.hp = c.m.maxHp = 20; c.n.mx = 1; c.n.my = 1; const C = S.combat, decide = C.villagerDecide; let turn;
    C.villagerDecide = () => ({ moves: [[2, 1], [3, 1]], action: { type: 'wait' } }); // whatever their temper, they walk two squares
    try { turn = heard(() => G.tbVillagerTurn(c.n)); } finally { C.villagerDecide = decide; }
    const moved = Math.abs(c.n.mx - 1) + Math.abs(c.n.my - 1) > 0; T.ok('their own steps on the board are what counts', moved && BA.nowhereDodge(G, { id, isPlayer: false, fighter: c.n }) > 0, JSON.stringify([c.n.mx, c.n.my, c.m.mx, c.m.my, c.n.fled, turn]));
  }

  // ---- TROPHY ROOM ----
  for (const [who, name] of people) {
    const got = [1, 2, 3].map(lv => { fresh(['trophy_room'], lv, who); const b = board(who); const L = { id: who === 'p' ? me : id, isPlayer: who === 'p', fighter: b.h };
      for (const k of ['a_thing', 'hushwolf']) { if (who === 'p') { G.state.villageSlain[k] = k === 'hushwolf' ? 2 : 3; } else BA.trophyKill(G, L, { monsterId: k }); }
      if (who === 'p') { for (let i = 0; i < 2; i++) { const t = BA.trophyPick(G); if (t) BA.mark(G, t); } }
      const x = k => +BA.trophyMult(G, { monsterId: k }, L).toFixed(4); return [x('hushwolf'), x('a_thing')].sort().join('/'); });
    T.ok(`Trophy Room, ${name}: a harder edge once deep, and room for two at the bottom`, got.join(' ') === '1/1.25 1/1.375 1.375/1.375', got.join(' '));
  }
  { fresh(['trophy_room'], 3, 'p'); G.state.villageSlain = { hushwolf: 3, moderator: 2, speedbump: 1 };
    const press = () => G.useAbility('trophy_room', 'mark'); press(); press(); const st = s.buildaround;
    T.ok('two presses hang the two most killed', [st.trophyMark, st.trophyMark2].sort().join() === 'hushwolf,moderator', JSON.stringify(st));
    const k0 = s.kcal, t0 = s.minutes; const r = press();
    T.ok('a third finds the wall full and costs nothing', !r && s.kcal === k0 && [st.trophyMark, st.trophyMark2].sort().join() === 'hushwolf,moderator');
    BA.dayTick(G); T.ok('both come down at dawn', !st.trophyMark && !st.trophyMark2); }

  // ---- RETRIBUTION ----
  for (const [who, name] of people) {
    const kept = [1, 2].map(lv => { fresh(['retribution'], lv, who); const b = board(who), L = { id: who === 'p' ? me : id, isPlayer: who === 'p', fighter: b.h };
      const st = () => ((who === 'p' ? s.buildaround : (v.buildaroundNpc || {})[id]) || {}).retribution || 0;
      BA.retributionStore(G, L, 12); const armour = st(); const hp = b.h.hp; G.tbDamage(b.h.key, 40, 'test', b.m.key, { undodgeable: true }); return [armour, hp - b.h.hp, st() - armour].join('/'); });
    T.ok(`Retribution, ${name}: keeps all the armour held, and half of what got through, three quarters once deep`, kept.join(' ') === '12/40/20 12/40/30', kept.join(' '));
    const go = [1, 3].map(lv => { fresh(['retribution'], lv, who); const b = board(who); const st = who === 'p' ? s.buildaround : (v.buildaroundNpc[id] = {}); st.retribution = 40; b.m2.mx = 6; b.m2.my = 5;
      const said = heard(() => cast(who, b, 'retribution', 'unleash')); return { dealt: 5000 - b.m.hp, diagonal: 4000 - b.m2.hp, self: 100 - b.h.hp, left: st.retribution, hes: [b.m.hesitate || 0, b.m2.hesitate || 0].join(), said }; });
    T.ok(`Retribution, ${name}: everything adjacent, and a quarter stays`, go[0].dealt >= 40 && go[0].diagonal >= 40 && go[0].self === 10 && go[0].left === 0 && go[0].hes === '0,0', JSON.stringify(go[0]));
    T.ok(`Retribution, ${name}, deepest: what it hits is left staggering`, go[1].hes === '1,1' && /which way is up/.test(go[1].said), JSON.stringify(go[1]));
  }
  { fresh(['retribution'], 1, 'v'); const b = board('v'); v.buildaroundNpc[id] = { retribution: 80 }; b.n.hp = 20;
    T.ok('a villager their own quarter would drop does not let it go', BA.retributionWise(G, id, 20) === null && (G.tbVillagerAbility(b.n), b.n.hp === 20 && v.buildaroundNpc[id].retribution === 80));
    b.n.hp = 21; G.tbVillagerAbility(b.n); T.ok('control: one more point of health and they do', b.n.hp === 1 && v.buildaroundNpc[id].retribution === 0, JSON.stringify([b.n.hp, v.buildaroundNpc[id]])); }

  // ---- MOURNER'S BOND ----
  { const drawing = G.data.items.find(i => i.class === 'sentimental');
    const got = {};
    for (const [who] of people) for (const lv of [0, 1, 2, 3]) {
      fresh(lv ? ['mourners_bond'] : [], lv, who);
      if (who === 'p') { const it = { itemId: drawing.id, id: drawing.id, name: drawing.name, bonded: true, bond: 0 }; s.inventory = []; s.equipped = { acc1: it };
        G.keepsakeGrow(it, 1, 'day'); const day = it.bond; it.bond = 0; board('p'); for (const m of G.tbfight.fighters) if (m.kind === 'monster') { m.hp = 0; m.alive = false; }
        const said = heard(() => G.tbEnd('won')); got[who + lv] = [day, it.bond]; got['said' + lv] = said; }
      else { const p = G.getPerson(id); p.equipped = { acc1: { itemId: drawing.id, id: drawing.id, name: drawing.name } }; p.ksBond = {}; p.ksDeedDay = { [drawing.id]: s.day };
        G.keepsakeGrowVillager(id, drawing.id, 1, 'day'); const day = p.ksBond[drawing.id] || 0; p.ksBond = {}; G.creditDeed(id, 'fight_won'); got[who + lv] = [day, p.ksBond[drawing.id] || 0]; }
    }
    T.ok('Mourner\'s Bond, the bearer: story moments 3 then 5, growth doubled then tripled', JSON.stringify([got.p0, got.p1, got.p2, got.p3]) === '[[1,3],[2,6],[2,10],[3,15]]', JSON.stringify([got.p0, got.p1, got.p2, got.p3]));
    T.ok('a villager who holds it, by the same rule; one who does not is as before', JSON.stringify([got.v0, got.v1, got.v2, got.v3]) === '[[1,0],[2,6],[2,10],[3,15]]', JSON.stringify([got.v0, got.v1, got.v2, got.v3]));
    T.ok('it is felt when it is deep, and not before', !/let go of the|warm before/.test(got.said1) && /let go of the/.test(got.said2) && /warm before you touch it/.test(got.said3), got.said3); }

  // ---- AWAY, WITHOUT A BOARD ----
  const away = (ab, lv, kind, health) => { fresh([ab], lv, 'v'); if (health) v.health[id] = health; const rec = G.fieldFight(id, wolf(kind), null, { rng: () => 0.5 }); return { rec, log: rec.log.join('\n') }; };
  { const a = away('cheese_wheel', 1), b = away('cheese_wheel', 3);
    T.ok('away, Cheese Wheel: the second wheel and the smell', !/two of them|gags/.test(a.log) && /two of them/.test(b.log) && /gags on the smell/.test(b.log), b.log.slice(0, 500)); }
  { const pack = { pack: 2 }, talk = lv => { fresh(['turncoat'], lv, 'v'); const g = GP.fieldBegin(G, id, ['turncoat']); g.beast = 'hushwolf';
      const members = [{ hp: 300, maxHp: 300 }, { hp: 300, maxHp: 300 }], out = GP.fieldAct(g, { round: 1, vHp: 100, vHpMax: 100, lead: members[0], members, log: [], lroll: a => a[0], taken: 0 });
      GP.fieldEnd(g, { vTaken: 0, outcome: 'vFlee' }, members); return out.abStun + ' ' + Object.keys(v.beastFeuds).join(); };
    const got = [1, 2, 3].map(talk);
    T.ok('away, Turncoat: a round longer once deep, and the quarrel kept at the bottom', got.join(', ') === '2 , 3 , 3 hushwolf|hushwolf', got.join(', '));
    fresh(['turncoat'], 3, 'v'); G.npcNeeds(id).hunger = 0; const w = G.fieldFight(id, wolf(pack), null, { rng: () => 0.5 });
    T.ok('...and through a whole fight', /Turncoat/.test(w.log.join('\n')) && (w.outcome === 'vKill' || v.beastFeuds['hushwolf|hushwolf'] === s.day), w.outcome);
    fresh([], 1, 'v'); v.beastFeuds = { 'hushwolf|hushwolf': 1 }; const r = G.fieldFight(id, wolf(pack), null, { rng: () => 0.5 });
    T.ok('away, anybody from Haven walks in on the old quarrel', /they remember it/.test(r.log.join('\n')) && !Object.keys(v.beastFeuds).length, r.log.slice(0, 4).join('\n')); }
  { const run = lv => { fresh(['trophy_room'], lv, 'v'); v.buildaroundNpc = { [id]: lv ? { trophyMark: 'hushwolf' } : {} }; if (!lv) v.npcGifts = {}; return G.fieldFight(id, wolf(), null, { rng: () => 0.5 }).mDealt; };
    const plain = run(0), one = run(1); T.ok('away, a marked kind is hit harder', plain < one, JSON.stringify([plain, one]));
    const blow = [1, 2].map(lv => { fresh(['trophy_room'], lv, 'v'); v.buildaroundNpc = { [id]: { trophyMark: 'hushwolf' } }; const g = GP.fieldBegin(G, id, ['trophy_room']); g.beast = 'hushwolf'; return GP.fieldStrike(g, 100, { round: 2, members: [], log: [] }); });
    T.ok('away, harder again once deep', blow.join() === '125,138', blow.join());
    fresh(['trophy_room'], 1, 'v'); const r = G.fieldFight(id, wolf({ hp: [1, 1] }), null, { rng: () => 0.5 }); T.ok('away, a kill goes on the wall', r.outcome !== 'vKill' || v.buildaroundNpc[id].trophyMark === 'hushwolf', r.outcome); if (r.outcome !== 'vKill') T.ok('fixture: a kill, away', false, r.log.join('\n').slice(0, 400)); }
  { const run = lv => { fresh(['retribution'], lv, 'v'); v.buildaroundNpc = { [id]: { retribution: 60 } }; const r = G.fieldFight(id, wolf(), null, { rng: () => 0.5 }); return { r, log: r.log.join('\n'), line: r.log.find(l => /Retribution/.test(l)) }; };
    const a = run(1), b = run(3); T.ok('away, Retribution: the quarter stays with them, and is in the wound they bring home', /stays with them/.test(a.line || '') && a.r.vTaken === 100 - a.r.vHpLeft, JSON.stringify([a.line, a.r.vTaken, a.r.vHpLeft]));
    const wise = BA.retributionWise; BA.retributionWise = function () { const h = wise.apply(this, arguments); return h && Object.assign({}, h, { self: 0 }); };
    const free = run(1); BA.retributionWise = wise; const quarter = Number((/and (\d+) stays with them/.exec(a.line || '') || [])[1]);
    T.ok('away, the same fight with the quarter forgiven brings home that much less', quarter > 0 && a.r.vTaken - free.r.vTaken === quarter && free.r.vHpLeft - a.r.vHpLeft === quarter, JSON.stringify([quarter, a.r.vTaken, free.r.vTaken, a.r.vHpLeft, free.r.vHpLeft]));
    const first = n => { fresh(['retribution'], 1, 'v'); v.buildaroundNpc = { [id]: { retribution: n } }; const r = G.fieldFight(id, wolf({ hp: [900, 900] }), null, { rng: () => 0.5 }); return (/^R(\d+): the System returns/m.exec(r.log.join('\n')) || [])[1]; };
    const small = first(12), worth = first(30); T.ok('away, twelve held is not worth the turn yet; thirty is', worth === '1' && small !== '1', JSON.stringify([small, worth]));
    T.ok('away, deepest, it is left rocking', !/rocking/.test(a.line || '') && /rocking/.test(b.line || ''), b.line);
    fresh(['retribution'], 1, 'v'); const c = G.fieldFight(id, wolf({ hp: [900, 900] }), null, { rng: () => 0.5 }), st = (v.buildaroundNpc[id] || {}).retribution || 0, let1 = c.log.find(l => /Retribution/.test(l));
    T.ok('away, what hurt them is kept, after the fight too', c.vTaken > 0 && (!!let1 || Math.abs(st - c.vTaken / 2) <= c.rounds), JSON.stringify([c.vTaken, st, let1])); }

  // ---- a villager can be offered them as something they can use ----
  T.ok('the build brain knows a villager can use all seven', ['trophy_room', 'retribution', 'cheese_wheel', 'turncoat', 'freeze_tag', 'mourners_bond', 'nowhere_man'].every(x => G.villagerAbilityUsable(x)));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
