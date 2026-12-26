'use strict';
// What the codex teaches about a beast has to work in a real fight, and it is
// offered only to somebody who has learned it (sigW4.js, sigW5.js).
//   --control-eater     every meal is a flat 300 and the pack is never read: must fail
const K = require('./lib');
const CE = process.argv.includes('--control-eater');
const T = K.reporter('taught-answers' + (CE ? ' (control)' : ''));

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
    G.map.px = at[0]; G.map.py = at[1]; G.state.village.party = []; G.state.scholar.insideHaven = false; G.state.scholar.inventory = o.pack || []; G.state.scholar.day = 40;
    if (o.known) G.state.villagerTricks = { [id]: true };
    G.startCombat(id); const f = G.tbfight, p = G.tbFighter('p'), m = f.fighters.find(q => q.kind === 'monster');
    f.fighters = f.fighters.filter(q => q === p || q === m); p.hp = p.maxHp = 1e5; G.state.scholar.health = 1e5; m.hp = m.maxHp = 1e5; mine(); said = [];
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

  T.section('the Eater: starve the field');
  {
    const left = t => G.genDetail(G.map.px, G.map.py).reduce((n, r, y) => n + r.filter((c, x) => ['plant', 'bush', 'tree', 'bigtree'].includes(c) && ((t.secrets || {})[x + ',' + y] || {}).yield > 0).length, 0);
    let S = meet('eater'); const before = left(S.t), best = G.tbFindRichestFood(), had = (S.m.sigEater || {}).eaten || 0;
    hold();
    T.ok('it eats the richest thing growing on the board, at what that is worth', best.kcal > 0 && S.m.sigEater.eaten - had === best.kcal, JSON.stringify({ best: best.kcal, ate: S.m.sigEater.eaten - had }));
    T.ok('and that is gone from the land', left(S.t) === before - 1, before + ' to ' + left(S.t));
    const eaten = S.m.sigEater.eaten; for (const k of Object.keys(S.t.secrets)) if (S.t.secrets[k].yield) S.t.secrets[k].yield = 0;
    hold();
    T.ok('on bare ground it finds nothing, and says so', S.m.sigEater.eaten === eaten && said.some(t => /nothing left to eat/.test(t)), said.join(' | ').slice(0, 200));
  }

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
