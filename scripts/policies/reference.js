// policies/reference.js — the REFERENCE player (2026-11-14).
//
// Steve: "Build a bot"; "Measure all so we can improve…"; "Auditing for any
// dead spots in feature usage?"; "Make sure that combat isn't the only viable
// way to obtain good gear".
//
// capable plays a third more of the game than competent, and scripts/
// coverage-surface.js still found it never touching 48 of 76 player-facing
// systems. A sim run by a bot with blind spots measures the blind spots. This
// policy is capable plus one plain rule for every system capable never
// reaches for, so a sweep measures the game.
//
// Base: capable (leadfeast -> leadcourt -> competent). Nothing in capable is
// changed or re-ordered; every layer here runs before or after a capable hook.
//
// The rules. Each is something a competent human does from what the screen
// shows: no lookahead, no reading hidden state the UI does not print, no
// trying a choice and undoing it. Every Game function is checked for
// existence first (three other lanes are changing src/).
//
//   BEATS (answered the day they open; an open beat times out against Haven)
//    R1  raiders at the treeline: take a build-gated answer if the screen
//        offers one unlocked; else hold the line when Haven outnumbers them;
//        else pay if the pantry holds three times the demand; else fight.
//    R2  a begging village: build answer if unlocked; give when the pantry
//        holds at least four times the ask (and 6,000 kcal); else refuse.
//    R3  a contested succession: build answer if unlocked; else back the
//        first claimant named (a friend owed is worth more than staying out).
//    R4  petitioners: ask the two questions that matter (why, what do you
//        bring), call the moot, vote to take them in when the pantry can feed
//        them (the same foodSupports line the Haven panel prints).
//    R5  lingering raiders: send a sortie only against creatures Haven has
//        killed before, with six or more people and 8,000 kcal in the pantry,
//        at most once every three days; else endure.
//    R6  relief: triage for sickness, the emergency hunt for hunger, rations
//        only when the pantry is under 2,000 kcal; then dismiss.
//    R7  System aid quest: accept; hand in when the button is there.
//    R8  the System's favor: pay when the pantry holds three times the bill.
//    R9  justice: answer a confrontation with a build-gated amends if
//        unlocked, else pay restitution.
//    R10 applications: accept when the Haven panel's own judgment is 60+.
//    R11 linked villages: honor a demand when the pantry holds 8,000 kcal;
//        send help to a trade call with six or more people; hold a covenant
//        crisis; answer a renegotiation with grain when the pantry holds 6,000.
//    R12 the pods: speak when the pods are on screen; ask once a week; step
//        up to the wheel when it is offered.
//    R13 the road: a kin reunion and a foreign village on the road get their
//        first offered answer (ask / trade), never the fight.
//   PROMISES
//    R14 a favor asked that can be done now (share food while the bearer
//        holds 60% of a stomach, tend a wound) is done on the spot; a promised joint outing (water haul, forage) is
//        walked: meet the partner at the door, go to the creek / the green,
//        do the work, carry it home, unload.
//   FOOD
//    R15 an animal on screen: stalk until in weapon reach (six quiet steps
//        at most), then strike. Optional field work (R15, R21, R23) waits
//        for 70% health, 40% food and daylight: hurt or hungry, go home.
//    R16 a fishing line and water underfoot: fish, twice a day at most.
//    R17 at a fire: cook what is raw, smoke meat that would otherwise spoil,
//        render fat, press pemmican when the three parts are in the pack,
//        filter risky water when a filter is carried.
//    R18 away from Haven at dusk with raw meat and fuel: make a fire.
//    R19 staffing: once the base has given its orders, anyone still idle is
//        sent where Haven is short (tend the sick, hunt, wood, scout, mend);
//        a refusal is answered with an appeal to their goal when it is known,
//        else a deal for one portion of food.
//    R20 a carcass or raw meat in the pack and a specialist at Haven: ask them.
//   KNOWLEDGE
//    R21 an unknown plant in the bag: watch what the animals do with it
//        first; if they eat it, nibble (once a day, twice), then run the full
//        cautious test when above 60% health. If they avoid it, leave it be.
//    R22 a book in the pack is read the day it is found.
//    R23 in the field, look closely at one plant or bush a day part.
//    R24 at Haven, once a day: pool one half-known plant with what the
//        village knows; buy an unknown bag's name from a knowledge trader.
//    R25 standing at another village that keeps a codex: study it (every ten days).
//   PACK
//    R26 hurt (under 60%) with a healing item: use it. Sick: fluids if clean
//        water is carried, bitter tea if greens are, else rest; once a day.
//    R27 an unopened fan package is opened. Dice are rolled once a day at Haven.
//    R28 wearable finds go on when their slot is empty.
//    R29 nobody has a roof to spare and pack plus woodpile hold 10 logs:
//        build a shelter (at Haven the game draws from the pile).
//    R39 at Haven, once a day: make one tool whose recipe is understood
//        (level 2+: never a blind copy that risks the materials), that the
//        pack can pay for and that is not already owned (filter, cloth, spit,
//        drying rack, cord, fish basket, armor from hide or cloth, …; no
//        stone recipes: stone belongs to the base's knives and deadfalls),
//        always leaving two vines for snares.
//    R40 a sick or wounded villager at Haven: tend one a day.
//   ABILITIES
//    R30 every non-combat ability action that is lit is used once a day in
//        its place (explore: in the field; camp and social: at Haven), while
//        food stays above half the stomach after paying.
//   FIGHTS
//    R31 Study on the first turn against a creature not yet in the codex,
//        when nothing is adjacent. Talk (reason) once to a human enemy.
//        War Cry on the first turn with two allies against two or more small
//        foes (none over twice the bearer's health) while above 80% health:
//        the cry marks whoever leads it.
//        Rally once when an ally is stunned or under half health.
//        Hurt (35–60%) with nothing adjacent and food in the pack: eat rations.
//        Outmatched at Haven (foes' health over five times the bearer's, or
//        under 50% against something over twice it): leave through the
//        nearest edge. Haven is not shelter from a camped wave-4 creature.
//        Standing on ground a foe has marked for its next strike: step off.
//        Nothing in weapon reach: close the distance (a stranger who keeps
//        away and swings from range is not waited out by striking the air).
//   PEOPLE
//    R32 make amends when the button is offered (two people a day at most).
//    R33 mediate a known quarrel when both sides trust you 40+.
//    R34 invite the most trusting villager into the formal party while there is room.
//    R35 bury Haven's dead and say a few words.
//    R48 wear an accessory that does something (its own triggers, or a
//        gear answer in challenge-options) in a free accessory slot; never
//        take a keepsake off for it.
//    R49 at Haven, once a day: talk to the one person a build-read reply
//        is for (a wound you can mend, a lie your lenses would see, a goal
//        your translator would hear) and give that reply if the menu offers it.
//   THE WIDER WORLD
//    R36 titans: sit the war council once; sound the call (every five days);
//        commit Haven's blades with eight or more people and 10,000 kcal.
//    R37 the river trader: feed them when the pantry holds 6,000; buy salt
//        when it holds 4,000. A visitor selling: open the cart, buy the
//        first ware, close it.
//    R46 the road (2026-11-15): a wayfarer waiting at Haven is answered
//        the evening the bearer is home: take them in when the Haven panel
//        says there is roof; tend a wounded one, feed a hungry one or a
//        runner when the pantry holds 3,000; take a trader's swap when it
//        holds 6,000; a smooth talker whose lie shows is turned away, else
//        fed and sent on; anyone else is sent on. Take-in waits for the
//        button's own food line: only when the pantry can carry them.
//    R47 landmarks (2026-11-15): standing on a found landmark at 60%
//        health or more, take what it offers (search, clear, climb, talk,
//        invite, take a guarded hoard once its guardian is gone). Never
//        rouse a den: that fight is the player's to pick.
//    R42 bedtime: whatever the day was, end it at Haven and drink to 80
//        (boiling first), bottles filled. The night takes half the water.
//    R41 the relay office goes to a steady hand, never to the bearer: a
//        richer pantry made capable's "claim it yourself above 30,000 kcal"
//        fire, and bearers on the wires died of thirst beside Haven.
//    R38 the seat: under half health with a living villager the Table
//        scores higher than nobody, send them; else sit yourself.
//   STAGES (2026-11-15, stage beats)
//    R43 a stage choice at Haven: a strong village (8+ people, bearer at 70%+,
//        8,000 kcal in the pantry) takes the option whose text promises a
//        second headliner or a doubled prize; otherwise the option that says
//        fewer things roam; otherwise the first it can pay for.
//    R44 a headliner the Haven panel lists: hunt it when fit for the field
//        and it is within four nodes, if its wave is 3 or lower or the
//        village has already killed something of its wave (the panel and
//        the kill record say so). Once a day part.
//
//   THE PARTS NOBODY PLAYED (2026-11-18 census: 12 runs, 379 of 1,615
//   declared system functions never called; see
//   evidence/2026-11-18/census/). Each rule is what a player sees and does.
//    R50 the first day: name the knack the game offers (the first listed).
//        The bot had played every run one ability short.
//    R51 a crisis at the door (raiseAidCrisis: 88 in 12 runs, never
//        answered): call for help the day it opens: an ability cry when one
//        is held, else a runner to the nearest linked village.
//    R52 a struggling Haven with a linked village that trusts it enough to
//        be asked: ask once a week (food when the pantry is under 2,000,
//        else hands).
//    R53 at Haven, once a week, with 9,000 kcal in the pantry: seal an
//        understanding with a known village that regards Haven 10+, has no
//        link and is not warlike.
//    R54 a counter-offer on the table: accept with 6,000 kcal in the
//        pantry, else walk away (an open counter blocks every later proposal).
//    R55 a village that owes Haven old tribute: call it in when the pantry is
//        under 6,000; else forgive it.
//    R56 the feast's scavenger circling under 60% health: drive it off
//        rather than fight it.
//    R57 at Haven, once a day: comfort one scared or grieving villager.
//    R58 at Haven, a marker whose words are unsaid: say a few words.
//    R59 a neighbour in famine, with 12,000 kcal in the pantry: send them
//        2,000 (once a week).
//    R60 combat counter verbs capable never presses: accept the Terms of
//        Service clause when healthy, spend favor against the Cancellation,
//        dance out of the Chorus Line when hurt, play to Nielsen's camera,
//        read the Rerun's margin notes.
//    R62 the coalition: with a titan located and its muster short, give
//        food (2,000 kcal) to one cold or thin linked village a day while
//        the pantry holds 8,000; sound the call only when the council's
//        projection says enough would answer; once the muster is ready and
//        the bearer is at 70% health, march on the titan.
//    R63 a muster with allies and spare weapons or armour in the pack:
//        arm the allies (the self bar's own button).
//    R64 the Table is set: every five days teach the villager with the
//        strongest claim what the bearer knows, and shield them once.
//    R61 never sow seed that takes over 120 days to first harvest (the
//        sowing button prints the days; a 730-day crop never ripens in a run).
//    R65 answer the national and global beats by the shape that staged them
//        (they wait forever otherwise; no bot answered them before 2026-11-19).
//
// Deliberately NOT played (declared, not forgotten): raiding another village
// and intimidating a villager (the reference player is a good-faith player;
// reference-dark.js is this same bot with the dark habits, and carries greedy
// waiting into Overtime / the Network / THE HOSTS), and leaving on the nomad
// road (the brief: "only if staying is clearly worse"; in no measured run was it).
//
// AMBITION (2026-11-16, ambition.js A1-A8): god intent in the draft, the
// deed, capstone delivery, peer charters, the late war (wave 4/5 kinds not
// yet faced), contest entry until three are survived, and a full-seat hold
// while the shortfall moves. AMBITION_OFF / REFERENCE_OFF name the layers.
//
// Randomness: none of its own. Ties break by list order. capable keeps its
// seeded policy stream (global.__policyRandom).
//
// Counters: ctx.ref* (referenceSummary). Errors: ctx.capErrors via note(),
// so they surface in policyDiagnostics next to capable's.
'use strict';
const { capable, stepToward, walkAndFight } = require('./capable');
const C = require('./competent');
const A = require('./ambition');

function bump(ctx, k, n) { ctx[k] = (ctx[k] || 0) + (n == null ? 1 : n); }
function bumpMap(ctx, k, key) { const m = ctx[k] || (ctx[k] = {}); m[key] = (m[key] || 0) + 1; }
function note(ctx, msg) {
  const a = ctx.capErrors || (ctx.capErrors = []);
  ctx.refErrorCount = (ctx.refErrorCount || 0) + 1;
  if (a.length < 40) a.push('ref ' + String(msg).slice(0, 150));
}
// guard(ctx, name, fn): run one rule; a throw is counted and named, never swallowed.
// REFERENCE_OFF=huntOnSight,widerWorld turns named layers off for A/B runs
// (the names are the guard() names in the policy hooks at the bottom).
function guard(ctx, name, fn) {
  if (process.env.REFERENCE_OFF && (',' + process.env.REFERENCE_OFF + ',').indexOf(',' + name + ',') >= 0) return undefined;
  try { return fn(); } catch (e) { note(ctx, name + ': ' + (e && e.message)); return undefined; }
}
const has = (Game, fn) => typeof Game[fn] === 'function';
const S = (Game) => Game.state.scholar || {};
const V = (Game) => Game.state.village || {};
const day = (Game) => S(Game).day || 0;
const inFight = (Game) => !!(Game.tbfight && !Game.tbfight.over);
const busy = (Game) => !!(Game.over || inFight(Game) || Game.state.activeContest || S(Game).tableChoices);
function pantryKcal(Game) { return (V(Game).pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0); }
function hpFrac(Game) { const s = S(Game); return (s.health || 0) / Math.max(1, (has(Game, 'maxHealth') ? Game.maxHealth() : s.maxHealth) || 100); }
function kcalFrac(Game) { const s = S(Game); return (s.kcal || 0) / Math.max(1, has(Game, 'kcalCap') ? Game.kcalCap() : 3000); }
function atHaven(Game) { return has(Game, 'playerAtHaven') ? !!Game.playerAtHaven() : false; }
function livingRoster(Game) {
  const me = Game.villagerId;
  return (V(Game).roster || []).filter(id => {
    if (!id || id === me) return false;
    const p = has(Game, 'getPerson') ? Game.getPerson(id) : null;
    return !!(p && !p.dead);
  });
}
// fitForField: the bar for optional work away from the fire (hunting,
// examining, nibbling, outings that are not promised): a player who is hurt,
// hungry or out at night goes home first. Promised outings and the base's
// own trips are not gated here.
function fitForField(Game) { return hpFrac(Game) >= 0.7 && kcalFrac(Game) >= 0.4 && Game.dayPart !== 3; }
function oncePer(ctx, key, stamp) { const k = '_refOnce_' + key; if (ctx[k] === stamp) return false; ctx[k] = stamp; return true; }
function everyDays(Game, ctx, key, n) { const k = '_refEvery_' + key; const d = day(Game); if (ctx[k] != null && d - ctx[k] < n) return false; ctx[k] = d; return true; }
function homePoint(Game) { const v = V(Game); return { x: Number.isFinite(v.px) ? v.px : 4, y: Number.isFinite(v.py) ? v.py : 4 }; }
function itemDef(Game, it) { return ((Game.data || {}).items || []).find(d => d.id === (it.itemId || it.id)) || null; }

// buildAnswer: the first build-gated answer the beat prints unlocked, or null.
function buildAnswer(Game, kind) {
  if (!has(Game, 'challengeSiteOptions')) return null;
  const o = (Game.challengeSiteOptions(kind) || []).slice(0, 2).find(x => x && x.gated && !x.locked);
  return o ? 'build.' + o.gated : null;
}

// walkNextTo: in-node walk to a free cell beside (tx,ty), the way the phone's
// "walk closer" does (path walk, one step at a time). True when adjacent.
function walkNextTo(Game, ctx, tx, ty) {
  const s = S(Game);
  const sx = () => (s.mx != null ? s.mx : 4), sy = () => (s.my != null ? s.my : 4);
  const near = () => Math.max(Math.abs(tx - sx()), Math.abs(ty - sy())) <= 1;
  if (near()) return true;
  if (!has(Game, 'genDetail') || !has(Game, 'findPath') || !has(Game, 'beginPathWalk') || !has(Game, 'pathStep')) return false;
  const detail = Game.genDetail(Game.map.px, Game.map.py);
  let best = null, bd = 1e9;
  for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const nx = tx + dx, ny = ty + dy;
    if (nx < 0 || nx > 8 || ny < 0 || ny > 8) continue;
    if (has(Game, 'cellProps') && Game.cellProps(detail[ny][nx]).blocks) continue;
    if (nx === sx() && ny === sy()) return true;
    const pth = Game.findPath(sx(), sy(), nx, ny);
    if (pth && pth.length && pth.length < bd) { bd = pth.length; best = [nx, ny]; }
  }
  if (!best) return false;
  const path = Game.beginPathWalk(best[0], best[1]);
  for (const st of (path || [])) {
    if (Game.over || inFight(Game)) break;
    if (!Game.pathStep(st[0], st[1])) break;
  }
  return near();
}

// ---------- BEATS (R1–R13) ----------
function answerBeats(Game, ctx) {
  if (Game.over || inFight(Game)) return;
  const st = Game.state, pantry = pantryKcal(Game);
  const done = (k, how) => { bump(ctx, 'refBeats'); bumpMap(ctx, 'refBeatAnswers', k + ':' + how); };
  // R65 THE RUNGS (2026-11-19). The national and global beats wait forever
  // for an answer, and no bot gave one: the climb stalled at the court's
  // door. Answered the way the screen reads, by the shape that staged it
  // (ctx.refNationalAnswer lets a layered bot choose its own road).
  if (st.pendingNational && has(Game, 'answerNationalChoice')) guard(ctx, 'national', () => {
    const pn = st.pendingNational;
    const pick = (typeof ctx.refNationalAnswer === 'function' && ctx.refNationalAnswer(Game, pn)) ||
      ({ chaos: 'claim', lead: pantry >= 8000 ? 'feast' : 'cold', conquest: 'mercy', covenant: 'pact', trade: 'sign' }[pn.shape]) ||
      (pantry >= 5000 ? 'swear' : 'serve');
    const r = Game.answerNationalChoice(pick);
    if (r != null) done('national', pn.shape + ':' + pick);
  });
  if (st.pendingGlobal && has(Game, 'answerGlobalChoice')) guard(ctx, 'global', () => {
    const r = Game.answerGlobalChoice(pantry >= 9000 ? 'feast' : 'champion');
    if (r != null) done('global', pantry >= 9000 ? 'feast' : 'champion');
  });
  // R1
  if (st.pendingRaidDefense && has(Game, 'answerRaidDefense')) guard(ctx, 'raid', () => {
    const pr = st.pendingRaidDefense;
    const mine = (V(Game).roster || []).length, theirs = ((pr.raiders || []).length) + 1;
    let how = buildAnswer(Game, 'raid') || (mine >= theirs ? 'hold' : pantry >= 3 * (pr.demand || 2000) ? 'give' : 'fight');
    let r = Game.answerRaidDefense(how);
    if (r == null && st.pendingRaidDefense) { how = mine >= theirs ? 'hold' : 'give'; r = Game.answerRaidDefense(how); }
    if (r === 'no-fighters') { how = 'give'; r = Game.answerRaidDefense(how); }
    done('raid', how + '>' + r);
  });
  // R2
  if (st.pendingBeg && has(Game, 'answerBeg')) guard(ctx, 'beg', () => {
    const pb = st.pendingBeg, ask = pb.amount || 1500;
    let how = buildAnswer(Game, 'beg') || (pantry >= Math.max(6000, 4 * ask) ? 'give' : 'refuse');
    let r = Game.answerBeg(how);
    if (r == null && st.pendingBeg) { how = pantry >= Math.max(6000, 4 * ask) ? 'give' : 'refuse'; r = Game.answerBeg(how); }
    done('beg', how);
  });
  // R2b THE FOLD-IN (Steve 2026-11-18, "or vice versa"): Haven failing and a
  // neighbour offers to take everyone in. Join when Haven has 3 or fewer
  // people besides the bearer or is starving; hold on otherwise.
  if (st.pendingFold && has(Game, 'answerFoldOffer')) guard(ctx, 'fold', () => {
    const hv = Game.state.village || {};
    const others = (hv.roster || []).filter(id => id !== Game.villagerId).length;
    const how = (others <= 3 || (hv.hungryDays | 0) >= 2) ? 'join' : 'hold';
    Game.answerFoldOffer(how);
    done('fold', how);
  });
  // R3
  if (st.pendingSuccession && (st.pendingSuccession.claimants || []).length >= 2 && has(Game, 'answerSuccession')) guard(ctx, 'succession', () => {
    let how = buildAnswer(Game, 'succession') || 'backA';
    let r = Game.answerSuccession(how);
    if (r == null && st.pendingSuccession) { how = 'backA'; r = Game.answerSuccession(how); }
    done('succession', how);
  });
  // R4
  if (st.pendingPetition && has(Game, 'answerPetition')) guard(ctx, 'petition', () => {
    const pp = st.pendingPetition;
    if (pp.awaitingPlayerVote) {
      const n = Math.max(1, (pp.petitioners || []).length);
      const fed = has(Game, 'foodSupports') ? !!(Game.foodSupports(n) || {}).ok : pantry >= 4000 * n;
      let how = fed ? (buildAnswer(Game, 'petition') || 'accept') : 'reject';
      let r = Game.answerPetition(pp.id, how);
      if (r == null && st.pendingPetition === pp && pp.awaitingPlayerVote) { how = fed ? 'accept' : 'reject'; r = Game.answerPetition(pp.id, how); }
      done('petition', 'vote-' + how);
      return;
    }
    if (pp.vote) return; // the count is being taken
    const asked = pp.interviews || [];
    if (has(Game, 'petitionInterview')) for (const q of ['why', 'bring']) {
      if (asked.indexOf(q) >= 0 || asked.length >= (pp.maxInterviews || 3)) continue;
      Game.petitionInterview(pp.id, q); bump(ctx, 'refPetitionQuestions');
    }
    if (has(Game, 'conductPetitionMoot') && oncePer(ctx, 'moot' + pp.id, 1)) { Game.conductPetitionMoot(pp.id); done('petition', 'moot'); }
  });
  // R5
  if (has(Game, 'lingeringRaiders') && has(Game, 'answerLingerer')) guard(ctx, 'lingerer', () => {
    const ling = (Game.lingeringRaiders() || []).filter(Boolean);
    if (!ling.length || (st.lingererBeatDay || 0) === day(Game)) return;
    if (!oncePer(ctx, 'lingerer', day(Game))) return;
    const slainBefore = (m) => { const e = ((Game.state.codex || {}).monsters || {})[m.id]; return !!(e && e.stage === 'slain'); };
    const strong = ling.every(slainBefore) && (V(Game).roster || []).length >= 6 && pantry >= 8000 && (ctx._refSortieDay == null || day(Game) - ctx._refSortieDay >= 3);
    if (strong) {
      ctx._refSortieDay = day(Game);
      const r = Game.answerLingerer('sortie', ling[0].lingerKey || undefined);
      done('lingerer', 'sortie' + (r && r.ok === false ? '-refused:' + r.why : ''));
      if (r && r.ok === false) Game.answerLingerer('endure');
    } else { Game.answerLingerer('endure'); done('lingerer', 'endure'); }
  });
  // R6
  if (st.relief && has(Game, 'answerRelief')) guard(ctx, 'relief', () => {
    const rel = st.relief, used = rel.used || {};
    if (!oncePer(ctx, 'relief', day(Game))) return;
    let how = 'dismiss';
    if (rel.kind === 'sickness' && !used.triage && pantry >= 3000) how = 'triage';
    else if (rel.kind === 'hunger' && !used.hunt) how = 'hunt';
    else if (!used.rations && pantry < 2000 && rel.kind === 'hunger') how = 'rations';
    Game.answerRelief(how); done('relief', how);
  });
  // R7
  if (st.pendingAidQuest && has(Game, 'answerAidQuest')) guard(ctx, 'aidquest', () => { Game.answerAidQuest('accept'); done('aidquest', 'accept'); });
  if (st.activeAidQuest && st.activeAidQuest.kind === 'fetch' && has(Game, 'handInAidQuest') && oncePer(ctx, 'handin', day(Game))) guard(ctx, 'handin', () => {
    const r = Game.handInAidQuest(); bump(ctx, 'refAidHandIns'); if (r) bump(ctx, 'refAidHandInsOk');
  });
  // R8
  if (st.pendingSystemFavor && has(Game, 'answerSystemFavor')) guard(ctx, 'favor', () => {
    const how = pantry >= 3 * (st.pendingSystemFavor.demandKcal || 1500) ? 'pay' : 'refuse';
    Game.answerSystemFavor(how); done('systemfavor', how);
  });
  // R9
  if (has(Game, 'justiceState') && has(Game, 'justiceRespond')) guard(ctx, 'justice', () => {
    const j = Game.justiceState();
    if (!j || !j.pendingConfront || !j.confrontedBy) return;
    if (!oncePer(ctx, 'justice', day(Game))) return;
    let how = buildAnswer(Game, 'justice') || 'pay';
    let r = Game.justiceRespond(how);
    if (r == null && how !== 'pay') { how = 'pay'; r = Game.justiceRespond(how); }
    done('justice', how);
  });
  // R10
  if (has(Game, 'mshipState') && has(Game, 'judgeApplication') && has(Game, 'acceptApplication') && has(Game, 'refuseApplication')) guard(ctx, 'applications', () => {
    for (const app of ((Game.mshipState() || {}).applications || []).slice()) {
      if (!oncePer(ctx, 'app' + app.id, day(Game))) continue;
      const j = Game.judgeApplication(app) || {};
      if ((j.score || 0) >= 60) { Game.acceptApplication(app.id); done('application', 'accept'); }
      else { Game.refuseApplication(app.id); done('application', 'refuse'); }
    }
  });
  // R11
  if (has(Game, 'villageLinks')) guard(ctx, 'links', () => {
    for (const l of (Game.villageLinks() || [])) {
      if (!l || !l.id) continue;
      if (l.pendingDemand && has(Game, 'answerDemand')) { const yes = pantry >= 8000; Game.answerDemand(l.id, yes); done('demand', yes ? 'honor' : 'refuse'); }
      if (l.pendingTradeCall && has(Game, 'answerTradeCall')) { const how = (V(Game).roster || []).length >= 6 ? 'send' : 'refuse'; Game.answerTradeCall(l.id, how); done('tradecall', how); }
      if (l.pendingCovenantCrisis && has(Game, 'answerCovenantCrisis')) { Game.answerCovenantCrisis(l.id, 'hold'); done('covenant', 'hold'); }
      if (l.pendingRenegotiation && has(Game, 'answerRenegotiation')) { const how = pantry >= 6000 ? 'gift' : 'visit'; Game.answerRenegotiation(l.id, how); done('renegotiation', how); }
    }
  });
  // R12
  guard(ctx, 'pods', () => {
    const pods = V(Game).pods;
    if (pods && pods.pending && has(Game, 'podAnswer')) { Game.podAnswer('act'); done('pods', 'speak'); }
    else if (has(Game, 'podAsk') && day(Game) > 7 && st.systemArrived && day(Game) - ((pods && pods.lastAsk) || 0) >= 7 && oncePer(ctx, 'podask', day(Game))) { Game.podAsk(); done('pods', 'ask'); }
    if (pods && pods.jackpot && !pods.jackpot.resolved && has(Game, 'podJackpotChoose') && oncePer(ctx, 'jackpot', day(Game))) { Game.podJackpotChoose(); if (has(Game, 'podJackpotApproach') && pods.jackpot.choosing) Game.podJackpotApproach('conviction'); done('pods', 'wheel'); }
  });
  // R13
  if (Game.nomadDrive) guard(ctx, 'road', () => {
    const nd = Game.nomadDrive;
    const pc = typeof nd.pendingChoice === 'function' ? nd.pendingChoice() : null;
    if (pc && (pc.choices || []).length && typeof nd.changedTap === 'function') {
      const c = pc.choices.find(x => !/fight/i.test(x.id)) || pc.choices[0];
      nd.changedTap(c.id); done('reunion', c.id);
    }
    const pv = typeof nd.pendingVillageEncounter === 'function' ? nd.pendingVillageEncounter() : null;
    if (pv && (pv.actions || []).length && typeof nd.villageTap === 'function') {
      const a = (pantry >= 4000 && pv.actions.indexOf('trade') >= 0) ? 'trade' : (pv.actions.indexOf('leave') >= 0 ? 'leave' : pv.actions[0]);
      nd.villageTap(a); done('roadvillage', a);
    }
  });
}

// ---------- PROMISES (R14) ----------
function meetAtDoor(Game, ctx, vid) {
  // The favor asks for the same side of the Haven door as the partner.
  const v = V(Game), s = S(Game);
  if (!atHaven(Game)) return;
  const partnerInside = has(Game, 'npcInside') ? !!Game.npcInside(vid) : ((v.npcInside || {})[vid] !== false);
  const meInside = s.insideHaven !== false;
  if (partnerInside === meInside) return;
  if (partnerInside && has(Game, 'enterBuilding')) { Game.enterBuilding(); bump(ctx, 'refDoorSteps'); }
  else if (!partnerInside && has(Game, 'exitBuilding')) { Game.exitBuilding(); bump(ctx, 'refDoorSteps'); }
}
function standBeside(Game, ctx, vid) {
  const pos = (V(Game).positions || {})[vid];
  if (pos && Number.isFinite(pos.mx) && Number.isFinite(pos.my)) return walkNextTo(Game, ctx, pos.mx, pos.my);
  return false;
}
function forageGround(Game) {
  // nearest tile within two steps of Haven that still has something to take
  const F = (globalThis.Scattering || {}).forage;
  const h = homePoint(Game);
  let best = null;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    if (!dx && !dy) continue;
    const x = h.x + dx, y = h.y + dy;
    let t = null;
    try { t = Game.tileAt(x, y); } catch (e) { t = null; }
    if (!t || t.type === 'haven' || t.type === 'water' || t.type === 'lake') continue;
    if (F && F.canForage && !F.canForage(t)) continue;
    const d = Math.abs(dx) + Math.abs(dy);
    if (!best || d < best.d) best = { x, y, d };
  }
  return best;
}
function favorRoad(Game, ctx) {
  if (busy(Game)) return;
  const v = V(Game);
  const home = homePoint(Game);
  const isHome = () => Game.map.px === home.x && Game.map.py === home.y;
  for (const f of Object.values(v.favorLedger || {})) {
    if (!f || !f.vid || Game.over || inFight(Game)) continue;
    const vid = f.vid;
    const p = (v.promises || {})[vid];
    // --- joint outings in progress
    if (f.kind === 'water_haul' && f.waterRun && !f.waterRun.returned && has(Game, 'performWaterFavor') && f.waterRun.bearer === Game.villagerId) {
      guard(ctx, 'water outing', () => {
        for (let step = 0; step < 4; step++) {
          if (Game.over || inFight(Game)) return;
          meetAtDoor(Game, ctx, vid); standBeside(Game, ctx, vid);
          const stt = Game.waterFavorAction(vid, f);
          if (stt.ready) {
            const r = Game.performWaterFavor(vid, f);
            bumpMap(ctx, 'refOuting', 'water:' + stt.action);
            if (r && r.close) { bump(ctx, r.promiseMissed ? 'refOutingsMissed' : 'refOutingsKept'); return; }
            continue;
          }
          const why = String(stt.reason || '');
          const tg = f.waterRun.target;
          if (/back to Haven|Return to Haven/i.test(why) && !isHome()) C.walkTo(Game, home.x, home.y);
          else if (/known creek/i.test(why) && tg && (Game.map.px !== tg.x || Game.map.py !== tg.y)) C.walkTo(Game, tg.x, tg.y);
          else if (/deadline|closed|no longer|previous bearer|no longer a creek/i.test(why) && isHome()) {
            const e = Game.waterFavorAction(vid, f, true);
            if (e.ready) { Game.performWaterFavor(vid, f, true); bump(ctx, 'refOutingsEnded'); }
            return;
          } else { bumpMap(ctx, 'refOutingBlocked', why.slice(0, 50)); return; }
        }
      });
      continue;
    }
    if (f.kind === 'forage_help' && f.forageRun && !f.forageRun.returned && has(Game, 'performForageFavor') && f.forageRun.bearer === Game.villagerId) {
      guard(ctx, 'forage outing', () => {
        for (let step = 0; step < 4; step++) {
          if (Game.over || inFight(Game)) return;
          meetAtDoor(Game, ctx, vid); standBeside(Game, ctx, vid);
          const stt = Game.forageFavorAction(vid, f);
          if (stt.ready) {
            if (stt.action === 'forage_together' && (f.forageRun.forageCount || 0) >= 1) { C.walkTo(Game, home.x, home.y); continue; } // one press, then home
            const r = Game.performForageFavor(vid, f);
            bumpMap(ctx, 'refOuting', 'forage:' + stt.action);
            if (r && r.close) { bump(ctx, r.promiseMissed ? 'refOutingsMissed' : 'refOutingsKept'); return; }
            if (stt.action === 'forage_together') {
              if (r && r.ok === false && !(f.forageRun.playerHaul || []).length && !(f.forageRun.partnerHaul || []).length) { const g2 = forageGround(Game); if (g2) C.walkTo(Game, g2.x, g2.y); else return; }
              else C.walkTo(Game, home.x, home.y);
            }
            continue;
          }
          const why = String(stt.reason || '');
          if (/nothing from this outing/i.test(why) && isHome()) { const g = forageGround(Game); if (!g) { bumpMap(ctx, 'refOutingBlocked', 'no green ground'); return; } C.walkTo(Game, g.x, g.y); }
          else if (/Nothing left to take here/i.test(why)) { const g = forageGround(Game); if (!g) return; C.walkTo(Game, g.x, g.y); }
          else if (/Return to Haven/i.test(why) && !isHome()) C.walkTo(Game, home.x, home.y);
          else if (/partner is no longer|deadline/i.test(why)) {
            if (!isHome()) C.walkTo(Game, home.x, home.y);
            const e = Game.forageFavorAction(vid, f, true);
            if (e.ready) { Game.performForageFavor(vid, f, true); bump(ctx, 'refOutingsEnded'); }
            return;
          } else { bumpMap(ctx, 'refOutingBlocked', why.slice(0, 50)); return; }
        }
      });
      continue;
    }
    if (f.state !== 'asked' && f.state !== 'promised') continue;
    // --- a promised outing waiting on its dawn: be at the right side of the door
    if ((f.kind === 'water_haul' || f.kind === 'forage_help') && f.state === 'promised' && p && p.favorId === f.id && !p.kept) {
      guard(ctx, 'outing start', () => {
        if (!isHome() || Game.dayPart !== 0) return;
        meetAtDoor(Game, ctx, vid); standBeside(Game, ctx, vid);
        const stt = f.kind === 'water_haul' ? Game.waterFavorAction(vid, f) : Game.forageFavorAction(vid, f);
        if (stt.ready) { (f.kind === 'water_haul' ? Game.performWaterFavor(vid, f) : Game.performForageFavor(vid, f)); bumpMap(ctx, 'refOuting', f.kind + ':start'); }
        else bumpMap(ctx, 'refOutingBlocked', String(stt.reason || '').slice(0, 50));
      });
      continue;
    }
    // --- a favor that can be done right now
    if (['food_share', 'heal_help', 'sick_help'].indexOf(f.kind) >= 0 && has(Game, 'convoFavorAction') && has(Game, 'convoPerformFavor')) {
      guard(ctx, 'favor now', () => {
        if (!oncePer(ctx, 'fav' + f.id, day(Game) + ':' + Game.dayPart)) return;
        if (f.kind === 'food_share' && kcalFrac(Game) < 0.6) return; // the bearer eats first
        let stt = Game.convoFavorAction(vid, f);
        if (!stt.ready && stt.reasonKey === 'favorblock') { meetAtDoor(Game, ctx, vid); standBeside(Game, ctx, vid); stt = Game.convoFavorAction(vid, f); }
        if (!stt.ready) { bumpMap(ctx, 'refFavorBlocked', f.kind); return; }
        const r = Game.convoPerformFavor(vid, f);
        if (r && r.ok) { bump(ctx, 'refFavorsDone'); bumpMap(ctx, 'refFavorKinds', f.kind); }
      });
    }
  }
}

// ---------- FOOD (R15–R20) ----------
function huntOnSight(Game, ctx) {
  if (busy(Game) || !has(Game, 'huntAnimal')) return;
  if (ctx._ambLieLow === day(Game)) return; // A3: a refused death waits for its dawn
  const s = S(Game);
  if (!s.animal) return;
  if (!fitForField(Game)) return;
  if (!oncePer(ctx, 'hunt', day(Game) + ':' + Game.dayPart)) return;
  const reach = () => { const w = has(Game, 'equippedWeapon') ? Game.equippedWeapon() : null; return (w && w.range) || 1; };
  const dist = () => { const a = s.animal; return a ? Math.max(Math.abs(a.mx - (s.mx == null ? 4 : s.mx)), Math.abs(a.my - (s.my == null ? 4 : s.my))) : 99; };
  bump(ctx, 'refHuntSightings');
  if (has(Game, 'stalkAnimal')) for (let i = 0; i < 6 && s.animal && dist() > reach() && dist() <= 6; i++) { if (Game.stalkAnimal() == null) break; bump(ctx, 'refStalks'); }
  if (inFight(Game) || !s.animal) return;
  if (dist() <= reach()) {
    const before = (s.inventory || []).length;
    Game.huntAnimal(); bump(ctx, 'refHuntStrikes');
    if ((s.inventory || []).length > before) bump(ctx, 'refHuntKills');
  }
}
function fishHere(Game, ctx) {
  if (busy(Game) || !has(Game, 'fish') || !has(Game, 'hasItem') || !Game.hasItem('fishing_line')) return;
  const t = has(Game, 'playerTile') ? Game.playerTile() : null;
  if (!t || ['creek', 'wetland', 'pond', 'lake', 'river'].indexOf(t.type) < 0) return;
  if ((ctx._refFishDay === day(Game) ? ctx._refFishN : 0) >= 2) return;
  if (ctx._refFishDay !== day(Game)) { ctx._refFishDay = day(Game); ctx._refFishN = 0; }
  ctx._refFishN++;
  const before = (S(Game).inventory || []).reduce((n, i) => n + (i.units || 0), 0);
  Game.fish(); bump(ctx, 'refFishCasts');
  if ((S(Game).inventory || []).reduce((n, i) => n + (i.units || 0), 0) > before) bump(ctx, 'refFishCaught');
}
function campWork(Game, ctx) {
  if (busy(Game)) return;
  const s = S(Game), inv = () => s.inventory || [];
  const fire = has(Game, 'nearFire') && Game.nearFire();
  const isMeat = (it) => it && it.foodKind === 'meat';
  // R18
  if (!fire && !atHaven(Game) && Game.dayPart >= 2 && has(Game, 'makeFire') && has(Game, 'fireFuel') && has(Game, 'fireGroundOK') && oncePer(ctx, 'fire', day(Game))) {
    if (inv().some(it => isMeat(it) && it.foodState !== 'cooked') && Game.fireFuel()) {
      const detail = Game.genDetail(Game.map.px, Game.map.py), px = s.mx == null ? 4 : s.mx, py = s.my == null ? 4 : s.my;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const cx = px + dx, cy = py + dy;
        if (cx < 0 || cx > 8 || cy < 0 || cy > 8 || !Game.fireGroundOK(detail[cy][cx])) continue;
        Game.makeFire(cx, cy); bump(ctx, 'refFiresTried');
        if (Game.nearFire()) bump(ctx, 'refFiresLit');
        break;
      }
    }
  }
  if (!(has(Game, 'nearFire') && Game.nearFire())) return;
  if (!oncePer(ctx, 'camp', day(Game) + ':' + Game.dayPart)) return;
  // R17
  if (has(Game, 'cookAll') && inv().some(it => it && (it.rawKcal || it.needsCooking || (isMeat(it) && it.foodState === 'cleaned')))) { Game.cookAll(); bump(ctx, 'refCookAll'); }
  if (has(Game, 'renderFat') && inv().some(it => it && it.foodKind === 'fat' && it.foodState !== 'rendered' && !it.rendered)) { Game.renderFat(); bump(ctx, 'refRenderFat'); }
  if (has(Game, 'preserveFood')) {
    const smokable = inv().filter(it => isMeat(it) && (it.foodState === 'cleaned' || it.foodState === 'cooked') && !it.preserved && !it.smoked);
    const soon = smokable.some(it => it.spoilDay != null && it.spoilDay - day(Game) <= 3);
    if (smokable.length && soon) { Game.preserveFood(); bump(ctx, 'refPreserve'); }
  }
  if (has(Game, 'makePemmican') && has(Game, 'pemmicanPreview')) {
    const pv = Game.pemmicanPreview() || {};
    if ((pv.sets || 0) > 0) { Game.makePemmican(); bump(ctx, 'refPemmican'); }
  }
  if (has(Game, 'filterWater') && (s.tools || []).some(t => t.recipeId === 'water_filter' && (t.uses || 0) > 0) && (s.water || []).some(b => b.quality === 'risky')) { Game.filterWater(); bump(ctx, 'refFilter'); }
}
function askTheSpecialist(Game, ctx) {
  // R20
  if (busy(Game) || !atHaven(Game) || !has(Game, 'askSpecialist') || !has(Game, 'specialistsHere')) return;
  if (!oncePer(ctx, 'spec', day(Game))) return;
  const inv = S(Game).inventory || [];
  for (let i = 0; i < inv.length; i++) {
    const it = inv[i];
    if (!it) continue;
    const task = it.foodState === 'carcass' ? 'butcher' : (it.foodKind === 'meat' && it.foodState === 'cleaned') ? 'cook' : null;
    if (!task) continue;
    const spec = (Game.specialistsHere(task) || [])[0];
    if (!spec) continue;
    Game.askSpecialist(spec.id, i); bump(ctx, 'refSpecialistAsks'); bumpMap(ctx, 'refSpecialistTasks', task);
    return; // the pack shifts under us: one a day
  }
}
// R66 THE KITCHEN COUNTER (2026-11-20 census): a haul brought home lands on
// the counter ("the clock is ticking"), and only the bearer's own hands work
// it: clean, cook, smoke, render, make pemmican, put away. No bot ever did,
// so hauls rotted there and pemmican (the long-road food) was never made.
// A player works the counter; so does the bot. It keeps a few pemmican bars
// in the pack for the road.
function kitchenCounter(Game, ctx) {
  if (busy(Game) || !atHaven(Game) || !has(Game, 'prepStash')) return;
  if (!oncePer(ctx, 'counter', day(Game) + ':' + Game.dayPart)) return;
  const stash = Game.prepStash();
  if (!stash || !stash.length) return;
  const any = (f) => stash.some(it => it && f(it));
  const isMeat = (it) => it.foodKind === 'meat';
  if (has(Game, 'cleanCarcass') && any(it => it.foodState === 'carcass')) { Game.cleanCarcass(undefined, stash); bump(ctx, 'refCounterClean'); }
  if (has(Game, 'renderFat') && any(it => it.foodKind === 'fat' && it.foodState !== 'rendered' && !it.rendered)) { Game.renderFat(undefined, stash); bump(ctx, 'refCounterRender'); }
  if (has(Game, 'preserveFood') && any(it => isMeat(it) && (it.foodState === 'cleaned' || it.foodState === 'cooked') && !it.preserved && !it.smoked)) { Game.preserveFood(undefined, stash); bump(ctx, 'refCounterSmoke'); }
  if (has(Game, 'cookAll') && any(it => it.rawKcal || it.needsCooking || (isMeat(it) && it.foodState === 'cleaned'))) { Game.cookAll(stash); bump(ctx, 'refCounterCook'); }
  if (has(Game, 'makePemmican') && has(Game, 'pemmicanPreview')) {
    const pv = Game.pemmicanPreview(stash) || {};
    if ((pv.sets || 0) > 0) { Game.makePemmican(stash); bump(ctx, 'refCounterPemmican'); }
  }
  // Pemmican goes in the pack for the road, a few bars at most.
  if (has(Game, 'takePrepFood')) {
    const carried = (S(Game).inventory || []).filter(it => it && /pemmican/i.test(it.name || '')).reduce((n, it) => n + (it.units || 0), 0);
    const idx = Game.prepStash().findIndex(it => it && /pemmican/i.test(it.name || ''));
    if (idx >= 0 && carried < 4) {
      const have = Game.prepStash()[idx].units || 1;
      const r = Game.takePrepFood(idx, Math.min(have, 4 - carried));
      if (r && r.ok) bump(ctx, 'refPemmicanPacked');
    }
  }
  if (has(Game, 'putAwayFinished')) { Game.putAwayFinished(); bump(ctx, 'refCounterPutAway'); }
}
// R69 SEARCH THE BODY (2026-11-20 census): what a monster carried (alien
// loot, trophies) stays on its body until someone searches it. A player
// does; so does the bot, for what fits the pack. People's bodies are left
// to the burial rite (R58).
function searchBodies(Game, ctx) {
  if (busy(Game) || !has(Game, 'corpses') || !has(Game, 'corpseTakeItem')) return;
  const here = (Game.corpses() || []).filter(c => c && !c.buried && (c.items || []).length && !(has(Game, 'corpseIsPerson') && Game.corpseIsPerson(c)) && c.node && c.node.x === Game.map.px && c.node.y === Game.map.py);
  const sc = S(Game);
  // Only when fit for the field (health, food, daylight), and each body
  // once: the first cut walked to every body, every day, hurt or at night,
  // and bearer deaths rose (16-seed attribution, evidence/2026-11-20/whole-game).
  if (!fitForField(Game)) return;
  ctx._bodyTried = ctx._bodyTried || {};
  for (const c of here) {
    if (ctx._bodyTried[c.id]) continue;
    ctx._bodyTried[c.id] = true;
    // Walk over to it, like any cell on the tile.
    if (Math.max(Math.abs(c.mx - (sc.mx ?? 4)), Math.abs(c.my - (sc.my ?? 4))) > 1 && has(Game, 'beginPathWalk') && has(Game, 'pathStep')) {
      const path = Game.beginPathWalk(c.mx, c.my) || [];
      for (const st of path) { if (busy(Game)) return; if (Math.max(Math.abs(c.mx - (sc.mx ?? 4)), Math.abs(c.my - (sc.my ?? 4))) <= 1) break; if (!Game.pathStep(st[0], st[1])) break; }
      if (Math.max(Math.abs(c.mx - (sc.mx ?? 4)), Math.abs(c.my - (sc.my ?? 4))) > 1) continue;
    }
    for (let i = (c.items || []).length - 1; i >= 0; i--) {
      const r = Game.corpseTakeItem(c.id, i); bump(ctx, 'refBodySearches'); if (r) bump(ctx, 'refBodyTakes');
    }
  }
}
// R70 HAVEN'S STORES (2026-11-20 census): villagers borrow from the armory
// and the pharmacy before they range out (villagerGearUp), and only the
// bearer's deposits fill them. Spare weapons go in; medicine beyond two.
function stockHaven(Game, ctx) {
  if (busy(Game) || !atHaven(Game) || !has(Game, 'havenStoresAccess') || Game.havenStoresAccess() === 'none') return;
  if (!oncePer(ctx, 'stock', day(Game))) return;
  const inv = () => S(Game).inventory || [];
  if (has(Game, 'donateWeapon') && has(Game, 'isStashableWeapon')) {
    // Keep the best spare: it is the backup when the wielded one breaks.
    const bonus = (it) => { const d = (Game.data.items || []).find(x => x.id === (it.itemId || it.id)); return (d && d.weapon && d.weapon.bonus) || 0; };
    let keep = -1;
    inv().forEach((it, i) => { if (Game.isStashableWeapon(it) && (keep < 0 || bonus(it) > bonus(inv()[keep]))) keep = i; });
    const keepItem = keep >= 0 ? inv()[keep] : null;
    for (let i = inv().length - 1; i >= 0; i--) if (inv()[i] !== keepItem && Game.isStashableWeapon(inv()[i])) { const r = Game.donateWeapon(i); bump(ctx, 'refDonateWeapons'); if (r) bump(ctx, 'refDonateWeaponsOk'); }
  }
  if (has(Game, 'donateMedicine') && has(Game, 'isMedicine')) {
    let kept = 0;
    for (let i = inv().length - 1; i >= 0; i--) {
      if (!Game.isMedicine(inv()[i])) continue;
      if (kept < 2) { kept++; continue; }
      const r = Game.donateMedicine(i); bump(ctx, 'refDonateMedicine'); if (r) bump(ctx, 'refDonateMedicineOk');
    }
  }
}
// R71 OLD DEBTS (2026-11-20 census): aid from a link that trusts Haven
// little is a debt; a full pantry pays it back aloud.
function repayDebts(Game, ctx) {
  if (busy(Game) || !has(Game, 'repayAidDebt') || !has(Game, 'hierarchyState')) return;
  if ((has(Game, 'pantryKcal') ? Game.pantryKcal() : 0) < 10000) return;
  for (const l of (Game.hierarchyState() || [])) {
    if (l && l.status === 'active' && (l.aidDebtKcal || 0) > 0 && oncePer(ctx, 'repay' + l.id, day(Game))) { Game.repayAidDebt(l.id); bump(ctx, 'refDebtRepaid'); return; }
  }
}
function sweeten(Game, ctx, vid, task) {
  // R19 follow-up: a refused order
  if (has(Game, 'goalKnown') && Game.goalKnown(vid) && has(Game, 'appealToGoal')) { const r = Game.appealToGoal(vid, task); bump(ctx, 'refAppeals'); if (r) bump(ctx, 'refAppealsOk'); return; }
  if (has(Game, 'offerDeal') && kcalFrac(Game) >= 0.5) { const r = Game.offerDeal(vid, task); bump(ctx, 'refDeals'); if (r) bump(ctx, 'refDealsOk'); }
}
function staffTheIdle(Game, ctx) {
  // R19
  if (busy(Game) || !atHaven(Game) || !has(Game, 'assignTask') || !has(Game, 'delegateTasks')) return;
  if (!oncePer(ctx, 'staff', day(Game))) return;
  const v = V(Game), tasks = Game.delegateTasks() || {}, asg = v.assignments || {};
  const idle = livingRoster(Game).filter(id => !asg[id] && !(v.away || {})[id] && !(has(Game, 'inParty') && Game.inParty(id)));
  if (!idle.length) return;
  const count = (t) => Object.values(asg).filter(a => a && (a.task === t || a === t)).length;
  const sick = Object.keys(v.sick || {}).length;
  const want = [];
  if (sick && tasks.tend && !count('tend')) want.push('tend');
  if (tasks.hunt && !count('hunt') && livingRoster(Game).length >= 6) want.push('hunt');
  if (tasks.wood && (v.wood || 0) < 20 && !count('wood')) want.push('wood');
  if (tasks.scout && !count('scout') && livingRoster(Game).length >= 8) want.push('scout');
  if (tasks.mend && !count('mend') && livingRoster(Game).length >= 7) want.push('mend');
  if (tasks.stone && !count('stone') && livingRoster(Game).length >= 9) want.push('stone');
  let sweetened = 0;
  for (const vid of idle) {
    const task = want.shift();
    if (!task) break;
    Game.assignTask(vid, task);
    bump(ctx, 'refAssigns'); bumpMap(ctx, 'refAssignKinds', task);
    const now = (V(Game).assignments || {})[vid];
    if (!now && sweetened < 1) { sweetened++; sweeten(Game, ctx, vid, task); }
  }
}

// ---------- KNOWLEDGE (R21–R25) ----------
function lumpPid(lump) {
  let pid = null, best = -1;
  for (const [k, e] of Object.entries(lump.lump || {})) if ((e.units || 0) > best) { best = e.units || 0; pid = k; }
  return pid;
}
function learnTheBag(Game, ctx) {
  // R21
  if (busy(Game)) return;
  const s = S(Game), inv = s.inventory || [];
  if (!oncePer(ctx, 'bag', day(Game))) return;
  for (let i = 0; i < inv.length; i++) {
    const it = inv[i];
    if (!it || !it.lump) continue;
    const pid = lumpPid(it);
    if (!pid || (has(Game, 'plantKnown') && Game.plantKnown(pid))) continue;
    if (!it.hint) { if (has(Game, 'watchFauna')) { Game.watchFauna(i); bump(ctx, 'refWatchFauna'); } return; }
    if (it.hint.kind !== 'safe') { bump(ctx, 'refBagsLeftAlone'); continue; }
    const n = (((Game.state.codex || {}).plants || {})[pid] || {}).experiments || 0;
    if (n < 2 && has(Game, 'experimentWith') && hpFrac(Game) >= 0.7 && kcalFrac(Game) >= 0.4) { Game.experimentWith(i); bump(ctx, 'refNibbles'); return; }
    if (has(Game, 'testCautiously') && hpFrac(Game) >= 0.7 && kcalFrac(Game) >= 0.4) {
      Game.testCautiously(i, {}); bump(ctx, 'refCautiousTests');
      if (has(Game, 'plantKnown') && Game.plantKnown(pid)) bump(ctx, 'refPlantsIdentified');
      return;
    }
  }
}
function readBooks(Game, ctx) {
  // R22
  if (busy(Game) || !has(Game, 'readBook')) return;
  const ids = [...new Set((S(Game).inventory || []).filter(i => i && i.bookId).map(i => i.bookId))];
  for (const id of ids) { Game.readBook(id); bump(ctx, 'refBooksRead'); }
}
function lookClosely(Game, ctx) {
  // R23
  if (busy(Game) || atHaven(Game) || !fitForField(Game) || !has(Game, 'examineCell') || !has(Game, 'genDetail')) return;
  if (!oncePer(ctx, 'examine', day(Game) + ':' + Game.dayPart)) return;
  const s = S(Game), px = s.mx == null ? 4 : s.mx, py = s.my == null ? 4 : s.my;
  const detail = Game.genDetail(Game.map.px, Game.map.py);
  let best = null;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
    const c = detail[y] && detail[y][x];
    if (c !== 'plant' && c !== 'bush') continue;
    const d = Math.max(Math.abs(x - px), Math.abs(y - py));
    if (!best || d < best.d) best = { x, y, d };
  }
  if (!best) return;
  if (best.d > 1 && !walkNextTo(Game, ctx, best.x, best.y)) return;
  if (inFight(Game)) return;
  Game.examineCell(best.x, best.y); bump(ctx, 'refExamines');
}
function poolKnowledge(Game, ctx) {
  // R24
  if (busy(Game) || !atHaven(Game)) return;
  if (!oncePer(ctx, 'pool', day(Game))) return;
  const plants = (Game.state.codex || {}).plants || {};
  if (has(Game, 'combineKnowledge')) {
    for (const [pid, e] of Object.entries(plants)) {
      const lvl = (e && e.level) || 0;
      if (lvl < 1 || lvl >= 4) continue;
      if ((ctx._refCombined || (ctx._refCombined = {}))[pid + ':' + lvl]) continue;
      ctx._refCombined[pid + ':' + lvl] = 1;
      const r = Game.combineKnowledge(pid); bump(ctx, 'refCombines'); if (r) bump(ctx, 'refCombinesOk');
      break;
    }
  }
  if (has(Game, 'tradeKnowledge') && has(Game, 'isKnowledgeTrader')) {
    const trader = livingRoster(Game).find(id => Game.isKnowledgeTrader(id));
    const lump = (S(Game).inventory || []).find(it => it && it.lump && lumpPid(it) && !(has(Game, 'plantKnown') && Game.plantKnown(lumpPid(it))));
    if (trader && lump) { const r = Game.tradeKnowledge(trader, lumpPid(lump)); bump(ctx, 'refKnowledgeTrades'); bumpMap(ctx, 'refKnowledgeTradeResults', String(r)); }
  }
}
function studyTheirCodex(Game, ctx) {
  // R25
  if (busy(Game) || !has(Game, 'studyVillageCodex')) return;
  for (const ov of (Game.state.otherVillages || [])) {
    if (!ov || !ov.codex || !Number.isFinite(ov.x)) continue;
    if (Math.abs(ov.x - Game.map.px) + Math.abs(ov.y - Game.map.py) > 2) continue;
    if (!everyDays(Game, ctx, 'codex' + ov.id, 10)) continue;
    const r = Game.studyVillageCodex(ov.id); bump(ctx, 'refCodexStudies'); if (r && typeof r !== 'string') bump(ctx, 'refCodexStudiesOk');
  }
}

// ---------- PACK (R26–R29) ----------
function useThePack(Game, ctx) {
  if (Game.over || inFight(Game)) return;
  const s = S(Game);
  // R27
  if (has(Game, 'openFanPackage') && (s.inventory || []).some(i => i && i.unopened) && !busy(Game)) { Game.openFanPackage(); bump(ctx, 'refPackagesOpened'); }
  // R26
  if (has(Game, 'useItem') && has(Game, 'isUsable')) {
    const inv = s.inventory || [];
    for (let i = 0; i < inv.length; i++) {
      const it = inv[i];
      if (!it || it.bonded || !Game.isUsable(it)) continue;
      const def = itemDef(Game, it) || {};
      const heals = /first aid/i.test(it.name || '') || !!def.healAmount;
      if (heals && hpFrac(Game) < 0.6 && oncePer(ctx, 'heal', day(Game) + ':' + Game.dayPart)) { Game.useItem(i); bump(ctx, 'refHealItems'); break; }
      if (def.id === 'dice_set' && atHaven(Game) && oncePer(ctx, 'dice', day(Game))) { Game.useItem(i); bump(ctx, 'refDiceRolls'); break; }
      if (it.medType && has(Game, 'sickDiseases') && (Game.sickDiseases() || []).length && oncePer(ctx, 'med', day(Game))) { Game.useItem(i); bump(ctx, 'refMedicineDoses'); break; }
    }
  }
  if (has(Game, 'folkRemedy') && has(Game, 'sickDiseases') && !busy(Game) && (Game.sickDiseases() || []).length && oncePer(ctx, 'folk', day(Game))) {
    const kind = (s.water || []).some(b => b.quality === 'clean') ? 'fluids'
      : (s.inventory || []).some(i => i && (i.units || 0) > 0 && i.plantId && String(i.plantId).indexOf('meat_') !== 0) ? 'tea' : 'rest';
    Game.folkRemedy(kind); bump(ctx, 'refFolkRemedies'); bumpMap(ctx, 'refFolkKinds', kind);
  }
}
function wearFinds(Game, ctx) {
  // R28
  if (Game.over || inFight(Game) || !has(Game, 'equip')) return;
  const Eq = (globalThis.Scattering || {}).equipment;
  if (!Eq || typeof Eq.slotForItem !== 'function') return;
  const s = S(Game);
  for (let guardN = 0; guardN < 6; guardN++) {
    const eq = s.equipped || {};
    const inv = s.inventory || [];
    let did = false;
    for (let i = 0; i < inv.length; i++) {
      const it = inv[i], def = it && itemDef(Game, it);
      if (!def || def.weapon || (has(Game, 'isKeepsake') && Game.isKeepsake(it))) continue; // weapons: gearUp; keepsakes: capable
      const slot = Eq.slotForItem(def);
      if (!slot || /^acc/.test(slot) || eq[slot]) continue;
      Game.equip(i, slot);
      if ((s.equipped || {})[slot]) { bump(ctx, 'refGearWorn'); bumpMap(ctx, 'refGearSlots', slot); did = true; break; }
      else bump(ctx, 'refGearRefused');
    }
    if (!did) break;
  }
}
// R48
function wearAccessories(Game, ctx) {
  if (Game.over || inFight(Game) || !has(Game, 'equipAccessory') || !has(Game, 'challengeData')) return;
  const s = S(Game);
  const free = () => ['acc1', 'acc2', 'acc3', 'acc4'].filter(sl => !(s.equipped || {})[sl]).length;
  if (!free()) return;
  const gated = new Set();
  const walk = q => { if (!q || typeof q !== 'object') return; if (Array.isArray(q)) return q.forEach(walk); for (const k of Object.keys(q)) { if (k === 'item') [].concat(typeof q.item === 'object' && !Array.isArray(q.item) ? q.item.id : q.item).forEach(i => gated.add(i)); else walk(q[k]); } };
  for (const r of (Game.challengeData().rules || [])) walk(r.req);
  for (let guardN = 0; guardN < 4 && free(); guardN++) {
    const inv = s.inventory || [];
    const i = inv.findIndex(it => { const d = it && itemDef(Game, it); return d && d.slot === 'acc' && (Array.isArray(d.triggers) || gated.has(d.id)); });
    if (i < 0) break;
    const id = (inv[i].itemId || inv[i].id);
    if (!Game.equipAccessory(i)) break;
    bump(ctx, 'refGearAccWorn'); bumpMap(ctx, 'refGearAccIds', id);
  }
}
// R49
function readTheRoom(Game, ctx) {
  if (busy(Game) || !atHaven(Game) || !has(Game, 'challengeOptions') || !has(Game, 'startConvo') || !has(Game, 'convoChoices')) return;
  if (!everyDays(Game, ctx, 'readRoom', 1)) return;
  const v = V(Game), me = Game.villagerId, d = day(Game);
  const mem = v.convoBuild || {};
  const ids = (v.roster || []).filter(id => id && id !== me && !((Game.vpOf(id) || {}).dead));
  for (const vid of ids) {
    // What the bearer can see and knows they carry: the same read the menu makes.
    const back = ctx._refRoomBackoff = ctx._refRoomBackoff || {};
    const o = (Game.challengeOptions({ kind: 'convo', vid }).options || []).find(x => !x.locked && !(back[vid + ':' + x.gated] > d) && !((mem[vid] || {})[x.gated] != null && ((mem[vid] || {})[x.gated] === d || /seal|keepsake/.test(x.gated))));
    if (!o) continue;
    Game.startConvo(vid);
    // The reply rides beside the other earned verbs: on the opening menu,
    // or behind "Can I ask you something else?" when their want owns the
    // sitting. Only what the menu offers is ever taken.
    const find = () => {
      for (let page = 0; page < 6; page++) {
        const ch = Game.convoChoices(vid) || [];
        const hit = ch.find(c => c.id === 'build:' + o.gated && !c.locked);
        if (hit || !ch.some(c => c.id === 'menu:more')) return hit || null;
        Game.convoTurn(vid, 'menu:more');
      }
      return null;
    };
    let pick = find();
    if (!pick) {
      const sub = (Game.convoChoices(vid) || []).find(c => c.id === 'dlg:subject' || c.id === 'subject');
      if (sub) { Game.convoTurn(vid, sub.id); pick = find(); }
    }
    if (!pick) back[vid + ':' + o.gated] = d + 5;
    if (pick) { Game.convoTurn(vid, pick.id); bump(ctx, 'refBuildReplies'); bumpMap(ctx, 'refBuildReplyIds', o.gated); }
    else { bump(ctx, 'refBuildReplyNotOffered'); bumpMap(ctx, 'refBuildReplyNotOfferedIds', o.gated); }
    try { const c = Game.convoGet(vid); if (c && c.active && Game.endConvo) Game.endConvo(vid, 'left'); } catch (e) { note(ctx, 'readTheRoom end: ' + e.message); }
    return;
  }
}
function raiseARoof(Game, ctx) {
  // R29
  if (busy(Game) || !atHaven(Game) || !has(Game, 'buildShelter') || !has(Game, 'growthStatus')) return;
  if (((Game.growthStatus() || {}).room || 0) > 0) return;
  if (!everyDays(Game, ctx, 'roof', 3)) return;
  const woodUnits = () => { const w = (S(Game).inventory || []).find(i => i && (i.itemId === 'wood' || i.id === 'wood')); return w ? (w.units || 0) : 0; };
  // 2026-11-18: at Haven the game builds from the woodpile (ten logs were a
  // whole pack to haul), so the screen's count is pack plus pile.
  if (woodUnits() + Math.max(0, V(Game).wood || 0) < 10) { bump(ctx, 'refShelterNoWood'); return; }
  const before = (Game.mshipState ? (Game.mshipState() || {}).housing : null);
  Game.buildShelter(); bump(ctx, 'refSheltersTried');
  if (before != null && ((Game.mshipState() || {}).housing || 0) > before) bump(ctx, 'refSheltersBuilt');
}

// R39
// No stone recipes: stone is the base's (knives, deadfalls), and taking it
// sent competent's stoneRun to the far corner of the map (evidence note).
// fishing_line (2026-11-16): now craftable; every run has seen one (L1), so
// the bot tries it blind (the only blind craft it risks: 2 fiber, 1 stone).
const BLIND_OK = { fishing_line: 1 };
const TOOL_ORDER = ['fishing_line', 'water_filter', 'cloth', 'cook_spit', 'drying_rack', 'braided_cord', 'fish_basket', 'fish_weir', 'hide_armor', 'padded_cloth', 'fire_plow', 'rabbit_stick'];
function makeTools(Game, ctx) {
  if (busy(Game) || !atHaven(Game) || !has(Game, 'craft')) return;
  if (!oncePer(ctx, 'tools', day(Game))) return;
  const s = S(Game), inv = s.inventory || [];
  const units = (m) => inv.filter(it => it && (m === 'bait' ? (it.kcalEach || 0) > 0 : it.material === m)).reduce((t, it) => t + (it.units || 0), 0);
  const owned = (id) => (s.tools || []).some(t => t && t.recipeId === id) || inv.some(it => it && (it.itemId === id || it.id === id || it.recipeId === id))
    || Object.values(s.equipped || {}).some(e => e && (e.itemId === id || e.id === id)) || !!(ctx._refMade || {})[id];
  for (const id of TOOL_ORDER) {
    const recipe = ((Game.data || {}).recipes || []).find(r => r && r.id === id);
    if (!recipe || owned(id)) continue;
    if (((((Game.state.codex || {}).recipes || {})[id] || {}).level || 0) < (BLIND_OK[id] ? 1 : 2)) continue;
    const mats = recipe.materials || {};
    if (!Object.entries(mats).every(([m, n]) => units(m) >= n + (m === 'vine' ? 2 : 0))) continue;
    const made = Game.craft(id);
    bump(ctx, 'refToolCrafts'); bumpMap(ctx, made ? 'refToolsMade' : 'refToolsFailed', id);
    if (made) (ctx._refMade || (ctx._refMade = {}))[id] = 1;
    return;
  }
}
// R40
function tendTheSick(Game, ctx) {
  if (busy(Game) || !atHaven(Game) || !has(Game, 'tendVillager')) return;
  if (!oncePer(ctx, 'tend', day(Game))) return;
  const v = V(Game);
  const who = livingRoster(Game).find(id => !(v.away || {})[id] && ((v.sick || {})[id] || ((v.health || {})[id] != null && (v.health || {})[id] < 60)));
  if (!who) return;
  meetAtDoor(Game, ctx, who); standBeside(Game, ctx, who);
  Game.tendVillager(who); bump(ctx, 'refTends');
}

// ---------- ABILITIES (R30) ----------
const LEGACY_NEVER = { time_skip: 1, cannibal_frenzy: 1, compost_king: 1 };
// The quiet (non-combat) ability actions and when a player presses each.
// An action not listed is not pressed: stealing from the pantry, menacing a
// neighbor, robbing graves, staging an injury and issuing challenges are
// real buttons, and not ones a good-faith player reaches for.
const fieldOnly = (I) => !I.home;
const QUIET_PLAN = {
  'game_sense.read_sign': fieldOnly, 'tracker.track': fieldOnly, 'stalk.stalk_prey': fieldOnly,
  'blood_trail.follow_blood': fieldOnly, 'ambush.lay_wait': fieldOnly, 'animal_ken.read_beast': fieldOnly,
  'patient_aim.clean_shot': (I) => !I.home && !!I.s.animal,
  'green_thumb.ask': fieldOnly,
  'water_breathing.dive_deep': (I) => !I.home && ['creek', 'wetland', 'pond', 'lake', 'river'].indexOf(I.tile) >= 0,
  'field_dressing.dress_game': (I) => (I.s.inventory || []).some(it => it && it.foodState === 'carcass'),
  'iron_stomach.push_through': (I) => I.sick,
  'green_thumb.cultivate': (I) => I.home && I.kcal >= 0.8,
  'green_whisper.cultivate': (I) => I.home && I.kcal >= 0.8,
  'molt.shed_skin': (I) => I.hp < 0.6,
  'mediator.mediate_dispute': (I) => I.home && I.quarrel,
  'peacemaker.make_friends': (I) => I.home,
  'trophy_room.mark': (I) => I.home,
  'long_table.share_pot': (I) => I.home && I.kcal >= 0.8,
};
// PRACTICE (2026-11-17, the build is the gate): a synergy is discovered by
// using its legs together, and ascension counts discovered path synergies.
// practiceLegs(Game): held abilities that are a leg of an undiscovered
// synergy whose every ability leg is held. quietAbilities uses one of
// their out-of-fight actions once a day part even without its QUIET_PLAN
// reason (REF_PRACTICE=0 off).
function practiceLegs(Game) {
  const out = new Set();
  if (process.env.REF_PRACTICE === '0') return out;
  const s = S(Game), found = new Set(s.synergies || []);
  const held = new Set((s.abilities || []).map(e => (e && (e.evolvedFrom || e.id)) || e).filter(Boolean));
  for (const sy of ((Game.data || {}).synergies || [])) {
    if (!sy || found.has(sy.id) || !sy.discovery_method) continue;
    const legs = (sy.requires || []).map(String);
    if (!legs.length || legs.some(l => l.includes(':') || !held.has(l))) continue;
    for (const l of legs) out.add(l);
  }
  return out;
}
function quietAbilities(Game, ctx) {
  if (busy(Game) || !has(Game, 'activatableAbilities')) return;
  const practice = practiceLegs(Game);
  const s = S(Game);
  if ((s.kcal || 0) < 500) return;
  if (!oncePer(ctx, 'abil', day(Game) + ':' + Game.dayPart)) return;
  const cap = has(Game, 'kcalCap') ? Game.kcalCap() : 3000;
  const usedToday = (ctx._refAbilDay === day(Game)) ? ctx._refAbilUsed : (ctx._refAbilDay = day(Game), ctx._refAbilUsed = {});
  const home = atHaven(Game);
  const I = { s, home, kcal: kcalFrac(Game), hp: hpFrac(Game),
    tile: (has(Game, 'playerTile') ? (Game.playerTile() || {}).type : null),
    sick: has(Game, 'sickDiseases') && (Game.sickDiseases() || []).length > 0,
    quarrel: (V(Game).conflicts || []).some(x => x && !x.resolved && x.known) };
  for (const a of (Game.activatableAbilities() || [])) {
    if (!a || !a.available || Game.over || inFight(Game)) continue;
    if (a.abilityId && a.actionId && has(Game, 'useAbility')) {
      const where = a.context || (a.combat ? 'combat' : 'explore');
      if (a.combat === true || where === 'combat') continue;
      const key = a.abilityId + '.' + a.actionId;
      if (usedToday[key]) continue;
      const plan = QUIET_PLAN[key];
      const drill = practice.has(a.abilityId);
      if (!plan && !drill) { bumpMap(ctx, 'refQuietAbilityNotPlayed', key); continue; }
      if (!(plan && plan(I)) && !drill) continue;
      if (drill && !(plan && plan(I))) bumpMap(ctx, 'refPracticeById', key);
      const kc = (a.cost && a.cost.kcal) || 0;
      if ((s.kcal || 0) - kc < Math.max(1000, cap * 0.5)) continue;
      usedToday[key] = 1;
      const ok = Game.useAbility(a.abilityId, a.actionId);
      bump(ctx, ok ? 'refQuietAbilityUses' : 'refQuietAbilityRefused'); bumpMap(ctx, ok ? 'refQuietAbilityById' : 'refQuietAbilityRefusedById', key);
    } else if (a.id && !a.abilityId && has(Game, 'activateAbility')) {
      if (LEGACY_NEVER[a.id] || usedToday[a.id]) continue;
      if (a.target === 'villager' || a.target === 'cell' || a.target === 'monster') continue;
      if (a.id === 'blood_magic' && !(kcalFrac(Game) < 0.25 && hpFrac(Game) > 0.7)) continue;
      if (a.id === 'echo_location' && home) continue;
      if (a.id === 'dowsing' && (home || (s.water || []).length >= 2)) continue;
      usedToday[a.id] = 1;
      Game.activateAbility(a.id); bump(ctx, 'refQuietAbilityUses'); bumpMap(ctx, 'refQuietAbilityById', a.id);
    }
  }
}

// ---------- FIGHTS (R31) ----------
function fightVerbs(Game, ctx) {
  const f = Game.tbfight;
  if (!f || f.over || !Game.tbIsPlayerTurn()) return false;
  const p = Game.tbFighter('p');
  if (!p || p.acted) return false;
  if (ctx._refFight !== f) { ctx._refFight = f; ctx._refFightTurn = 0; ctx._refTalked = 0; ctx._refAte = 0; }
  const turn = ++ctx._refFightTurn;
  const live = (x) => x && x.alive !== false && !x.fled && (x.hp || 0) > 0;
  const foes = (f.fighters || []).filter(x => live(x) && (x.kind === 'monster' || x.kind === 'hostile'));
  const allies = (f.fighters || []).filter(x => live(x) && (x.kind === 'ally' || x.kind === 'villager') && x.key !== 'p');
  if (!foes.length) return false;
  const hp = (p.hp || 0) / Math.max(1, p.maxHp || 100);
  const dist = (m) => (has(Game, 'fighterDistTo') ? Game.fighterDistTo(m, p.mx, p.my) : Math.max(Math.abs((m.mx || 0) - (p.mx || 0)), Math.abs((m.my || 0) - (p.my || 0))));
  const spent = () => { const q = Game.tbfight && !Game.tbfight.over ? Game.tbFighter('p') : null; return !q || q.acted || !Game.tbIsPlayerTurn(); };
  // Eat rations
  if (hp >= 0.35 && hp < 0.6 && has(Game, 'tbEatRations') && has(Game, 'packKcal') && !foes.some(m => dist(m) <= 1) && (ctx._refAte || 0) < 2 && Game.packKcal(Game.villagerId) >= 250) {
    ctx._refAte = (ctx._refAte || 0) + 1;
    const r = Game.tbEatRations(); bump(ctx, 'refRationsEaten');
    if (r && spent()) return true;
  }
  // Marked ground: a foe's telegraphed strike lands on these cells next.
  const marked = new Set();
  for (const m of foes) for (const c of ((m.telegraph && m.telegraph.cells) || [])) marked.add(c.cx + ',' + c.cy);
  if (marked.has(p.mx + ',' + p.my) && (p.moveLeft || 0) > 0 && has(Game, 'tbPlayerMove') && has(Game, 'tbCanOccupy')) {
    let best = null;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = p.mx + dx, ny = p.my + dy;
      if ((!dx && !dy) || marked.has(nx + ',' + ny) || !Game.tbCanOccupy(p, nx, ny)) continue;
      if (foes.some(m => m.mx === nx && m.my === ny)) continue;
      const nearFoe = Math.min.apply(null, foes.map(m => Math.max(Math.abs(m.mx - nx), Math.abs(m.my - ny))));
      if (!best || nearFoe < best.d) best = { nx, ny, d: nearFoe };
    }
    if (best) { Game.tbPlayerMove(best.nx, best.ny); bump(ctx, 'refDodges'); }
    if (spent()) return true;
  }
  // Outmatched at Haven: capable holds ground on the Haven node (its flee
  // has no havenward exit there). Against something far beyond the bearer,
  // Haven is not shelter: leave through the nearest board edge it can
  // actually reach. The Haven node's board is walled on every side, so
  // there this finds no edge and capable's own fight/escape logic runs:
  // the old branch walked at a wall, then forfeited every turn until the
  // bearer died (44 of 47 reference 'the wild' deaths, 2026-11-15).
  const pmax = p.maxHp || 100, foeHp = foes.reduce((t, m) => t + (m.hp || 0), 0);
  const huge = foeHp > 5 * pmax || (hp < 0.5 && foes.some(m => (m.hp || 0) > 2 * pmax));
  if (huge && atHaven(Game) && !(Game.state.arenaContest || f.noFlee) && has(Game, 'tbBarrierExit') && has(Game, 'tbCanOccupy')) {
    const gmax = has(Game, 'tbGridMax') ? Game.tbGridMax() : 8;
    const q = Game.tbFighter('p');
    const exitOf = (r) => r.mx === 0 ? [-1, 0] : r.mx === gmax ? [1, 0] : r.my === 0 ? [0, -1] : r.my === gmax ? [0, 1] : null;
    // Nearest reachable edge cell (BFS over cells the bearer can stand on).
    const seen = new Set([q.mx + ',' + q.my]), queue = [{ mx: q.mx, my: q.my, d: 0 }];
    let goal = exitOf(q) ? { mx: q.mx, my: q.my, d: 0 } : null;
    while (!goal && queue.length) {
      const c = queue.shift();
      for (let dy = -1; dy <= 1 && !goal; dy++) for (let dx = -1; dx <= 1 && !goal; dx++) {
        const nx = c.mx + dx, ny = c.my + dy, k = nx + ',' + ny;
        if ((!dx && !dy) || seen.has(k) || nx < 0 || ny < 0 || nx > gmax || ny > gmax) continue;
        seen.add(k);
        if (!Game.tbCanOccupy(q, nx, ny) || foes.some(m => m.mx === nx && m.my === ny)) continue;
        const n = { mx: nx, my: ny, d: c.d + 1 };
        if (exitOf(n)) goal = n; else queue.push(n);
      }
    }
    if (goal) {
      if (ctx._refHavenExit !== f) { ctx._refHavenExit = f; bump(ctx, 'refHavenExitDecisions'); }
      if (goal.mx !== q.mx || goal.my !== q.my) stepToward(Game, q, goal.mx, goal.my);
      const q2 = Game.tbfight && !Game.tbfight.over ? Game.tbFighter('p') : null;
      const ex = q2 && exitOf(q2);
      if (ex && Game.tbIsPlayerTurn()) {
        Game.tbBarrierExit(ex[0], ex[1]); bump(ctx, 'refHavenExitPushes');
        if (!Game.tbfight || Game.tbfight.over || Game.tbfight !== f) { bump(ctx, 'refHavenExits'); return true; }
      }
      if (spent()) return true;
    } else bump(ctx, 'refHavenNoExit');
    // No way out this turn: let capable fight, use abilities or flee.
    return false;
  }
  if (hp < 0.5) return false; // hurt: capable's flee and heal logic owns the turn
  // Nothing in reach: close the distance (movement-clamped, around marked ground).
  const reach = (() => { const w = has(Game, 'equippedWeapon') ? Game.equippedWeapon() : null; return (w && w.range) || 1; })();
  const q = Game.tbFighter('p');
  if (q && !foes.some(m => dist(m) <= reach) && (q.moveLeft || 0) > 0) {
    const tgt = foes.slice().sort((a, b) => dist(a) - dist(b))[0];
    const before = q.mx + ',' + q.my;
    // aim at a free cell beside the foe's footprint, never its own cell
    // ("You don't stroll through the Stranger"), off marked ground if possible
    const tiles = has(Game, 'fighterTiles') ? Game.fighterTiles(tgt) : [[tgt.mx, tgt.my]];
    const occupied = new Set();
    for (const x of (f.fighters || [])) if (live(x) && x.key !== 'p') for (const t of (has(Game, 'fighterTiles') ? Game.fighterTiles(x) : [[x.mx, x.my]])) occupied.add(t[0] + ',' + t[1]);
    let aim = null;
    for (const [tx, ty] of tiles) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = tx + dx, ny = ty + dy, k = nx + ',' + ny;
      if (occupied.has(k) || (has(Game, 'tbCanOccupy') && !Game.tbCanOccupy(q, nx, ny))) continue;
      const path = has(Game, 'findPath') ? Game.findPath(q.mx, q.my, nx, ny) : null;
      if (!(nx === q.mx && ny === q.my) && (!path || !path.length)) continue;
      const sc = (path ? path.length : 0) + (marked.has(k) ? 5 : 0);
      if (!aim || sc < aim.sc) aim = { nx, ny, sc };
    }
    if (aim && stepToward(Game, q, aim.nx, aim.ny)) {
      const q2 = Game.tbFighter('p');
      if (q2 && marked.has(q2.mx + ',' + q2.my)) bump(ctx, 'refClosedIntoMarked');
      bump(ctx, 'refClosedDistance');
    } else if (before) bump(ctx, 'refCouldNotClose');
    if (spent()) return true;
  }
  // Talk
  const human = foes.find(x => x.kind === 'hostile');
  if (human && !ctx._refTalked && has(Game, 'tbPlayerTalk')) {
    ctx._refTalked = 1;
    const r = Game.tbPlayerTalk(human.key, 'reason'); bump(ctx, 'refFightTalks'); if (!Game.tbfight || Game.tbfight.over) bump(ctx, 'refFightTalkEnded');
    if (r && spent()) return true;
  }
  // War Cry
  // (the cry marks the one who leads it: every foe knows where you stand.
  // Worth it against a pack of small things, never against something big.)
  const big = foes.some(m => (m.maxHp || m.hp || 0) > 2 * (p.maxHp || 100));
  if (turn === 1 && allies.length >= 2 && foes.length >= 2 && !big && hp >= 0.8 && !f.warCryUsed && has(Game, 'tbPlayerWarCry')) {
    const r = Game.tbPlayerWarCry(); bump(ctx, 'refWarCries');
    if (r && spent()) return true;
  }
  // Rally
  if (allies.length && !f.rallyUsed && has(Game, 'tbPlayerRally') && allies.some(a => (a.stunned || 0) > 0 || (a.hp || 0) < (a.maxHp || 1) * 0.5)) {
    const r = Game.tbPlayerRally(); bump(ctx, 'refRallies');
    if (r && spent()) return true;
  }
  // Study
  if (turn === 1 && has(Game, 'tbPlayerStudy') && !foes.some(m => dist(m) <= 1)) {
    const cm = (Game.state.codex || {}).monsters || {};
    const unknown = foes.some(m => m.kind === 'monster' && m.mdef && !(cm[m.mdef.id] && (cm[m.mdef.id].stage === 'observed' || cm[m.mdef.id].stage === 'slain')));
    if (unknown) { const r = Game.tbPlayerStudy(); bump(ctx, 'refStudies'); if (r && spent()) return true; }
  }
  return false;
}

// ---------- PEOPLE (R32–R35) ----------
function tendThePeople(Game, ctx) {
  if (busy(Game) || !atHaven(Game)) return;
  if (!oncePer(ctx, 'people', day(Game))) return;
  const v = V(Game), people = livingRoster(Game);
  // R32
  if (has(Game, 'canMakeAmends') && has(Game, 'makeAmends')) {
    let n = 0;
    for (const vid of people) {
      if (n >= 2) break;
      if (!Game.canMakeAmends(vid)) continue;
      const r = Game.makeAmends(vid); n++; bump(ctx, 'refAmends'); if (r) bump(ctx, 'refAmendsOk');
    }
  }
  // R33
  if (has(Game, 'mediateConflict')) {
    const c = (v.conflicts || []).find(x => x && !x.resolved && x.known && people.indexOf(x.a) >= 0 && people.indexOf(x.b) >= 0
      && ((v.trust || {})[x.a] || 0) >= 40 && ((v.trust || {})[x.b] || 0) >= 40);
    if (c) { const r = Game.mediateConflict(c.a); bump(ctx, 'refMediations'); if (r) bump(ctx, 'refMediationsOk'); }
  }
  // R34
  if (!ctx._ambNoParty && has(Game, 'inviteToParty') && has(Game, 'partyUnlocked') && Game.partyUnlocked() && !(has(Game, 'partyFull') && Game.partyFull())) { // A3: a solo deed hunt keeps the party home
    const floor = has(Game, 'partyTrustFloor') ? Game.partyTrustFloor() : 20;
    const cand = people.filter(id => !(has(Game, 'inParty') && Game.inParty(id)) && !(v.away || {})[id] && ((v.trust || {})[id] || 0) >= floor)
      .sort((a, b) => ((v.trust || {})[b] || 0) - ((v.trust || {})[a] || 0))[0];
    if (cand) { const r = Game.inviteToParty(cand); bump(ctx, 'refPartyInvites'); if (r && r.ok) bump(ctx, 'refPartyJoined'); }
  }
  // R35
  if (has(Game, 'corpses') && has(Game, 'corpseIsPerson') && has(Game, 'buryCorpse')) {
    const here = (Game.corpses() || []).filter(c => c && !c.buried && c.node && c.node.x === Game.map.px && c.node.y === Game.map.py && Game.corpseIsPerson(c));
    const dc = here[0];
    if (dc) {
      if (Number.isFinite(dc.mx) && Number.isFinite(dc.my)) walkNextTo(Game, ctx, dc.mx, dc.my);
      if (!inFight(Game)) {
        if (!dc.respectsPaid && has(Game, 'payRespects')) { Game.payRespects(dc.id); bump(ctx, 'refRespects'); }
        Game.buryCorpse(dc.id); bump(ctx, 'refBurialsTried'); if (dc.buried) bump(ctx, 'refBurials');
      }
    }
  }
}

// ---------- THE WIDER WORLD (R36–R38) ----------
function widerWorld(Game, ctx) {
  if (busy(Game)) return;
  const pantry = pantryKcal(Game), people = (V(Game).roster || []).length;
  // R36
  if (has(Game, 'titanSelfActions') && has(Game, 'titanSelfDo')) guard(ctx, 'titans', () => {
    const acts = Game.titanSelfActions() || [];
    const seen = ctx._refTitan || (ctx._refTitan = {});
    for (const a of acts) {
      const m = /^titan:(council|call|commit|reinforce|standdown|outfit):(.+)$/.exec(a.id || '');
      if (!m || Game.over || inFight(Game)) continue;
      if (m[1] === 'outfit' && oncePer(ctx, 'outfit' + m[2], day(Game))) { Game.titanSelfDo(a.id); bump(ctx, 'refTitanOutfits'); } // R63
      else if (m[1] === 'council' && !seen['council:' + m[2]]) { seen['council:' + m[2]] = 1; Game.titanSelfDo(a.id); bump(ctx, 'refTitanCouncils'); }
      else if (m[1] === 'call' && everyDays(Game, ctx, 'titancall' + m[2], 5)) {
        // R62: sound the call only when the council's own projection says the
        // coalition would answer (a refused call costs the link 8 trust).
        let proj = null;
        try { proj = has(Game, 'titanCallReadiness') ? Game.titanCallReadiness(m[2]) : null; } catch (e) { note(ctx, 'titan readiness: ' + e.message); }
        const ms = has(Game, 'titanMusterState') ? Game.titanMusterState(m[2]) : null;
        const have = ms ? ((ms.allies || []).length) : 0;
        if (!proj || (proj.alliesProj || 0) > 0 && have + (proj.alliesProj || 0) + (proj.havenProj == null ? 3 : proj.havenProj) >= (proj.need || 10) || proj.ready) { Game.titanSelfDo(a.id); bump(ctx, 'refTitanCalls'); }
        else bump(ctx, 'refTitanCallsHeld');
      }
      else if (m[1] === 'commit' && people >= 8 && pantry >= 10000 && everyDays(Game, ctx, 'titancommit' + m[2], 5)) {
        Game.titanSelfDo(a.id); Game.titanSelfDo(a.id); // the button asks to be tapped again
        bump(ctx, 'refTitanCommits');
      }
    }
  });
  // R62 THE COALITION (2026-11-18): a titan is located and the muster is
  // short. Court the linked villages that would refuse or send few: a gift
  // of food (2,000 kcal: regard +10, link trust +5) to one a day while the
  // pantry holds 8,000. Once the muster is ready and the bearer is fit,
  // march on the titan.
  if (has(Game, 'titanCast') && has(Game, 'titanCallReadiness')) guard(ctx, 'coalition', () => {
    const tst = Game.state.titans || {}, om = tst.omens || {}, slain = tst.slain || {};
    for (const tid of Object.keys(om)) {
      if (slain[tid] || (om[tid].stage | 0) < 2 || Game.over || inFight(Game)) continue;
      // MID-MARCH (2026-11-20): once the Finale march has begun, the game
      // asks each later node only for its floor of survivors
      // (finaleNodeReady), not the full starting army. Judging by the full
      // army stalled the march for weeks while the camp ran out of food.
      const fc = ((Game.state.titans || {}).campaigns || {})[tid];
      const ready = (fc && fc.started && has(Game, 'finaleNodeReady') && tid === 'finale')
        ? Game.finaleNodeReady()
        : (has(Game, 'titanMusterReady') && Game.titanMusterReady(tid));
      if (!ready) {
        if (pantry < 8000 || !has(Game, 'aidVillage') || !oncePer(ctx, 'court', day(Game))) continue;
        let proj = null;
        try { proj = Game.titanCallReadiness(tid); } catch (e) { note(ctx, 'court readiness: ' + e.message); }
        const cold = ((proj && proj.links) || []).filter(l => l.freeAdults > 0 && (l.wouldRefuse && (l.arrears || 0) === 0 || l.quota < 6)).sort((a, b) => (a.opinion || 0) - (b.opinion || 0))[0];
        if (cold) { Game.aidVillage(cold.villageId, 2000); bump(ctx, 'refCoalitionGifts'); }
        continue;
      }
      if (hpFrac(Game) < 0.7 || !has(Game, 'worldMonsters')) continue;
      // The piece the march faces now (2026-11-19): for the Finale its next
      // march node (finale_crew, finale_opening, then the heart), never the
      // heart's id while the crew still stands.
      const mon = (Game.titanDef(tid) || {}).monster || tid;
      const piece = has(Game, 'titanPiece') ? Game.titanPiece(tid) : null;
      const t = piece && (piece.hp == null || piece.hp > 0) ? piece : (Game.worldMonsters() || []).find(w => w && (w.id === mon || w.monsterId === mon) && (w.hp == null || w.hp > 0));
      if (!t || !oncePer(ctx, 'titanmarch' + tid, day(Game))) continue;
      bump(ctx, 'refTitanMarches');
      const r = walkAndFight(Game, ctx, t);
      bumpMap(ctx, 'refTitanMarchResult', String(r));
      break;
    }
  });
  // R37
  guard(ctx, 'trade', () => {
    const s = S(Game), rt = s.riverTrader;
    if (rt && rt.day === day(Game) && atHaven(Game)) {
      if (has(Game, 'feedRiverTrader') && pantry >= 6000 && oncePer(ctx, 'rtfeed', day(Game))) { Game.feedRiverTrader(); bump(ctx, 'refTraderFed'); }
      if (has(Game, 'tradeRiverTrader') && pantry >= 4000 && oncePer(ctx, 'rttrade', day(Game))) { const r = Game.tradeRiverTrader('salt'); bump(ctx, 'refTraderTrades'); if (r) bump(ctx, 'refTraderTradesOk'); }
    }
    const vis = (V(Game).visitors || [])[0];
    if (vis && atHaven(Game) && has(Game, 'visitorInteract') && oncePer(ctx, 'visitor' + vis.id, day(Game))) {
      // R67 (2026-11-20 census): a trader is a visitor with trade spirit
      // (betrayal.js tradeSpirit). The old check read fields a visitor never
      // has, so traders were welcomed with food and nobody ever sold.
      const trades = vis.wares || (has(Game, 'tradeSpirit') && Game.tradeSpirit(vis) > 0);
      if (trades) {
        Game.visitorInteract(vis.id, 'trade'); bump(ctx, 'refVisitorCarts');
        if (has(Game, 'visitorBuyWare') && pantry >= 4000) { const r = Game.visitorBuyWare(vis.id, 0); bump(ctx, 'refVisitorBuys'); if (r) bump(ctx, 'refVisitorBuysOk'); }
        // Sell what the pack carries and no one uses: crafting materials
        // (hides, bone, feathers) beyond the first of each kind.
        if (has(Game, 'traderSell') && has(Game, 'isPrepMaterial') && oncePer(ctx, 'sell' + vis.id, day(Game))) {
          Game.visitorInteract(vis.id, 'sell');
          const seen = {};
          for (let i = (S(Game).inventory || []).length - 1, n = 0; i >= 0 && n < 3; i--) {
            const it = (S(Game).inventory || [])[i];
            if (!it || !Game.isPrepMaterial(it)) continue;
            if (!seen[it.material]) { seen[it.material] = 1; continue; }
            const r = Game.traderSell(vis.id, i); n++; bump(ctx, 'refTraderSells'); if (r) bump(ctx, 'refTraderSellsOk');
          }
        }
        Game.visitorInteract(vis.id, 'shelve');
      } else if (!vis.shady && pantry >= 4000 && !(ctx._refWelcomed || (ctx._refWelcomed = {}))[vis.id]) { ctx._refWelcomed[vis.id] = 1; Game.visitorInteract(vis.id, 'welcome'); bump(ctx, 'refVisitorsWelcomed'); }
    }
  });
  // R38
  if (has(Game, 'tablePreview') && has(Game, 'tableSeatTakerOptions') && has(Game, 'tableChooseSeatTaker')) guard(ctx, 'seat', () => {
    const pg = has(Game, 'progState') ? Game.progState() : {};
    if (pg.tableDone) return;
    const pv = Game.tablePreview();
    if (!pv || !pv.ready || !require('./table-judgment').priceReady(Game)) return;
    if (!oncePer(ctx, 'seat', day(Game))) return;
    // A god in the village takes the seat when the bearer is no god: the
    // Haven panel lists who can sit; a villager whose godhood is active is
    // the strongest name on it (2026-11-16, A-layer).
    const myGods = ((S(Game).godhood || {}).active || []).length;
    const npcG = V(Game).npcGodhood || {};
    const god = !myGods && (Game.tableSeatTakerOptions() || []).find(o => o && !o.self && ((npcG[o.id] || {}).active || []).length);
    if (god) {
      if (ctx._refSeatSent !== god.id) { const r = Game.tableChooseSeatTaker(god.id); if (r && r.ok) { ctx._refSeatSent = god.id; bump(ctx, 'refSeatSentGod'); } }
      return;
    }
    if (hpFrac(Game) >= 0.5) { if (ctx._refSeatSent) { Game.tableChooseSeatTaker('self'); ctx._refSeatSent = null; } return; }
    const best = (Game.tableSeatTakerOptions() || []).filter(o => o && !o.self && (o.score || 0) > 0).sort((a, b) => (b.score || 0) - (a.score || 0))[0];
    if (!best) return;
    const r = Game.tableChooseSeatTaker(best.id);
    if (r && r.ok) { ctx._refSeatSent = best.id; bump(ctx, 'refSeatSent'); }
  });
}

// R45 Pull your weight. The village notices a drain: gossip at day 3 of a
// sustained net take, a warning to your face at day 7, a vote at day 12
// (game.js freeload). Exile is permadeath for a bearer who then dies outside
// any village (Steve 2026-11-15), and the reference bot used to ignore the
// warning (8 of 16 reference bearers exiled by the freeloader vote, lane E
// 2026-11-15). Once the talk starts, give back: everything in the pack above
// a day's eating goes to the pantry, and a forage trip is due.
function pullYourWeight(Game, ctx) {
  const v = V(Game), me = Game.villagerId;
  const fl = (v.freeload || {})[me];
  if (!fl || !(fl.stage >= 1) || fl.stage >= 3) return false;
  bump(ctx, 'refFreeloadAnswers');
  const cap = has(Game, 'kcalCap') ? Game.kcalCap() : 2400;
  let gave = 0;
  if (has(Game, 'donateToPantry') && atHaven(Game) && typeof C.donateSurplus === 'function') gave = C.donateSurplus(Game, ctx, { keepKcal: Math.round(cap * 0.5) }) || 0;
  if (gave) bump(ctx, 'refFreeloadGifts');
  ctx._lastGiveDay = gave ? ((Game.state.scholar || {}).day || 0) : (ctx._lastGiveDay || 0) - 3; // forage next if nothing to give
  return true;
}

// R43 stage choices (the Haven panel's ◈ buttons).
function stageChoices(Game, ctx) {
  if (!has(Game, 'stageChoicesOpen') || !has(Game, 'answerStageChoice') || busy(Game)) return;
  const strong = livingRoster(Game).length >= 8 && hpFrac(Game) >= 0.7 && pantryKcal(Game) >= 8000;
  for (const c of (Game.stageChoicesOpen() || [])) {
    const ok = (c.options || []).filter(o => o && o.ok);
    if (!ok.length) continue;
    const bold = ok.find(o => /second headliner|prize doubles|pays double/i.test(o.desc || ''));
    const safe = ok.find(o => /fewer things roam/i.test(o.desc || ''));
    const pick = (strong && bold) || safe || ok[0];
    const r = Game.answerStageChoice(c.stage, pick.id);
    if (r && r.ok) { bump(ctx, 'refStageChoices'); bumpMap(ctx, 'refStageChoiceById', c.stage + ':' + pick.id); }
  }
}
// R44 hunt a listed headliner.
function huntHeadliner(Game, ctx) {
  if (!has(Game, 'stageHeadliners') || !walkAndFight || busy(Game)) return;
  if (ctx._ambLieLow === day(Game)) return; // A3: a refused death waits for its dawn
  if (!fitForField(Game)) return;
  const hls = Game.stageHeadliners() || [];
  if (!hls.length) return;
  const killedWave = {};
  for (const k of ((Game.state || {}).waveKillLog || [])) if (k && k.w) killedWave[k.w] = 1;
  const px = Game.map.px, py = Game.map.py;
  const cands = [];
  for (const h of hls) {
    const md = ((Game.data || {}).monsters || []).find(d => d && d.id === h.mid);
    const w = (md && md.wave) || 1;
    if (w > 3 && !killedWave[w]) continue;
    const m = (Game.worldMonsters() || []).find(x => x && x.headliner === h.hlId);
    if (!m) continue;
    const dist = Math.abs(m.tx - px) + Math.abs(m.ty - py);
    if (dist > 4) continue;
    cands.push({ m, dist, w });
  }
  if (!cands.length) return;
  cands.sort((a, b) => (a.dist - b.dist) || (a.w - b.w));
  if (!oncePer(ctx, 'headliner', day(Game) + ':' + Game.dayPart)) return;
  bump(ctx, 'refHeadlinerSorties');
  const r = walkAndFight(Game, ctx, cands[0].m);
  if (r === 'noticed' || (r && r.fighting)) { bump(ctx, 'refHeadlinerFights'); bumpMap(ctx, 'refHeadlinerById', cands[0].m.id); }
}

// R46 the road: answer a waiting wayfarer from the choices the panel shows.
function meetTheRoad(Game, ctx) {
  if (Game.over || inFight(Game) || !atHaven(Game) || !has(Game, 'wayfarerChoices') || !has(Game, 'wayfarerChoose')) return;
  const ws = Game.state.wayfarers;
  if (!ws || !(ws.active || []).length) return;
  const pantry = pantryKcal(Game);
  for (const wf of ws.active.slice()) {
    if (wf.choice) continue;
    const cs = Game.wayfarerChoices(wf.id) || [];
    const ok = id => cs.find(c => c.id === id && c.ok);
    let pick = null;
    if (ok('takein') && ok('takein').fed !== false) pick = 'takein';
    else if (wf.arch === 'smooth_talker') pick = (has(Game, '_wfTell') && Game._wfTell(wf)) ? 'away' : (ok('feed') ? 'feed' : 'away');
    else if (ok('tend') && !wf.tended && pantry >= 3000) pick = 'tend';
    else if (ok('meal') && pantry >= 3000) pick = 'meal';
    else if (ok('trade') && pantry >= 6000) pick = 'trade';
    else if (wf.tended) continue; // tended and waiting to leave: nothing more to ask
    else pick = 'away';
    Game.wayfarerChoose(wf.id, pick);
    bumpMap(ctx, 'refWayfarer', wf.arch + ':' + pick);
  }
}

// R47 landmarks: take what a found landmark offers, never the den fight.
function walkTheLandmarks(Game, ctx) {
  if (Game.over || inFight(Game) || !has(Game, 'landmarkHereActions') || hpFrac(Game) < 0.6) return;
  const acts = (Game.landmarkHereActions() || []).filter(a => a.ok && a.id !== 'rouse');
  const a = acts[0];
  if (!a || !oncePer(ctx, 'landmark' + a.poi + a.id, day(Game))) return;
  Game.landmarkAct(a.poi, a.id);
  bumpMap(ctx, 'refLandmark', a.poi.split('_')[1] + ':' + a.id);
}

// R42 bedtime: the night costs about half the bearer's water. Whatever the
// day was, end it at Haven with a drink (and the bottles filled).
function bedtime(Game, ctx) {
  if (Game.over || inFight(Game) || Game.state.activeContest) return;
  const s = S(Game);
  if (!atHaven(Game) && typeof C.thirstWalkHome === 'function') { C.thirstWalkHome(Game, ctx); bump(ctx, 'refBedtimeWalks'); }
  if (Game.over || inFight(Game) || !atHaven(Game)) { if (!atHaven(Game)) bump(ctx, 'refBedtimeAway'); return; }
  for (let i = 0; i < 3 && (s.hydration || 0) < 80; i++) {
    if ((s.water || []).length < 3 && has(Game, 'fillWater')) Game.fillWater();
    // R17 at home too: a carried filter cleans risky water without a fire.
    if (has(Game, 'filterWater') && (s.tools || []).some(t => t && t.recipeId === 'water_filter' && (t.uses || 0) > 0) && (s.water || []).some(b => b && b.quality === 'risky')) { Game.filterWater(); bump(ctx, 'refFilter'); }
    if (has(Game, 'boilWater') && (s.water || []).some(b => b && b.quality !== 'clean')) Game.boilWater();
    if (!(s.water || []).some(b => b && b.quality === 'clean')) break;
    const before = s.hydration || 0;
    Game.doAction('drink'); bump(ctx, 'refBedtimeDrinks');
    if ((s.hydration || 0) <= before) break;
  }
  if ((s.water || []).length < 2 && has(Game, 'fillWater')) Game.fillWater();
}

// ---------- the policy ----------
// ---------- THE PARTS NOBODY PLAYED (R50-R61) ----------
const R60_SIG = {
  tbTosAccept: [4, 1, (I) => I.hp > 0.7], tbCxSpendFavor: [7, 1], tbChorusDance: [5, 1, (I) => I.hp < 0.5],
  tbNiPlayToCamera: [6, 1], tbRrReadMessages: [5, 1],
};
function urgentLife(Game, ctx) {
  if (Game.over || inFight(Game)) return;
  // R50 (the physical arm of paths-win.js, AMBITION_PATH=physical, takes no
  // magic: the knack is a System ability, so it is left unnamed)
  if (has(Game, 'liveKnackChoices') && has(Game, 'chooseKnack') && process.env.AMBITION_PATH !== 'physical') {
    const ch = Game.liveKnackChoices() || [];
    if (ch.length && ch[0] && ch[0].id) { Game.chooseKnack(ch[0].id); bump(ctx, 'refKnackChosen'); }
  }
  // R51
  const cr = has(Game, 'aidCrisis') ? Game.aidCrisis() : null;
  if (cr && !cr.resolved && atHaven(Game) && has(Game, 'callForHelp') && !(cr.calls || []).length && oncePer(ctx, 'help', String(cr.sinceDay) + ':' + cr.name)) {
    let r = null;
    const cries = has(Game, 'aidCryAbilities') ? (Game.aidCryAbilities() || []) : [];
    if (cries.length) { const c0 = cries[0]; r = Game.callForHelp('cry', { abilityId: c0.id || c0 }); bump(ctx, 'refHelpCry'); }
    if (!r || r === 'hot' || r === 'nolink') { r = Game.callForHelp('runner'); bump(ctx, 'refHelpRunner'); }
    bumpMap(ctx, 'refHelpResult', String(r));
  }
  // R56
  if (has(Game, 'feastDrawPending') && has(Game, 'driveOffFeastDraw') && Game.feastDrawPending() && hpFrac(Game) < 0.6) {
    Game.driveOffFeastDraw(); bump(ctx, 'refFeastDrawDriven');
  }
  // R58
  if (has(Game, 'graves') && has(Game, 'payGraveRespects') && atHaven(Game) && !busy(Game)) {
    const g = (Game.graves() || []).find(x => x && x.id && !x.respectsPaid);
    if (g) { Game.payGraveRespects(g.id); bump(ctx, 'refGraveRespects'); }
  }
}
function fullerLife(Game, ctx) {
  if (Game.over || inFight(Game) || busy(Game)) return;
  const pantry = pantryKcal(Game);
  const links = has(Game, 'villageLinks') ? (Game.villageLinks() || []) : [];
  // R52
  if (has(Game, 'aidRequestable') && has(Game, 'requestAid') && everyDays(Game, ctx, 'askAid', 7)) {
    for (const l of links) {
      const chk = Game.aidRequestable(l.id) || {};
      if (!chk.kinds) continue;
      const kind = pantry < 2000 ? 'food' : 'hands';
      bumpMap(ctx, 'refAidAsked', String(Game.requestAid(l.id, kind)));
      break;
    }
  }
  // R54
  const pc = Game.state.pendingCounter;
  if (pc && has(Game, 'answerCounter')) { const how = pantry >= 6000 ? 'accept' : 'walk'; Game.answerCounter(how); bumpMap(ctx, 'refCounter', how); }
  // R55
  if (has(Game, 'callInArrears') && has(Game, 'forgiveArrears')) {
    for (const l of links) {
      if (!(l.arrears > 0) || l.arrearsCalled || l.primary !== 'haven') continue;
      if (pantry < 6000) { Game.callInArrears(l.id); bump(ctx, 'refArrearsCalled'); }
      else { Game.forgiveArrears(l.id); bump(ctx, 'refArrearsForgiven'); }
    }
  }
  if (!atHaven(Game)) return;
  const ovs = (Game.state.otherVillages || []).filter(o => o && !o.extinct && (!has(Game, 'knowsVillage') || Game.knowsVillage(o)));
  // R53
  if (ctx.refCourtshipMode !== 'peer' && ctx.refCourtshipMode !== 'conquest' && has(Game, 'proposeAlliance') && pantry >= 9000 && everyDays(Game, ctx, 'ally', 7)) {
    const cand = ovs.find(o => (o.opinion || 0) >= 10 && !(has(Game, 'linkWith') && Game.linkWith(o.id)) && !(has(Game, 'isAllied') && Game.isAllied('haven', o.id)) && !(has(Game, 'villageWarlike') && Game.villageWarlike(o)));
    if (cand) { Game.proposeAlliance(cand.id); bump(ctx, 'refAlliancesProposed'); }
  }
  // R59
  if (has(Game, 'aidVillage') && pantry >= 12000) {
    const st = ovs.find(o => o.famine);
    if (st && everyDays(Game, ctx, 'feedThem', 7)) { Game.aidVillage(st.id, 2000); bump(ctx, 'refVillagesFed'); }
  }
  // R64
  if (has(Game, 'tableFacilitate') && has(Game, 'villagerAscensionScore') && has(Game, 'tablePreview') && Game.tablePreview() && everyDays(Game, ctx, 'facilitate', 5)) {
    const top = livingRoster(Game).map(id => ({ id, s: (Game.villagerAscensionScore(id) || {}).score || 0 })).sort((a, b) => b.s - a.s)[0];
    if (top) {
      Game.tableFacilitate('teach', top.id); bump(ctx, 'refTaughtForTable');
      const fac = ((Game.tableState() || {}).facilitated || {})[top.id] || { acts: [] };
      if ((fac.acts || []).indexOf('shield') < 0) { Game.tableFacilitate('shield', top.id); bump(ctx, 'refShielded'); }
    }
  }
  // R57
  if (has(Game, 'comfort') && has(Game, 'npcMood') && oncePer(ctx, 'comfort', day(Game))) {
    const who = livingRoster(Game).find(id => { const m = Game.npcMood(id); return m === 'scared' || m === 'grieving'; });
    if (who) { Game.comfort(who); bump(ctx, 'refComforted'); }
  }
}
function quiet(Game, ctx) {
  // everything a player does between fights, in the order they would
  guard(ctx, 'urgentLife', () => urgentLife(Game, ctx)); // R50, R51, R56, R58
  guard(ctx, 'answerBeats', () => answerBeats(Game, ctx));
  guard(ctx, 'useThePack', () => useThePack(Game, ctx));
  guard(ctx, 'readBooks', () => readBooks(Game, ctx));
  guard(ctx, 'wearFinds', () => wearFinds(Game, ctx));
}
const reference = Object.assign({}, capable, {
  id: 'reference',
  setup(Game, ctx) {
    // R31 runs on every player turn, capable's dusk finishes included; A3's
    // deed knobs (death_refused) read the turn first.
    ctx._capFightPrelude = (G, c) => {
      // R62: a titan is a coalition fight. The turn-1 "outmatched" read
      // weighs the foe against the bearer alone, so every titan fight was a
      // round-one rout with twenty allies standing. The bearer still pulls
      // out on their own low health or a losing race.
      try { const f = G.tbfight; if (f && !f.over && (f.fighters || []).some(x => x && x.kind === 'monster' && (x.titan || (G.isTitan && G.isTitan(x.monsterId || (x.mdef && x.mdef.id)))))) c._capNoOutmatchFlee = f; } catch (e) { note(c, 'titan prelude: ' + e.message); }
      guard(c, 'deedFight', () => A.deedFight(G, c));
      return fightVerbs(G, c);
    };
    ctx.capNoRelayClaim = 1; // R41
    ctx.capSigExtra = R60_SIG; // R60
    ctx.maxSowDays = 120; // R61
    // R68 (2026-11-20 census): the conversation picker took the first offer,
    // so every invitation (ambushes too) was accepted and villager merchants
    // were never shopped. Decline an invite from someone who trusts Haven
    // little; look at a merchant's goods, and buy, when the pantry can pay.
    ctx.talkOverride = (G, vid, list) => {
      const find = (id) => list.find(c => c && String(c.id) === id);
      const dec = find('betrayal:decline');
      if (dec) {
        const t = ((G.state.village || {}).trust || {})[vid];
        if (t != null && t < 30) { bump(ctx, 'refInvitesDeclined'); return dec; }
        return null;
      }
      const pantryNow = has(G, 'pantryKcal') ? G.pantryKcal() : 0;
      const yes = find('hawker_yes');
      if (yes && pantryNow >= 6000) { bump(ctx, 'refHawkerBuys'); return yes; }
      const hawk = find('hawker');
      if (hawk && pantryNow >= 6000 && oncePer(ctx, 'hawk' + vid, Math.floor(day(G) / 10))) { bump(ctx, 'refHawkerLooks'); return hawk; }
      return null;
    };
    if (process.env.AMBITION_HOLD !== '0') ctx.capHoldFull = (G, pv, missing) => A.holdFull(G, ctx, pv, missing); // A8 (=0: capable's own hold)
    if (capable.setup) return capable.setup(Game, ctx);
  },
  desc: 'capable + one plain rule for every player-facing system capable never touches (beats, promises, hunting, fishing, preserving, experiments, books, consumables, quiet abilities, Study/Talk/Rally/War Cry, parties, titans, trade, seat-taker)',
  diagnostics(ctx) {
    const d = capable.diagnostics(ctx);
    return Object.assign({}, d, { profile: 'reference', mode: 'reference-mixed', reference: referenceSummary(ctx), ambition: A.ambitionSummary(ctx) });
  },
  upkeep(Game, ctx) {
    quiet(Game, ctx);
    guard(ctx, 'godIntent', () => A.godIntent(Game, ctx)); // A1, before capable's draft pick
    guard(ctx, 'draftForPath', () => A.draftForPath(Game, ctx)); // A2
    capable.upkeep(Game, ctx);
    if (inFight(Game) || Game.over) return; // the harness drives the fight next
    guard(ctx, 'favorRoad', () => favorRoad(Game, ctx));
    if (inFight(Game) || Game.over) return;
    guard(ctx, 'huntOnSight', () => huntOnSight(Game, ctx));
    if (inFight(Game) || Game.over) return;
    guard(ctx, 'huntHeadliner', () => huntHeadliner(Game, ctx));
    if (inFight(Game) || Game.over) return; // the harness drives the fight next
    guard(ctx, 'lateWar', () => A.lateWar(Game, ctx, walkAndFight)); // A6
    if (inFight(Game) || Game.over) return;
    guard(ctx, 'vetHunt', () => A.vetHunt(Game, ctx, walkAndFight)); // A6b: wave-4 kills for the veteran bar
    if (inFight(Game) || Game.over) return;
    guard(ctx, 'deedUpkeep', () => A.deedUpkeep(Game, ctx, walkAndFight)); // A3: the act deeds
    if (inFight(Game) || Game.over) return; // the harness drives the fight next
    guard(ctx, 'fishHere', () => fishHere(Game, ctx));
    guard(ctx, 'lookClosely', () => lookClosely(Game, ctx));
    guard(ctx, 'campWork', () => campWork(Game, ctx));
    guard(ctx, 'quietAbilities', () => quietAbilities(Game, ctx));
    guard(ctx, 'studyTheirCodex', () => studyTheirCodex(Game, ctx));
    guard(ctx, 'staffTheIdle', () => staffTheIdle(Game, ctx));
    guard(ctx, 'walkTheLandmarks', () => walkTheLandmarks(Game, ctx));
  },
  daily(Game, ctx) {
    quiet(Game, ctx);
    // The base's day (eat, drink, store, talk, the Table, finish the fight)
    // goes first: the rules below cost day ticks a hungry bearer needs.
    guard(ctx, 'godIntent', () => A.godIntent(Game, ctx)); // A1
    guard(ctx, 'draftForPath', () => A.draftForPath(Game, ctx)); // A2
    guard(ctx, 'capstones', () => A.capstones(Game, ctx)); // A4: before the base's Table road
    capable.daily(Game, ctx);
    if (Game.over || inFight(Game)) return;
    guard(ctx, 'learnTheBag', () => learnTheBag(Game, ctx));
    guard(ctx, 'askTheSpecialist', () => askTheSpecialist(Game, ctx));
    guard(ctx, 'kitchenCounter', () => kitchenCounter(Game, ctx)); // R66
    guard(ctx, 'searchBodies', () => searchBodies(Game, ctx)); // R69
    guard(ctx, 'stockHaven', () => stockHaven(Game, ctx)); // R70
    guard(ctx, 'repayDebts', () => repayDebts(Game, ctx)); // R71
    guard(ctx, 'campWork', () => campWork(Game, ctx));
    guard(ctx, 'poolKnowledge', () => poolKnowledge(Game, ctx));
    guard(ctx, 'raiseARoof', () => raiseARoof(Game, ctx));
    guard(ctx, 'makeTools', () => makeTools(Game, ctx));
    guard(ctx, 'tendTheSick', () => tendTheSick(Game, ctx));
    guard(ctx, 'tendThePeople', () => tendThePeople(Game, ctx));
    guard(ctx, 'wearAccessories', () => wearAccessories(Game, ctx));
    guard(ctx, 'readTheRoom', () => readTheRoom(Game, ctx));
    guard(ctx, 'widerWorld', () => widerWorld(Game, ctx));
    guard(ctx, 'fullerLife', () => fullerLife(Game, ctx)); // R52-R55, R57, R59
    if (atHaven(Game)) guard(ctx, 'stageChoices', () => stageChoices(Game, ctx));
    guard(ctx, 'favorRoad', () => favorRoad(Game, ctx));
    guard(ctx, 'pullYourWeight', () => pullYourWeight(Game, ctx));
    guard(ctx, 'answerBeats', () => answerBeats(Game, ctx)); // what the day's last hours opened
    guard(ctx, 'walkTheLandmarks', () => walkTheLandmarks(Game, ctx)); // R47: before heading home
    guard(ctx, 'bedtime', () => bedtime(Game, ctx));
    guard(ctx, 'meetTheRoad', () => meetTheRoad(Game, ctx)); // R46: home for the night, answer the road
    guard(ctx, 'capstones', () => A.capstones(Game, ctx)); // A4: home now, the bundle can be bought
    guard(ctx, 'peerBonds', () => A.peerBonds(Game, ctx)); // A5
    guard(ctx, 'workTheDeed', () => A.workTheDeed(Game, ctx)); // A3
    guard(ctx, 'harvestFeed', () => A.harvestFeed(Game, ctx)); // A3: the Living Garden's evening round
    guard(ctx, 'courtGift', () => A.courtGift(Game, ctx)); // the physical arm courts a magic-free heir
    guard(ctx, 'gateSnapshot', () => A.gateSnapshot(Game, ctx)); // A3: which gate the class god still waits on
  },
  contest(Game, ctx) { // A7, then capable's contest brain
    const r = guard(ctx, 'enterContest', () => A.enterContest(Game, ctx));
    return r ? true : capable.contest(Game, ctx);
  },
  fight: capable.fight, // capable runs fightVerbs first through ctx._capFightPrelude
});

// referenceSummary(ctx): every ref* counter, flat, for reports and tests.
function referenceSummary(ctx) {
  const out = {};
  for (const [k, v] of Object.entries(ctx || {})) if (k.indexOf('ref') === 0 && (typeof v === 'number' || (v && typeof v === 'object' && !Array.isArray(v)))) out[k] = v;
  return out;
}

module.exports = { reference, referenceSummary, meetTheRoad, walkTheLandmarks, answerBeats, favorRoad, huntOnSight, fishHere, campWork, staffTheIdle, learnTheBag, readBooks, lookClosely, poolKnowledge, useThePack, wearFinds, makeTools, tendTheSick, quietAbilities, fightVerbs, tendThePeople, widerWorld, buildAnswer, stageChoices, huntHeadliner, pullYourWeight, wearAccessories, readTheRoom };
