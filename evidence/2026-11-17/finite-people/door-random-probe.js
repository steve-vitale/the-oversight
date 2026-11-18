// Read-only probe: how often does a player answering every door beat AT RANDOM
// still clear the door? Prepared scenes, same fixture as test-table-losable.
const K = require(process.argv[2] + '/scripts/godpath/lib');
(async () => {
  const G = await K.load({ seed: 7 });
  const monsterIds = G.data.monsters.map(m => m.id);
  let rng = K.H.mulberry32(99);
  function scene(o) {
    G.over = false; G.won = false; G.tbfight = null;
    K.newRun(G);
    const s = G.state.scholar, pg = G.progState();
    s.day = 95; G.state.systemArrived = true;
    G.tableSeat = () => ({ seat: o.seat || 'lesser', detail: {} });
    G.ledgerAdd('might', 40); G.ledgerAdd('protected', 10); G.ledgerAdd('defiance', 5); G.ledgerAdd('exposed', 4); G.ledgerAdd('showmanship', 10);
    G.ledgerAdd('beloved', 40); G.ledgerAdd('helped', 20);
    pg.lineage = Array.from({ length: o.bearers | 0 }, (_, i) => ({ name: 'B' + i, outcome: 'died', day: 10 + i }));
    const v = G.state.village;
    if (o.people != null) v.roster = v.roster.slice(0, o.people);
    const others = v.roster.filter(id => id !== G.villagerId);
    G.state.waveKillLog = others.slice(0, o.veterans | 0).map((id, i) => ({ by: id, w: 4, mid: monsterIds[i], day: 80 }));
    const faced = G.deedState().wavesFaced = {};
    monsterIds.slice(0, o.monsters | 0).forEach((id, i) => { faced[id] = 1 + (i % 3); });
    if (o.wave) { const top = G.data.monsters.find(m => (m.wave | 0) === o.wave); if (top) faced[top.id] = o.wave; }
    pg.table = {};
    G.endingKeyLock();
    G.tableState().phase = 'paths';
  }
  const opts = () => ((G.state.scholar.tableChoices || {}).options || []);
  const realPrice = G.tablePrice.bind(G);
  const PROF = { typical: { bearers: 3, people: 10, veterans: 2, monsters: 30, wave: 5 } };
  require('fs').appendFileSync(process.argv[3], 'start' + String.fromCharCode(10));
  for (const [pn, prof] of Object.entries(PROF)) {
    scene(prof);
    require('fs').appendFileSync(process.argv[3], JSON.stringify({phase:G.tableState().phase, opts: opts().map(o=>o.id), earned:(G.tableEarnedPaths()||[]).map(p=>p.id+':'+p.earned)}) + String.fromCharCode(10));
    const doors = (G.tableEarnedPaths()||[]).filter(p=>p.earned).map(p => 'path:' + p.id);
    for (const d of doors) for (const OPEN of [5, 8, 11]) {
      G.tablePrice = () => ({ open: OPEN, terms: [], line: 'pinned' });
      let won = 0, n = 60, opens = [];
      for (let i = 0; i < n; i++) {
        scene(prof);
        G.chooseTableOption(d);
        const T0 = G.tableState(); if (T0.opening) opens.push(T0.opening.open);
        for (let k = 0; k < 25 && G.tableState().phase === 'challenge'; k++) {
          const c = opts().filter(o => !/trial/i.test(o.id + o.label));
          if (!c.length) break;
          G.chooseTableOption(c[Math.floor(rng() * c.length)].id);
        }
        if (G.tableState().phase === 'finals') won++;
      }
      require('fs').appendFileSync(process.argv[3], [pn, d, won + '/' + n, 'open', opens[0]].join(' ') + String.fromCharCode(10));
    }
  }
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
