// test-moot-memory-lures.js: the moot remembers and a refused lure moves
// people (Lead 2026-12-18, after seed 9108: the same three acquitted of
// ambushing the same person four times in seven days, and a plot re-arming
// on a fixed rhythm after every refusal).
//   1. one act, one judgment: an act already judged does not come back to
//      the fire without new evidence
//   2. per accused: a new act against the same person carries the earlier
//      judged cases into the room (MOOT_PATTERN a case), through the real
//      acquittal and resolveCase paths
//   3. a refused lure: nerve falls by temperament (hot 7, steady 5, careful
//      3 days of asking), the hot one's grudge deepens, the target trusts the
//      inviter less; no clock ends a villager plot
//   4. stood down: the same pair does not re-arm on the motive that failed,
//      and does on a stronger one (a new cause)
// Usage: node scripts/godpath/test-moot-memory-lures.js [seed]
'use strict';
const K = require('./lib');
const T = K.reporter('The moot remembers; a refused lure moves the plotters');

(async () => {
  const seed = Number(process.argv[2]) || 9101;
  const G = await K.load({ seed });
  K.newRun(G);
  const v = G.state.village;
  const bs = G.betrayalState();
  const ids = G.npcIds();
  T.ok('a village to work with', ids.length >= 7, String(ids.length));
  const [lead, a1, a2, tgt, tgt2] = ids;
  const mkPlot = (id, target) => ({ id, leader: lead, accomplices: [a1, a2], target, weakest: a2, day: G.state.scholar.day, active: false, sprung: true, resolved: true });

  // 1. One act, one judgment.
  const p1 = mkPlot('plot_t1', tgt);
  bs.plots.push(p1);
  const c1 = G.openCase(p1, 'ambush');
  const n0 = bs.cases.length;
  // the real acquittal path: a full fire votes and nobody says guilty
  c1.trial = { present: G.npcIds().filter(x => !c1.accused.includes(x)), votes: [], guilty: 0, playerVoter: false };
  G.finishTrial(c1, 0);
  T.ok('the moot acquitted the first act', c1.status === 'acquitted', c1.status);
  const j = G.judgedRecord();
  T.ok('the judgment is on the record, by act and by accused', j.acts.plot_t1 && j.acts.plot_t1.caseId === c1.id && (j.accused[lead] || []).length === 1 && (j.accused[a1] || []).length === 1);
  const again = G.openCase(p1, 'ambush');
  T.ok('the same act does not come back to the fire', again === c1 && bs.cases.length === n0);
  p1.newEvidence = true;
  const c1b = G.openCase(p1, 'ambush');
  T.ok('with new evidence it does', c1b !== c1 && bs.cases.length === n0 + 1);
  bs.cases.pop(); delete p1.newEvidence;

  // 2. Per accused: a new act carries the pattern.
  const belief = (c) => G.npcIds().filter(x => !c.accused.includes(x)).map(x => c.belief[x]);
  const p2 = mkPlot('plot_t2', tgt);
  bs.plots.push(p2);
  const c2 = G.openCase(p2, 'ambush');
  const withMem = belief(c2);
  const saved = bs.judged; bs.judged = { acts: {}, accused: {} };
  const c2fresh = { accused: c2.accused, target: c2.target, charge: c2.charge, plotId: c2.plotId, belief: {}, evidence: [] };
  G.initBelief(c2fresh);
  bs.judged = saved;
  const noMem = belief(c2fresh);
  const cl = (n) => Math.max(-100, Math.min(100, n));
  T.ok('a second act against the same person: the room leans guilty by one pattern', withMem.length > 0 && withMem.every((b, i) => b === cl(noMem[i] - 12)) && withMem.some((b, i) => b !== noMem[i]), JSON.stringify({ withMem, noMem }));
  T.ok('and says why', c2.evidence.some(e => /before the fire over/.test(e.text) && e.delta === -12));
  const p3 = mkPlot('plot_t3', tgt2);
  bs.plots.push(p3);
  const c3 = G.openCase(p3, 'ambush');
  T.ok('a different person: no pattern', !c3.evidence.some(e => /before the fire over/.test(e.text)));
  // a verdict through resolveCase is recorded too
  G.resolveCase(c2.id, 'cold_war');
  T.ok('resolveCase records its verdict', (G.judgedRecord().accused[lead] || []).filter(r => r.target === tgt).length === 2 && G.priorJudged(lead, tgt, 'murder') === 2 && G.priorJudged(lead, tgt, 'theft') === 0);
  const p4 = mkPlot('plot_t4', tgt);
  bs.plots.push(p4);
  const c4 = G.openCase(p4, 'murder');
  T.ok('two judged cases, two patterns (violence of any kind)', c4.evidence.some(e => /2 times/.test(e.text) && e.delta === -24));

  // 3. A refused lure moves the plotters.
  const temper = {};
  const setTemper = (vid, t) => { temper[vid] = t; };
  const nt0 = G.npcTemper;
  G.npcTemper = (vid) => temper[vid] || nt0.call(G, vid);
  const nd0 = G.npcInviteDecision;
  G.npcInviteDecision = () => ({ accept: false, chance: 0, reasons: ['test: stays home'] });
  const runLure = (leader, target, inviter, t) => {
    setTemper(leader, t);
    const p = { id: 'plot_l_' + t, leader, accomplices: [inviter], target, inviter, weakest: inviter, day: G.state.scholar.day, active: true, sprung: false, resolved: false, motiveScore: 40 };
    bs.plots.push(p);
    // a plot needs a reason that still stands (w15 2026-12-23), so these have one
    G.recordGrievance(leader, target, 'theft', 60);
    const g0 = G.grievanceBetween(leader, target);
    const b0 = ((G.bondGet(target, inviter) || {}).v) || 0;
    let days = 0;
    const day0 = G.state.scholar.day;
    while (p.active && days < 20) { G.npcPlotTick(); days++; G.state.scholar.day++; }
    G.state.scholar.day = day0;
    return { p, days, g0, grudge: G.grievanceBetween(leader, target) - g0, wary: b0 - (((G.bondGet(target, inviter) || {}).v) || 0) };
  };
  // nerve alone is under test: nobody's conscience speaks (test-plots-let-go.js)
  const pc0 = G.plotConscience; G.plotConscience = () => false;
  const live = G.npcIds();
  const hot = runLure(live[0], live[3], live[1], 'bold');
  const steady = runLure(live[2], live[4], live[5], 'steady');
  const careful = runLure(live[5], live[6], live[2], 'cautious');
  T.ok('nerve by temperament: the hot ask longest, the careful least', hot.days === 7 && steady.days === 5 && careful.days === 3, JSON.stringify([hot.days, steady.days, careful.days]));
  T.ok('they stood down on nerve, not on a clock', [hot, steady, careful].every(r => r.p.dissolved === 'nerve' && r.p.refusals === r.days));
  T.ok('the hot one\'s grudge deepened with each refusal', hot.grudge === Math.min(100, hot.g0 + 7 * 4) - hot.g0 && hot.grudge > 0, JSON.stringify([hot.g0, hot.grudge]));
  T.ok('the careful one\'s did not', careful.grudge === 0 && steady.grudge === 0);
  T.ok('each target trusts the one asking less', hot.wary > 0 && steady.wary > 0 && careful.wary > 0, JSON.stringify([hot.wary, steady.wary, careful.wary]));
  G.npcInviteDecision = nd0; G.plotConscience = pc0;

  // 4. Stood down: no re-arm on the motive that failed; a stronger one moves them.
  {
    const sdKey = steady.p.leader + '>' + steady.p.target;
    const sd = (bs.stoodDown || {})[sdKey];
    T.ok('the stand-down is on the record with the motive that failed', !!sd && sd.refusals === 5);
    // only this pair may plot: everyone else is calm
    for (const p of bs.plots) { p.active = false; p.resolved = true; }
    const mb0 = G.motiveBetween;
    const hp0 = G.harvestPull;
    G.harvestPull = () => ({ score: 0, reasons: [] });
    let mot = sd.score;
    G.motiveBetween = (a, b) => (a === steady.p.leader && b === steady.p.target) ? { score: mot, reasons: ['grievance'] } : { score: 0, reasons: [] };
    setTemper(steady.p.leader, 'bold'); // arms the first day it holds
    G.state.scholar.day = Math.max(10, G.state.scholar.day);
    const nPl = bs.plots.length;
    bs.brooding = null;
    G.considerBetrayalPlot();
    T.ok('the same motive does not re-arm it', bs.plots.length === nPl && !(bs.brooding && bs.brooding.key === sdKey));
    mot = Math.min(100, sd.score + 20);
    bs.brooding = null;
    G.considerBetrayalPlot();
    const armed = bs.plots.length > nPl ? bs.plots[bs.plots.length - 1] : null;
    T.ok('a stronger one does (a new cause)', (armed && armed.leader === steady.p.leader && armed.target === steady.p.target) || (bs.brooding && bs.brooding.key === sdKey), JSON.stringify({ armed: !!armed, brooding: bs.brooding }));
    G.motiveBetween = mb0; G.harvestPull = hp0;
  }
  G.npcTemper = nt0;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
