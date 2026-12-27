// One party fight at real health, start to end, both sides as they come: node party.js <seed> <foe> [all|play|none], from the root of the tree under test.
// all: every blow of the foe's is known from the start. play: none is, and they learn as the game teaches. none: nobody ever learns.
// The bearer is played by the fight-choice bot; five of Haven's people (or a mustered dozen for the Herald and the Finale's first two parts) stand with it.
const ROOT = process.cwd(), K = require(ROOT + '/scripts/godpath/lib.js'), FB = require(ROOT + '/scripts/lib/fight-choice-bot.js');
(async () => {
  const seed = +process.argv[2], id = process.argv[3], mode = process.argv[4] || 'all', G = await K.load({ seed });
  K.newRun(G); if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
  G.tbfight = null; G.state.journey = null; G.state.worldMonsters = []; G.map.px = 6; G.map.py = 4;
  const md = G.data.monsters.find(m => m.id === id);
  G.state.codex.monsters = G.state.codex.monsters || {};
  delete G.state.codex.monsters[id];
  if (mode === 'all') G.state.codex.monsters[id] = { patterns: Object.fromEntries((md.attacks || [md.attack]).filter(Boolean).map(a => [a.name, 'x'])) };
  const big = { herald: 'herald', finale_crew: 'finale', finale_opening: 'finale' }[id]; // fought by a muster
  if (big) {
    const A = G.state.otherVillages.filter(o => o && o.id !== 'haven')[0];
    G.state.scholar.day = 80;
    G.state.titans = { omens: { [big]: { stage: 3, day: 78, warned: {} } }, campaigns: big === 'finale' ? { finale: { started: true, crew: id === 'finale_opening', opening: false, startNeed: 12 } } : {}, musters: { [big]: { day: 79, outfitted: {}, haven: [], allies: Array.from({ length: 12 }, (_, i) => ({ villageId: A.id, vid: 'b' + i, name: 'Bo ' + i, hp: 80, provisioned: true, ate: true })) } } };
  } else G.state.village.party = G.state.village.roster.filter(v => v !== G.villagerId).slice(0, 5);
  G.startCombat(id);
  const f = G.tbfight; if (!f) { console.log(JSON.stringify({ seed, id, none: true })); process.exit(0); }
  const help = () => f.fighters.filter(x => x.kind === 'villager' || x.kind === 'ally'), p = f.fighters.find(x => x.key === 'p');
  const h0 = help().map(x => [x, x.hp]), b0 = p.hp; let marked = 0, sat = 0, quit = 0; // sat, quit: before anything is learned, stayed on or left warned ground
  const T = G.tbVillagerTurn; G.tbVillagerTurn = function (v) {
    let was = false;
    for (const m of f.fighters) if (m.kind === 'monster' && m.alive && m.telegraph && (m.telegraph.cells || []).length && G.fighterInCells(v, new Set(m.telegraph.cells.map(c => c.cx + ',' + c.cy)))) { was = true; marked++; break; }
    const y = T.apply(this, arguments);
    if (was && knew == null && mode !== 'all' && !v.fled) { const on = f.fighters.some(m => m.kind === 'monster' && m.alive && m.telegraph && (m.telegraph.cells || []).length && G.fighterInCells(v, new Set(m.telegraph.cells.map(c => c.cx + ',' + c.cy)))); if (on) sat++; else quit++; }
    return y;
  };
  if (mode === 'none') G.tbLearnPattern = () => {};
  let knew = null; const L = G.tbLearnPattern; G.tbLearnPattern = function () { const y = L.apply(this, arguments), m = f.fighters.find(x => x.kind === 'monster'); if (knew == null && m && G.encTelegraphKnown(m)) knew = f.round; return y; };
  FB.drive(G, FB.state({ committed: !!big }));
  console.log(JSON.stringify({ seed, id, mode, knew, n: h0.length, res: f.over ? f.result : 'open', rounds: f.round, bLost: b0 - Math.max(0, p.hp), bDead: p.hp <= 0 || !p.alive,
    down: h0.filter(([x]) => x.alive === false || x.hp <= 0).length, ran: h0.filter(([x]) => x.fled).length, sat, quit, foe: f.fighters.filter(x => x.kind === 'monster' && ((x.mdef || {}).id === id)).reduce((a, x) => a + Math.max(0, x.hp), 0), hLost: Math.round(h0.reduce((a, [x, h]) => a + Math.max(0, h - Math.max(0, x.hp)), 0)), marked }));
  process.exit(0);
})().catch(e => { console.log(JSON.stringify({ err: e.message })); process.exit(1); });
