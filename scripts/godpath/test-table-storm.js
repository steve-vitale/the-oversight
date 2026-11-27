#!/usr/bin/env node
'use strict';
// test-table-storm.js — THE STORM, the chaos road's Table door (Steve
// 2026-11-19: "Chaos must actually be a viable strategy- how does it get you
// to the table?"). On the live runtime (shared kit, seeded harness), with the
// chaos record stubbed through the roads API the door reads (havenRoads,
// roadsState, state.chaosRealm):
//  - CONTROL: no chaos deeds -> the door is not earned; 2 deeds -> still not;
//  - 3 deeds + a lesser seat -> earned, with standing that grows with the
//    record; no seat -> not earned;
//  - the door plays through its three beats to a won ending;
//  - alarm reaching 5 fails the door (the table closes ranks);
//  - the door's data (bar, build beat, reads) is in table-beats.json and the
//    Table reads the chaos facts;
//  - CONTROL: the door's source with its registration removed registers
//    nothing (the test catches a door that never reaches the Table).
// Never writes into the repo.
const vm = require('vm');
const K = require('./lib'), T = K.reporter('table-storm');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 20261119), narration: true });
  K.newRun(G);
  const src = K.readSrc('src/js/table-storm.js');
  // Until index.html carries the script tag, load the door into the live
  // runtime here, exactly as the page would (it self-registers).
  let fromIndex = !!(G.tableEarnedPaths() || []).find(p => p.id === 'storm');
  if (!fromIndex) vm.runInThisContext(src, { filename: 'src/js/table-storm.js' });
  const said = [];
  const _say = G.say;
  G.say = function (m) { said.push(String(m)); };
  G.sysSay = function (m) { said.push(String(m)); };
  G.save = function () {};

  let LOG = [];
  G.roadsState = () => ({ chaosLog: LOG, brokenPolities: LOG.filter(e => e.kind === 'polity').length, feuds: [] });
  G.havenRoads = () => ({ coop: 0, dom: 0, chaos: LOG.length * 10, lead: LOG.length ? 'chaos' : 'none' });
  const realSeat = G.tableSeat;
  let SEAT = 'lesser';
  G.tableSeat = () => ({ seat: SEAT, detail: {} });
  const storm = () => (G.tableEarnedPaths() || []).find(p => p.id === 'storm');

  T.section('who earns the Storm');
  T.ok('the door is registered on the Table', !!storm(), fromIndex ? 'from index.html' : 'loaded by the test (index.html tag pending)');
  LOG = [];
  T.ok('CONTROL: no chaos deeds -> not earned', storm() && !storm().earned, storm() && storm().why);
  LOG = [{ day: 10, kind: 'plunder', target: 'v1' }, { day: 12, kind: 'feud', target: 'v2' }];
  T.ok('CONTROL: two deeds -> not earned', storm() && !storm().earned, storm() && storm().why);
  LOG.push({ day: 20, kind: 'feud', target: 'v3' });
  const s3 = storm();
  T.ok('three deeds + a lesser seat -> earned', s3 && s3.earned, s3 && s3.why);
  SEAT = 'none';
  T.ok('CONTROL: three deeds and no seat -> not earned', !storm().earned);
  SEAT = 'lesser';
  LOG.push({ day: 30, kind: 'polity', target: 'v4' }, { day: 31, kind: 'bait', target: 'v1' });
  G.state.chaosRealm = { day: 40 };
  const s5 = storm();
  T.ok('a bigger record (a broken realm, a chaos crown) stands higher', s5.strength > s3.strength, `${s3.strength} -> ${s5.strength}`);
  delete G.state.chaosRealm;
  T.ok('the Table reads the chaos facts', G.tableRunFacts('storm').chaos === 5 && G.tableRunFacts('storm').victims === 4, JSON.stringify({ c: G.tableRunFacts('storm').chaos, v: G.tableRunFacts('storm').victims }));
  const P = (G.data.tableBeats.paths || {}).storm;
  T.ok('the door has its bar, build beat and reads in table-beats.json', !!P && P.main === 'awe' && P.beat === 1 && (P.reads || []).length === 2 && P.limits && P.limits[0].meter === 'alarm');

  // walk(choices): open the door fresh and play the given beat ids.
  const walk = (ids, facts) => {
    const pg = G.progState();
    pg.tableDone = false; pg.table = null; G.state.scholar.tableChoices = null;
    G.over = false; G.won = false; said.length = 0;
    const _facts = G.tableRunFacts;
    if (facts) G.tableRunFacts = function (p) { return Object.assign({}, _facts.call(this, p), facts); };
    const TS = G.tableState();
    TS.phase = 'paths'; TS.seat = SEAT;
    G.chooseTableOption('path:storm');
    const trail = [];
    for (const id of ids) {
      const opts = ((G.state.scholar.tableChoices || {}).options || []).map(o => o.id);
      trail.push(TS.phase + ':' + id + (opts.indexOf(id) >= 0 ? '' : '(not offered: ' + opts.join(',') + ')'));
      G.chooseTableOption(id);
    }
    G.tableRunFacts = _facts;
    return { T: G.tableState(), trail };
  };

  T.section('a chaos run walks the Storm to its end');
  {
    // a strong record: the reads it meets (victims 3+, chaos 6+) and a fair price
    LOG = [1, 2, 3, 4, 5, 6].map(i => ({ day: i * 5, kind: i % 2 ? 'feud' : 'polity', target: 'v' + (i % 4) }));
    const strong = { lateKills: 10, veterans: 4, discovered: 12, practice: 6, keepsake: 3, people: 10, bearers: 1 };
    const r = walk(['beat:read-names', 'beat:ashes', 'beat:aim', 'beat:read-record', 'beat:clear'], strong);
    T.ok('the light road opens for a fire that set others against each other', r.T.branch === 'light', r.T.branch);
    T.ok('the door reached its final choice', r.T.phase === 'finals', r.trail.join(' > ') + ' | awe ' + (r.T.meters || {}).awe + ' alarm ' + (r.T.meters || {}).alarm);
    G.chooseTableOption('final:clearing');
    T.ok('the walk ends won', G.won === true && G.tableState().result === 'won', String(G.tableState().result));
    T.ok('the ending is the Storm\'s own', said.some(l => l.includes('wildfire that knew when to stop')));
  }

  T.section('alarm at 5 fails the door');
  {
    LOG = [1, 2, 3, 4].map(i => ({ day: i, kind: 'plunder', target: 'v' + i }));
    const r = walk(['beat:own', 'beat:sow', 'beat:kindling']);
    T.ok('a plundering record reads dark', r.T.branch === 'dark', r.T.branch);
    const failedHere = (r.T.failedDoors || []).indexOf('storm') >= 0 || r.T.phase === 'downgrade' || r.T.result === 'rockbottom';
    T.ok('owning every fire, sowing the table and burning the seating chart closes ranks: the door fails', failedHere, r.trail.join(' > ') + ' | phase ' + r.T.phase + ' alarm ' + (r.T.meters || {}).alarm);
    T.ok('the failure says why', said.some(l => /closed ranks/.test(l)));
    T.ok('the alarm meter crossed 5 on the move that failed it', ((r.T.meters || {}).alarm | 0) >= 5, String((r.T.meters || {}).alarm));
    const r2 = walk(['beat:show', 'beat:aim']);
    T.ok('CONTROL: the same dark record with calming answers stays open', r2.T.phase === 'challenge' && ((r2.T.meters || {}).alarm | 0) < 5 && (r2.T.failedDoors || []).indexOf('storm') < 0, r2.trail.join(' > ') + ' alarm ' + (r2.T.meters || {}).alarm);
  }

  T.section('the door has to reach the Table');
  {
    const reg = [];
    const stubCtx = { globalThis: null, console };
    stubCtx.globalThis = stubCtx;
    stubCtx.Scattering = { Game: { tableRegisterPath: (d) => reg.push(d && d.id) } };
    vm.runInNewContext(src, stubCtx, { filename: 'table-storm.js' });
    T.ok('the source registers the Storm', reg.length === 1 && reg[0] === 'storm', reg.join(','));
    const cut = src.replace('Game.tableRegisterPath(DEF);', '');
    const reg2 = [];
    const ctx2 = { console }; ctx2.globalThis = ctx2;
    ctx2.Scattering = { Game: { tableRegisterPath: (d) => reg2.push(d && d.id) } };
    vm.runInNewContext(cut, ctx2, { filename: 'table-storm-cut.js' });
    T.ok('CONTROL: with the registration removed, nothing reaches the Table', reg2.length === 0);
  }

  G.tableSeat = realSeat; G.say = _say;
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
