'use strict';
// The named-class regression fix (2026-11-14). After the decision core the
// share of living villagers with a named class fell (72 seeds: 11.3% ->
// 1.3%). Three causes, three fixes, each with a failing control:
//  1. the build brain had no pull toward ONE god path (the System names a
//     class only on a strict lead of 3+): villagerCalling + the calling term
//     in buildScore (villager-build.js);
//  2. the dawn core never asked "does this earn me anything?": the growth
//     consideration (villager-brain.js);
//  3. the errands villagers now choose most earned no deed the bearer would
//     earn for the same act: a first walk on new ground (discovery), food
//     carried home from foraging, a landed visit (conversation), a snare
//     catch (trapping).
const K = require('./lib'), T = K.reporter('villager-class-growth');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const ids = (v.roster || []).filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
  T.ok('fixture: two living villagers', ids.length >= 2);
  const [a, b] = ids;
  G.state.systemArrived = true;
  const abs = (G.data.abilities || []).filter(x => x.lane === 'magic' && x.path);
  const byPath = {};
  for (const x of abs) (byPath[x.path] = byPath[x.path] || []).push(x.id);
  const paths = Object.keys(byPath).filter(p => byPath[p].length >= 4);
  const [P, Q] = paths;
  T.ok('fixture: two god paths with four abilities each', !!P && !!Q);

  T.section('1. the calling: a villager builds toward one path');
  v.npcAbilities = v.npcAbilities || {};
  v.npcAbilities[a] = [byPath[P][0], byPath[P][1]];
  v.npcKnow = v.npcKnow || {}; v.npcKnow[a] = {};
  const call = G.villagerCalling(a);
  T.ok('their leading held path is the calling', call && call.path === P && call.lead, JSON.stringify(call));
  const onPath = byPath[P][2], offPath = byPath[Q][0];
  const sOn = G.buildScore(a, onPath, { onSheet: true, noTarget: true });
  const sOff = G.buildScore(a, offPath, { onSheet: true, noTarget: true });
  G.buildDisableCalling = true;
  const cOn = G.buildScore(a, onPath, { onSheet: true, noTarget: true });
  const cOff = G.buildScore(a, offPath, { onSheet: true, noTarget: true });
  G.buildDisableCalling = false;
  T.ok('an ability on the calling scores up by the calling term', sOn > cOn, JSON.stringify({ sOn, cOn }));
  T.ok('control: the off-path ability is not raised by it', sOff <= cOff, JSON.stringify({ sOff, cOff }));
  // a rival path held level with the calling
  v.npcAbilities[a] = [byPath[P][0], byPath[P][1], byPath[Q][0]];
  const rival = G.buildScore(a, byPath[Q][1], { onSheet: true, noTarget: true });
  G.buildDisableCalling = true;
  const rivalOff = G.buildScore(a, byPath[Q][1], { onSheet: true, noTarget: true });
  G.buildDisableCalling = false;
  T.ok('an ability that would level a second path with the calling scores down', rival < rivalOff, JSON.stringify({ rival, rivalOff }));
  const bearer = G.buildScore('player', onPath, { onSheet: true });
  G.buildDisableCalling = true;
  const bearerOff = G.buildScore('player', onPath, { onSheet: true });
  G.buildDisableCalling = false;
  T.ok('the bearer\'s bots score as before (villagers only)', bearer === bearerOff, JSON.stringify({ bearer, bearerOff }));
  v.npcAbilities[a] = [];
  const noneCall = G.villagerCalling(a);
  T.ok('with nothing held, the calling is their old job\'s path (or none)', noneCall === null || (noneCall.lead === false && noneCall.count === 0), JSON.stringify(noneCall));

  T.section('2. the growth consideration: work that earns the next level');
  for (const id of ids) { const n = G.npcNeeds(id); n.hunger = 10; n.energy = 80; G.npcSetNode(id, hx, hy); (v.health = v.health || {})[id] = 100; }
  G.stockPantry(40000, 'test');
  v.water = v.water || {}; v.water.clean = 3000;
  v.gossip = [];
  const x = G.npcXp(b);
  const th = G.trackData().thresholds;
  x.field = th[1] - 1; // one deed from a field level
  const cands = () => [{ kind: 'FORAGE', w: 2 }, { kind: 'WATER', w: 2 }];
  const br = (v.vbrain = v.vbrain || {});
  const reset = () => { for (const k of ['commit', 'pursuit', 'seq', 'perception']) if (br[k]) delete br[k][b]; br.logs = []; };
  const sc = (log, kind) => (log.candidates.find(c => c.kind === kind) || {}).score;
  const growthOf = (log, kind) => { const c = log.candidates.find(cc => cc.kind === kind); const k = c && c.considerations.find(z => z.id === 'growth'); return k ? k.curve : undefined; };
  reset(); G.vbrainScorePick(b, cands(), { rng: () => 0 });
  let log = G.vbrainLastLog(b);
  T.ok('foraging (a field deed) one step from a field level reads growth near 1', growthOf(log, 'FORAGE') > 0.97, JSON.stringify(log.candidates.map(c => [c.kind, c.score])));
  T.ok('hauling water (no deed) reads lower', growthOf(log, 'WATER') < 1);
  const fwOn = sc(log, 'FORAGE') / sc(log, 'WATER');
  G.vbrainDisableGrowth = true; reset(); G.vbrainScorePick(b, cands(), { rng: () => 0 });
  log = G.vbrainLastLog(b);
  const fwOff = sc(log, 'FORAGE') / sc(log, 'WATER');
  G.vbrainDisableGrowth = false;
  T.ok('control: growth off, the two are back to their old ratio', fwOn > fwOff && growthOf(log, 'FORAGE') === undefined, JSON.stringify({ fwOn, fwOff }));
  v.water.clean = 0; reset(); G.vbrainScorePick(b, cands(), { rng: () => 0 });
  log = G.vbrainLastLog(b);
  T.ok('a dry cistern flattens it: the village need comes first', growthOf(log, 'WATER') > 0.9, String(growthOf(log, 'WATER')));
  v.water.clean = 3000;

  T.section('3. the errands villagers do now earn the bearer\'s deeds');
  const tracks = () => JSON.stringify(G.npcXp(a));
  const xp = (t) => G.npcXp(a)[t] || 0;
  const ob = K.readSrc('src/js/villager-objectives.js'), gm = K.readSrc('src/js/game.js');
  T.ok('a landed visit credits conversation (outdoor and at home)', (ob.match(/creditDeed\(rid, 'conversation'\)/g) || []).length >= 2);
  T.ok('a snare catch credits trapping', /if \(_ln\.kcal \+ _ln\.pitKcal > 0\) \{ try \{ if \(this\.creditDeed\) this\.creditDeed\(vid, 'trapping'\)/.test(ob));
  T.ok('food carried home from a forage errand credits foraging', /forage errand deed/.test(gm));
  // first walk: discovery, once per new node, never home
  G.npcSetNode(a, hx, hy);
  const o = G.objOf(a); o.kind = 'EXPLORE'; o.state = 'out'; o.tx = hx + 2; o.ty = hy; o.partsLeft = 4; o.tightness = 3;
  const before = xp('field');
  const node = G.npcNode(a);
  (v.away = v.away || {})[a] = { nx: hx, ny: hy, purpose: 'explore', sinceDay: G.state.scholar.day, duration: 8 };
  const deedDay = ((v.npcDeedDay || {})[a] || {}); delete deedDay.discovery;
  let walked = 0;
  for (let i = 0; i < 6 && walked < 1; i++) {
    const n0 = G.npcNode(a);
    G.objAwayStep(a, n0, v.away[a], hx, hy);
    const n1 = G.npcNode(a);
    if (n1.nx !== hx || n1.ny !== hy) walked++;
  }
  T.ok('fixture: they stepped off home', walked >= 1, JSON.stringify(G.npcNode(a)));
  T.ok('a first step on new ground is a discovery deed', xp('field') > before, tracks());
  const after1 = xp('field');
  const n2 = G.npcNode(a);
  G.vbrainNotePlace(a, n2.nx, n2.ny);
  T.ok('ground already walked is not new: the visit count says so', G.vbrainPlaceVisits(a, n2.nx, n2.ny) >= 1);
  // control: the same step when their own memory says they have walked it
  const realVisits = G.vbrainPlaceVisits;
  G.vbrainPlaceVisits = () => 1;
  delete ((v.npcDeedDay || {})[a] || {}).discovery;
  o.state = 'out'; o.partsLeft = 4; o.tx = hx + 3;
  const b2 = xp('field');
  G.objAwayStep(a, G.npcNode(a), v.away[a], hx, hy);
  T.ok('control: ground they remember walking earns no discovery', xp('field') === b2, tracks());
  G.vbrainPlaceVisits = realVisits;
  delete v.away[a];
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
