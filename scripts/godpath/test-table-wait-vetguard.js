// test-table-wait-vetguard: while the bot holds a ready Table seat, a
// veteran's death ends the wait (the lead's call (c), 2026-12-26).
// VETGUARD (r49) found that the endgame's fights eat the living veterans the
// price counts while the bot defers. The guard is a sit rule only: it never
// refuses a fight, and changes nothing until a veteran is lost.
//   1. A ready lesser seat, row still improving: the bot waits (2 veterans).
//   2. One veteran dies during the wait: the bot sits at once.
//      Control: CAPABLE_WAIT_VETGUARD=0 keeps waiting on the same game.
//   3. A veteran gained during the wait does not end it.
// Run: node scripts/godpath/test-table-wait-vetguard.js
'use strict';
const path = require('path');
const K = require('./lib');
const T = K.reporter('test-table-wait-vetguard');
(async () => {
  const store = new Map(); global.localStorage = { getItem: k => store.get(String(k)) ?? null, setItem: (k, v) => store.set(String(k), String(v)), removeItem: k => store.delete(String(k)), key: i => [...store.keys()][i] ?? null, get length() { return store.size; } };
  const G = await K.load({ seed: 7 }); let s, v, pg;
  const C = require(path.join(K.ROOT, 'scripts/policies/capable.js'));
  // PREPARED (test-table-entry's rig): a lesser seat ready on day 100.
  function fresh(){G.tbfight=null;G.over=false;G.won=false;K.newRun(G);s=G.state.scholar;v=G.state.village;pg=G.progState();s.day=100;s.kcal=1800;s.health=100;s.integration=40;s.insideHaven=true;s.monster=null;G.playerTile().type='haven';G.state.systemArrived=true;G.state.networkLive=true;pg.arc=4;pg.tableWaiting=true;pg.tableDone=false;pg.table={};pg.sentimentTaught=true;pg.feastSurgeUsed=true;pg.crises={raid:true,illness:true};pg.deeds={wavesFaced:{},contestsSurvived:3};for(const[w,n]of [[1,4],[2,4],[3,3],[4,2],[5,1]])for(const m of G.data.monsters.filter(m=>m.wave===w).slice(0,n))pg.deeds.wavesFaced[m.id]=w;/* sense review 2026-12-17 #4: rig reads the simulated Village threshold */(function(){const half=Math.ceil(G.ladderCfg().thresholds[0]/2);G.state.waveLedger={3:{points:2*half,perType:{},perTypeX:{}}};G.playerTracks().field.xp=12*half+G._ladderLean(G.villagerId,'field','player');})();G.tablePreview();}
  let vets = 2;
  const realRd = G.waveCombatReadiness.bind(G);
  G.waveCombatReadiness = function (w) { const r = Object.assign({}, realRd(w)); if (w === 5) r.veterans = vets; return r; };
  const run = (offGuard) => {
    fresh(); vets = 2;
    if (offGuard) process.env.CAPABLE_WAIT_VETGUARD = '0'; else delete process.env.CAPABLE_WAIT_VETGUARD;
    const ctx = { counts: {} };
    const out = [];
    try {
      const step = (vv, dd) => { vets = vv; s.day = dd; const before = ctx.capSeatDay; C.tableRoad(G, ctx); out.push({ day: dd, vets: vv, sat: ctx.capSeatDay != null && before == null }); };
      step(2, 100); if (out[0].sat) return { out, ctx };
      step(3, 102); if (out[1].sat) return { out, ctx };
      step(2, 104);
    } finally { delete process.env.CAPABLE_WAIT_VETGUARD; }
    return { out, ctx };
  };
  const on = run(false), off = run(true);
  T.section('the wait');
  T.ok('a ready lesser seat with its row new: the bot waits', on.out[0] && !on.out[0].sat && !off.out[0].sat, JSON.stringify(on.out));
  T.ok('a veteran gained during the wait does not end it', on.out[1] && !on.out[1].sat, JSON.stringify(on.out));
  T.ok('a veteran lost during the wait: the bot sits at once', on.out[2] && on.out[2].sat && on.ctx.capSeatDay === 104, JSON.stringify({ out: on.out, seat: on.ctx.capSeatDay, kind: on.ctx.capSeatKind }));
  T.ok('control: with the guard off the same game keeps waiting', off.out[2] && !off.out[2].sat && off.ctx.capSeatDay == null, JSON.stringify(off.out));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
