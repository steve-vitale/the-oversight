'use strict';
// The villager decision core (docs/VILLAGER-BRAIN.md §4-5, src/js/villager-brain.js):
// one scoring pass — base weight × product of curves read from the villager's
// own belief state — a ×1.15 commitment that persists across days while the
// candidate is still on the list, and a weighted pick among the top 3 on a
// deterministic per-villager stream. Each property has a failing control.
const K = require('./lib'), T = K.reporter('villager-decision-core');
const MANDATORY = ['personality', 'trust', 'danger_belief', 'village_need'];

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const ids = (v.roster || []).filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
  T.ok('fixture: at least three living villagers', ids.length >= 3, String(ids.length));
  if (ids.length < 3) return T.done();
  const [a, b, c] = ids;
  G.stockPantry(20000, 'test');
  v.water = v.water || {}; v.water.clean = 2000; v.water.dirty = 0;
  v.gossip = [];
  for (const id of ids) {
    const n = G.npcNeeds(id); n.hunger = 10; n.energy = 80; n.social = 40; n.fear = 10;
    G.npcSetNode(id, hx, hy);
    (v.health = v.health || {})[id] = 100;
  }
  const brain = () => (v.vbrain = v.vbrain || {});
  const reset = (vid) => {
    const br = brain();
    for (const k of ['commit', 'pursuit', 'seq', 'perception']) if (br[k]) delete br[k][vid];
    br.logs = [];
  };
  const setTemper = (vid, t) => { const p = G.getPerson(vid); p.personality = p.personality || {}; p.personality.temperament = t; };
  const setOrigin = (vid, tier) => { const br = brain(); br.origin = br.origin || {}; br.origin[vid] = tier; };
  const base = () => [
    { kind: 'HAVEN_CHORE', w: 2.0, chore: 'fire' },
    { kind: 'FORAGE', w: 2.0 },
    { kind: 'EXPLORE', w: 2.0 },
  ];
  const scoreOf = (log, kind) => (log.candidates.find(x => x.kind === kind) || {}).score;
  const curveOf = (cand, id) => { const x = (cand.considerations || []).find(k => k.id === id); return x ? x.curve : undefined; };

  T.section('one scoring pass: product of curves over the shared inputs');
  reset(a); setTemper(a, 'steady'); setOrigin(a, 'local');
  G.vbrainScorePick(a, base(), { rng: () => 0 });
  let log = G.vbrainLastLog(a);
  T.ok('the log keeps its shape (mode, pick, candidates, pickSrc, corePick)', !!log && log.mode === 'lottery' && !!log.pick && Array.isArray(log.candidates) && 'pickSrc' in log && 'corePick' in log && 'override' in log);
  T.ok('every candidate consumes all four mandatory shared inputs', log.candidates.every(cd => MANDATORY.every(id => {
    const cv = curveOf(cd, id); return typeof cv === 'number' && cv >= 0 && cv <= 1;
  })), JSON.stringify(log.candidates.map(cd => cd.considerations.map(k => k.id))));
  // recompute: base × compensated product (× 1.15 when committed)
  const recomputed = log.candidates.every(cd => {
    const cons = cd.considerations.filter(k => typeof k.curve === 'number');
    let prod = 1; for (const k of cons) prod *= k.curve;
    const comp = prod + (1 - prod) * (1 - 1 / cons.length) * prod;
    const commit = cd.considerations.some(k => k.id === 'commitment') ? 1.15 : 1;
    const want = cd.considerations[0].raw * comp * commit;
    return Math.abs(want - cd.score) < 0.02;
  });
  T.ok('score = base weight × compensated product of the logged curves', recomputed, JSON.stringify(log.candidates.map(cd => [cd.kind, cd.score, cd.utility])));
  T.ok('equal base weights do not score equal: the curves decide', new Set(log.candidates.map(cd => cd.score)).size > 1, JSON.stringify(log.candidates.map(cd => cd.score)));

  T.section('personality, heard danger and believed need shape the same candidates');
  reset(a); setTemper(a, 'bold'); G.vbrainScorePick(a, base(), { rng: () => 0 });
  const boldExplore = scoreOf(G.vbrainLastLog(a), 'EXPLORE'), boldChore = scoreOf(G.vbrainLastLog(a), 'HAVEN_CHORE');
  reset(a); setTemper(a, 'cautious'); G.vbrainScorePick(a, base(), { rng: () => 0 });
  const shyExplore = scoreOf(G.vbrainLastLog(a), 'EXPLORE'), shyChore = scoreOf(G.vbrainLastLog(a), 'HAVEN_CHORE');
  T.ok('a bold villager scores ranging higher and hall work lower than a cautious one', boldExplore > shyExplore && boldChore < shyChore, JSON.stringify({ boldExplore, shyExplore, boldChore, shyChore }));
  // danger: only the villager who HEARD the raid bends
  setTemper(a, 'steady'); setTemper(b, 'steady'); setOrigin(b, 'local');
  v.gossip = [{ action: 'raid', day: G.state.scholar.day, heard: [a] }];
  reset(a); reset(b);
  G.vbrainScorePick(a, base(), { rng: () => 0 }); const heard = scoreOf(G.vbrainLastLog(a), 'EXPLORE');
  G.vbrainScorePick(b, base(), { rng: () => 0 }); const unheard = scoreOf(G.vbrainLastLog(b), 'EXPLORE');
  T.ok('a raid bends ranging down for the villager who heard of it', heard < unheard, JSON.stringify({ heard, unheard }));
  T.ok('control: the villager nobody told scores as if there were no raid', (() => {
    v.gossip = []; reset(b); G.vbrainScorePick(b, base(), { rng: () => 0 });
    return scoreOf(G.vbrainLastLog(b), 'EXPLORE') === unheard;
  })());
  v.gossip = [];

  T.section('a zero curve is a gate');
  reset(a);
  v.gardenKeeper = a;
  // The keeper is held on a day the beds have work (gardenWorkDue; w9
  // 2026-12-18, changed on purpose: the keeper was held every day).
  const workDue = G.gardenWorkDue; G.gardenWorkDue = () => true;
  G.vbrainScorePick(a, base().concat([{ kind: 'DUTY', dutyTask: 'forage', w: 50, vbrainSrc: 'duty' }]), { rng: () => 0 });
  G.gardenWorkDue = workDue;
  log = G.vbrainLastLog(a);
  T.ok('the standing garden keeper\'s DUTY ad scores zero and cannot win', scoreOf(log, 'DUTY') === 0 && log.pick !== 'DUTY', JSON.stringify({ duty: scoreOf(log, 'DUTY'), pick: log.pick }));
  v.gardenKeeper = null;
  reset(a);
  G.vbrainScorePick(a, base().concat([{ kind: 'DUTY', dutyTask: 'forage', w: 50, vbrainSrc: 'duty' }]), { rng: () => 0 });
  T.ok('control: without the gate the same ad wins', G.vbrainLastLog(a).pick === 'DUTY');

  T.section('weighted pick among the top 3');
  reset(c); setTemper(c, 'steady'); setOrigin(c, 'local');
  const four = () => base().concat([{ kind: 'TRAPS', w: 0.2 }]);
  const picked = {};
  for (let i = 0; i < 300; i++) {
    brain().pursuit && delete brain().pursuit[c]; // isolate the pick from the commitment bonus
    G.vbrainScorePick(c, four());
    const L = G.vbrainLastLog(c);
    picked[L.pick] = (picked[L.pick] || 0) + 1;
  }
  T.ok('all three near-tied candidates get picked', ['HAVEN_CHORE', 'FORAGE', 'EXPLORE'].every(k => (picked[k] || 0) >= 30), JSON.stringify(picked));
  T.ok('a candidate far below the best never joins the pool', !picked.TRAPS, JSON.stringify(picked));
  log = G.vbrainLastLog(c);
  T.ok('the pool is logged, at most three, best first', Array.isArray(log.pool) && log.pool.length === 3 && log.pool[0].score >= log.pool[1].score && log.pool[1].score >= log.pool[2].score, JSON.stringify(log.pool));
  // the probe seam: a supplied roll walks the pool in score order
  reset(c);
  G.vbrainScorePick(c, four(), { rng: () => 0 }); const first = G.vbrainLastLog(c);
  reset(c);
  G.vbrainScorePick(c, four(), { rng: () => 0.999 }); const last = G.vbrainLastLog(c);
  T.ok('roll 0 takes the top score, roll ~1 the third', first.pick === first.pool[0].kind && last.pick === last.pool[2].kind, JSON.stringify({ first: first.pick, last: last.pick, pool: first.pool }));
  T.ok('a duty ad and the plain errand for the same work share one place in the pool', (() => {
    reset(c);
    G.vbrainScorePick(c, base().concat([{ kind: 'DUTY', dutyTask: 'forage', w: 2.1, vbrainSrc: 'duty' }]), { rng: () => 0 });
    const pool = G.vbrainLastLog(c).pool;
    return pool.filter(p => p.kind === 'FORAGE' || (p.kind === 'DUTY' && p.task === 'forage')).length === 1;
  })());

  T.section('no Math.random, and the same state picks the same way');
  const realRandom = Math.random;
  let drew = 0;
  Math.random = function () { drew++; return realRandom(); };
  let seqA, seqB;
  try {
    reset(c); seqA = []; for (let i = 0; i < 40; i++) { G.vbrainScorePick(c, four()); seqA.push(G.vbrainLastLog(c).pick); }
    reset(c); seqB = []; for (let i = 0; i < 40; i++) { G.vbrainScorePick(c, four()); seqB.push(G.vbrainLastLog(c).pick); }
  } finally { Math.random = realRandom; }
  T.ok('the scorer draws nothing from Math.random', drew === 0, 'draws=' + drew);
  T.ok('replaying from the same brain state gives the same picks', seqA.join() === seqB.join());
  T.ok('...and the picks vary (it is not an argmax)', new Set(seqA).size > 1, seqA.join());

  T.section('the commitment persists across days while the reason holds');
  reset(a); setTemper(a, 'steady');
  const day0 = G.state.scholar.day;
  G.vbrainScorePick(a, base(), { rng: () => 0.999 }); // take the third: not the natural favourite
  const pursued = G.vbrainLastLog(a).pick;
  const plain = scoreOf(G.vbrainLastLog(a), pursued);
  G.state.scholar.day = day0 + 1;
  G.vbrainLogGate(a, 'REST', 'low_energy', null); // an emergency in between is an interruption, not a new pursuit
  G.state.scholar.day = day0 + 2;
  G.vbrainScorePick(a, base(), { rng: () => 0 });
  log = G.vbrainLastLog(a);
  const cand = log.candidates.find(x => x.kind === pursued);
  T.ok('two days and one REST gate later the pursuit still carries ×1.15', cand.considerations.some(k => k.id === 'commitment' && k.raw === 1.15) && Math.abs(cand.score - plain * 1.15) < 0.02, JSON.stringify({ pursued, plain, now: cand.score }));
  const commitRec = G.vbrainCommit(a);
  T.ok('the commitment record carries how long it has stood', commitRec.kind === log.pick && (log.pick !== pursued || (commitRec.sinceDay === day0 && commitRec.days >= 2)), JSON.stringify(commitRec));
  // the reason no longer holds: the candidate is not on the list
  G.state.scholar.day = day0 + 3;
  G.vbrainScorePick(a, base().filter(x => x.kind !== pursued), { rng: () => 0 });
  T.ok('a pursuit that is not on the list wins nothing', G.vbrainLastLog(a).pick !== pursued);
  // failing control: no stored pursuit, no bonus
  reset(a);
  G.state.scholar.day = day0 + 4;
  G.vbrainScorePick(a, base(), { rng: () => 0 });
  const bare = G.vbrainLastLog(a).candidates.find(x => x.kind === pursued);
  T.ok('control: with the pursuit cleared the same candidate scores without it', !bare.considerations.some(k => k.id === 'commitment') && Math.abs(bare.score - plain) < 0.02, JSON.stringify({ plain, bare: bare.score }));
  // staleness: a pursuit left alone goes cold
  reset(a);
  G.vbrainScorePick(a, base(), { rng: () => 0.999 });
  G.state.scholar.day = day0 + 4 + 5;
  G.vbrainScorePick(a, base(), { rng: () => 0 });
  T.ok('a pursuit untouched for five days is forgotten', !G.vbrainLastLog(a).candidates.some(x => x.considerations.some(k => k.id === 'commitment')));
  G.state.scholar.day = day0;

  T.section('every feeder is a scored candidate; a standing order stays binding');
  reset(a);
  const withOrder = () => base().concat([{ kind: 'ASSIGN', assignTask: 'water', dutyTask: 'water', w: 99, vbrainSrc: 'assign' }]);
  let obeyed = 0;
  for (const roll of [0, 0.25, 0.5, 0.75, 0.999]) { reset(a); G.vbrainScorePick(a, withOrder(), { rng: () => roll }); if (G.vbrainLastLog(a).override === 'assign_standing') obeyed++; }
  T.ok('a standing assignment wins at every roll', obeyed === 5, 'obeyed=' + obeyed);
  reset(a);
  const mat = G.vbrainScorePick(a, withOrder(), { rng: () => 0 });
  T.ok('...and objPick is handed an objective kind to materialize', !!mat && !mat.vbrainSrc && G.vbrainLastLog(a).corePick === mat.kind, JSON.stringify(mat));
  // a bond ad can now win, and winning it means going to see the person
  reset(a);
  G.vbrainScorePick(a, base().concat([{ kind: 'PROPOSE_BOND', w: 9, targetVid: b, bondAct: 'propose', vbrainSrc: 'bond_init' }]), { rng: () => 0 });
  log = G.vbrainLastLog(a);
  T.ok('a PROPOSE_BOND ad can win the dawn', log.pick === 'PROPOSE_BOND' && log.override === 'bond_candidate', JSON.stringify({ pick: log.pick, override: log.override }));
  const obj = { kind: 'HAVEN_CHORE', purpose: 'chore', indoor: true, state: 'indoor', chore: 'fire', tx: hx, ty: hy };
  G.vbrainAlignObjective(a, obj, hx, hy);
  T.ok('...and it is acted out as a visit to that person', obj.kind === 'VISIT' && obj.targetVid === b, JSON.stringify(obj));
  T.ok('the pick trusts a person they trust more', (() => {
    const p = G.getPerson(a); p.trust = p.trust || {};
    const visit = () => [{ kind: 'VISIT', w: 2, targetVid: b }, { kind: 'HAVEN_CHORE', w: 0.1 }];
    p.trust[b] = 0; reset(a); G.vbrainScorePick(a, visit(), { rng: () => 0 }); const cold = scoreOf(G.vbrainLastLog(a), 'VISIT');
    p.trust[b] = 90; reset(a); G.vbrainScorePick(a, visit(), { rng: () => 0 }); const warm = scoreOf(G.vbrainLastLog(a), 'VISIT');
    p.trust[b] = 0;
    return warm > cold;
  })());

  T.section('wired into the live dawn');
  reset(a);
  const o = G.objOf(a); o.kind = 'idle'; o.state = 'idle';
  G.objPick(a, hx, hy);
  log = G.vbrainLastLog(a);
  T.ok('objPick decides through the scorer and leaves the scored log', !!log && (log.mode === 'gate' || (log.scorer === 'utility_top3' && log.candidates.length >= 2)), JSON.stringify(log && { mode: log.mode, scorer: log.scorer }));
  T.ok('objectives no longer hands the scorer its Math.random stream', !/vbrainScorePick\(vid, cands, \{ rng: R \}\)/.test(K.readSrc('src/js/villager-objectives.js')));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
