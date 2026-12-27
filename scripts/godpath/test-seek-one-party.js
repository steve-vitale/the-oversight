'use strict';
// One party per Producer (w10 2026-12-27, the lead's call; agent decision,
// not Steve's words). A holder takes a wave-5 seek only when no other living
// holder already seeks the same Producer outside its own party; the rest
// keep their work (win-plan.js otherSeekParty, in w5seekTick). Caused by
// need: when that party stands down or its holder dies, the next holder
// takes the seek. SEEKONEPARTY=0 is the old rule.
//
// PREPARED: tableSeat / unlockedWave / tableActive stubbed on the instance
// (as test-sim-w5seek-a.js and test-w5seek-first.js do); plans seeded on the
// store; deaths marked on the person.
const K = require('./lib');
const T = K.reporter('w5seek: one party per Producer');

const MET = { w1: 4, w2: 4, w3: 3, w4: 2, w5: 0, contestsN: 3, crisesN: 2, rank: 'regional', stage: 2, foodDeeds: true, ladderPeakStage: 1 };

async function fresh(env) {
  if (env === '0') process.env.SEEKONEPARTY = '0'; else delete process.env.SEEKONEPARTY;
  const G = await K.load({ seed: 20261228 });
  K.newRun(G);
  const v = G.state.village;
  const ids = v.roster.filter(x => x !== G.villagerId);
  const [a, b, c] = ids;
  v.winPlan = v.winPlan || {};
  for (const id of [a, b]) v.winPlan[id] = { stage: 'hunt', target: 'reunion', needWave: 3, node: { nx: 1, ny: 1 }, party: [], sinceDay: 0, holdSinceDay: -1 };
  G.tableSeat = () => ({ seat: 'none', detail: Object.assign({}, MET) });
  G.unlockedWave = () => 5;
  G.tableActive = () => false;
  const says = [];
  G.say = t => { if (typeof t === 'string') says.push(t); };
  return { G, v, a, b, c, says, A: v.winPlan[a], B: v.winPlan[b] };
}
const seeking = p => !!(p && p.w5seek && p.needWave === 5);
const kept = p => !!(p && !p.w5seek && p.needWave === 3 && p.target === 'reunion' && p.stage === 'hunt');

(async () => {
  T.section('the first holder goes; the next keeps their work');
  {
    const { G, v, a, b, says, A, B } = await fresh();
    G.winPlanHavenTick(a, 4, 4);
    G.winPlanHavenTick(b, 4, 4);
    T.ok('the first holder takes the seek', seeking(A), JSON.stringify(A));
    T.ok('the second keeps their own work, untouched', kept(B), JSON.stringify(B));
    T.ok('and is not pulled into the party', !(A.party || []).includes(b));
    T.ok('the keep is counted', ((v.winPlanStats || {}).w5seekOnePartyKeeps | 0) >= 1, JSON.stringify(v.winPlanStats));
    T.ok('only one holder says they are going', says.filter(s => /Producer/.test(s)).length === 1, JSON.stringify(says));
    G.winPlanHavenTick(b, 4, 4);
    T.ok('still kept on the next tick', kept(B));
  }
  T.section('control: SEEKONEPARTY=0, the old rule');
  {
    const { G, a, b, A, B } = await fresh('0');
    G.winPlanHavenTick(a, 4, 4);
    G.winPlanHavenTick(b, 4, 4);
    T.ok('both holders take the same seek (what the rule stops)', seeking(A) && seeking(B), JSON.stringify([A, B]));
    delete process.env.SEEKONEPARTY;
  }
  T.section('the hands the party lacks may come');
  {
    const { G, a, b, A, B } = await fresh();
    G.winPlanHavenTick(a, 4, 4);
    A.party = [b];
    G.winPlanHavenTick(b, 4, 4);
    T.ok('a holder in that party is part of it, not a second party', seeking(B), JSON.stringify(B));
  }
  T.section('caused by need: the next holder goes when the first party no longer does');
  {
    const { G, a, b, A, B } = await fresh();
    G.winPlanHavenTick(a, 4, 4);
    G.winPlanHavenTick(b, 4, 4);
    const pa = G.getPerson(a);
    pa.dead = true;
    G.winPlanHavenTick(b, 4, 4);
    T.ok('its holder dead: the next holder takes the seek', seeking(B), JSON.stringify(B));
  }
  {
    const { G, a, b, A, B } = await fresh();
    G.winPlanHavenTick(a, 4, 4);
    A.w5seek = false; A.stage = 'standing';
    G.winPlanHavenTick(b, 4, 4);
    T.ok('it stood down: the next holder takes the seek', seeking(B), JSON.stringify(B));
  }
  T.section('a different Producer is a different party');
  {
    const { G, v, a, b, A, B } = await fresh();
    G.winPlanHavenTick(a, 4, 4);
    v.agency = v.agency || {};
    v.agency.know = v.agency.know || {};
    v.agency.know[b] = Object.assign({}, v.agency.know[b], { fought: ['editor'] });
    G.winPlanHavenTick(b, 4, 4);
    T.ok('the first seeks "a Producer"; the second, who heard of one kind, seeks that kind', seeking(A) && A.target == null && seeking(B) && B.target === 'editor', JSON.stringify([A.target, B]));
  }
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
