// test-table-door-reach: the bots choose the Table door by its reach against
// its bar (the lead's call (b), 2026-12-26): the opening price, plus the climb
// the door's beats give with the best answers, plus 2 for each read the door
// list shows as met. Nothing a player cannot see is used: the reads come from
// the card's "(you have N)".
//   1. capable.js DOOR_CLIMB0 is the climb a real walk gives at price 0, every
//      door (re-walked here on the real game; it fails when the beats move).
//   2. 75710 (D:/owtmp/w10/tp): Feared +4 with one read met against Beloved
//      +4 with both: Beloved, the nearer to its bar. Control: the old fit
//      (CAPABLE_DOOR_REACH=0) takes Feared.
//   3. When no door carries, the least short one is taken.
//   4. A read the card gives no number for counts for nothing.
// Run: node scripts/godpath/test-table-door-reach.js
'use strict';
const path = require('path');
const K = require('./lib');
const T = K.reporter('test-table-door-reach');
(async () => {
  const store = new Map(); global.localStorage = { getItem: k => store.get(String(k)) ?? null, setItem: (k, v) => store.set(String(k), String(v)), removeItem: k => store.delete(String(k)), key: i => [...store.keys()][i] ?? null, get length() { return store.size; } };
  const G = await K.load({ seed: 7 }); let s, v, pg;
  const C = require(path.join(K.ROOT, 'scripts/policies/capable.js'));
  // PREPARED (test-table-entry's rig): a lesser seat ready on day 100.
  function fresh(){G.tbfight=null;G.over=false;G.won=false;K.newRun(G);s=G.state.scholar;v=G.state.village;pg=G.progState();s.day=100;s.kcal=1800;s.health=100;s.integration=40;s.insideHaven=true;s.monster=null;G.playerTile().type='haven';G.state.systemArrived=true;G.state.networkLive=true;pg.arc=4;pg.tableWaiting=true;pg.tableDone=false;pg.table={};pg.sentimentTaught=true;pg.feastSurgeUsed=true;pg.crises={raid:true,illness:true};pg.deeds={wavesFaced:{},contestsSurvived:3};for(const[w,n]of [[1,4],[2,4],[3,3],[4,2],[5,1]])for(const m of G.data.monsters.filter(m=>m.wave===w).slice(0,n))pg.deeds.wavesFaced[m.id]=w;/* sense review 2026-12-17 #4: rig reads the simulated Village threshold */(function(){const half=Math.ceil(G.ladderCfg().thresholds[0]/2);G.state.waveLedger={3:{points:2*half,perType:{},perTypeX:{}}};G.playerTracks().field.xp=12*half+G._ladderLean(G.villagerId,'field','player');})();G.tablePreview();}

  T.section('the climb is the game\'s');
  const walked = {};
  for (const pid of Object.keys(C.DOOR_CLIMB0)) {
    fresh();
    const realEarned = G.tableEarnedPaths.bind(G), realPrice = G.tablePrice.bind(G);
    // PREPARED: every door earned, and each opened at price 0, so the close
    // is the climb alone. The walk itself is the path's own beats.
    G.tableEarnedPaths = function () { return realEarned().map(p => Object.assign({}, p, { earned: true })); };
    G.tablePrice = () => ({ open: 0, terms: [], line: 'price 0' });
    C.watchBeatRules(G);
    try {
      if (!(G.tableTakeSeat() || {}).ok) { walked[pid] = 'no seat'; continue; }
      G.chooseTableOption('path:' + pid);
      const bar0 = G.tableBar(G.tableState());
      for (let n = 0; n < 30 && !G.over; n++) {
        const tc = s.tableChoices, Tt = G.tableState();
        if (!tc || !(tc.options || []).length || Tt.path !== pid || Tt.phase !== 'challenge') break;
        let best = null;
        for (const o of tc.options) {
          if (/^beat:read-/.test(o.id) || /trial/i.test(o.id) || /TRIAL BY COMBAT/i.test(o.label || '')) continue;
          const eff = C.answerEffect(G, o, Tt);
          const d = eff ? (eff.fail ? -99 : (eff[bar0.main] | 0)) : 0;
          if (!best || d > best.d) best = { o, d };
        }
        if (!best) break;
        G.chooseTableOption(best.o.id);
      }
      const cl = (G.tableState().closes || []).filter(c => c.path === pid).pop();
      walked[pid] = cl ? cl.have - cl.open : 'no close';
    } finally { G.tableEarnedPaths = realEarned; G.tablePrice = realPrice; }
  }
  T.ok('every door\'s climb in the bot is the climb a real walk gives', Object.keys(C.DOOR_CLIMB0).every(p => walked[p] === C.DOOR_CLIMB0[p]), JSON.stringify({ walked, bot: C.DOOR_CLIMB0 }));

  T.section('the door nearest its bar');
  fresh();
  global.__policyRandom = () => 0; // no jitter: the scores are the rule
  G.tableEarnedPaths = () => []; // no standing term: price, reads and bar only
  G.tableBranch = () => ({ branch: 'light' });
  // The door list is words since 2026-12-28; the bot reads the state the
  // words come from (capable.js doorState). door() lays out one door's state
  // (reads given as "fact need+ (you have N)", met when N meets it) and
  // installs it where the game reads it; updated on purpose from printed text.
  const spec = {};
  const door = (name, price, reads) => {
    const rs = String(reads).split(';').map(x => /(\w+) (\d+)\+ \(you have (\d+)\)/.exec(x)).filter(Boolean).map((m, i) => ({ id: 'r' + i, fact: m[1], met: +m[3] >= +m[2] }));
    spec[name.toLowerCase()] = { price, rs };
    G.tableDoorLine = pid => (spec[pid] ? ' (priced)' : '');
    G.tablePrice = pid => ({ open: ((spec[pid] || {}).price) | 0, terms: [], line: '' });
    G.tableDoorReads = pid => ((spec[pid] || {}).rs || []).slice();
    return '';
  };
  const pick = (prompt, a, b) => { const sa = C.scoreTableOption(G, { id: 'path:' + a, label: 'Walk the path of ' + cap(a) }, {}, prompt, {}), sb = C.scoreTableOption(G, { id: 'path:' + b, label: 'Walk the path of ' + cap(b) }, {}, prompt, {}); return { pick: sa > sb ? a : b, sa, sb }; };
  const cap = w => w.charAt(0).toUpperCase() + w.slice(1);
  for (const k of Object.keys(spec)) delete spec[k];
  const p75710 = '<p>Choose.</p>' + door('Feared', 4, 'veterans 2+ (you have 1); monsters 35+ (you have 40)') + door('Beloved', 4, 'people 9+ (you have 12); keepsake 2+ (you have 3)');
  delete process.env.CAPABLE_DOOR_REACH;
  const now = pick(p75710, 'feared', 'beloved');
  T.ok('75710: Beloved with both reads (18 of 19) over Feared with one (13 of 17)', now.pick === 'beloved', JSON.stringify(now));
  process.env.CAPABLE_DOOR_REACH = '0';
  const was = pick(p75710, 'feared', 'beloved');
  delete process.env.CAPABLE_DOOR_REACH;
  T.ok('control: the old per-door fit takes Feared', was.pick === 'feared', JSON.stringify(was));
  for (const k of Object.keys(spec)) delete spec[k];
  const pShort = '<p>Choose.</p>' + door('Witness', 3, 'exposures 8+ (you have 9); promises 3+ (you have 4)') + door('Feared', 5, 'veterans 2+ (you have 0); monsters 35+ (you have 40)');
  const sh = pick(pShort, 'witness', 'feared');
  T.ok('none carries: the least short is taken (Witness 2 short, Feared 5 short)', sh.pick === 'witness' && C.doorMargin(G, 'witness', 3, 2) === -2, JSON.stringify(sh));
  // 4 (updated 2026-12-28: the card has no numbers now): the door is read
  // from the game's state, never the prose. The same state under any text
  // scores the same; a read the run does not have counts for nothing.
  for (const k of Object.keys(spec)) delete spec[k];
  door('Beloved', 4, 'people 9+ (you have 3); keepsake 2+ (you have 0)');
  const st = C.doorState(G, 'beloved');
  const sa = C.scoreTableOption(G, { id: 'path:beloved', label: 'Walk the path of Beloved' }, {}, '<p>anything</p>', {}), sb = C.scoreTableOption(G, { id: 'path:beloved', label: 'Walk the path of Beloved' }, {}, '<p>◈ Beloved — price on this door: +9. people 9+ (you have 12)</p>', {});
  T.ok('a read the run does not have counts for nothing, and the prose is not read', st.priced && st.price === 4 && st.met === 0 && st.reads === 2 && sa === sb, JSON.stringify({ st, sa, sb }));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
