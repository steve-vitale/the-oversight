#!/usr/bin/env node
// Pulling weight (Steve 2026-11-15: "most activities should count towards
// pulling weight"). Deeds with a "work" value in tracks.json credit the
// doer's dated work ledger; freeloaderTick subtracts the trailing-7-day work
// rate from net pantry take. A bearer who eats 3000 kcal/day from the pantry
// but hunts and fights daily is pulling weight; the same appetite with no
// work is still a drain and still reaches the vote.
// Failing control: strip the deed table's work values and the hunter is
// condemned again.
// Usage: node scripts/godpath/test-pull-weight.js
const K = require('./lib');
const R = K.reporter('test-pull-weight');

// o.burn: the bearer's burn clock runs (off for the deed-ledger checks);
// o.take: kcal taken a day (default 3000); o.hoard: the take lands in the pack.
function run(Game, vid, deedsPerDay, days, o) {
  o = o || {};
  const v = Game.state.village;
  v.freeload = {}; v.contribHist = {}; v.contribLog = {};
  v.takeHist = {}; v.giveHist = {}; v.workHist = {};
  const s = Game.state.scholar;
  s.deedDay = {}; v.npcDeedDay = {};
  const _vote = Game.freeloadVote;
  let voted = false;
  Game.freeloadVote = function (id) { if (id === vid) voted = true; };
  const doer = Game.isPlayer(vid) ? 'player' : vid;
  for (let d = 1; d <= days; d++) {
    s.day = d;
    v.takeHist[vid] = (v.takeHist[vid] || []).filter(e => e.day >= d - 7);
    const take = o.take || 3000;
    v.takeHist[vid].push({ day: d, kcal: take });
    if (o.hoard) s.inventory.push({ id: 'test_ration', name: 'ration', kcalEach: take, units: 1 });
    for (const deed of deedsPerDay) Game.creditDeed(doer, deed);
    if (!o.burn) v._bearerBurn = null;
    Game.freeloaderTick(v);
  }
  Game.freeloadVote = _vote;
  const fl = (v.freeload || {})[vid] || {};
  return { days: fl.days || 0, voted, rate: Math.round(Game.workRate7(vid)) };
}

(async () => {
  const Game = await K.load({ seed: 20261115 });
  K.newRun(Game);
  let s0 = Game.state.scholar;
  const pid = Game.villagerId;
  const work = ['hunting', 'hunting', 'fight_won'];

  R.section('player');
  const idle = run(Game, pid, [], 20);
  R.ok('idle 3000/day eater is condemned and voted on', idle.voted && idle.days >= 12, JSON.stringify(idle));
  const hunter = run(Game, pid, work, 20);
  R.ok('work ledger records the deeds (~1900 kcal/day)', hunter.rate >= 1800 && hunter.rate <= 2000, JSON.stringify(hunter));
  R.ok('hunter/fighter with the same appetite is not condemned', hunter.days === 0 && !hunter.voted, JSON.stringify(hunter));
  const capped = run(Game, pid, ['hunting', 'hunting', 'hunting', 'hunting', 'hunting'], 20);
  R.ok('per-day cap applies to work too (5 hunts credit 2 x 600)', capped.rate === 1200, JSON.stringify(capped));
  const grief = run(Game, pid, ['death_in_family'], 20);
  R.ok('grief is not work', grief.rate === 0 && grief.voted, JSON.stringify(grief));

  R.section("the bearer's burn (food taken and burned on a working day)");
  s0 = Game.state.scholar; s0.inventory = s0.inventory.filter(i => !(i && i.kcalEach > 0));
  const worker = run(Game, pid, ['foraging'], 20, { burn: true, take: 4500 });
  R.ok('a working bearer who burns 4500/day is not condemned', !worker.voted && worker.days === 0, JSON.stringify(worker));
  s0.inventory = s0.inventory.filter(i => !(i && i.kcalEach > 0));
  const hoarder = run(Game, pid, ['foraging'], 20, { burn: true, take: 4500, hoard: true });
  R.ok('a bearer whose takes pile up in the pack earns no burn credit and is voted on', hoarder.voted, JSON.stringify(hoarder));
  s0.inventory = s0.inventory.filter(i => !(i && i.kcalEach > 0));
  const idleBurn = run(Game, pid, [], 20, { burn: true, take: 4500 });
  R.ok('idle eating is never fuel (no deed, no burn credit)', idleBurn.voted && idleBurn.rate === 0, JSON.stringify(idleBurn));
  const ctlBurn = run(Game, pid, ['foraging'], 20, { burn: false, take: 4500 });
  R.ok('control: without the burn clock the same working bearer is voted on', ctlBurn.voted, JSON.stringify(ctlBurn));

  R.section('villager parity');
  const npc = (Game.state.village.roster || []).find(id => !Game.isPlayer(id));
  // DESIGN CHANGE ON PURPOSE (2026-12-16, foodStore.js deedForHaven; Steve
  // 2026-12-15: "To varying degree of selfishness depending on personality."):
  // pulling weight is work given to Haven. On a Haven duty a villager's deed
  // counts whole, the same as the bearer's; on their own pursuit it counts by
  // the share their nature gives Haven. The parity claim is for the same
  // work done for Haven; the first resident on this seed is now a hoarder.
  const v0 = Game.state.village; v0.assignments = v0.assignments || {};
  const asg0 = v0.assignments[npc];
  v0.assignments[npc] = { task: 'hunt' };
  const npcHunter = run(Game, npc, work, 20);
  R.ok('a villager doing the same work for Haven is credited the same', npcHunter.rate === hunter.rate && !npcHunter.voted, JSON.stringify(npcHunter));
  delete v0.assignments[npc]; if (asg0) v0.assignments[npc] = asg0;
  const share = 1 - Game.selfishness(npc);
  const ownHunter = run(Game, npc, work, 20);
  R.ok('on their own pursuit the same work is credited at the share they give Haven', Math.abs(ownHunter.rate - Math.round(hunter.rate * share)) <= 1, JSON.stringify({ ownHunter, share }));

  R.section('failing control');
  const T = Game.trackData();
  const saved = {};
  for (const [k, d] of Object.entries(T.deeds)) { saved[k] = d.work; delete d.work; }
  const ctl = run(Game, pid, work, 20);
  R.ok('control: without deed work values the hunter is condemned again', ctl.voted && ctl.rate === 0, JSON.stringify(ctl));
  for (const [k, w] of Object.entries(saved)) if (w != null) T.deeds[k].work = w;

  R.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
