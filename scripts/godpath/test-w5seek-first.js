'use strict';
// The lesser seat's first Producer (w10 2026-12-27, the lead's call (a);
// agent decision, not Steve's words). With no seat yet, when a Producer
// faced is the only term the lesser seat still lacks, a win-plan holder
// goes to meet one (win-plan.js w5seekWants, table.js lesserShort). Any
// other term short, nothing changes. W5SEEK_FIRST=0 is the old rule.
//
// Proofs:
//  - lesserShort names each short term, and tableSeat decides the lesser
//    seat by it (a PREPARED lesserShort flips the real tableSeat).
//  - the retarget fires for seat none + only w5 short, says in words what
//    the ledger still wants, and only once per state;
//  - control: seat none with another term short does not retarget;
//  - control: W5SEEK_FIRST=0 does not retarget;
//  - the lesser-seat seek is unchanged (wants two, its own words);
//  - a first seek stands down once one Producer is faced unless the lesser
//    seat it opened wants the second.
// PREPARED: tableSeat / unlockedWave / tableActive stubbed on the instance,
// as scripts/test-sim-w5seek-a.js does; the plan store is seeded directly.
const K = require('./lib');
const T = K.reporter('w5seek: the lesser seat\'s first Producer');

const MET = { w1: 4, w2: 4, w3: 3, w4: 2, w5: 1, contestsN: 3, crisesN: 2, rank: 'regional', stage: 2, foodDeeds: true, ladderPeakStage: 1 };
const withD = o => Object.assign({}, MET, o);

async function fresh() {
  const G = await K.load({ seed: 20261227 });
  K.newRun(G);
  return G;
}
function stage(G, seat) {
  const v = G.state.village;
  const vid = v.roster.find(x => x !== G.villagerId);
  v.winPlan = v.winPlan || {};
  v.winPlan[vid] = { stage: 'hunt', target: 'reunion', needWave: 3, node: { nx: 1, ny: 1 }, party: [], sinceDay: 0, holdSinceDay: -1 };
  G.tableSeat = () => seat;
  G.unlockedWave = () => 5;
  G.tableActive = () => false;
  const says = [];
  G.say = t => { if (typeof t === 'string') says.push(t); };
  return { vid, says, plan: v.winPlan[vid], v };
}
const firstWords = s => /even the lesser seat|between us and a seat|ledger still wants a Producer|missing from the ledger/.test(s);
const fullWords = s => /two different Producers/.test(s);

(async () => {
  T.section('lesserShort names the short terms, and tableSeat decides by it');
  {
    const G = await fresh();
    T.ok('all terms met: nothing short', G.lesserShort(MET).length === 0, JSON.stringify(G.lesserShort(MET)));
    T.ok('no Producer faced: only w5', JSON.stringify(G.lesserShort(withD({ w5: 0 }))) === '["w5"]');
    T.ok('each term is named', JSON.stringify(G.lesserShort(withD({ w5: 0, contestsN: 2, crisesN: 1, rank: 'village', stage: 1, foodDeeds: false, ladderPeakStage: 0 }))) ===
      '["w5","contests","crises","scale","stage","food","ladder"]', JSON.stringify(G.lesserShort(withD({ w5: 0, contestsN: 2, crisesN: 1, rank: 'village', stage: 1, foodDeeds: false, ladderPeakStage: 0 }))));
    T.ok('the first waves still ease by later kinds (lesserWaveGaps)', G.lesserShort(withD({ w1: 3, w3: 4 })).length === 0 && G.lesserShort(withD({ w1: 3 }))[0] === 'waves-early');
    const real = G.lesserShort;
    G.lesserShort = () => [];
    const a = G.tableSeat().seat;
    G.lesserShort = () => ['w5'];
    const b = G.tableSeat().seat;
    G.lesserShort = real;
    T.ok('tableSeat follows lesserShort (PREPARED: [] -> lesser, ["w5"] -> none)', a === 'lesser' && b === 'none', a + ' / ' + b);
  }

  T.section('no seat, only a Producer short: the holder goes to meet one');
  {
    delete process.env.W5SEEK_FIRST;
    const G = await fresh();
    const { vid, says, plan, v } = stage(G, { seat: 'none', detail: withD({ w5: 0 }) });
    G.winPlanHavenTick(vid, 4, 4);
    T.ok('the plan retargets at wave 5, marked first', plan.w5seek === true && plan.needWave === 5 && plan.w5first === true, JSON.stringify(plan));
    const said = says.filter(firstWords);
    T.ok('it says the lesser seat waits on a Producer faced', said.length === 1 && !said.some(fullWords), JSON.stringify(says));
    T.ok('the first retarget is counted', (v.winPlanStats || {}).w5seekFirstRetargets === 1, JSON.stringify(v.winPlanStats));
    G.winPlanHavenTick(vid, 4, 4);
    T.ok('said once per state', says.filter(firstWords).length === 1);
    T.ok('before the Table is set the words name no table or seat', !(G.tableKnown && G.tableKnown()) && said.every(s => !/table|seat/i.test(s)), said[0]);
    T.ok('the words name no number or term', said.every(s => !/\d/.test(s.replace(/^[^:"]*/, '')) && !/w5|wave/i.test(s)), said[0]);

    // the Producer faced: seat still none because something else slipped -> stand down
    plan.stage = 'hunt';
    G.tableSeat = () => ({ seat: 'none', detail: withD({ w5: 1, crisesN: 1 }) });
    G.winPlanHavenTick(vid, 4, 4);
    T.ok('one Producer faced, no lesser seat wanting more: the seek stands down', plan.w5seek === false && plan.w5first === false && plan.stage === 'standing', JSON.stringify(plan));
  }
  {
    const G = await fresh();
    const { vid, says, plan } = stage(G, { seat: 'none', detail: withD({ w5: 0 }) });
    G.winPlanHavenTick(vid, 4, 4);
    G.tableSeat = () => ({ seat: 'lesser', detail: withD({ w5: 1 }) });
    G.winPlanHavenTick(vid, 4, 4);
    T.ok('one faced and the lesser seat open: it carries on for the second', plan.w5seek === true && plan.needWave === 5, JSON.stringify(plan));
    T.ok('and now says what the full seat wants', says.some(fullWords), JSON.stringify(says));
  }

  T.section('controls');
  {
    const G = await fresh();
    const { vid, says, plan } = stage(G, { seat: 'none', detail: withD({ w5: 0, contestsN: 2 }) });
    G.winPlanHavenTick(vid, 4, 4);
    T.ok('another term short too: no retarget, no words', !plan.w5seek && plan.needWave === 3 && says.filter(firstWords).length === 0, JSON.stringify(plan));
  }
  {
    process.env.W5SEEK_FIRST = '0';
    const G = await fresh();
    const { vid, says, plan } = stage(G, { seat: 'none', detail: withD({ w5: 0 }) });
    G.winPlanHavenTick(vid, 4, 4);
    T.ok('W5SEEK_FIRST=0: the old rule, no retarget', !plan.w5seek && plan.needWave === 3 && says.length === 0, JSON.stringify(plan));
    delete process.env.W5SEEK_FIRST;
  }
  {
    const G = await fresh();
    const { vid, says, plan } = stage(G, { seat: 'none', detail: withD({ w5: 0 }) });
    G.unlockedWave = () => 4;
    G.winPlanHavenTick(vid, 4, 4);
    T.ok('the fifth draft not released: no retarget', !plan.w5seek && plan.needWave === 3);
  }
  {
    const G = await fresh();
    const { vid, says, plan } = stage(G, { seat: 'lesser', detail: withD({ w5: 1 }) });
    G.winPlanHavenTick(vid, 4, 4);
    T.ok('the lesser-seat seek is unchanged: wants two, not marked first', plan.w5seek === true && plan.w5first === false && says.filter(fullWords).length === 1 && !says.some(firstWords), JSON.stringify(says));
  }
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
