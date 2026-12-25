// One party fight at real health, start to end, both sides as they come: node party.js <seed> <foe>, from the root of the tree under test.
// The bearer is played by the fight-choice bot; five of Haven's people (or a mustered dozen for the Herald) stand with it; every blow of the foe's is known.
const ROOT = process.cwd(), K = require(ROOT + '/scripts/godpath/lib.js'), FB = require(ROOT + '/scripts/lib/fight-choice-bot.js');
(async () => {
  const seed = +process.argv[2], id = process.argv[3], G = await K.load({ seed });
  K.newRun(G); if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
  G.tbfight = null; G.state.journey = null; G.state.worldMonsters = []; G.map.px = 6; G.map.py = 4;
  const md = G.data.monsters.find(m => m.id === id);
  G.state.codex.monsters = G.state.codex.monsters || {};
  G.state.codex.monsters[id] = { patterns: Object.fromEntries((md.attacks || [md.attack]).filter(Boolean).map(a => [a.name, 'x'])) };
  if (id === 'herald') {
    const A = G.state.otherVillages.filter(o => o && o.id !== 'haven')[0];
    G.state.scholar.day = 80;
    G.state.titans = { omens: { herald: { stage: 3, day: 78, warned: {} } }, musters: { herald: { day: 79, outfitted: {}, haven: [], allies: Array.from({ length: 12 }, (_, i) => ({ villageId: A.id, vid: 'b' + i, name: 'Bo ' + i, hp: 80, provisioned: true, ate: true })) } } };
  } else G.state.village.party = G.state.village.roster.filter(v => v !== G.villagerId).slice(0, 5);
  G.startCombat(id);
  const f = G.tbfight; if (!f) { console.log(JSON.stringify({ seed, id, none: true })); process.exit(0); }
  const help = () => f.fighters.filter(x => x.kind === 'villager' || x.kind === 'ally'), p = f.fighters.find(x => x.key === 'p');
  const h0 = help().map(x => [x, x.hp]), b0 = p.hp; let marked = 0;
  const T = G.tbVillagerTurn; G.tbVillagerTurn = function (v) {
    for (const m of f.fighters) if (m.kind === 'monster' && m.alive && m.telegraph && (m.telegraph.cells || []).length && G.fighterInCells(v, new Set(m.telegraph.cells.map(c => c.cx + ',' + c.cy)))) { marked++; break; }
    return T.apply(this, arguments);
  };
  FB.drive(G, FB.state({ committed: id === 'herald' }));
  console.log(JSON.stringify({ seed, id, n: h0.length, res: f.over ? f.result : 'open', rounds: f.round, bLost: b0 - Math.max(0, p.hp), bDead: p.hp <= 0 || !p.alive,
    down: h0.filter(([x]) => x.alive === false || x.hp <= 0).length, ran: h0.filter(([x]) => x.fled).length, hLost: Math.round(h0.reduce((a, [x, h]) => a + Math.max(0, h - Math.max(0, x.hp)), 0)), marked }));
  process.exit(0);
})().catch(e => { console.log(JSON.stringify({ err: e.message })); process.exit(1); });
