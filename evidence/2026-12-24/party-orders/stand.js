// One prepared party fight at full health, start to end: node stand.js <first seed> <last seed> <nip|slow|mix> <helpers>, from the root of the tree under test, one fight a process (see stand.sh).
// nip: a hushwolf (Harass 6-10, small to people with 80 health). slow: a murkcap (Cap Slam 16-22). mix: both. Every blow known from the start.
// The bearer is played by the fight-choice bot, which asks whatever the card offers.
const ROOT = process.cwd(), K = require(ROOT + '/scripts/godpath/lib.js'), FB = require(ROOT + '/scripts/lib/fight-choice-bot.js');
(async () => {
  const seed = +process.argv[2], kind = process.argv[3], n = +process.argv[4], G = await K.load({ seed });
  K.newRun(G); if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
  G.tbfight = null; G.state.journey = null; G.state.worldMonsters = []; G.map.px = 6; G.map.py = 4;
  const ids = { nip: ['hushwolf'], slow: ['murkcap'], mix: ['hushwolf', 'murkcap'] }[kind], defs = ids.map(id => G.data.monsters.find(m => m.id === id));
  G.state.codex.monsters = G.state.codex.monsters || {};
  for (const md of defs) G.state.codex.monsters[md.id] = { patterns: Object.fromEntries((md.attacks || [md.attack]).filter(Boolean).map(a => [a.name, 'x'])) };
  G.state.village.party = G.state.village.roster.filter(v => v !== G.villagerId).slice(0, n);
  G.startCombat(ids[0]);
  const f = G.tbfight, m0 = f.fighters.find(x => x.kind === 'monster'), p = f.fighters.find(x => x.key === 'p');
  if (defs[1]) {
    const d = defs[1], hp = Math.round((d.hp[0] + d.hp[1]) / 2), m = Object.assign({}, m0, { key: 'm_1', monsterId: d.id, mdef: d, name: d.name, hp, maxHp: hp, armor: d.armor || 0, speed: d.speed, statuses: [], threatQueue: [], telegraph: null });
    let at = null; for (let y = 0; y <= G.tbGridMax() && !at; y++) for (let x = G.tbGridMax(); x >= 0 && !at; x--) if (Math.abs(x - m0.mx) + Math.abs(y - m0.my) >= 3 && Math.max(Math.abs(x - p.mx), Math.abs(y - p.my)) >= 3 && G.tbCanOccupy(m, x, y)) at = [x, y];
    [m.mx, m.my] = at; f.fighters.push(m); f.order.push('m_1');
  }
  for (const m of f.fighters) if (m.kind === 'monster') m.hp = m.maxHp = m.maxHp * (+process.env.TOUGH || 4); // long enough for a word to matter
  const help = f.fighters.filter(x => x.kind === 'villager'), h0 = help.map(x => x.hp), b0 = p.hp; let turns = 0, stood = 0, struck = 0, asks = 0;
  const T = G.tbVillagerTurn; G.tbVillagerTurn = function (v) { const y = T.apply(this, arguments); turns++; if (v.holding) stood++; return y; };
  const D = G.tbDamage; G.tbDamage = function (t, d, l, src) { if (help.some(h => h.key === src)) struck++; return D.apply(this, arguments); };
  const C = G.fightChoose; G.fightChoose = function (id) { if (/^free:order:hold/.test(id)) asks++; return C.apply(this, arguments); };
  FB.drive(G, FB.state({}));
  console.log(JSON.stringify({ seed, kind, n: help.length, res: f.over ? f.result : 'open', rounds: f.round, bLost: b0 - Math.max(0, p.hp), bDead: p.hp <= 0 || !p.alive, down: help.filter(x => !x.alive || x.hp <= 0).length, hLost: Math.round(help.reduce((a, x, i) => a + Math.max(0, h0[i] - Math.max(0, x.hp)), 0)), turns, stood, struck, asks, foe: f.fighters.filter(x => x.kind === 'monster').reduce((a, x) => a + Math.max(0, x.hp), 0) }));
  process.exit(0);
})().catch(e => { console.log(JSON.stringify({ err: e.stack })); process.exit(1); });
