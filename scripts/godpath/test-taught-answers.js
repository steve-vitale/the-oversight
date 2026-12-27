'use strict';
// What the codex teaches about a beast has to work in a real fight, and it is
// offered only to somebody who has learned it (sigW4.js, sigW5.js).
//   --control-algo      it never remembers what you did: must fail
//   --control-daytime   its blows land in the daytime slot too: must fail
//   --control-eater     every meal is a flat 300 and the pack is never read: must fail
const K = require('./lib');
const CE = process.argv.includes('--control-eater');
const CA = process.argv.includes('--control-algo');
const CD = process.argv.includes('--control-daytime');
const T = K.reporter('taught-answers' + (CE || CA || CD ? ' (control)' : ''));

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  if (CE) { G.tbFindRichestFood = () => ({ kcal: 300, cell: 'plant', x: 0, y: 0, secret: {}, tile: {}, detail: [[]] }); G.fightChoose = (F => function (id) { return /Poison/.test(id) ? { ok: false } : F.call(this, id); })(G.fightChoose); }
  let said = []; const say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const items = G.data.items.items || G.data.items;
  const food = o => Object.assign({ id: 'test_food', itemId: 'test_food', name: 'Old Venison', units: 1, kcalEach: 400, kg: 0.3 }, o);
  // one beast and the bearer, on the open field (6 squares by 6 off Haven)
  const meet = (id, o = {}) => {
    K.newRun(G, 'Columbus, Ohio'); let at = null;
    G.map.tiles.forEach((r, y) => r.forEach((t, x) => { if (!at && !['haven', 'ruin'].includes(t.type)) { G.genDetail(x, y); const n = Object.values(t.secrets || {}).filter(q => q.yield > 0).length; if (n >= 8) at = [x, y]; } }));
    G.map.px = at[0]; G.map.py = at[1]; G.state.village.party = []; G.state.scholar.insideHaven = false; const pack = JSON.stringify(o.pack || []); G.state.scholar.inventory = JSON.parse(pack); G.state.scholar.day = 40;
    if (o.known) G.state.villagerTricks = { [id]: true };
    G.startCombat(id); const f = G.tbfight, p = G.tbFighter('p'), m = f.fighters.find(q => q.kind === 'monster');
    f.fighters = f.fighters.filter(q => q === p || q === m); p.hp = p.maxHp = 1e5; G.state.scholar.health = 1e5; m.hp = m.maxHp = 1e5; mine();
    G.state.scholar.inventory = JSON.parse(pack); said = []; // an Eater that opens beside you has been in your pack by now
    return { f, p, m, t: G.tileAt(...at) };
  };
  const mine = () => { for (let g = 0; g < 60 && G.inCombat() && !G.tbIsPlayerTurn(); g++) G.tbAdvance(); };
  const offer = re => G.fightChoices().choices.find(c => re.test(c.id));
  const press = id => { said = []; const r = G.fightChoose(id); mine(); return r; };
  const hold = () => { said = []; G.tbPlayerWait(); mine(); };
  const POISON = /^act:sig:tbEaterPoison/;

  T.section('the Eater: poison the meal');
  {
    const rot = () => food({ units: 2, spoilDay: 39 });
    let S = meet('eater', { pack: [rot()] });
    T.ok('it is not offered to somebody who has not learned it', !offer(POISON));
    hold(); T.ok('nor does the line about its eating give the answer away', said.some(t => /It eats /.test(t)) && !said.some(t => /[Pp]oison the meal/.test(t)), said.join(' | ').slice(0, 200));
    S = meet('eater', { known: true, pack: [food({ spoilDay: 90 })] });
    T.ok('nor to somebody who knows it but carries only good food', !offer(POISON));
    S = meet('eater', { known: true, pack: [food({ plantId: 'jewelweed', name: 'Jewelweed', kcalEach: 25 })] });
    T.ok('food never tested is not offered as poison', !offer(POISON));
    G.state.codex.plants = G.state.codex.plants || {}; G.state.codex.plants.jewelweed = Object.assign(G.state.codex.plants.jewelweed || {}, { tested: 'avoid' });
    T.ok('the same food, once tested and found to be no food, is', !!offer(POISON) && /jewelweed/i.test(offer(POISON).promise), (offer(POISON) || {}).promise);
    S = meet('eater', { known: true, pack: [rot()] }); const c = offer(POISON);
    T.ok('spoiled food is offered, by name and by how many', !!c && /old venison/i.test(c.promise) && /2/.test(c.promise), c && c.promise);
    const hp = S.m.hp, php = S.p.hp; if (c) press(c.id);
    T.ok('it costs the meal', (G.state.scholar.inventory[0] || {}).units === 1, JSON.stringify(G.state.scholar.inventory.map(i => i.units)));
    T.ok('it vomits instead of striking', S.m.hp < hp && S.p.hp === php && said.some(t => /heaves/.test(t)), hp - S.m.hp);
    T.ok('while it heaves it is not offered another', !offer(POISON));
    const h2 = S.m.hp; hold(); T.ok('for two rounds', S.m.hp < h2 && S.p.hp === php);
    const last = offer(POISON); if (last) press(last.id); hold();
    T.ok('with the last meal gone it is offered no more', !!last && !offer(POISON) && G.state.scholar.inventory.length === 0);
  }

  T.section('the Eater: what it eats');
  {
    const left = t => G.genDetail(G.map.px, G.map.py).reduce((n, r, y) => n + r.filter((c, x) => ['plant', 'bush', 'tree', 'bigtree'].includes(c) && ((t.secrets || {})[x + ',' + y] || {}).yield > 0).length, 0);
    let S = meet('eater'); const before = left(S.t), best = G.tbFindRichestFood(), had = (S.m.sigEater || {}).eaten || 0;
    hold();
    T.ok('it eats the richest thing growing on the board, at what that is worth', best.kcal > 0 && S.m.sigEater.eaten - had === best.kcal, JSON.stringify({ best: best.kcal, ate: S.m.sigEater.eaten - had }));
    T.ok('and that is gone from the land', left(S.t) === before - 1, before + ' to ' + left(S.t));
    // No square holds the full 1000 kcal it would take to grow, so nothing may say it grows.
    const e = G.data.monsters.find(q => q.id === 'eater'), told = JSON.stringify([e.attack.telegraph, e.attacks.map(a => a.telegraph), e.weaknesses, e.codexStages, e.encounter.knownTactics]) + said.join(' ');
    T.ok('it gained no damage by it, and no word of its card, its codex or the fight says it does', S.m.sigEater.growth === 0 && !/grows|growth|thousand calories|per 2000 kcal|starve the field/i.test(told), (told.match(/.{30}(grows|growth|thousand calories|per 2000 kcal|starve the field).{30}/i) || [])[0] || S.m.sigEater.growth);
    const eaten = S.m.sigEater.eaten; for (const k of Object.keys(S.t.secrets)) if (S.t.secrets[k].yield) S.t.secrets[k].yield = 0;
    hold();
    T.ok('on bare ground it finds nothing, and says so', S.m.sigEater.eaten === eaten && said.some(t => /nothing left to eat/.test(t)), said.join(' | ').slice(0, 200));
  }

  T.section('the Algorithm: it calls your next move');
  {
    // Its plain blow only, always the same size, so a harder one is the counter.
    const roll = globalThis.Scattering.combat.roll; globalThis.Scattering.combat.roll = r => Array.isArray(r) ? r[1] : roll(r);
    const start = () => { const S = meet('algorithm', { known: true }); S.m.mdef = { ...S.m.mdef, attacks: [{ ...S.m.mdef.attacks[0], condition: {} }] }; S.m.telegraph = null; S.m.sigAlgo = null; S.f.sigW4turn = null; S.f.sigW4algoCounter = false;
      S.p.mx = 4; S.p.my = 4; S.m.mx = 5; S.m.my = 4; S.m.speed = 0; S.p.armor = 0; const E = G.tbMonsterTurn; if (CA) G.tbMonsterTurn = function (m) { if (m === S.m && m.sigAlgo) m.sigAlgo.lastVerb = null; return E.apply(this, arguments); }; return S; };
    // each turn: do it, then what it cost and what it said it would be ready for
    const go = (S, acts) => acts.map(a => { S.p.hp = S.p.maxHp; const h = S.p.hp; said = []; if (a === 'strike') G.tbPlayerStrike(S.m.key); else if (a === 'tank') G.tbAlgoTank(); else if (a === 'shout') G.tbPlayerShout(); else G.tbPlayerWait(); if (G.tbIsPlayerTurn() && S.p.acted) G.tbPlayerEndTurn(); mine();
      const w = said.find(t => /One thumbnail/.test(t)) || '', sign = ((G.fightChoices().scene || {}).signs || []).concat(G.sigW4CombatButtons()).join(' '); return { sign, lost: h - S.p.hp, called: /striking again/.test(w) ? 'strike' : /standing still/.test(w) ? 'wait' : /shouting/.test(w) ? 'shout' : /static/.test(w) ? 'static' : w, counters: said.some(t => /COUNTERS/.test(t)) }; });
    const same = go(start(), ['strike', 'strike', 'strike', 'strike']), show = JSON.stringify(same);
    T.ok('it shows you the move it expects, a full turn before', same[0].called === 'strike' && !same[0].counters, show);
    T.ok('and that stays pinned on the fight card and on the grid while you choose', (same[0].sign.match(/EXPECTS YOU STRIKING AGAIN/g) || []).length === 2, same[0].sign);
    T.ok('do that move and it counters', same[1].counters && same[2].counters, show);
    const mixed = go(start(), ['strike', 'wait', 'strike', 'wait', 'strike']);
    T.ok('vary your moves and it never does', mixed.every(q => !q.counters), JSON.stringify(mixed));
    const hits = l => l.filter(q => q.lost > 0).map(q => q.lost), max = l => Math.max(0, ...hits(l));
    T.ok('a countered blow hurts half as much again', hits(same.slice(1)).length > 0 && hits(mixed).length > 0 && Math.abs(max(same) / max(mixed) - 1.5) < 0.05, JSON.stringify([hits(same), hits(mixed)]));
    const tank = go(start(), ['strike', 'tank', 'strike', 'strike', 'strike']);
    T.ok('lose on purpose and it cannot call the next two turns, whatever you do', tank[1].called === 'static' && /CAN'T CALL/.test(tank[1].sign) && !tank[2].counters && !tank[3].counters, JSON.stringify(tank));
    T.ok('after that it can again', tank[4].counters, JSON.stringify(tank));
    globalThis.Scattering.combat.roll = roll;
  }

  T.section('the Timeslot: be boring, and nothing happens');
  {
    const S = meet('timeslot');
    S.m.speed = 0; S.p.mx = 4; S.p.my = 4; S.m.mx = 5; S.m.my = 4;
    if (CD) { const E = G.tbMonsterTurn; G.tbMonsterTurn = function (m) { const r = E.apply(this, arguments); if (S.f.tsVenue === 'daytime') G.tbDamage('p', 5, 'a stray', m.key); return r; }; }
    let slots = [], bumped = false, quiet = 0, hurt = 0, marks = 0, told = false, elsewhere = 0;
    // One quiet turn there: a second dull spell now ends the fight (w15 2026-12-27).
    for (let i = 0; i < 30 && quiet < 1; i++) {
      const v0 = S.f.tsVenue, h = S.p.hp; hold(); if (slots[slots.length - 1] !== S.f.tsVenue) slots.push(S.f.tsVenue);
      if (said.some(t => /welcome to DAYTIME SLOT/.test(t))) { told = said.some(t => /nothing happens here/.test(t)); if (S.m.telegraph) marks++; continue; }
      if (v0 === 'daytime' && S.f.tsVenue === 'daytime') { quiet++; hurt += h - S.p.hp; if (S.m.telegraph) marks++; } else if (v0) elsewhere += h - S.p.hp;
    }
    T.ok('two still turns and it moves you to the daytime slot, and says what that is', told && slots.includes('daytime'), slots.join(' '));
    T.ok('there it aims nothing and nothing lands', quiet >= 1 && hurt === 0 && marks === 0, JSON.stringify({ quiet, hurt, marks }));
    T.ok('elsewhere it does hurt you', elsewhere > 0, elsewhere);
    const h = S.m.hp; S.f.tsVenue === 'daytime' && (S.p.acted = false, G.tbPlayerStrike(S.m.key)); mine();
    T.ok('and you can still strike it', S.m.hp < h, h - S.m.hp);
  }

  T.section('a burst is marked from its own body, whoever stands with you');
  {
    const known = G.encTelegraphKnown; G.encTelegraphKnown = () => true;
    const scene = (at, friend, name) => { const S = meet('algorithm'), a = S.m.mdef.attacks.find(q => q.name === name); S.m.mdef = { ...S.m.mdef, attacks: [{ ...a, condition: {} }] }; S.m.speed = 0; S.m.mx = 5; S.m.my = 4; [S.p.mx, S.p.my] = at; S.p.moveLeft = S.p.speed || 3; S.m.telegraph = null;
      const det = G.genDetail(G.map.px, G.map.py); for (const r of det) r.fill('grass');
      if (friend) S.f.fighters.push({ key: 'v_t', kind: 'villager', name: 'T', alive: true, fled: false, hp: 100, maxHp: 100, speed: 3, mx: 4, my: 5 });
      const pat = a.pattern; S.m.telegraph = pat.type === 'burst' ? { kind: 'squares', attackName: a.name, dmg: a.damage, pattern: pat, turnsLeft: 1, cells: G.tbPatternCells(S.m, pat, ...at) } : { kind: 'direct', targetKey: 'p', attackName: a.name, dmg: a.damage, pattern: pat, turnsLeft: 1 }; return S; };
    const out = () => offer(/^move:clear$/), B = 'Recommended For You';
    scene([4, 4], false, B); T.ok('alone and on the marks, the way off is offered', !!out());
    const S = scene([4, 4], true, B), c = out();
    T.ok('and with a friend beside you it still is', !!c, G.fightChoices().choices.map(q => q.id).join(' '));
    if (c) { const cells = S.m.telegraph.cells; press(c.id); T.ok('it takes you off the marks', !cells.some(q => q.cx === S.p.mx && q.cy === S.p.my), S.p.mx + ',' + S.p.my); }
    scene([1, 4], true, B); T.ok('off the marks there is nothing to get out of', !out());
    scene([4, 4], true, 'Engagement'); T.ok('and a blow aimed at one of you is still promised nothing', !out());
    G.encTelegraphKnown = known;
  }

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
