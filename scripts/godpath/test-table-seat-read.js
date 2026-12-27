// test-table-seat-read: the seat row says in words what sitting now and
// waiting would do (table.js tableSeatRead; the lead's call 2026-12-26).
//   1. hold: the best earned door's price against the price's own bar
//      (barAdd): over at or past it, near at half or more, short below.
//      Control: the bands follow barAdd in the data, not a number here.
//   2. growing: the best price rose within the last overtime span; it stops
//      growing after a span with no rise, and grows again on a rise.
//   3. The words carry no number and name no term of the price.
//   4. The day's end records the mark (the endDay hook is wired), and the
//      Haven row's preview carries the line.
// Run: node scripts/godpath/test-table-seat-read.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-table-seat-read');
(async () => {
  const store = new Map(); global.localStorage = { getItem: k => store.get(String(k)) ?? null, setItem: (k, v) => store.set(String(k), String(v)), removeItem: k => store.delete(String(k)), key: i => [...store.keys()][i] ?? null, get length() { return store.size; } };
  const G = await K.load({ seed: 7 }); let s, v, pg;
  // PREPARED (test-table-entry's rig): a lesser seat ready on day 100.
  function fresh(){G.tbfight=null;G.over=false;G.won=false;K.newRun(G);s=G.state.scholar;v=G.state.village;pg=G.progState();s.day=100;s.kcal=1800;s.health=100;s.integration=40;s.insideHaven=true;s.monster=null;G.playerTile().type='haven';G.state.systemArrived=true;G.state.networkLive=true;pg.arc=4;pg.tableWaiting=true;pg.tableDone=false;pg.table={};pg.sentimentTaught=true;pg.feastSurgeUsed=true;pg.crises={raid:true,illness:true};pg.deeds={wavesFaced:{},contestsSurvived:3};for(const[w,n]of [[1,4],[2,4],[3,3],[4,2],[5,1]])for(const m of G.data.monsters.filter(m=>m.wave===w).slice(0,n))pg.deeds.wavesFaced[m.id]=w;/* sense review 2026-12-17 #4: rig reads the simulated Village threshold */(function(){const half=Math.ceil(G.ladderCfg().thresholds[0]/2);G.state.waveLedger={3:{points:2*half,perType:{},perTypeX:{}}};G.playerTracks().field.xp=12*half+G._ladderLean(G.villagerId,'field','player');})();G.tablePreview();}
  fresh();
  const realPrice = G.tablePrice.bind(G);
  let open = 3;
  // PREPARED: the price is held at a chosen value; the read must follow it.
  G.tablePrice = (id) => Object.assign({}, realPrice(id), { open });
  const add = G.data.tableBeats.price.barAdd | 0;
  T.section('would the door hold');
  const holdAt = o => { open = o; return (G.tableSeatRead() || {}).hold; };
  T.ok('barAdd ' + add + ': at the bar the table would hear you out', holdAt(add) === 'over' && holdAt(add + 3) === 'over');
  T.ok('half the bar or more: either way', holdAt(Math.ceil(add / 2)) === 'near' && holdAt(add - 1) === 'near');
  T.ok('below half: the table would not be moved', holdAt(Math.ceil(add / 2) - 1) === 'short' && holdAt(-4) === 'short');
  const was = G.data.tableBeats.price.barAdd;
  G.data.tableBeats.price.barAdd = add + 4;
  const moved = holdAt(add);
  G.data.tableBeats.price.barAdd = was;
  T.ok('control: the bands are the data\'s barAdd (raised by 4, the same price is only near)', moved === 'near', moved);

  T.section('are the days still adding to it');
  const span = G.overtimeInterval();
  pg = G.progState(); delete pg.tableReadMark;
  open = 3; s.day = 100;
  T.ok('no record yet: still growing', G.tableSeatRead().growing === true);
  G.tableReadTick();
  T.ok('the tick records the best price and its day', pg.tableReadMark && pg.tableReadMark.best === 3 && pg.tableReadMark.day === 100, JSON.stringify(pg.tableReadMark));
  s.day = 100 + span - 1; G.tableReadTick();
  T.ok('within one overtime span (' + span + ' days) of the last rise: still growing', G.tableSeatRead().growing === true);
  s.day = 100 + span; G.tableReadTick();
  T.ok('a full span with no rise: stopped growing', G.tableSeatRead().growing === false, JSON.stringify(G.tableSeatRead()));
  open = 4;
  T.ok('a rise reads as growing at once', G.tableSeatRead().growing === true);
  G.tableReadTick();
  T.ok('and the mark moves to it', pg.tableReadMark.best === 4 && pg.tableReadMark.day === 100 + span);
  open = 2; s.day = 100 + 2 * span; G.tableReadTick();
  T.ok('a fall does not move the mark, and reads as stopped', pg.tableReadMark.best === 4 && G.tableSeatRead().growing === false);

  T.section('the words');
  const lines = new Set();
  for (const o of [-3, 2, 5, add, add + 2]) for (const grow of [true, false]) { open = o; s.day = 120; pg.tableReadMark = { best: o, day: grow ? 120 : 120 - span }; lines.add(G.tableSeatRead().line); }
  const said = (G.data.tableBeats.price.terms || []).map(t => String(t.fact).toLowerCase());
  const bad = [...lines].filter(l => /\d/.test(l) || said.some(f => l.toLowerCase().indexOf(f) >= 0));
  T.ok('six different lines, none with a number or a term\'s name', lines.size === 6 && !bad.length, JSON.stringify({ lines: [...lines], bad }));

  T.section('wired');
  fresh(); open = 5; pg = G.progState(); delete pg.tableReadMark;
  try { G.endDay(); } catch (e) { T.ok('endDay ran', false, e.message); }
  T.ok('the day\'s end records the mark (endDay hook)', !!G.progState().tableReadMark, JSON.stringify(G.progState().tableReadMark));
  fresh(); open = 5;
  const pv = G.tablePreview();
  T.ok('the Haven seat row\'s preview carries the read', pv && pv.read === G.tableSeatRead().line && /either way/.test(pv.read), JSON.stringify(pv && pv.read));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
