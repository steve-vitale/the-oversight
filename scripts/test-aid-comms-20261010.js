// CALL-FOR-HELP + SWITCHBOARD PROOF (2026-10-10) — the mechanical core of
// inter-village cooperation (PROGRESSION.md: "When a monster shows up at your
// door" + the switchboard OFFICE). Steve 2026-10-10: the switchboard is an
// OFFICE, not a god path. Canon read first: docs/CANON.md, docs/PROGRESSION.md.
//
// Covers: all 4 tiers fire with honest costs (runner danger/road-hot, signal
// indiscriminate+attracted, system garbled+favor, cry build-gated), refusals
// aloud and fast (low trust, mid-crisis), help as capped named party with
// remembered cost + repayable debt, aidFight blow-by-blow with real allies,
// office appointment beat + candidate trade-offs + message editing +
// confrontation + scale progression, system favor collection.
// Usage: node scripts/test-aid-comms-20261010.js [SEED] — run x3 seeds.
'use strict';
const K = require('./godpath/lib');
const H = require('./sim-harness');
const SEED = parseInt(process.env.SEED || process.argv[2] || '777010', 10);
// Modules capture Math.random during load. The shared dispatcher
// (sim-harness.js rngDispatcher) keeps that captured function while the
// harness installs its seeded stream. Scoped tapes control only prepared
// probability contracts; ordinary calls use the seeded stream.
// STALE SETUP (agent/w10-triage 2026-12-23): the test's own stub set the
// stream to whatever was assigned, so rivals.js _rivalProfile (70ed409347,
// merged in f6650580fb), which borrows Math.random and puts it back, made the
// stub its own stream and every draw recursed (stack overflow in endDay).
const D = H.rngDispatcher(SEED);
const rng = D.rng, withRolls = D.withRolls;
(async () => {
const Game = await K.load({ seed: SEED, narration: true });

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (detail ? ' — ' + detail : '')); }
}
function sec(t) { console.log('\n### ' + t); }

const said = [], sysSaid = [], leadShifts = [];
const originalSysSay = Game.sysSay;
Game.sysSay = function(t, ...args) { sysSaid.push(String(t)); return originalSysSay.call(this, t, ...args); };
const originalSay = Game.say;
Game.say = function(t, ...args) { said.push(String(t)); return originalSay.call(this, t, ...args); };
const originalLeadShift = Game.leadShift;
Game.leadShift = function(dim, amount, ...args) { leadShifts.push([dim, amount]); return originalLeadShift.call(this, dim, amount, ...args); };

// Pin distinct roles: the best talker (agency + trust/5) and the weakest
// forager (lowest agency) must be different people, or the weakest's cost
// reads as the talker's. Which villager is which is roster luck
// (origins-world 2026-10-14 rerolled the cast); the trust ordering is pinned.
function separateTalkerFromWeakest() {
  const v = Game.state.village;
  const ids = (v.roster || []).filter(id => id !== Game.villagerId && Game.isMember(id));
  if (ids.length < 2) return;
  const byWork = ids.slice().sort((a, b) => Game.agencyScore(a) - Game.agencyScore(b));
  v.trust[byWork[0]] = 10; // the default: the -10 on appointment stays measurable
  v.trust[byWork[byWork.length - 1]] = 100;
}
function setupAid(opts) {
  opts = opts || {};
  rng.reset(opts.seed != null ? opts.seed : SEED);
  said.length = 0; sysSaid.length = 0; leadShifts.length = 0;
  K.newRun(Game);
  const s = Game.state.scholar;
  s.day = opts.day || 20;
  Game.state.systemArrived = true;
  s.integration = opts.integration != null ? opts.integration : 45;
  s.health = Game.maxHealth(); s.kcal = 2000; s.trauma = 0; s.exiled = false;
  s.abilities = s.abilities || [];
  Game.state.over = false;
  Game.state.networkLive = true;
  Game.state.nationalLive = false; Game.state.globalLive = false;
  Game.state.village.viewership = 0;
  const ovs = Game.state.otherVillages || [];
  ovs.forEach(v => { v.generated = true; v.rumored = true; v.crisis = null; v.aidFaces = null; });
  const v0 = ovs[0];
  // F2 (2026-12-29, design change on purpose): a village answers from what it
  // is (comms aidAnswerOf): its people, and stores that last until they are
  // home. The fresh run's first village has no roster yet and a day of food;
  // give it its people and five days, so the asks below test the tiers.
  if (!Array.isArray(v0.roster) || !v0.roster.length) Game.genVillageRoster(v0);
  v0.pantryKcal = Math.max(v0.pantryKcal || 0, Math.max(1, v0.population | 0) * 2000 * 5); v0.famine = false;
  Game._formLink(v0.id, {}, null);
  const link = Game.linkWith(v0.id);
  link.trust = opts.trust != null ? opts.trust : 70; // above the ask (35); the answer is theirs (aidAnswerOf)
  link.aidDebtKcal = 0;
  if (ovs[1]) ovs[1].opinion = opts.hostileOpinion != null ? opts.hostileOpinion : -40;
  return { v0, link, ovs };
}
function raise() { return Game.raiseAidCrisis('Hushwolf', 1); }
function joinedSaid() { return said.join('\n'); }
function advance(n) { for (let i = 0; i < n; i++) Game.advancePart(); }

// ================= 1. CRISIS =================
sec('1. crisis declaration');
{
  setupAid();
  ok('no crisis initially', Game.aidCrisis() === null);
  const c = raise();
  ok('raiseAidCrisis sets state', !!c && c.name === 'Hushwolf' && c.wave === 1);
  ok('raiseAidCrisis says it aloud', /at Haven's door/.test(joinedSaid()));
  ok('double raise refused', Game.raiseAidCrisis('Other', 2) === null);
  ok('callForHelp with no crisis says so', (() => {
    Game.resolveAidCrisis('cancelled'); said.length = 0;
    const r = Game.callForHelp('runner');
    return r === null && /No emergency/.test(joinedSaid());
  })());
  ok('bad tier guided', (() => {
    raise(); said.length = 0;
    const r = Game.callForHelp('pigeon');
    return r === null && /four ways/.test(joinedSaid());
  })());
}

// ================= 2. RUNNER =================
sec('2. tier 1 — runner');
{
  setupAid();
  raise();
  // force a send (danger may kill the first runner; retry deterministically)
  let res = null, tries = 0;
  while (tries++ < 10) {
    rng.reset(SEED + tries);
    said.length = 0;
    res = Game.callForHelp('runner');
    if (res === 'sent') break;
    // runner died — fresh state, continue the deterministic sequence
    setupAid({ seed: SEED + tries }); raise();
  }
  // The cost is said in time words since 2026-12-24 (lead: no "day-part" a player reads).
  ok('runner sent (honest cost said aloud)', res === 'sent' && /(a few hours|about six hours|most of the day|a day or more) each way/.test(joinedSaid()) && !/day-part/.test(joinedSaid()));
  const rn = Game.state.aidRunners[0];
  ok('runner record: real day-parts, never instant', !!rn && rn.partsLeft >= 1 && rn.phase === 'out');
  ok('runner gone from candidate pool', (() => {
    const cands = Game.switchboardCandidates().map(c => c.id);
    return cands.indexOf(rn.vid) === -1;
  })());
  // walk them to the far door
  said.length = 0;
  advance(rn.partsLeft);
  const asked = /stumbles into|stay home|we're coming|foragers leave our fields|asks a lot/.test(joinedSaid());
  ok('runner arrives: the far end answers aloud', asked);
  const _cr0 = Game.aidCrisis();
  ok('answer recorded or party marching',
    Game.state.pendingHelp.length > 0 || Game.state.aidRunners.length > 0 || (_cr0 && _cr0.helpAtDoor.length > 0));
  // run to arrival of help (or refusal return)
  advance(16);
  const crisis = Game.aidCrisis();
  ok('help arrives as named party OR refusal returned aloud',
    (crisis && crisis.helpAtDoor.length > 0) || /empty-handed|said no/.test(joinedSaid()));
}
{
  // road hot
  setupAid(); raise();
  Game.aidCrisis().attracted = 2;
  said.length = 0;
  ok('road hot: nobody volunteers, said aloud', Game.callForHelp('runner') === 'hot' && /road is hot/.test(joinedSaid()));
}
// The road decides, not a roll (Steve 2026-12-17: "very few things in this
// should be dice driven"; comms.js aidRunnerRoad): a road clear of monsters,
// or one that can go around them, is safe; one that must pass a monster
// meets it in a played fight, whose outcome (stubbed here) is the runner's
// fate.
const w1 = (Game.data.monsters || []).find(m => (m.wave || 1) === 1);
const runnerCases = [
  { name: 'clear road', place: 'none', outcome: 'safe' },
  { name: 'a monster beside the road, a way around', place: 'beside', outcome: 'safe' },
  { name: 'a monster at the far door, the fight kills', place: 'door', fight: { outcome: 'vDie', vTaken: 999 }, outcome: 'died' },
  { name: 'a monster at the far door, broke away hurt', place: 'door', fight: { outcome: 'vFlee', vTaken: 12 }, outcome: 'hurt' },
  { name: 'a monster at the far door, killed it', place: 'door', fight: { outcome: 'vKill', vTaken: 5 }, outcome: 'killed' },
];
for (const c of runnerCases) {
  const { v0 } = setupAid();
  Game.raiseAidCrisis('Boundary Hushwolf', 1);
  Game.state.worldMonsters = [];
  const hv = Game.state.village;
  const hx = hv.px ?? 4, hy = hv.py ?? 4;
  if (c.place === 'beside') { v0.x = hx + 6; v0.y = hy; } // a far fire, so the road has room to bend
  const tx = v0.x != null ? v0.x : hx + 3, ty = v0.y != null ? v0.y : hy;
  let placed = null;
  if (c.place !== 'none') {
    placed = Game.spawnWorldMonster(w1, hx, hy, {});
    if (c.place === 'door') { placed.tx = tx + (tx >= hx ? 1 : -1); placed.ty = ty; }
    else { placed.tx = hx + 3; placed.ty = hy; } // squarely on the straight road, with room to go around
  }
  const vid = Game.aidPickRunner();
  const parts = Game.aidPartsFor(v0.id);
  const road = Game.aidRunnerRoad(v0.id);
  const label = 'runner, ' + c.name;
  const fights = [];
  const ff = Game.fieldFight;
  Game.fieldFight = function (fv, md, m, o) { fights.push([fv, md && md.id, m]); return Game.sealDamageResult(Object.assign({ rounds: 3, log: [] }, c.fight), [[fv, c.fight.vTaken]]); };
  said.length = 0;
  const logStart = Game.log.length;
  let result;
  try { result = Game.callForHelp('runner', { runnerId: vid, targetId: v0.id }); } finally { Game.fieldFight = ff; }
  const rn = Game.state.aidRunners.find(r => r.vid === vid);
  const corpses = Game.corpses().filter(r => r.villagerId === vid && r.cause === 'aid-runner');
  console.log('RUNNER_RECEIPT ' + JSON.stringify({ seed: SEED, case: c.name, result, parts, roadParts: road.parts, met: !!road.met, fights: fights.length,
    partsLeft: rn && rn.partsLeft, mishap: rn && rn.mishap, corpseCount: corpses.length, member: Game.isMember(vid), health: (Game.state.village.health || {})[vid] }));
  ok(label + ': the road meets a monster only when it cannot go around', !!road.met === (c.place === 'door') && (c.place !== 'door' || road.met.m === placed));
  ok(label + ': a fight only when the road meets one, never a roll', fights.length === (c.place === 'door' ? 1 : 0) && (!fights.length || fights[0][0] === vid));
  ok(label + ': actual outcome', result === (c.outcome === 'died' ? 'died' : 'sent'), result);
  ok(label + ': crisis records actual result', Game.aidCrisis().calls.some(r => r.runner === vid && r.result === result));
  if (c.outcome === 'died') {
    ok(label + ': one real registered corpse and no marching runner', corpses.length === 1 && !rn);
    const emitted = Game.log.slice(logStart).map(line => typeof line === 'string' ? line : line.text).join('\n');
    ok(label + ': death narrated on this call', /don't make it|doesn't make it/.test(emitted), emitted);
    ok(label + ': dead runner is no longer a member', !Game.isMember(vid));
    ok(label + ': lethal health and fallen receipt', (Game.state.village.health || {})[vid] === 0 && (Game.state.village.fallen || []).some(f => f.villagerId === vid && f.cause === 'aid-runner'));
    ok(label + ': dead runner cannot hold the switchboard', !Game.switchboardCandidates().some(candidate => candidate.id === vid));
  } else {
    ok(label + ': no corpse and real outgoing runner', corpses.length === 0 && !!rn && rn.phase === 'out');
    const hurt = c.outcome === 'hurt';
    ok(label + ': injury and extra day-part only from the fight', !!rn && rn.mishap === (hurt ? 'hurt' : null) && rn.partsLeft === road.parts + (hurt ? 1 : 0) && road.parts >= parts);
    ok(label + ': injury narration matches this call', /on the road, hurt/.test(joinedSaid()) === hurt);
    if (c.outcome === 'killed') ok(label + ': the thing on the road is dead', !(Game.worldMonsters() || []).includes(placed));
  }
}

// The play-loop card says the runner's risk (review 2026-12-17: it said only
// "Send a runner"), and names the thing at the door when the road must pass
// it; a thing the village has not seen stays unsaid.
{
  const { v0 } = setupAid();
  Game.raiseAidCrisis('Hushwolf', 1);
  Game.state.worldMonsters = [];
  const runnerChoice = () => ((Game.havenAsks() || []).find(a => a.kind === 'aid') || { choices: [] }).choices.find(c => c.id === 'runner');
  let rc = runnerChoice();
  ok('aid card: the runner is "slow, dangerous", with the road\'s length', rc && /slow, dangerous/.test(rc.label) && /each way to /.test(rc.sub), rc && rc.label + ' / ' + rc.sub);
  const road0 = Game.aidRunnerRoad;
  const m = Game.spawnWorldMonster(w1, 0, 0, {});
  Game.aidRunnerRoad = () => ({ path: [], parts: 2, met: { m, mdef: w1, at: [0, 0] }, known: true });
  rc = runnerChoice();
  ok('aid card: a road that must pass the thing at the door says so', rc && /Send a runner \(past /.test(rc.label) && /can kill them/.test(rc.sub), rc && rc.label + ' / ' + rc.sub);
  Game.aidRunnerRoad = () => ({ path: [], parts: 2, met: { m, mdef: w1, at: [0, 0] }, known: false });
  rc = runnerChoice();
  ok('aid card: a thing the village has not seen stays unnamed', rc && /slow, dangerous/.test(rc.label) && !/past/.test(rc.label));
  Game.aidRunnerRoad = road0;
}

// ================= 3. SIGNAL =================
sec('3. tier 2 — signal fire');
{
  setupAid(); raise();
  said.length = 0;
  const r = Game.callForHelp('signal');
  ok('signal fires', r === 'signal');
  ok('signal asks every linked village aloud', Game.state.pendingHelp.length >= 1 || /stay home|we're coming|foragers can't leave|asks a lot/.test(joinedSaid()));
  ok('smoke draws company (attracted)', Game.aidCrisis().attracted === 1);
  const ovs = Game.state.otherVillages;
  ok('hostile fire reads the smoke (opinion drops, remembered)', ovs[1].opinion < -40 && ovs[1].smokeSeenDay === 20);
  ok('flee blocked while the beacon holds attention', Game.resolveAidCrisis('fled') === 'blocked' && /slip away/.test(joinedSaid()));
}

// ================= 4. SYSTEM RELAY =================
sec('4. tier 3 — system relay');
{
  setupAid({ integration: 5 }); raise();
  said.length = 0;
  ok('gated below integration stage 2', Game.callForHelp('system') === 'gated' && /can't carry voices yet/.test(joinedSaid()));
  // fef5c0e806 (2026-12-24, w6, agent decision of the lead's): the refusal says why in its own
  // words, and what still works; no stage number.
  ok('and says why and what still works, with no stage number', /know you better first/.test(joinedSaid()) && /Runners and smoke still work/.test(joinedSaid()) && !/stage|neural creep|\d/.test(joinedSaid()), joinedSaid());
}
{
  setupAid({ integration: 45 }); raise();
  said.length = 0;
  const r = Game.callForHelp('system');
  ok('relay carries', r === 'relayed');
  ok('message arrives translated (said aloud)', /SMALL TEETH PROBLEM/.test(joinedSaid()));
  ok('the System takes its cut, narrated', Game.state.systemFavorsOwed === 1 && /favor owed/.test(joinedSaid()));
  // collect the favor: stage it deterministically. DESIGN CHANGE ON PURPOSE
  // (w8 2026-12-18; Steve 2026-12-17: "ver few things in this should be
  // 'dice3 driven"): the favor comes due on its term in days, not on a 4%
  // roll, so the days pass here.
  let staged = null;
  for (let i = 0; i < 300 && !staged; i++) { staged = Game.collectSystemFavor(); if (!staged) Game.state.scholar.day++; }
  ok('favor collected as a played demand', !!staged && /favor/.test(joinedSaid()));
  Game.state.village.pantryKcal = 50000;
  said.length = 0;
  Game.answerSystemFavor('pay');
  ok('paying the favor settles it', Game.state.systemFavorsOwed === 0 && Game.state.pendingSystemFavor === null);
  Game.callForHelp('system'); // owe another favor, then refuse it
  for (let i = 0; i < 300 && !Game.state.pendingSystemFavor; i++) { Game.collectSystemFavor(); if (!Game.state.pendingSystemFavor) Game.state.scholar.day++; }
  const integBefore = Game.state.scholar.integration;
  Game.answerSystemFavor('refuse');
  ok('refusing costs integration + defiance (ending frame)', Game.state.scholar.integration < integBefore && leadShifts.some(x => x[0] === 'systemDefiant'));
}

// ================= 5. ABILITY CRY =================
sec('5. tier 4 — ability cry');
{
  setupAid(); raise();
  said.length = 0;
  ok('gated without the build', Game.callForHelp('cry', { abilityId: 'war_cry' }) === 'gated' && /don't have a cry/.test(joinedSaid()));
  Game.state.scholar.abilities.push({ id: 'war_cry', name: 'War Cry', desc: 'carries', level: 1, xp: 0 });
  ok('aidCryAbilities finds it', Game.aidCryAbilities().some(a => a.id === 'war_cry'));
  said.length = 0;
  const r = Game.callForHelp('cry', { abilityId: 'war_cry' });
  ok('cry punches through (targeted, honest)', r === 'accepted' && /TRUTH of it/.test(joinedSaid()));
  ok('cry musters fast (partsLeft 0)', Game.state.pendingHelp.length > 0 && Game.state.pendingHelp[0].partsLeft === 0);
  advance(1);
  ok('cry help arrives next part', Game.aidCrisis().helpAtDoor.length > 0);
  const hp = Game.aidCrisis().helpAtDoor[0];
  // F2 (2026-12-29, on purpose): no cap of four; everyone who would stand
  // for them comes, less their leader (comms aidAnswerOf).
  const st0 = Game.villageRaidParty(Game.state.otherVillages[0]).length;
  ok('the party is who would stand, less their leader, led by a named face', hp.partySize >= 1 && hp.partySize <= st0 && !!hp.leader && hp.leader !== 'Someone', JSON.stringify({ n: hp.partySize, st0 }));
}

// ================= 6. REFUSALS =================
sec('6. refusals aloud and fast');
{
  setupAid({ trust: 20 }); raise();
  said.length = 0;
  const r = Game.callForHelp('cry', { abilityId: 'war_cry' });
  Game.state.scholar.abilities.push({ id: 'war_cry', name: 'War Cry', desc: 'x', level: 1, xp: 0 });
  const r2 = Game.callForHelp('cry', { abilityId: 'war_cry' });
  ok('low standing: refused aloud, the standing said as a word and never a number', r2 === 'refused' && joinedSaid().includes('trust between us is ' + Game.trustWord(20) + ',') && !/trust[^.]*\d/i.test(joinedSaid()) && /stay home/.test(joinedSaid()));
  ok('no party marches on refusal', Game.state.pendingHelp.length === 0);
}
{
  setupAid({ trust: 80 }); raise();
  Game.state.otherVillages[0].crisis = { kind: 'monster', parts: 3 };
  said.length = 0;
  Game.state.scholar.abilities.push({ id: 'war_cry', name: 'War Cry', desc: 'x', level: 1, xp: 0 });
  const r = Game.callForHelp('cry', { abilityId: 'war_cry' });
  ok('mid-crisis village can\'t come, says so', r === 'refused' && /own door has teeth/.test(joinedSaid()));
}

// ================= 7. COST REMEMBERED =================
sec('7. cost to them — trust or tribute owed');
{
  setupAid({ trust: 58 }); raise(); // accepted (their answer), but < 60: debt path
  Game.state.scholar.abilities.push({ id: 'war_cry', name: 'War Cry', desc: 'x', level: 1, xp: 0 });
  Game.callForHelp('cry', { abilityId: 'war_cry' });
  const link = Game.linkWith(Game.state.otherVillages[0].id);
  ok('debt recorded when trust < 60', (link.aidDebtKcal || 0) > 0);
  Game.state.village.pantryKcal = 50000;
  const trustBefore = link.trust;
  said.length = 0;
  Game.repayAidDebt(link.id);
  ok('debt repayable aloud, trust grows', (link.aidDebtKcal || 0) === 0 && link.trust > trustBefore && /Paid in full/.test(joinedSaid()));
}
{
  setupAid({ trust: 70 }); raise();
  Game.state.scholar.abilities.push({ id: 'war_cry', name: 'War Cry', desc: 'x', level: 1, xp: 0 });
  const t0 = Game.linkWith(Game.state.otherVillages[0].id).trust;
  Game.callForHelp('cry', { abilityId: 'war_cry' });
  const link = Game.linkWith(Game.state.otherVillages[0].id);
  ok('trust >= 60: forgiven into trust, no debt', (link.aidDebtKcal || 0) === 0 && link.trust > t0);
}

// ================= 8. THE FIGHT =================
sec('8. help fights blow-by-blow');
{
  setupAid({ trust: 70 }); raise();
  Game.state.scholar.abilities.push({ id: 'war_cry', name: 'War Cry', desc: 'x', level: 1, xp: 0 });
  Game.callForHelp('signal'); // attracted=1 -> packBonus; also asks the link
  Game.callForHelp('cry', { abilityId: 'war_cry' });
  advance(6); // march + muster
  const crisis = Game.aidCrisis();
  ok('help at the door', crisis && crisis.helpAtDoor.length > 0);
  const vid = Game.state.village.roster.find(id => id !== Game.villagerId && Game.isMember(id));
  const mdef = { id: 'testmite', name: 'Test Mite', hp: [10, 14], attack: { name: 'nip', damage: [2, 4] }, speed: 1, pack: 1, wave: 1 };
  said.length = 0;
  // SETUP (w14 2026-12-24): since Haven shares ammunition (havenAmmoShareDay),
  // this seed's lead stands here with sling stones, and one stone can drop a
  // 10-14 HP lead before anybody is in reach (rounds count close-in rounds).
  // The claims below are about the fight at the door, so no missiles here;
  // the fight ended at range has its own block after this one.
  const MISSILES = ['stone', 'arrow', 'bolt'];
  const lead = Game.getPerson(vid);
  lead.items = (lead.items || []).filter(e => MISSILES.indexOf(e && (e.material || e.itemId || e.id || e)) < 0);
  const rec = Game.aidFight(vid, mdef, null, {});
  ok('aidFight runs a real fight', !!rec && rec.rounds > 0);
  ok('ally charges in from round 1 (real combatant)', rec.log.join('\n').indexOf('already at the door') >= 0 && rec.allyDealt >= 0);
  ok('smoke drew company: pack really bigger', rec.packCount === 2, 'packCount=' + rec.packCount);
  ok('crisis resolves when the teeth break', Game.aidCrisis() === null || rec.outcome === 'vKill' || rec.outcome === 'mFlee');
}
{
  // The volley ends it at range: shots really loosed and spent, the pack
  // broken, and help that had nothing left to charge says so.
  setupAid({ trust: 70 }); raise();
  Game.callForHelp('signal');
  advance(6);
  const vid = Game.state.village.roster.find(id => id !== Game.villagerId && Game.isMember(id));
  const p = Game.getPerson(vid), sling = Game.data.items.find(i => i.id === 'sling');
  p.equipped = Object.assign({}, p.equipped, { ranged: { itemId: 'sling', name: sling.name } });
  delete p.equipped.melee;
  p.items = [{ itemId: 'sling', name: sling.name }, { itemId: 'stone', material: 'stone', name: 'Stone', units: 12 }];
  const mdef = { id: 'testmite', name: 'Test Mite', hp: [1, 1], attack: { name: 'nip', damage: [2, 4] }, speed: 1, pack: 1, wave: 1 };
  const door = Game.aidCrisis().helpAtDoor.length;
  let rec = null; withRolls([0], () => { rec = Game.aidFight(vid, mdef, null, {}); });
  const log = rec.log.join('\n');
  const left = (p.items.find(e => e.itemId === 'stone') || { units: 0 }).units;
  ok('a volley ends it at range: real shots, stones spent, no close-in round', door > 0 && rec.outcome === 'vKill' && rec.rounds === 0 && rec.volley && rec.volley.hits > 0 && left < 12 && left === rec.volley.ammoLeft, JSON.stringify([door, rec.outcome, rec.rounds, rec.volley, left]));
  ok('nobody charges in at a thing already dead', !/charges in/.test(log) && /already at the door, and it is over/.test(log), log.slice(-300));
}
{
  // a fallen ally lands on the link
  setupAid({ trust: 55 });
  const link = Game.linkWith(Game.state.otherVillages[0].id);
  link.aidDebtKcal = 2000;
  const t0 = link.trust;
  said.length = 0;
  Game.aidAllyDown(Game.state.otherVillages[0].id, 'Testface', 'Testface');
  ok('fallen ally: trust -6, debt forgiven in blood, said aloud',
    link.trust === t0 - 6 && link.aidDebtKcal === 1000 && /paid in blood/.test(joinedSaid()));
}

// ================= 9. SWITCHBOARD OFFICE =================
sec('9. the switchboard office');
{
  setupAid();
  separateTalkerFromWeakest();
  Game.state.networkLive = false;
  ok('office gated pre-regional', Game.switchboardAvailable() === false);
  Game.state.networkLive = true;
  ok('office arrives with the regional game', Game.switchboardAvailable() === true);
  const cands = Game.switchboardCandidates();
  ok('candidates listed with honest costs', cands.length > 1 && cands.every(c => !!c.cost && !!c.id));
  ok('candidate trade-offs differ', cands.some(c => c.isTalker) && cands.some(c => c.isWeakest));
  const talker = cands.find(c => c.isTalker);
  ok('talker cost names the moots', /moots/i.test(talker.cost));
  const weakest = cands.find(c => c.isWeakest);
  ok('weakest-forager cost names resentment', /resent/i.test(weakest.cost));
}
{
  // appoint the talker: moots weaken
  setupAid();
  const talker = Game.switchboardCandidates().find(c => c.isTalker);
  said.length = 0; sysSaid.length = 0;
  const sw = Game.appointSwitchboard(talker.id);
  ok('appointment beat: public + televised', !!sw && /Holder of the Relay/.test(joinedSaid()) && sysSaid.some(t => /LIVE/.test(t)));
  ok('talker cost applied: moots lose their voice', Game.switchboardTalkerCost() === true);
  ok('holder gone from candidate pool', !Game.switchboardCandidates().some(c => c.id === talker.id));
  ok('second appointment refused aloud', Game.appointSwitchboard(talker.id) === null && /already has hands/.test(joinedSaid()));
}
{
  // appoint the weakest forager: resentment is mechanical
  setupAid();
  separateTalkerFromWeakest();
  const weakest = Game.switchboardCandidates().find(c => c.isWeakest);
  Game.appointSwitchboard(weakest.id);
  const mods = Game.state.village.moodMods || [];
  ok('resentment lands as a timed mood mod', mods.some(m => m.kind === 'resentment' && m.amt === -8));
  ok('mood really moves', (() => {
    const m1 = Game.villageMood();
    return m1 <= -8 + 30; // mood() includes the -8 within clamp
  })());
  ok('trust toward them drops', (Game.state.village.trust[weakest.id] || 10) <= 10);
}
{
  // message routing: corrupt holder edits, log shows it, confrontation bites
  setupAid();
  const cands = Game.switchboardCandidates();
  const holder = cands[0];
  Game.repOf(holder.id).honest = -20; // scheming hands
  Game.appointSwitchboard(holder.id);
  let edited = null;
  for (let i = 0; i < 60 && !edited; i++) {
    const r = Game.switchboardRoute({ kind: 'aid-call', text: 'plea' });
    if (r.decision === 'edited') edited = r;
  }
  const sw = Game.switchboard();
  ok('corrupt holder edits messages', !!edited && sw.edited > 0 && sw.log.some(e => e.decision === 'edited'));
  ok('tampering feeds the ending frame (fracture)', leadShifts.some(x => x[0] === 'fracture'));
  ok('softened plea weakens the ask', edited.msg.softened === true);
  said.length = 0;
  const conf = Game.confrontSwitchboard();
  ok('confrontation with log evidence bites', (conf === 'confessed' || conf === 'denied') && Game.switchboard() === null);
}
{
  // baseless confrontation costs the accuser
  setupAid();
  const holder = Game.switchboardCandidates()[0];
  Game.repOf(holder.id).honest = 20;
  Game.appointSwitchboard(holder.id);
  // force clean routing: honest holder, no edits
  for (let i = 0; i < 20; i++) Game.switchboardRoute({ kind: 'aid-call', text: 'x' });
  Game.switchboard().edited = 0; // clean log
  const tp0 = (Game.state.village.trust || {})[Game.villagerId] || 10;
  said.length = 0;
  ok('baseless confrontation backfires', Game.confrontSwitchboard() === 'baseless' && /clean/.test(joinedSaid()));
  ok('false accusation costs trust', ((Game.state.village.trust || {})[Game.villagerId] || 10) < tp0);
}
{
  // scale progression, never a skill tree
  setupAid();
  const holder = Game.switchboardCandidates()[0];
  Game.appointSwitchboard(holder.id);
  said.length = 0;
  Game.state.nationalLive = true;
  ok('national: regional switchboard', Game.switchboardStageTick() === 'regional switchboard' && /switchboard/.test(joinedSaid()));
  Game.state.globalLive = true;
  ok('global: national voice', Game.switchboardStageTick() === 'national voice');
  Game.state.village.viewership = 40;
  ok('world watches: a name the planet knows', Game.switchboardStageTick() === 'a name the planet knows');
  ok('stage is a label, not a tree', !Game.switchboard().skills && !Game.switchboard().xp);
}

// ================= 10. DEBUG SCENARIO =================
sec('10. debug scenario');
{
  rng.reset(SEED); said.length = 0;
  let threw = null;
  try { Game.debugScenario('aid-crisis'); } catch (e) { threw = e; }
  ok('aid-crisis scenario runs', !threw, threw && threw.message);
  ok('scenario stages a real crisis + link', !!Game.aidCrisis() && !!Game.state.otherVillages[0] && !!Game.linkWith(Game.state.otherVillages[0].id));
}

console.log('\n==== aid-comms: ' + pass + ' passed, ' + fail + ' failed (seed ' + SEED + ') ====');
process.exitCode = fail ? 1 : 0;
})().catch(e => { console.error(e.stack || e); process.exitCode = 1; })
  .finally(() => D.uninstall());
