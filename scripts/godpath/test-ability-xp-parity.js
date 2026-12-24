'use strict';
// USING A GIFT TEACHES THE BEARER AND A VILLAGER ALIKE (2026-12-24).
// Steve: "Villagers and players should get the same XP, when in doubt we
// treat them the same way." The track XP for a gift comes from what it did:
// a fight won with one in play, a wound mended. Three presses paid the bearer
// and not a villager: a fight away from the board won with a paid gift, a
// "no turn" gift cast on the board, and a person mending their own wound.
// Every part has a control: the same moment without the gift.
const K = require('./lib'), T = K.reporter('ability-xp-parity');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 88101) });
  let s, v, me, id, f, p, n;
  const xp = (who, tr) => who === 'player' ? ((s.tracks || {})[tr] || {}).xp || 0 : (G.npcXp(who), ((v.npcXp[who] || {})[tr]) || 0);
  K.newRun(G); const first = JSON.stringify(G.state); // the same two people in every scene
  function fresh(own, theirs) {
    G.over = false; G.won = false; G.tbfight = null; G.state = JSON.parse(first); s = G.state.scholar; v = G.state.village; me = G.villagerId;
    id = v.roster.find(x => x !== me && G.npcAge(x) >= 18);
    s.day = 20; s.health = 100; s.kcal = 3000; s.backgroundAbilities = []; s.equipped = {}; s.activeSynergies = [];
    s.abilities = own.map(a => ({ id: a, name: a, level: 1, xp: 0 }));
    G.state.systemArrived = true; v.roster = [me, id]; v.party = [id]; v.followers = [];
    v.positions = { [id]: { mx: 8, my: 8 } }; v.health = { [id]: 100 }; v.npcAbilities = { [id]: theirs.slice() };
    v.pantry = [{ name: 'Prepared stores', units: 200, kcalEach: 500, safe: true, spoilDay: 9999 }];
    G.npcNeeds(id).hunger = 0; G.npcXp(id);
  }
  function board(own, theirs) {
    fresh(own, theirs); K.fight(G, 'moderator', { party: true, px: 4, py: 4, mx: 8, my: 8 });
    f = G.tbfight; p = G.tbFighter('p'); n = f.fighters.find(x => x.villagerId === id);
    f.noFlee = true; n.mx = 0; n.my = 0; f.order = ['p', n.key, f.fighters.find(x => x.kind === 'monster').key]; f.turnIdx = 0; p.acted = false;
  }
  const gain = (who, tr, fn) => { const b = xp(who, tr); fn(); return xp(who, tr) - b; };

  T.section('mending your own wound on the board');
  board(['mending_hands'], []); p.hp = s.health = 20;
  const mine = gain('player', 'craft', () => G.useAbility('mending_hands', G.abilityDef('mending_hands').actions[0].id));
  T.ok('the bearer mends and it teaches', p.hp > 20 && mine > 0, JSON.stringify({ hp: p.hp, mine }));
  board([], ['mending_hands']); n.hp = 10;
  const theirs = gain(id, 'craft', () => G.tbVillagerAbility(n));
  T.ok('a villager mends and learns the same', n.hp > 10 && theirs === mine, JSON.stringify({ hp: n.hp, theirs, mine }));
  board([], []); n.hp = 10;
  T.ok('control: no gift, no mending, nothing learned', gain(id, 'craft', () => G.tbVillagerAbility(n)) === 0 && n.hp === 10);

  T.section('a gift that takes no turn still counts toward the win');
  const win = () => G.tbEnd('won');
  board(['stoke'], []);
  G.useAbility('stoke', 'stoke');
  const pWin = gain('player', 'combat', win);
  board([], []);
  const pPlain = gain('player', 'combat', win);
  board([], ['stoke']); n.mx = 7; n.my = 8;
  const hunger = G.npcNeeds(id).hunger; G.tbVillagerAbility(n);
  const paid = G.npcNeeds(id).hunger > hunger;
  const nWin = gain(id, 'combat', win);
  board([], []);
  const nPlain = gain(id, 'combat', win);
  T.ok('the bearer learns more from a win with it', pWin > pPlain, JSON.stringify({ pWin, pPlain }));
  T.ok('a villager who cast it learns as much more', paid && nWin - nPlain === pWin - pPlain, JSON.stringify({ paid, nWin, nPlain, pWin, pPlain }));

  T.section('a fight away from the board');
  const weak = (m => Object.assign({}, m, { hp: [45, 45], attack: Object.assign({}, m.attack, { damage: [1, 2] }) }))(G.data.monsters.find(m => m.id === 'sunbasker'));
  const field = (gifts, prep) => {
    fresh([], gifts); if (prep) prep();
    v.npcSkills = {}; let r = 11; const rng = () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; };
    const b = { combat: xp(id, 'combat'), craft: xp(id, 'craft') };
    const rec = G.fieldFight(id, weak, null, { rng });
    return { out: rec && rec.outcome, fired: (rec.ffFired || []).length, log: (rec.log || []).join(' | '), combat: xp(id, 'combat') - b.combat, craft: xp(id, 'craft') - b.craft };
  };
  const toss = field(['static_toss']), bare = field([]), empty = field(['static_toss'], () => { G.npcNeeds(id).hunger = 85; });
  T.ok('a win with a paid gift teaches what the bearer gets for one', toss.out === 'vKill' && /Static Toss/.test(toss.log) && toss.fired === 0 && toss.combat - bare.combat === pWin - pPlain, JSON.stringify({ toss, bare }).slice(0, 500));
  T.ok('control: the same win bare-handed teaches only the win', bare.out === 'vKill' && bare.combat === nPlain, JSON.stringify(bare).slice(0, 300));
  T.ok('control: too hungry to pay for it, the win is only a win', empty.out === 'vKill' && !/Static Toss/.test(empty.log) && empty.combat === bare.combat, JSON.stringify(empty).slice(0, 300));
  const hurt = () => { v.health[id] = 30; };
  const mend = field(['mending_hands'], hurt), hurtBare = field([], hurt);
  T.ok('a wound mended mid-fight teaches', /Mending Hands/.test(mend.log) && mend.craft >= mine && mend.craft <= 2 * mine, JSON.stringify(mend).slice(0, 400));
  T.ok('control: hurt with no gift, no healing learned', hurtBare.craft === 0, JSON.stringify(hurtBare).slice(0, 300));

  T.section('the same daily limit');
  fresh([], []);
  const two = who => [gain(who, 'combat', () => G.creditSynergy(who, 'fight_with_ability')), gain(who, 'combat', () => G.creditSynergy(who, 'fight_with_ability'))].join();
  T.ok('one bonus a day for each of them', two('player') === two(id) && two(id) === '0,0', two(id));
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
