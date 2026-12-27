#!/usr/bin/env node
// scripts/godpath/test-challenge-options.js — contests and events read the
// build (plan Phase 4, 2026-11-14).
//
// Proves, through the real runtime (shared kit, seeded):
//   A. data shape: every meter table matches its builder; no metered contest
//      keeps a WIN menu line; every one is winnable with no build at all
//   B. the helper contract: requirement in the label, stake in the sub line,
//      "if you don't know, it doesn't show", locked options refused for free
//   C. the same contest played with and without the fitting ability differs
//      in available options AND in outcome distribution over seeded plays
//      (failing control: remove the rule -> the difference is gone)
//   D. build-less play wins less often than the old WIN/LOSE lines did
//   E. the player's own god leans on the player's own contest
//   F. saves load mid-contest (new meter state and an old WIN/LOSE phase tree)
//   G. crises: six played choices, each with a build-gated option
//   H. events past day 26: >= 12 data-driven choice events through triggerEvent
//   I. late-game beats: shows, beg, raid, succession, petition, justice
//   J. bots: the shared planner wins what one-phase scoring loses
'use strict';
const K = require('./lib');
const T = K.reporter('challenge-options');
const { planContest, playContest } = require('../policies/contest-play');

function rng(seed) { return K.H.mulberry32(seed >>> 0); }
function abilitiesOfPath(Game, path, n) {
  return (Game.data.abilities || []).filter(a => a.path === path && a.lane === 'magic').slice(0, n || 1).map(a => a.id);
}
function abilityOfPath(Game, path) { return abilitiesOfPath(Game, path, 1)[0]; }
function setAbilities(Game, ids) {
  const s = Game.state.scholar;
  s.abilities = [];
  for (const id of ids) K.giveAbility(Game, id, { force: true });
}
function clearBuild(Game) {
  const s = Game.state.scholar;
  s.abilities = []; s.backgroundAbilities = [];
  Game.state.codex.skills = {};
  const tr = Game.playerTracks();
  for (const t of Object.keys(tr)) tr[t].xp = 0;
  for (const sl of ['acc1', 'acc2', 'acc3', 'acc4']) if (s.equipped) delete s.equipped[sl];
  s.godhood = null; s.trauma = 0; s.diseases = []; s.poisons = [];
}
function setTrack(Game, t, level) {
  const th = Game.trackThresholds('player');
  Game.playerTracks()[t].xp = level > 0 ? th[level - 1] : 0;
}
// BUILD: the build under test, re-applied before every play. Winning a
// contest pays track XP, offers and gear; without the reset the 'no build'
// arm quietly grows one over a few hundred plays.
let BUILD = null;
function fresh(Game) {
  const s = Game.state.scholar;
  clearBuild(Game);
  if (BUILD) BUILD();
  s.abilityChoices = null; s.levelUpQueue = [];
  s.health = 10000; s.kcal = 5000; s.trauma = 0;
  // every play is a first time: repeats would make a veteran (+1 head start)
  Game.state.codex.contests = {};
}
function open(Game, id, phases) {
  const base = Game.contestPool().find(c => c.id === id);
  const contest = Game._contestScaled(base, null);
  Game.state.activeContest = { contestId: id, participant: 'player', participants: ['player'], others: [], phase: 'intro', phaseIdx: 0, phases: phases || Game.contestPlayable(contest), variant: null, wounds: 0 };
  return Game.state.activeContest;
}
// Play the open contest with pick(choices) -> idx. Outcome via the real end paths.
function play(Game, pick) {
  let outcome = null;
  const e0 = Game._contestEnd, d0 = Game._contestDie;
  Game._contestEnd = function (ac, o) { outcome = o; return e0.apply(this, arguments); };
  Game._contestDie = function (ac) { outcome = 'died'; this.state.activeContest = null; return { done: true, outcome: 'died' }; };
  try {
    let guard = 0;
    while (Game.state.activeContest && guard++ < 40) {
      const ac = Game.state.activeContest;
      const ph = ac.phases[ac.phaseIdx || 0];
      Game.contestChoose(pick(ph.choices, ac));
    }
  } finally { Game._contestEnd = e0; Game._contestDie = d0; }
  return outcome;
}
function randomPlays(Game, id, n, seed, raw) {
  const r = rng(seed);
  let won = 0;
  for (let i = 0; i < n; i++) {
    fresh(Game);
    const base = Game.contestPool().find(c => c.id === id);
    open(Game, id, raw ? Game._contestPlayableRaw(Game._contestScaled(base, null)) : null);
    const o = play(Game, (choices) => {
      const ok = choices.map((c, j) => (c.locked ? -1 : j)).filter(j => j >= 0);
      return ok[Math.floor(r() * ok.length)];
    });
    if (o === 'won') won++;
  }
  return won / n;
}

// a gated label ends with its reason in plain words: no level, no count
const plainWhy = l => /\([^()]{8,}\)$/.test(l) && !/\d|\blevel|\+\)$/i.test(l.slice(l.lastIndexOf('(')));
(async () => {
  const Game = await K.load({ seed: 20261114 });
  K.newRun(Game);
  const D = Game.challengeData();
  const pool = Game.contestPool();

  T.section('A. data shape');
  clearBuild(Game);
  const metered = Object.keys(D.meters);
  T.ok('challenge-options.json loaded with meters, rules and crises', metered.length >= 26 && D.rules.length >= 30 && Object.keys(D.crises).length === 6);
  const templates = ['drop', 'starve', 'moot', 'lies', 'cookfight', 'fetch', 'box', 'pattern', 'whoate', 'informant', 'calorie_run', 'pantry_raid', 'wheel', 'lottery'];
  const cats = new Set(pool.filter(c => templates.includes(c.id)).map(c => c.cat));
  T.ok('all 7 category templates are covered', cats.size === 7, [...cats].join(','));
  const bespokeIds = ['hide', 'duel', 'tithe', 'oath', 'beastmaster', 'riddle', 'honey', 'quiet', 'vigil', 'cache', 'longodds', 'impress', 'exchange', 'auction', 'lockpick', 'tidepool', 'confession', 'secrets', 'guest', 'sorting', 'witness', 'price', 'wrongmap', 'alibi', 'echo', 'windfall'];
  const bespokeMetered = bespokeIds.filter(id => D.meters[id]);
  T.ok('at least 12 bespoke builders are on meters', bespokeMetered.length >= 12, String(bespokeMetered.length));
  let shapeBad = [], rawWin = [], unwinnable = [], noJudge = [];
  for (const id of metered) {
    const base = pool.find(c => c.id === id);
    if (!base) { shapeBad.push(id + ':no-contest'); continue; }
    const raw = Game._contestPlayableRaw(base).filter(p => !p.unreachable);
    const spec = D.meters[id];
    if (spec.phases.length !== raw.length || raw.some((p, i) => p.choices.length !== spec.phases[i].length)) shapeBad.push(id);
    const ph = Game.contestPlayable(base).filter(p => !p.unreachable);
    if (!ph[0]._meter) { shapeBad.push(id + ':no-meter'); continue; }
    if (ph.some(p => p.choices.some(c => c.next === 'WIN'))) rawWin.push(id);
    if (!ph[ph.length - 1].choices.some(c => c.next === 'METER_JUDGE')) noJudge.push(id);
    // exhaustive: authored, unlocked, non-gated choices only
    let canWin = false;
    const walk = (i, score) => {
      for (const c of ph[i].choices) {
        if (c.gated || canWin) continue;
        const sc = score + ((c.do || {}).meter || 0);
        if (c.next === 'METER_JUDGE') { if (sc >= ph[0]._meter.demand) canWin = true; }
        else if (typeof c.next === 'number') walk(c.next, sc);
      }
    };
    walk(0, ph[0]._meter.base);
    if (!canWin) unwinnable.push(id);
  }
  T.ok('every meter table matches its builder phase for phase', shapeBad.length === 0, shapeBad.join(','));
  T.ok('no metered contest keeps a WIN menu line', rawWin.length === 0, rawWin.join(','));
  T.ok('every metered contest ends on a judged choice', noJudge.length === 0, noJudge.join(','));
  T.ok('every metered contest is winnable with no build (the third way is never the only way)', unwinnable.length === 0, unwinnable.join(','));
  T.ok('arena contests keep their real fight', ['pit', 'gauntlet', 'siege'].every(id => Game.contestPlayable(pool.find(c => c.id === id)).some(p => p.choices.some(c => c.do && c.do.arena))));

  T.section('B. the helper contract');
  clearBuild(Game);
  const ctxE = { kind: 'contest', id: 'drop', cat: 'endurance', phase: 1, meter: { label: 'Lead', key: 'meter' } };
  let o = Game.challengeOptions(ctxE).options;
  T.ok('no build: an ability-gated option does not show', !o.some(x => x.gated === 'endurance_bank_fire'));
  const surv = abilityOfPath(Game, 'survivalist');
  setAbilities(Game, [surv]);
  o = Game.challengeOptions(ctxE).options;
  const bank = o.find(x => x.gated === 'endurance_bank_fire');
  T.ok('fitting ability (by path): the option appears, unlocked', !!bank && !bank.locked);
  T.ok('requirement is in the label, in plain words (growth is felt, not named, 2026-12-24)', !!bank && /\(something in you knows how to last\)$/.test(bank.label), bank && bank.label);
  T.ok('stake is stated in the sub line', !!bank && /Lead \+4/.test(bank.sub) && /150 kcal/.test(bank.sub), bank && bank.sub);
  // failing control: the rule removed -> the option is gone
  const saved = D.rules.slice();
  D.rules = D.rules.filter(r => r.id !== 'endurance_bank_fire');
  T.ok('control: without the rule the option is gone', !Game.challengeOptions(ctxE).options.some(x => x.gated === 'endurance_bank_fire'));
  D.rules = saved;
  clearBuild(Game);
  const ctxC = { kind: 'contest', id: 'drop', cat: 'endurance', phase: 2, meter: { label: 'Lead', key: 'meter' } };
  let rg = Game.challengeOptions(ctxC).options.find(x => x.gated === 'endurance_read_ground');
  T.ok('a track requirement is known to everyone: shown locked below the level', !!rg && rg.locked && /\(you've hardly worked the land yet\)$|\(you'd need more days out on the land\)$/.test(rg.label), rg && rg.label);
  setTrack(Game, 'field', 2);
  rg = Game.challengeOptions(ctxC).options.find(x => x.gated === 'endurance_read_ground');
  T.ok('track level reached: unlocked', !!rg && !rg.locked);
  clearBuild(Game);
  const ctxF = { kind: 'contest', id: 'calorie_run', cat: 'forage', phase: 1, meter: { label: 'Haul', key: 'meter' } };
  T.ok('unknown path: hidden', !Game.challengeOptions(ctxF).options.some(x => x.gated === 'forage_walked_past'));
  const ctxK = { kind: 'contest', id: 'wheel', cat: 'chance', phase: 0, meter: { label: 'Nerve', key: 'meter' } };
  T.ok('no worn keepsake of the lane: hidden', !Game.challengeOptions(ctxK).options.some(x => x.gated === 'chance_keepsake'));
  const meet = Game.challengeMeets({ skill: { domain: 'nature', levels: 3 } });
  T.ok('knowledge requirement: unmet and unknown with no lore', !meet.ok && !meet.known && /^you know nothing yet of what lives here$/.test(meet.label), JSON.stringify(meet));
  const natureIds = Game.data.knowledge.filter(k => k.domain === 'nature').slice(0, 3).map(k => k.id);
  Game.state.codex.skills[natureIds[0]] = { level: 1 };
  T.ok('knowledge requirement: known (locked) once you hold some of that lore', Game.challengeMeets({ skill: { domain: 'nature', levels: 3 } }).known === true && Game.challengeMeets({ skill: { domain: 'nature', levels: 3 } }).ok === false);
  for (const id of natureIds) Game.state.codex.skills[id] = { level: 1 };
  T.ok('knowledge requirement: met at the summed level', Game.challengeMeets({ skill: { domain: 'nature', levels: 3 } }).ok === true);
  // locked option refused for free
  clearBuild(Game); fresh(Game);
  open(Game, 'drop');
  let ac = Game.state.activeContest;
  ac.phaseIdx = 2; // the climax carries the locked track option
  const lockedIdx = ac.phases[2].choices.findIndex(c => c.locked);
  const before = { hp: Game.state.scholar.health, kcal: Game.state.scholar.kcal, idx: ac.phaseIdx };
  const res = lockedIdx >= 0 ? Game.contestChoose(lockedIdx) : null;
  T.ok('a known-but-locked option is in the climax list and never first', lockedIdx > 0);
  T.ok('choosing it is refused: no advance, no cost', !!res && res.blocked && Game.state.activeContest === ac && ac.phaseIdx === before.idx && Game.state.scholar.health === before.hp && Game.state.scholar.kcal === before.kcal);
  Game.state.activeContest = null;
  // unfuelled effort only half lands
  clearBuild(Game); fresh(Game); Game.state.scholar.kcal = 0;
  open(Game, 'drop'); ac = Game.state.activeContest;
  Game.contestChoose(0); // Move fast: +3, -500 kcal
  T.ok('an effort you cannot fuel only half lands (meter +1, not +3)', ac.meter && ac.meter.score === 1, ac.meter && String(ac.meter.score));
  Game.state.activeContest = null;

  T.section('C. same contest, with and without the fitting ability');
  clearBuild(Game); BUILD = null;
  const optsWithout = Game.contestPlayable(pool.find(c => c.id === 'drop')).map(p => p.choices.filter(c => !c.locked).length);
  const rateWithout = randomPlays(Game, 'drop', 300, 4242);
  BUILD = () => setAbilities(Game, [surv]); BUILD();
  const optsWith = Game.contestPlayable(pool.find(c => c.id === 'drop')).map(p => p.choices.filter(c => !c.locked).length);
  const rateWith = randomPlays(Game, 'drop', 300, 4242);
  T.ok('available options differ', optsWith.join() !== optsWithout.join() && optsWith.reduce((a, b) => a + b, 0) > optsWithout.reduce((a, b) => a + b, 0), optsWithout.join() + ' vs ' + optsWith.join());
  T.ok('outcome distribution differs: one fitting ability wins more over 300 seeded uniform plays', rateWith > rateWithout + 0.03, rateWithout.toFixed(3) + ' -> ' + rateWith.toFixed(3));
  D.rules = D.rules.filter(r => r.id !== 'endurance_bank_fire');
  const rateControl = randomPlays(Game, 'drop', 300, 4242);
  D.rules = saved;
  T.ok('control: rule removed, same ability, same seeds -> the build-less rate again', Math.abs(rateControl - rateWithout) < 1e-9, rateControl.toFixed(3) + ' vs ' + rateWithout.toFixed(3));

  // played sensibly (the planner), the same win costs the fitting build less
  const planCost = (build) => {
    let lost = 0, won = 0;
    for (let i = 0; i < 20; i++) {
      BUILD = build; fresh(Game); Game.state.codex.contests.drop = { seen: 1, wins: 0, level: 1 };
      Game.state.scholar.health = 100000; open(Game, 'drop');
      const h0 = Game.state.scholar.health, k0 = Game.state.scholar.kcal;
      const out = play(Game, (choices, a) => planContest(Game, a).idx);
      if (out === 'won') won++;
      lost += (h0 - Game.state.scholar.health) + (k0 - Game.state.scholar.kcal) / 60;
    }
    BUILD = null;
    return { won, cost: lost / 20 };
  };
  const pcNone = planCost(null), pcFit = planCost(() => setAbilities(Game, [surv]));
  T.ok('played sensibly, both win; the fitting ability pays clearly less for it', pcNone.won === 20 && pcFit.won === 20 && pcFit.cost < pcNone.cost * 0.85, 'cost ' + pcNone.cost.toFixed(1) + ' -> ' + pcFit.cost.toFixed(1));

  T.section('D. build-less play wins less than the old menu lines; a fitting build wins more than build-less');
  clearBuild(Game); BUILD = null;
  const sample = ['drop', 'starve', 'cookfight', 'box', 'whoate', 'calorie_run', 'hide', 'duel', 'honey', 'impress', 'exchange', 'lockpick'];
  let oldSum = 0, newSum = 0;
  for (const id of sample) { oldSum += randomPlays(Game, id, 60, 99, true); newSum += randomPlays(Game, id, 60, 99, false); }
  const oldRate = oldSum / sample.length, newRate = newSum / sample.length;
  T.ok('uniform build-less play: clearly below the old WIN/LOSE lines', newRate < oldRate - 0.15, oldRate.toFixed(3) + ' -> ' + newRate.toFixed(3));
  console.log('    uniform build-less win rate over ' + sample.length + ' contests: old lines ' + oldRate.toFixed(3) + ' -> meters ' + newRate.toFixed(3));
  const fit = { duel: ['brawler'], hide: ['hunter'], calorie_run: ['forager'], box: ['explorer'], whoate: ['explorer'], drop: ['survivalist'] };
  let fitBetter = 0, fitRows = [];
  for (const id of Object.keys(fit)) {
    BUILD = null;
    const a = randomPlays(Game, id, 100, 7);
    BUILD = () => { setAbilities(Game, abilitiesOfPath(Game, fit[id][0], 2)); if (id === 'duel') setTrack(Game, 'combat', 2); };
    const b = randomPlays(Game, id, 100, 7);
    BUILD = null;
    fitRows.push(id + ' ' + a.toFixed(2) + '->' + b.toFixed(2));
    if (b > a + 0.03) fitBetter++;
  }
  T.ok('a build that fits the category wins more in all six probes', fitBetter === 6, fitRows.join(' | '));
  console.log('    fit probes (uniform play, build-less -> two fitting abilities): ' + fitRows.join(' | '));

  BUILD = null;
  T.section('E. the player god leans on the player contest');
  clearBuild(Game);
  const dropC = pool.find(c => c.id === 'drop');
  const base0 = Game.contestPlayable(dropC)[0]._meter.base;
  Game.state.scholar.godhood = { active: ['unkillable'] };
  const leanVal = Game._cxPlayerLean(dropC);
  const p0 = Game.contestPlayable(dropC)[0];
  T.ok('an ascended Unkillable bearer reads a lean on an endurance contest', leanVal > 0, String(leanVal));
  T.ok('the lean is a head start on the meter, said aloud', p0._meter.base > base0 && /godhood/.test(p0.text), base0 + ' -> ' + p0._meter.base);
  const mawC = pool.find(c => c.id === 'maw');
  T.ok('the Maw: the lean is one length of head start', Game.contestPlayable(mawC)[0]._mawDist === 4);
  T.ok('a contest outside the god\'s set gets no lean', Game._cxPlayerLean(pool.find(c => c.id === 'box')) === 0);
  Game.state.scholar.godhood = { active: ['voice_of_the_relay'] };
  const mootC = pool.find(c => c.id === 'moot');
  const mb1 = Game.contestPlayable(mootC)[0]._mootBase;
  Game.state.scholar.godhood = null;
  const mb0 = Game.contestPlayable(mootC)[0]._mootBase;
  T.ok('the Moot: the Voice leans on the player standing', mb1 > mb0, mb0 + ' -> ' + mb1);
  T.ok('control: no godhood, no lean', Game._cxPlayerLean(dropC) === 0 && Game.contestPlayable(dropC)[0]._meter.base === base0);
  // arena: the beast starts hurt
  // Read as it comes in, before anyone moves: whoever stands with the player
  // may put it down before the player's first turn (a spear counts for them
  // since 2026-12-27), and by then the hurt must already be there.
  const atGate = active => {
    fresh(Game); Game.state.scholar.health = Game.maxHealth();
    Game.state.scholar.godhood = active;
    open(Game, 'pit'); ac = Game.state.activeContest;
    let seen = null;
    const begin = Game.tbBeginTurn;
    Game.tbBeginTurn = function () { if (!seen && this.tbfight) { const m = this.tbfight.fighters.find(f => f.kind === 'monster'); if (m) seen = { hp: m.hp, maxHp: m.maxHp }; } return begin.apply(this, arguments); };
    Game.contestChoose(2); // Nothing
    Game.contestChoose(0); // Enter the pit
    Game.tbBeginTurn = begin;
    try { if (Game.tbfight) Game.tbEnd('fled'); } catch (e) { Game.tbfight = null; }
    Game.state.activeContest = null; Game.state.arenaContest = null;
    return seen;
  };
  const mf = atGate({ active: ['one_person_army'] });
  T.ok('arena: the One-Person Army\'s beast comes through the gate already hurt, before anyone has moved', !!mf && mf.hp < mf.maxHp, mf ? mf.hp + '/' + mf.maxHp : 'no fight');
  const plain = atGate(null);
  T.ok('control: without godhood the beast comes in whole', !!plain && plain.hp === plain.maxHp, plain ? plain.hp + '/' + plain.maxHp : 'no fight');
  Game.state.scholar.godhood = null;

  T.section('F. saves load mid-contest');
  clearBuild(Game); fresh(Game);
  open(Game, 'duel'); ac = Game.state.activeContest;
  Game.contestChoose(2); // Attack first: +3
  const snap = JSON.parse(JSON.stringify(Game.state.activeContest));
  Game.state.activeContest = snap; // what a save round trip holds
  T.ok('meter state survives the round trip', snap.meter && snap.meter.score === 3 && snap.meter.demand === 7);
  const oF = play(Game, (choices) => choices.findIndex(c => (c.do || {}).meter === 3));
  T.ok('the loaded contest plays to its judgment and wins (3+3+3 of 7)', oF === 'won', String(oF));
  fresh(Game);
  open(Game, 'duel', Game._contestPlayableRaw(pool.find(c => c.id === 'duel')));
  Game.state.activeContest = JSON.parse(JSON.stringify(Game.state.activeContest));
  const oOld = play(Game, (choices) => { const w = choices.findIndex(c => c.next === 'WIN'); return w >= 0 ? w : 0; });
  T.ok('a save made mid-contest before meters (WIN/LOSE tree) still resolves', oOld === 'won', String(oOld));

  T.section('G. crises are decisions');
  const kinds = ['hunger-winter', 'first-grave', 'breach', 'schism', 'blood-on-air', 'the-siege'];
  let crisisOk = 0, gatedOk = 0, crisisNotes = [];
  for (const kind of kinds) {
    clearBuild(Game); fresh(Game); Game.state.scholar.health = 80;
    Game.state.activeContest = null; Game.state.challengeQueue = [];
    Game.progState().crises = {};
    const fired = Game.fireCrisis(kind, { name: 'Mara' });
    if (Game.state.activeContest) crisisNotes.push(kind + ':opened-inside-the-crisis');
    Game.challengePump(); // what the player's next action or sleep does
    const bc = Game.state.activeContest;
    const plain = bc && bc.kind === 'beat' && bc.phases[0].choices.filter(c => !c.gated).length >= 3 && bc.phases[0].choices.every(c => /·/.test(c.sub));
    if (fired && plain) crisisOk++; else crisisNotes.push(kind + ':no-beat');
    Game.state.activeContest = null;
    // Build rules only: gear rules (gear_*, test-gear-actions.js) sit first
    // in the list since 2026-11-15 and are proved there.
    const rule = D.rules.find(r => r.when && r.when.kind === 'crisis' && (r.when.id || []).includes(kind) && !/^gear_/.test(r.id));
    // give the first alternative of the rule's requirement
    const alt = rule && (rule.req.any ? rule.req.any[0] : rule.req);
    if (alt && alt.ability && alt.ability.path) setAbilities(Game, [abilityOfPath(Game, alt.ability.path)]);
    else if (alt && alt.track) setTrack(Game, alt.track.id, alt.track.level);
    Game.progState().crises = {};
    Game.fireCrisis(kind, { name: 'Mara' }); Game.challengePump();
    const bc2 = Game.state.activeContest;
    const g = bc2 && bc2.phases[0].choices.find(c => c.gated && !c.locked);
    if (g && plainWhy(g.label)) gatedOk++; else crisisNotes.push(kind + ':no-gated');
    Game.state.activeContest = null;
  }
  T.ok('all six crises open a played choice with at least three stated-stake options', crisisOk === 6, crisisNotes.join(','));
  T.ok('each crisis has a build-gated option through the helper', gatedOk === 6, crisisNotes.join(','));
  clearBuild(Game); fresh(Game); Game.state.scholar.health = 80; Game.state.scholar.kcal = 1000;
  Game.progState().crises = {};
  Game.fireCrisis('first-grave', { name: 'Mara' }); Game.challengePump();
  const k0 = Game.state.scholar.kcal, t0 = Game.state.scholar.trauma;
  const r1 = Game.contestChoose(0); // Dig the grave yourself (at home) or Keep the vigil yourself (away): -250 kcal, +3 trauma
  T.ok('a crisis choice has real consequences and closes the beat', r1 && r1.done && Game.state.activeContest === null && Game.state.scholar.kcal === k0 - 250 && Game.state.scholar.trauma === t0 + 3, JSON.stringify(r1 && r1.log));
  T.ok('the choice is recorded', !!(Game.state.challengeDone || {})['crisis:first-grave']);
  Game.progState().crises = {};
  Game.state.scholar.health = 6;
  Game.fireCrisis('breach', {}); Game.challengePump();
  Game.contestChoose(0); // Walk the wall: 4-10 dmg
  T.ok('beats never kill: damage floors at 1 health', Game.state.scholar.health >= 1 && !Game.over, String(Game.state.scholar.health));
  Game.state.scholar.health = 80;
  Game.progState().crises = {};
  T.ok('control: the exiled bearer\'s own schism opens no choice', Game.fireCrisis('schism', { name: 'You' }) === true && Game.challengePump() === null && !Game.state.activeContest);
  // never inside the thing that caused it: a crisis only queues (a breach
  // fires as the fight starts, a grave as the death lands, hunger at the
  // dawn of a night's sleep); the choice opens after the next action settles
  Game.progState().crises = {};
  Game.fireCrisis('breach', {});
  T.ok('a crisis never opens its modal from inside the event that fired it', !Game.state.activeContest && Game.state.challengeQueue.length === 1);
  Game.doAction('wait');
  T.ok('the choice opens after the player\'s next action', !!Game.state.activeContest && Game.state.activeContest.beatId === 'breach');
  Game.state.activeContest = null; Game.state.challengeQueue = [];
  // one modal: a crisis during a contest queues, then opens at the pump
  Game.progState().crises = {};
  open(Game, 'duel');
  Game.fireCrisis('the-siege', {});
  T.ok('a crisis during a contest does not take the modal: it queues', Game.state.activeContest.contestId === 'duel' && (Game.state.challengeQueue || []).length === 1);
  Game.state.activeContest = null;
  Game.challengePump();
  T.ok('the queued choice opens at the next pump', !!Game.state.activeContest && Game.state.activeContest.kind === 'beat' && Game.state.activeContest.beatId === 'the-siege');
  T.ok('an unanswered beat yields the modal and requeues', Game.challengeYield() === true && !Game.state.activeContest && Game.state.challengeQueue.length === 1);
  Game.state.challengeQueue = [];

  T.section('H. events past day 26');
  const evs = (Game.data.events.events || []).filter(e => e.beat);
  const days = evs.map(e => e.scheduledDay);
  T.ok('at least 12 data-driven choice events', evs.length >= 12, String(evs.length));
  T.ok('spread across days 30-140', Math.min.apply(null, days) >= 30 && Math.max.apply(null, days) <= 140 && Math.max.apply(null, days) - Math.min.apply(null, days) >= 90 && new Set(days.map(d => Math.floor(d / 20))).size >= 5, days.join(','));
  T.ok('every one has 3+ choices with consequences and a gated rule', evs.every(e => e.handler === 'evChallenge' && e.beat.choices.length >= 3 && e.beat.choices.every(c => c.do && Object.keys(c.do).length >= 2) && D.rules.some(r => r.when && r.when.kind === 'event' && (r.when.id || []).includes(e.id))));
  clearBuild(Game); fresh(Game); Game.state.scholar.health = 80;
  Game.state.firedEvents = {};
  Game.triggerEvent({ id: 'lost_child' }); Game.challengePump();
  let eb = Game.state.activeContest;
  T.ok('the existing triggerEvent dispatch opens the event as a played choice', !!eb && eb.kind === 'beat' && eb.beatId === 'lost_child' && Game.state.firedEvents.lost_child.done === true);
  T.ok('no build: the hunter option is not offered unlocked', !!eb && !eb.phases[0].choices.some(c => c.gated === 'event_child_track' && !c.locked));
  Game.state.activeContest = null; Game.state.firedEvents = {};
  setAbilities(Game, [abilityOfPath(Game, 'hunter')]);
  Game.triggerEvent({ id: 'lost_child' }); Game.challengePump();
  eb = Game.state.activeContest;
  const track = eb && eb.phases[0].choices.findIndex(c => c.gated === 'event_child_track' && !c.locked);
  T.ok('with a Hunter power the tracking option is offered', track > 0);
  const tr0 = Game.state.village.roster.filter(v => v !== Game.villagerId).map(v => (Game.state.village.trust || {})[v] || 0).reduce((a, b) => a + b, 0);
  Game.contestChoose(track);
  const tr1 = Game.state.village.roster.filter(v => v !== Game.villagerId).map(v => (Game.state.village.trust || {})[v] || 0).reduce((a, b) => a + b, 0);
  T.ok('its consequence lands (village trust rises)', tr1 > tr0 && !Game.state.activeContest, tr0 + ' -> ' + tr1);
  // dawn catch-up: old save at day 95 skips the stale backlog, meets the event in its window
  Game.state.firedEvents = {}; Game.state.activeContest = null;
  const dayKeep = Game.state.scholar.day;
  Game.state.scholar.day = 99;
  const due = Game.challengeEventsDue(); Game.challengePump();
  T.ok('dawn catch-up: an old save meets the event inside its window', due === 'wall_of_names' && !!Game.state.activeContest, String(due));
  T.ok('...and skips the stale backlog instead of flooding', Game.state.firedEvents.audit_of_plates && Game.state.firedEvents.audit_of_plates.skipped === true && !Game.state.firedEvents.machine_in_barley);
  Game.state.activeContest = null; Game.state.scholar.day = dayKeep; Game.state.firedEvents = {};

  T.section('I. late-game beats read the build');
  clearBuild(Game);
  const whyEat = Game.showPool().find(s => s.id === 'why_eat');
  const sp0 = Game.showPhases(whyEat, 'player')[0].choices;
  setAbilities(Game, [abilityOfPath(Game, 'forager')]);
  const sp1 = Game.showPhases(whyEat, 'player')[0].choices;
  T.ok('show (kitchen): a Forager gets a build option', sp1.length === sp0.filter(c => !c.gated).length + 1 && sp1[sp1.length - 1].gated === 'show_kitchen' && !sp1[sp1.length - 1].locked);
  setAbilities(Game, [abilityOfPath(Game, 'socialite')]);
  const couch = Game.showPhases(Game.showPool().find(s => s.id === 'break_room'), 'player')[0].choices;
  T.ok('show (couch): a Socialite gets a build option', couch.some(c => c.gated === 'show_couch' && !c.locked));
  const anyShow = Game.showPool().find(s => !['why_eat', 'mouth_race', 'break_room', 'ask_human', 'moot_show'].includes(s.id));
  clearBuild(Game);
  T.ok('show (any): hidden without a worn keepsake', !Game.showPhases(anyShow, 'player')[0].choices.some(c => c.gated === 'show_keepsake'));
  for (const kind of ['beg', 'raid', 'succession', 'petition', 'justice']) {
    clearBuild(Game);
    const none = Game.challengeSiteOptions(kind).filter(x => !x.locked).length;
    setAbilities(Game, ['forager', 'brawler', 'miser', 'socialite', 'caregiver'].map(p => abilityOfPath(Game, p)));
    const some = Game.challengeSiteOptions(kind).filter(x => !x.locked);
    T.ok(kind + ': no build -> no usable gated answer; fitting build -> one that says why, with no number', none === 0 && some.length >= 1 && plainWhy(some[0].label), none + ' / ' + some.length);
  }
  // beg: the build answer feeds them without Haven's pantry
  const VA = Game.state.villages || (Game.state.world && Game.state.world.villages) || null;
  let other = null;
  try { other = (Game.otherVillages ? Game.otherVillages() : (VA ? Object.values(VA) : [])).find(v => v && v.id); } catch (e) { other = null; }
  if (other) {
    setAbilities(Game, [abilityOfPath(Game, 'forager')]);
    Game.state.scholar.kcal = 1000;
    const pk0 = Game.pantryKcal(), vp0 = other.pantryKcal || 0;
    Game.state.pendingBeg = { villageId: other.id, speaker: 'Ash', amount: 1500, day: 1 };
    const br = Game.answerBeg('build.beg_teach_patches');
    T.ok('beg: teaching feeds them, costs your kcal, leaves Haven\'s pantry alone', br === 'taught' && (other.pantryKcal || 0) === vp0 + 900 && Game.pantryKcal() === pk0 && Game.state.scholar.kcal === 750 && !Game.state.pendingBeg, String(br));
    clearBuild(Game);
    Game.state.pendingBeg = { villageId: other.id, speaker: 'Ash', amount: 1500, day: 1 };
    T.ok('beg control: without the build the answer is refused and the beat stays open', Game.answerBeg('build.beg_teach_patches') === null && !!Game.state.pendingBeg);
    Game.state.pendingBeg = null;
    setAbilities(Game, [abilityOfPath(Game, 'brawler')]);
    Game.state.pendingRaidDefense = { villageId: other.id, champion: 'Rook', raiders: ['a', 'b', 'c'], demand: 2000, day: 1 };
    const pk1 = Game.pantryKcal();
    T.ok('raid: a fighter stares them down alone, no pantry lost', Game.answerRaidDefense('build.raid_stare_down') === 'stared' && Game.pantryKcal() === pk1 && !Game.state.pendingRaidDefense);
  } else {
    T.ok('beg/raid site answers (needs a known foreign village in this seed)', true, 'skipped: no foreign village');
  }
  // justice: labor instead of food
  clearBuild(Game);
  const jv = Game.state.village.roster.find(v => v !== Game.villagerId);
  const J = Game.justiceState();
  J.crimes = [{ type: 'theft', day: 1, witnessed: true }]; J.pendingConfront = true; J.confrontedBy = jv;
  T.ok('justice control: no build -> the labor amends is refused, confrontation stays', Game.justiceRespond('build.justice_work_off') === null && J.pendingConfront === true);
  setTrack(Game, 'craft', 2); Game.state.scholar.kcal = 1000;
  const jr = Game.justiceRespond('build.justice_work_off');
  T.ok('justice: Craft 2 works it off (kcal spent, confrontation closed)', !!jr && jr.enough && jr.worked && J.pendingConfront === false && Game.state.scholar.kcal === 600);

  T.section('J. bots read the stakes');
  clearBuild(Game);
  let planWins = 0, cheapWins = 0, planDeaths = 0, blindWins = 0;
  const unreadLeak = [];
  const seen = (G, id) => { G.state.codex.contests[id] = { seen: 1, wins: 0, level: 1 }; };
  const { harmOf, dmgScale } = require('../policies/contest-play');
  const probe = ['drop', 'starve', 'cookfight', 'box', 'whoate', 'calorie_run', 'wheel', 'hide', 'duel', 'honey', 'cache', 'impress', 'lockpick', 'tidepool', 'oath', 'riddle'];
  for (const id of probe) {
    fresh(Game); Game.state.scholar.health = Game.maxHealth(); open(Game, id);
    // the old capable rule, one phase at a time: least harm now
    const oz = play(Game, (choices, a) => { let b = 0, bh = Infinity; choices.forEach((c, j) => { if (c.locked) return; const h = harmOf(c.do || {}, dmgScale(Game, a), 1); if (h < bh) { bh = h; b = j; } }); return b; });
    if (oz === 'won') cheapWins++;
    // a first-timer: the authored choices state no stake, and the bot does not peek
    fresh(Game); Game.state.scholar.health = Game.maxHealth(); open(Game, id);
    if (Game.state.activeContest.phases[0].choices.some(c => !c.gated && !c.unread)) unreadLeak.push(id);
    if (play(Game, (choices, a) => planContest(Game, a).idx) === 'won') blindWins++;
    // seen it once (played or watched): the moves are stated
    fresh(Game); seen(Game, id); Game.state.scholar.health = Game.maxHealth(); open(Game, id);
    if (Game.state.activeContest.phases[0].choices.some(c => !c.gated && c.unread) || !Game.state.activeContest.phases[0].choices.some(c => !c.gated && /\+\d/.test(c.sub))) unreadLeak.push(id + ':known');
    const first = planContest(Game, Game.state.activeContest);
    const op = play(Game, (choices, a) => planContest(Game, a).idx);
    if (op === 'won') planWins++;
    if (op === 'died') planDeaths++;
    if (op !== 'won') console.log('    plan did not win ' + id + ' (first plan win=' + (first && first.win) + ')');
  }
  T.ok('if you don\'t know, it doesn\'t show: a first-timer\'s authored choices state no stake; after one viewing they do', unreadLeak.length === 0, unreadLeak.join(','));
  T.ok('knowing the contest: the planner wins most metered contests at full health without dying', planWins >= probe.length - 3 && planDeaths === 0, planWins + '/' + probe.length + ' deaths ' + planDeaths);
  T.ok('first time, no build: the same planner wins clearly fewer', blindWins <= planWins - 6, blindWins + ' vs ' + planWins);
  console.log('    build-less planner over ' + probe.length + ' contests: first time ' + blindWins + ', seen once ' + planWins + '; least-harm-per-phase ' + cheapWins);
  T.ok('control: scoring one phase at a time (least harm now) loses the judgment', cheapWins <= 2, cheapWins + ' vs ' + planWins);
  fresh(Game); seen(Game, 'hide'); Game.state.scholar.health = 14; open(Game, 'hide');
  const lowPlan = play(Game, (choices, a) => planContest(Game, a).idx);
  T.ok('hurt: the planner will not walk a line whose worst roll kills', lowPlan !== 'died' && Game.state.scholar.health >= 1, String(lowPlan) + ' hp ' + Game.state.scholar.health);
  const { competent } = require('../policies/competent');
  T.ok('competent has its own contest play (no longer option 0 by default)', typeof competent.contest === 'function');
  fresh(Game); seen(Game, 'duel'); Game.state.scholar.health = Game.maxHealth(); open(Game, 'duel');
  const ctx = { notes: [] };
  let wonC = null; const e0 = Game._contestEnd;
  Game._contestEnd = function (a, out) { wonC = out; return e0.apply(this, arguments); };
  let guard = 0;
  while (Game.state.activeContest && guard++ < 20) competent.contest(Game, ctx);
  Game._contestEnd = e0;
  T.ok('competent plays a duel to a win through playContest', wonC === 'won' && ctx.contestPlans >= 3, String(wonC));
  void playContest;

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
