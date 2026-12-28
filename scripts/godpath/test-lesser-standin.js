// test-lesser-standin: the lesser seat's first-wave bars may be met by later
// kinds, and nothing else eases (w10 2026-12-26, the lead's rule). Steve
// 2026-11-16 (docs/godpath/STEVE-ANSWERS.md): "Early sitting should probably
// be harder." The wave-4 and wave-5 bars (2, 1 kinds faced) stand as they
// were; a kind of wave 3 or higher faced beyond its own bar stands in for one
// missing kind of wave 1, 2 or 3. Old waves stay in the wild at a few percent
// of what spawns: 727101 sat short of one wave-2 kind from day 88, panel
// 75504 from day 57 to 180, with every other bar met. Wave 3 joined (C46,
// Steve's pick in the question UI, 2026-12-28, of the lead's option "same as
// waves 1-2"): 27105 sat 2 of 3 wave-3 kinds from day 106 with every other
// bar met (evidence/2026-12-28/knowing-table-losses on the knowing lane).
//
// Run: node scripts/godpath/test-lesser-standin.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-lesser-standin');

(async () => {
  const G = await K.load({ seed: 84108 });
  K.newRun(G);
  // PREPARED: every other bar of the lesser seat met (contests, crises,
  // regional standing, integration, the keepsake lesson, Village standing);
  // the full seat never. Only the kinds faced change from case to case.
  const pg = G.progState();
  pg.crises = { raid: true, illness: true }; pg.sentimentTaught = true;
  G.scaleRank = () => 'regional'; G.integrationStage = () => 2;
  G._ladderSeatRead = () => ({ live: 1, peak: 1, counted: 12, line: '', capstone: null });
  G.deedGateReady = () => ({ ok: false });
  let faced = {};
  G.deedState = () => ({ wavesFaced: faced, contestsSurvived: 3 });
  const set = (w) => { faced = {}; for (let k = 1; k <= 5; k++) for (let i = 0; i < (w[k - 1] | 0); i++) faced['k' + k + '_' + i] = k; return G.tableSeat(); };
  // The rule before this change, per wave, as table.js had it.
  const oldRule = (w) => w[0] >= 4 && w[1] >= 4 && w[2] >= 3 && w[3] >= 2 && w[4] >= 1;
  // The rule of 2026-12-26 to C46: later kinds stood in for waves 1 and 2 only.
  const rule1226 = (w) => w[2] >= 3 && w[3] >= 2 && w[4] >= 1 && (Math.max(0, 4 - w[0]) + Math.max(0, 4 - w[1])) <= (Math.max(0, w[2] - 3) + Math.max(0, w[3] - 2) + Math.max(0, w[4] - 1));

  T.section('the first waves by later kinds');
  const d88 = [7, 3, 4, 2, 1];
  T.ok('control: the old per-wave rule rejects 727101\'s day-88 set', !oldRule(d88));
  T.ok('727101 day 88 (7/3/4/2/1): one spare wave-3 kind stands in for the missing wave-2 one', set(d88).seat === 'lesser', JSON.stringify(G.tableSeat().detail));
  T.ok('the bars as they were still give the seat', set([4, 4, 3, 2, 1]).seat === 'lesser');
  T.ok('one short with nothing spare: no seat', set([4, 3, 3, 2, 1]).seat === 'none');
  T.ok('two short, one spare: no seat', set([3, 3, 4, 2, 1]).seat === 'none');
  T.ok('two short, two spare across waves 4 and 5: the seat', set([3, 3, 3, 3, 2]).seat === 'lesser');
  T.ok('panel playloop 75504 day 137 (8/3/4/4/1)', set([8, 3, 4, 4, 1]).seat === 'lesser');
  T.ok('panel playloop 75507 day 142 (7/1/3/3/3): three spare for three missing', set([7, 1, 3, 3, 3]).seat === 'lesser');
  T.ok('and one fewer spare there: no seat', set([7, 1, 3, 3, 2]).seat === 'none');
  T.ok('extra first-wave kinds never stand in for a missing wave-2 kind', set([12, 3, 3, 2, 1]).seat === 'none');

  T.section('the late war never eases');
  T.ok('a wave-4 kind short, however many of the rest: no seat', set([12, 9, 8, 1, 2]).seat === 'none');
  T.ok('no wave-5 kind: no seat', set([9, 9, 9, 6, 0]).seat === 'none');

  T.section('wave 3 by later kinds (C46)');
  const s27105 = [11, 4, 2, 7, 4];
  T.ok('control: the rule of 2026-12-26 rejects 27105\'s end (11/4/2/7/4)', !rule1226(s27105));
  T.ok('27105 (11/4/2/7/4): spare wave-4 and wave-5 kinds stand in for the missing wave-3 one', set(s27105).seat === 'lesser', JSON.stringify(G.tableSeat().detail));
  T.ok('wave 3 short, later kinds plenty: the seat', set([5, 5, 2, 5, 3]).seat === 'lesser');
  T.ok('wave 3 short with nothing spare: no seat', set([4, 4, 2, 2, 1]).seat === 'none');
  T.ok('extra wave-1 and wave-2 kinds never stand in for a missing wave-3 one', set([12, 12, 2, 2, 1]).seat === 'none');
  T.ok('one spare cannot cover both a missing wave-2 and a missing wave-3 kind', set([4, 3, 2, 3, 1]).seat === 'none');
  T.ok('two spare can', set([4, 3, 2, 3, 2]).seat === 'lesser');
  T.ok('lesserShort no longer names a bar of its own for wave 3', !G.lesserShort({ w1: 4, w2: 4, w3: 2, w4: 2, w5: 1 }).includes('w3') && G.lesserShort({ w1: 4, w2: 4, w3: 2, w4: 2, w5: 1 }).includes('waves-early'));
  T.ok('the rule itself: late short is late, early covered is not early', (() => { const g = G.lesserWaveGaps({ w1: 7, w2: 3, w3: 4, w4: 2, w5: 1 }), h = G.lesserWaveGaps({ w1: 4, w2: 4, w3: 9, w4: 1, w5: 1 }); return !g.early && !g.late && h.late && !h.early; })());

  T.section('what is said reads the same rule');
  set(d88);
  const bars = G.tableMissingBars({ seat: 'none', detail: Object.assign({}, G.tableSeat().detail) });
  T.ok('no wave-blood is named unpaid when later kinds stand in', !/wave-blood/.test(JSON.stringify(bars)), JSON.stringify(bars));
  set([4, 3, 3, 2, 1]);
  const bars2 = G.tableMissingBars({ seat: 'none', detail: Object.assign({}, G.tableSeat().detail) });
  T.ok('control: one short with nothing spare is named', /wave-blood/.test(JSON.stringify(bars2)), JSON.stringify(bars2));
  set(s27105);
  const bars3 = G.tableMissingBars({ seat: 'none', detail: Object.assign({}, G.tableSeat().detail) });
  T.ok('27105: the third wave is not named unpaid when later kinds stand in', !/third wave/.test(bars3), bars3);
  set([4, 4, 2, 2, 1]);
  const bars4 = G.tableMissingBars({ seat: 'none', detail: Object.assign({}, G.tableSeat().detail) });
  T.ok('control: wave 3 short with nothing spare names the third wave, and only it', /unpaid in the third wave/.test(bars4) && !/first|second/.test(bars4), bars4);
  // The night's talk (tableTalk.js): with a seat a little short, the first
  // ones are missed only when they still stand short under this rule.
  const real = G.tableSeat;
  G.tableSeat = () => ({ seat: 'none', detail: { w1: 7, w2: 3, w3: 4, w4: 2, w5: 1, contestsN: 2, crisesN: 2, rank: 'regional', stage: 2, foodDeeds: true, ladderPeakStage: 1 } });
  G.state.systemArrived = true; G.state.scholar.day = 40;
  T.ok('the talk does not miss the first ones when later kinds stand in', !G.tableTalkMissing().includes('early'), JSON.stringify(G.tableTalkMissing()));
  G.tableSeat = () => ({ seat: 'none', detail: { w1: 7, w2: 3, w3: 3, w4: 2, w5: 1, contestsN: 2, crisesN: 2, rank: 'regional', stage: 2, foodDeeds: true, ladderPeakStage: 1 } });
  T.ok('control: with nothing spare it does', G.tableTalkMissing().includes('early'), JSON.stringify(G.tableTalkMissing()));
  G.tableSeat = () => ({ seat: 'none', detail: { w1: 11, w2: 4, w3: 2, w4: 7, w5: 4, contestsN: 2, crisesN: 2, rank: 'regional', stage: 2, foodDeeds: true, ladderPeakStage: 1 } });
  T.ok('the talk does not miss wave 3 when later kinds stand in', !G.tableTalkMissing().includes('late') && !G.tableTalkMissing().includes('early'), JSON.stringify(G.tableTalkMissing()));
  G.tableSeat = () => ({ seat: 'none', detail: { w1: 4, w2: 4, w3: 2, w4: 2, w5: 1, contestsN: 2, crisesN: 2, rank: 'regional', stage: 2, foodDeeds: true, ladderPeakStage: 1 } });
  T.ok('control: with nothing spare, wave 3 is missed as the late things, not the first ones', G.tableTalkMissing().includes('late') && !G.tableTalkMissing().includes('early'), JSON.stringify(G.tableTalkMissing()));
  G.tableSeat = real;

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
