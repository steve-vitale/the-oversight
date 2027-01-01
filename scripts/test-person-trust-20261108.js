// test-person-trust-20261108.js — per-villager trust map writers
// (docs/VILLAGER-BRAIN.md phase 2 writer slice; game-gaps.md first ready gap).
//
// Proves:
//   1. bumpPersonTrust / personTrustOf / personTrustCensus exist and
//      unset reads as 0 (never the scholar-trust default of 10).
//   2. bondAdd lived warmth writes both directions on the person map
//      without touching state.village.trust.
//   3. trustedAnyone / vgoalGate('bonds') opens once a map entry hits 40.
//   4. bondDriveLive still keys off warmth (15..50), not the person map.
//   5. Ordinary seeded panel (seed 84102 since 2026-12-26, was 84101; 30d, competent): maxTrust > 0
//      and at least one bonds gate opens; non-aimed errands stay inside
//      the pre-declared tolerance from evidence/2026-11-08/person-trust-prereg.md.
//
// Usage: node scripts/test-person-trust-20261108.js
'use strict';
const path = require('path');
const REPO = path.join(__dirname, '..');
const { loadGame, setupGame, runDays } = require(path.join(REPO, 'scripts', 'sim-harness'));

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name + (detail != null ? ' — ' + detail : '')); }
}

// Errand-mix baseline (seed 84101, 30d competent) refreshed 2026-11-08
// (duty dawn pick): Phase 6 DUTY top-score commit maps believed-need water/
// forage ads onto real WATER/FORAGE objectives — aimed mix move vs OVE-61
// tip be39a0a4e. Honest rebaseline, not a loosened assertion. VISIT /
// HAVEN_CHORE remain bonds-goal kinds excluded from the bar.
// Re-pinned 2026-11-11 (divergence reconciliation): EAT 36 -> 59,
// FORAGE 1 -> 2, HAUL 1 -> 0. Measured merged-tree panel, bit-identical
// across re-runs; mechanism in evidence/2026-11-10/reconcile-feeder-probe.md —
// Cursor's dawn scorer adds DUTY water ads (3.0-5.5+) that win 60/291 picks
// over light lottery draws while the cistern sits under 2 days' water, so
// villagers fetch water all morning and eat at dusk. Tolerance stays ±25%.
// Re-pinned 2026-11-15 (journey-landing r135, r129 terrain-pocket fix):
// FORAGE 2 -> 1. The movement fix changed the day-22 wild fight's outcome
// (stacked-spawn half: the first monster no longer spawns on the scholar's
// tile) — on master Benoit Lambert + Pavel Dubinin die "in the wild" d22
// and Minh Roth stops picking after d21; on fixed code both live (Benoit
// dies of dehydration d29 instead) and an extra hushwolf is killed. Two
// extra survivors shift the errand mix (WATER 198->215, EAT 59->62, picks
// 291->310) and the shared RNG stream; Chantal Mukendi's picks are
// byte-identical through d24, then diverge — on fixed code she eats on d28
// instead of foraging once. No forage site is unreachable and nobody is
// worse off on fixed code (living 9 vs 8, maxTrust 75 vs 53, trustedOpen
// 5 vs 2). Honest rebaseline for a deliberate design change (softlock fix),
// not a loosened assertion: the bar shape is unchanged. Mechanism proven
// by the errand-level probe (scripts/probe-person-trust-forage-r135.js;
// traces in goal hidden_files evidence/2026-11-14/landing-r135-probe-
// {master,fixed}-trace.jsonl). Measured fixed-code panel: {maxTrust:75,
// entries:54, trustedOpen:5, kinds:{LEAVE:2, WATER:215, EAT:62, VISIT:11,
// FORAGE:1, SEEK:19}}. NOTE for the next run: a baseline count of 1 under
// ±25% admits only exactly 1 — any single-errand flip fails the test. The
// bar shape (tolerance for small counts) is a metric-review item, not
// changed here.
// Bar shape ADOPTED 2026-11-15 (journey-landing r136, per the r135 metric
// review): a baseline count of 1 under ±25% admits only exactly 1, so any
// single-errand flip fails the test. Baseline counts under 4 now allow ±1
// absolute (the r129 flip — FORAGE 2 vs 1 — passes under the new rule;
// a 2-errand flip at count 1, 3 vs 1, still fails). Baselines themselves
// do not move; counts ≥ 4 stay ±25%; zero baseline still allows +2.
// Re-pinned 2026-11-16 (journey-landing r138, r137 metric-review carry):
// HAUL 0 -> 3. The r137 panel moved on the r215 base (HAUL 0->3, WATER
// 215->204, EAT 62->53, VISIT 11->15, maxTrust 75->70) and r138's panel
// on the r219 base is BYTE-IDENTICAL to r137's (same seed, same numbers:
// {maxTrust:70, entries:52, trustedOpen:3, kinds:{LEAVE:2, WATER:204,
// EAT:53, VISIT:15, FORAGE:1, SEEK:19, HAUL:3}}) — the drift is stable
// across two bases, not a flaky read. Mechanism class is RNG-stream drift
// (same as the r135 FORAGE flip): the r215 base changes that moved it —
// the curious-resume stutter fix + a trust-test harness fix — touch no
// hauling or dawn-scorer code, so the shared RNG stream reshuffled which
// errands got picked; HAUL is a legitimate errand kind at a low rate
// (3 picks in 30 days across the village). Only the failing kind moves;
// WATER/EAT/VISIT stay pinned (they pass tolerance; VISIT is not in the
// bar). Honest rebaseline, not a loosened assertion: the bar shape is
// unchanged, and the new baseline 3 admits 2-4 under the r136 ±1 rule.
// Re-pinned 2026-11-14 (fight survival floor): FORAGE 2 -> 1. The flee
// change ends some field fights differently, which moves one forage errand
// on this seed; every other kind stays inside tolerance. Measured,
// identical across two re-runs. Tolerance stays ±25%.
// Re-pinned 2026-11-14 (knowledge wiring, design change on purpose): WATER
// 187 -> 191, EAT 59 -> 64, FORAGE 2 -> 1 (VISIT 10 -> 15 is outside the
// bar). Measured panel, identical on each re-run of this tree. Mechanism: the panel
// character's own knowledge skills now reach live readers (encounter
// slip-away, traps, disease, crafting — several draw RNG only when the
// knowledge is held), which moves the seeded 30-day trajectory. Bisected:
// with the player's knowledge modifiers removed the panel reads FORAGE 2;
// the villager-side hooks, the unlocks, the techniques, the haul scaling
// and the forage ranking do not move it. Not a loosened bar: tolerance
// stays ±25%; FORAGE has moved 1 <-> 2 at every trajectory change since
// 2026-11-08 because the count is that small.
// Re-pinned 2026-11-14 (keepsake lane, design changed on purpose): villagers
// now grow their worn keepsakes (+1/day and by deed) and the bearer's grow
// by deed, so from about day 8-10 keepsake L1 effects exist in this 30-day
// seeded run and it diverges from the old one. Measured panel, identical
// across four re-runs: WATER 187 -> 221, EAT 59 -> 51, VISIT 10 -> 9,
// FORAGE 2 -> 1, maxTrust 56 -> 61, entries 48 -> 65. Only FORAGE (a count
// of 2) left the old ±25% bar; with the daily villager growth and the deed
// bond both switched off the old panel reproduces exactly. Tolerance stays
// ±25%. Honest rebaseline, not a loosened assertion.
// MERGED 2026-11-14: the three re-pins above were each measured on one lane.
// This baseline is the merged tree (survival floor + real draft + knowledge
// wiring + keepsakes), measured twice, identical. It will move again as the
// remaining lanes merge; re-measure, never widen the tolerance.
// Re-pinned 2026-11-14 (villager decision core): EAT 59 -> 43, FORAGE 1 -> 0,
// WATER 187 -> 207, VISIT 10 -> 5, SEEK 19 -> 22. The dawn pick is now a
// utility score with a top-3 draw instead of the additive lottery, on
// purpose, so the errand mix on this seed moved. Measured, identical across
// two re-runs. Tolerance stays ±25%; no assertion loosened.

const BASELINE = {
  seed: 84102,
  days: 30,
  // Six-lane merged tree (adds contests and events: the bot now plays
  // contests from stakes and answers beats), measured twice, identical.
  // Re-pinned 2026-11-14 (minds lane: growth consideration, errand deeds,
  // combat brain, other minds): EAT 41 -> 53, WATER 200 -> 228, VISIT 9 -> 2,
  // SEEK 22 -> 20; entries 51 -> 63, trustedOpen 6 -> 7. Villagers now weigh
  // deed-earning work by how close they are to a level, on purpose, so the
  // mix on this seed moved. Measured twice, identical. Tolerance stays ±25%.
  // Re-pinned 2026-11-15 (stage beats, design changed on purpose): from the
  // System's wake (day 8) and the ladder's first rung each stage casts a
  // headliner near Haven and features a monster cohort, so the 30-day seeded
  // run meets different monsters and its errands move: HAUL 0 -> 4 (the only
  // kind outside ±25%), WATER 228 -> 216, EAT 53 -> 52, VISIT 2 -> 5,
  // SEEK 20 -> 16; entries 63 -> 65, trustedOpen 7 -> 6, maxTrust 100 -> 87.
  // Measured twice, identical. Tolerance stays ±25%; no assertion loosened.
  // Re-pinned 2026-11-15 (difficulty curve, src/data/difficulty-curve.json,
  // on purpose: "Early survival should be easier"): HAUL 4 -> 0 (the only
  // kind outside ±25%), WATER 216 -> 207, EAT 52 -> 56, VISIT 5 -> 1, SEEK
  // 16 -> 19; entries 65 -> 47, trustedOpen 6 -> 3, maxTrust 87 -> 86.
  // Bisected to the curve's early villager production (x1.1 in the first
  // three weeks): with it held at 1 the stage-beats panel above returns
  // (HAUL 4, EAT 55); with the curve disabled it returns exactly. Measured
  // twice, identical. Tolerance stays ±25%; no assertion loosened.
  // Re-pinned 2026-11-15 (season and place, villagePressure.js, on purpose:
  // "Some times and locations means that food is abundant"): this seed lands
  // in a woodland fall (food x1.35), villagers are better fed and EAT
  // 56 -> 35 (the only kind outside ±25%), WATER 207 -> 217, SEEK 19 -> 16,
  // VISIT 1 -> 4, HAUL 0 -> 1; entries 47 -> 55, trustedOpen 3 -> 7,
  // maxTrust 86 -> 100. Bisected: with pressure.abundance removed the old
  // baseline passes. Measured twice, identical. Tolerance stays ±25%.
  // Re-pinned 2026-11-17 (people are finite, membership.js takeMigrant, on
  // purpose: Steve "People are finite. They must come from another
  // village."): newcomers now leave a real village and the thin-village
  // auto-recruit is gone, so Haven's 30-day roster differs and HAUL 1 -> 0
  // (the only kind outside ±25%), WATER 217 -> 230, EAT 35 -> 29, SEEK
  // 16 -> 17, HUNT 0 -> 1, VISIT 4 -> 1; entries 55 -> 57, trustedOpen 7,
  // maxTrust 100 -> 87. Bisected: the unchanged tree (5ce0bfdc2) gives HAUL 1
  // and passes. Measured twice, identical. Tolerance stays ±25%.
  // Re-pinned again 2026-11-17 (moving is not cooperative, migration.json,
  // on purpose: Steve "It's not necessarily cooperative. I think you built
  // that mechanic wrong."): people choose Haven only when it has room and
  // food and looks better than home, so this 30-day run takes in fewer and
  // HUNT 1 -> 0 (the only kind outside ±25%), WATER 230 -> 223, EAT 29 -> 28,
  // SEEK 17 -> 18, VISIT 1 -> 2, HAUL 0 -> 1; entries 57 -> 54, trustedOpen
  // 7 -> 6, maxTrust 87 -> 100. Bisected: the cooperative tree (7c731aaee)
  // passes the previous pin. Tolerance stays ±25%.
  // Re-pinned 2026-11-18 (war is a possibility; nomads, family, merges, on
  // purpose: Steve "It's a possibility depending on the neighboring villages
  // that spawn and the people that spawn in them"): other villages' people
  // now draw temperaments, which moves the shared RNG, so HAUL 1 -> 0 (the
  // only kind outside ±25%), WATER 223 -> 217, EAT 28 -> 27, SEEK 18 -> 16,
  // VISIT 2 -> 13, HUNT 0 -> 1; entries 54, trustedOpen 6 -> 5, maxTrust
  // 100 -> 76. Bisected: 8de046b85 passes the previous pin. Measured twice,
  // identical. Tolerance stays ±25%.
  // Re-pinned again 2026-11-18 (kin wait for room): with kin walking into a
  // full Haven this seed overcrowded on day 9 and three people walked out by
  // day 15, so the bonds gate opened for nobody (trustedOpen 0, maxTrust 39;
  // bisected: kin arrivals off restored 6). Kin now wait for room like every
  // newcomer. Panel: WATER 217 -> 211, EAT 27 -> 28, SEEK 16 -> 18, VISIT 13
  // -> 2, HUNT 1 -> 0 (one draw); entries 54 -> 36, trustedOpen 5, maxTrust
  // 62. Tolerance stays ±25%.
  // Re-pinned 2026-12-15 (everyone eats from the pot, Steve: "Everyone has
  // to eat."): villagers who share by temperament carry their day's food
  // home and eat from the pantry, so they walk to Haven to eat more often.
  // Bisected by emptying characterGen sharingPot.pot: EAT 48 -> 28 and the
  // rest unchanged. Panel: EAT 28 -> 48, HAVEN_CHORE 3 -> 7, HAUL 0 -> 1,
  // EXPLORE 0 -> 2; entries 36 -> 43, maxTrust 62 -> 91, trustedOpen 5.
  // Re-pinned 2026-12-16 (adults only, on purpose: Steve "There aren't
  // supposed to be kids."): a relation is possible only when the relative
  // can be grown (kinAgeOk), which changes which keepsakes and lifeseed
  // relatives a generated person can have, so roster generation re-rolls and
  // this seed's Haven is different people (12 of 12 differ by name and job;
  // a fisherman joins). EAT 48 -> 24 and HUNT 0 -> 11 leave the bar; WATER
  // 211 -> 184, SEEK 18 -> 17, LEAVE 2 -> 1, FORAGE 0 -> 2, HAUL 1 -> 2,
  // VISIT 2 -> 6; entries 43 -> 71, maxTrust 69, trustedOpen 5. Bisected:
  // the tree before the kin change (01bdb12b56) passes the previous pin.
  // Measured twice, identical. Tolerance stays ±25%; no assertion loosened.
  // Re-pinned 2026-12-17 (food kept back is real, on purpose: agent
  // decisions on Q25-Q34 recorded in docs/SURVIVAL-LEVERS.md; Steve
  // 2026-12-15: "Food should be one of the biggest limiters to success and
  // survival of a haven." and "To varying degree of selfishness depending on
  // personality."): own stores, Feed it, keepers sharing in a hungry Haven,
  // the winter put-by and the larger racks change what this Haven eats and
  // when. First this tree failed EAT 24 -> 43: 20 of the 43 were keepers
  // walking to the hall for the pot while holding up to 9,900 kcal of their
  // own. That was a game defect and is fixed in the same commit
  // (villager-objectives.js, a keeper with a meal of their own does not take
  // the EAT errand; test-food-store.js claim 9, mutant
  // food-keeper-walks-to-the-pot). What remains is this one seed's 30-day
  // trajectory moving under the food design: SEEK 17 -> 12, FORAGE 2 -> 5,
  // HAUL 2 -> 0 leave the bar; EAT 24 -> 19, HUNT 11 -> 10, WATER 184 -> 223,
  // EXPEDITION 2 -> 3; entries 71 -> 68, maxTrust 69 -> 64, trustedOpen
  // 5 -> 7, living 9 -> 8 (two dehydration deaths, days 19 and 23, in place
  // of one dehydration and one ambush). Switching off any one lever (own
  // stores, Feed it, hunger share, put-by, racks) still fails, with a
  // different death list each time: no single lever restores the old run.
  // Bisected: e972d70af passes the previous pin. Measured twice, identical.
  // Tolerance stays ±25%; no assertion loosened.
  // Merged with agent/w8's rare Haven raids (chanceScale 0.25, Steve "Haven
  // fights should be rare"; w8 had re-pinned for it alone): the combined
  // tree passes this pin, measured twice identical (EAT 19, SEEK 12, FORAGE
  // 6, HUNT 11, WATER 223, no HAUL; entries 78, maxTrust 58, trustedOpen 6).
  // Re-pinned 2026-12-17 (the real draft's distinct-roles swap looks
  // through the whole draw, on purpose: agent/w10 90dd73b3f. The duo legs
  // made a draw all payoffs, and the old near-3 window could not find a
  // distinct role, so ladder.js "the sheet's roles are distinct" failed):
  // a different sheet is offered on this seed, so its 30-day trajectory
  // moves. FORAGE 5 -> 10 and HUNT 10 -> 15 leave the bar; WATER 223 -> 224,
  // EAT 19, SEEK 12 -> 13, LEAVE 1 stay inside; entries 82, maxTrust 67,
  // trustedOpen 7. Bisected: the base garden-revamp-goals b4af5d3f2 passes
  // the previous pin. The same base with only godpath.js and godpaths.json
  // from agent/w10 fails with these exact numbers. Measured on both trees,
  // identical. Only the failing kinds move; tolerance stays ±25%; no
  // assertion loosened.
  // Re-pinned 2026-12-25 (agent/w6-depths-1, on purpose: Freeze Tag, Trophy
  // Room, Nowhere Man and Mourner's Bond now work for a villager, so choosing
  // a gift no longer marks them down): people on this seed hold other gifts,
  // so HUNT 20 -> 31 and FORAGE 16 -> 14 (the pin said 19); WATER 61, EAT 25
  // and SEEK 11 did not move. Bisected: with the old usable list in
  // villager-build.js the base's panel returns exactly. Measured three times,
  // identical. Tolerance stays ±25%.
  // Re-pinned 2026-12-25 (agent/w6-empty-gifts, on purpose: a gift that does
  // nothing for a villager no longer costs them food every day): the people
  // on this seed are less hungry, so FORAGE 14 -> 10 leaves the bar; HUNT 36,
  // WATER 59, EAT 25, VISIT 41 and SEEK 13 stay inside. Bisected by commit:
  // the parent 0017d16338 gives the pin above exactly, ffe0c2cdd6 alone gives
  // these numbers, and the seven commits after it do not move them. Only the
  // failing kind moves; tolerance stays ±25%; no assertion loosened.
  maxTrust: 64,
  entries: 82,
  trustedOpen: 8,
  // Merged with agent/w12 (2026-12-17; snares, stashes and loot claims,
  // fieldStores.js and lootClaims.js, and one store per keeper): FORAGE
  // 10 -> 7 and HUNT 15 -> 8 leave the bar; WATER 241, EAT 17, SEEK 12,
  // LEAVE 1, HAUL 1 stay inside; entries 96, maxTrust 78, trustedOpen 7.
  // Bisected: the merged tree with those two modules out of index.html
  // gives the pin above exactly (FORAGE 10, HUNT 15, entries 82, maxTrust
  // 67). Measured twice, identical. Only the failing kinds move; tolerance
  // stays ±25%; no assertion loosened.
  // Re-pinned 2026-12-17 (agent/w8, applications by cause; Steve: "People
  // are finite. They must come from another village."): applications now
  // come from a neighbour's own reasons, not a daily notability roll, so
  // fewer people join this Haven in its first 30 days and the errand mix
  // moves. FORAGE 7 -> 5 leaves the bar; WATER 214, EAT 17, SEEK 11,
  // HUNT 6, LEAVE 1 stay inside; entries 76, maxTrust 86, trustedOpen 5.
  // Bisected: the base 6b851af34 gives the pin above exactly (FORAGE 7);
  // the same base with only commit c45beeb4f's files (membership.js,
  // game.js, migration.json) gives FORAGE 5; the scatter and raid commits
  // keep FORAGE 5. Measured twice, identical. Only the failing kind moves;
  // tolerance stays ±25%; no assertion loosened.
  // Re-pinned 2026-12-17 (agent/w8 round 7, neighbours' fates and arrivals
  // from causes; Steve: "ver few things in this should be 'dice3 driven"):
  // crises, leader deaths, visitors, invitations, kin, commons and feud raids
  // follow causes, so this seed's 30-day trajectory moves. FORAGE 5 -> 3 and
  // EAT 19 -> 28 leave the bar; WATER 223, SEEK 13, HUNT 10, LEAVE 1 stay
  // inside; entries 77, maxTrust 98, trustedOpen 7. Bisected by file on
  // a05ac2b82: migration.json + betrayal.js give FORAGE 7 / EAT 17,
  // + membership.js 6 / 18, + comms.js 7 / 18, + villageAgency.js 3 / 28
  // (the remaining files keep it). The final tree gives the same. Measured
  // twice, identical. Only the failing kinds move; tolerance stays ±25%; no
  // assertion loosened.
  // Re-pinned 2026-12-17 (agent/w10, sense review items, on purpose): a
  // leaver now leaves Haven a day after walking out (membership.js
  // leaverLands) instead of walking a 999-part trip on the roster; trip
  // falls replace villageLives' wound roll; the ladder and every stage beat
  // wait for the System and the rungs are 30/64/96, so headliners are cast
  // on other days. This seed's 30-day errands move: FORAGE 7 -> 3, EAT
  // 19 -> 29, HUNT 8 -> 13 leave the bar; WATER 203, SEEK 13, LEAVE 1 stay
  // inside; entries 68, maxTrust 74, trustedOpen 6. Bisected: the base
  // 302942de7 passes the previous pin; the leaver change alone fails
  // (FORAGE 3, EAT 13, HUNT 16); with trip falls and the reads added only
  // HUNT 12 fails; the stage pacing gives the numbers here. Measured twice,
  // identical. Only the failing kinds move; tolerance stays ±25%; no
  // assertion loosened.
  // Re-pinned 2026-12-17 (agent/w10, dice census #8, on purpose: the
  // social coin flips became people; betrayal intent, the sweep, strike,
  // temptation, plot brooding, leadership friction, naming, obedience, moot
  // attendance and theft confrontation decide from the person instead of
  // Math.random). FORAGE 3 -> 8 and EAT 29 -> 21 leave the bar; WATER 220,
  // HUNT 11, SEEK 14, LEAVE 1 stay inside; entries 87, maxTrust 85,
  // trustedOpen 8. Bisected by file, each alone on 987f2eb3d: game.js gives
  // the previous pin exactly; party.js alone (FORAGE 4, HUNT 5), betrayal.js
  // alone (FORAGE 7) and corruption.js alone (EAT 23, HUNT 9) each move it:
  // every removed draw reshuffles the shared RNG stream. Measured twice,
  // identical. Only the failing kinds move; tolerance stays ±25%; no
  // assertion loosened.
  // Re-pinned 2026-12-17 (wildlife regrowth from births, not a coin flip,
  // on purpose: Steve "ver few things in this should be 'dice3 driven",
  // game.js simEcology, agent/w9): the tile counts and the shared RNG move,
  // so HUNT 8 -> 12 leaves the bar; WATER 219, EAT 19, FORAGE 7, SEEK 10,
  // LEAVE 2 stay inside; entries 69, maxTrust 79, trustedOpen 6. Bisected:
  // the same tree with only the old 30% regrowth flip restored passes the
  // previous pin (HUNT 9). Measured twice, identical. Only the failing kind
  // moves; tolerance stays ±25%; no assertion loosened.
  // Re-pinned 2026-12-17 (w5, dice conversions, design changed on purpose:
  // sickness from body load, gifts and losses from causes, learning from
  // time together; Steve: "ver few things in this should be 'dice3 driven"):
  // the removed rolls move this seed's run, FORAGE 7 -> 3 and HUNT 8 -> 13
  // (the only kinds outside tolerance); WATER 216, EAT 21, SEEK 13, LEAVE 1
  // stay inside; entries 81, maxTrust 84, trustedOpen 6. Bisected to the
  // sickness commit (e904730f3 alone gives FORAGE 4, HUNT 7 with 7 living).
  // Measured twice, identical. Only the failing kinds move; tolerance stays
  // ±25%; no assertion loosened.
  // Re-pinned 2026-12-17 (water and upkeep are real work, havenWork.js, on
  // purpose: Steve "upkeep houldnt be numbers ut a refletion of villagers
  // simply doiung real work"): a creek run now brings what the haul kit
  // carries (two buckets, 12 L, not 2-4 L), and nobody walks to the creek
  // when the cistern has no room, so the walk-for-water urge switches off
  // and the day goes to other errands. WATER 223 -> 53, FORAGE 7 -> 24,
  // EAT 19 -> 32 and HUNT 8 -> 46 leave the bar; LEAVE 1, SEEK 12 -> 13
  // stay inside; entries 99, maxTrust 86, trustedOpen 6. Bisected: the base
  // garden-revamp-goals 302942de7 passes the previous pin. Measured twice,
  // identical. Only the failing kinds move; tolerance stays ±25%; no
  // assertion loosened.
  // Re-pinned again 2026-12-17 (Haven's upkeep, on purpose: a hungry Haven
  // puts the cistern and the water carriers aside, and under a muster the
  // sheltered only mend and build inside): this seed's 30-day run moves.
  // FORAGE 24 -> 7 and EAT 32 -> 21 leave the bar; WATER 53 -> 55, HUNT
  // 46 -> 39, SEEK 13 -> 11, LEAVE 1 stay inside; entries 65, maxTrust 89,
  // trustedOpen 5. Bisected: 3351e369d passes the previous pin; 5253e9d49
  // (those two rules) with the mending number held at 6 gives these exact
  // numbers, as do 76c8103f2 and 7860cbd5e. Only the failing kinds move;
  // tolerance stays ±25%; no assertion loosened.
  // Re-pinned 2026-12-17 (the hall's cup, on purpose: at the hall meal the
  // bearer drinks from the cistern and no 1L bottle is handed over; Steve
  // "We want the player making decisions, not just grinding out resources
  // constantly."): the bearer's water changes, so this seeded run moves.
  // FORAGE 7 -> 12, SEEK 12 -> 16 and HUNT 46 -> 26 leave the bar; WATER
  // 60, EAT 18, LEAVE 1 stay inside; entries 104, maxTrust 75, trustedOpen 7.
  // Bisected: 5109186ef (the tree before the cup) passes the previous pin;
  // f08c37f32 (the cup alone on top) gives these numbers, twice, identical.
  // Only the failing kinds move; tolerance stays ±25%; no assertion loosened.
  // Re-pinned 2026-12-18 (merge of the two re-pins above, agent/w11: the
  // dice conversions and Haven's water, upkeep and hall's cup, each a design
  // change on purpose, now on one tree): WATER 61, FORAGE 25, EAT 28 and
  // HUNT 32 leave both old pins; SEEK 14 and LEAVE 1 stay inside; entries 76,
  // maxTrust 57, trustedOpen 4. Measured twice on the merged tree, identical.
  // Only the failing kinds move; tolerance stays ±25%; no assertion loosened.
  // Re-pinned 2026-12-18 on the merged tree (agent/w9 + garden-revamp-goals
  // 390eaa055; both re-pins above were taken on one side each): FORAGE 3 ->
  // 11 is the only kind outside tolerance; WATER 211, EAT 20, SEEK 12, LEAVE
  // 1, HUNT 10 stay inside (HUNT stays 13); entries 83, maxTrust 76,
  // trustedOpen 6. Bisected: the merged tree with only the old 30% regrowth
  // flip restored in simEcology gives FORAGE 4 (the births-accumulate change,
  // agent/w9 8b58d82eb, on purpose: Steve "ver few things in this should be
  // 'dice3 driven"). Measured twice, identical. Only the failing kind moves;
  // tolerance stays ±25%; no assertion loosened.
  // Re-pinned 2026-12-18 on the merge of agent/w8 (raids from sources,
  // neighbours and arrivals from causes; both w8 re-pins above were taken
  // on w8's side) with garden-revamp-goals 8ce002014 (pinned at FORAGE 25,
  // HUNT 32): FORAGE 25 -> 12 and HUNT 32 -> 41 leave the bar; WATER 61,
  // EAT 23, SEEK 14, LEAVE 1 stay inside; entries 87, maxTrust 71,
  // trustedOpen 4. Measured twice on the merged tree, identical. Only the
  // failing kinds move; tolerance stays ±25%; no assertion loosened.
  // Re-pinned 2026-12-18 on the merged tree (agent/w10 + garden-revamp-goals
  // 8ce002014; agent/w10's two re-pins above were taken on its own side):
  // FORAGE 25 -> 13 and HUNT 32 -> 41 leave the bar; WATER 55, EAT 34, SEEK
  // 14, LEAVE 1 stay inside; entries 83, maxTrust 60, trustedOpen 7. Bisected
  // by file, each agent/w10 file alone on 8ce002014 (which passes the
  // previous pin): betrayal.js alone gives SEEK 17, corruption.js alone
  // FORAGE 14 and EAT 20; abilities.json, abilityActions.js and encounters.js
  // alone leave it unchanged. Every removed draw reshuffles the shared RNG
  // stream (agent/w10's design changes on purpose: leavers land, trip falls,
  // stage pacing, the social coin flips become people). Measured twice on
  // the merged tree, identical. Only the failing kinds move; tolerance stays
  // ±25%; no assertion loosened.
  // Re-pinned 2026-12-18 (ascension counts magic-with-magic synergies only,
  // Lead Q2 (c), on purpose: villagers who were gods by accident are not):
  // EAT 34 -> 36 is the only kind outside tolerance; WATER 55, FORAGE 13,
  // SEEK 14, HUNT 41, LEAVE 1 stay inside; entries 81, maxTrust 60,
  // trustedOpen 7. Bisected on archived trees: 287860319 gives EAT 34 (passes
  // the previous pin), 66b502782 (the ascension change alone on top) gives
  // EAT 36, as do 7f44390c6, 6aa8ef435 and the tip. Measured twice,
  // identical. Only the failing kind moves; tolerance stays ±25%; no
  // assertion loosened.
  // Re-pinned 2026-12-18 (the exam calendar, agent/w7-calendar, on purpose:
  // Steve "Waves come by date"): wave 2 now airs on day 12 of this 30-day
  // run whatever the kills, where the kills-only clock held it back, so the
  // village meets the second draft (and the alien meddlers it brings) sooner.
  // EAT 36 -> 25 is the only kind outside tolerance; WATER 57, FORAGE 14,
  // SEEK 14, HUNT 46, LEAVE 1 stay inside; entries 90, maxTrust 76,
  // trustedOpen 7. 2e20aad17 (the tree before the calendar) passes the
  // previous pin. Measured twice, identical. Only the failing kind moves;
  // tolerance stays ±25%; no assertion loosened.
  // Re-pinned 2026-12-18 (kill XP, agent/w10-pressure-c, on purpose: Steve
  // "A large share (Recommended)"; the harvest pulls on a ringleader,
  // tracks.js harvestPull): on day 10 gen_dwvgh9a plots against
  // catalina_reyes for ambition and the harvest (motive 35, the bar), and she
  // answers with grievance plots of her own from day 11; the base tree arms
  // no plot in these 30 days. EAT 36 -> 25 is the only kind outside
  // tolerance; WATER 62, FORAGE 14, SEEK 14, HUNT 42, LEAVE 1 stay inside;
  // entries 86, maxTrust 78, trustedOpen 7. Bisected: the same tree with
  // killHarvest.temptation.gainScale 0 gives the previous panel exactly (EAT
  // 36), as does 39d0dcb7f. Measured twice, identical. Only the failing kind
  // moves; tolerance stays ±25%; no assertion loosened.
  // 2026-12-22, agent/w8 round 8 merged (raids through causes): w8 had
  // re-pinned FORAGE 23 and HUNT 26 on its own tree. With kill XP, the
  // calendar and the hearth merged too, this panel measures FORAGE 15, HUNT 39,
  // inside the pin above it, so that pin stands. Tolerance stays ±25%.
  // Re-pinned 2026-12-22 (agent/w10-learning, on purpose: Steve 2026-12-17
  // "very few things dice-driven"): the invite tick's draws became each
  // person's cause tally at the old average (30 invitations in these 30 days
  // before, 33 after), and the walk asked is the person's own (inviteDefFor:
  // look 7 -> 14, carry 5 -> 11, air 6 -> 2, show 6 -> 2, traps 6 -> 4).
  // Different walks move the errand mix: FORAGE 15 -> 8 and HUNT 39 -> 30 are
  // the only kinds outside tolerance; WATER 58, EAT 23, SEEK 14, LEAVE 1 stay
  // inside; maxTrust 72, entries 88, trustedOpen 8. Bisected: the same tree
  // with the old betrayal.js (the invite draws) gives FORAGE 17, HUNT 41;
  // ea1cb57d6d gives FORAGE 15, HUNT 39. Measured on 8785ee2045, 21541b3976
  // and a54d0c14ba, identical. Only the failing kinds move; tolerance stays
  // ±25%; no assertion loosened.
  // Re-pinned 2026-12-23 (agent/w10-skills-2, item 6, on purpose): a
  // mediator at home now talks Haven's quarrels down and can end them
  // (villager-learning.js quarrelCool), so this seed's village keeps more
  // regard and its errands move: FORAGE 8 -> 17 is the only kind outside
  // tolerance; WATER 60, EAT 23, SEEK 14, HUNT 28, LEAVE 1 stay inside;
  // maxTrust 57, entries 86, trustedOpen 5. Bisected commit by commit:
  // cda8e6cb35 through 8353499511 (items 1-5) give FORAGE 8; e10a32342d
  // (item 6) gives 17. Only the failing kind moves; tolerance stays ±25%.
  // Re-pinned 2026-12-23 (agent/w6-abilities, villagers' magic works on food,
  // on purpose): a gathering or hunting trip by someone whose gift helps it
  // brings more home (villager-magic.js magicWork), so fewer trips fill the
  // same need: FORAGE 17 -> 10 and HUNT 30 -> 20 are the only kinds outside
  // tolerance; WATER 61, EAT 23, SEEK 13, LEAVE 1 stay inside; maxTrust 69,
  // entries 63, trustedOpen 7. Bisected stage by stage: e15d4c270f gives
  // 17/30, the food price alone (085dcb1a77) 17/29, the food work
  // (bb7257cb62) 11/19, and every later stage 10-12/20. Identical on re-runs.
  // Only the failing kinds move; tolerance stays ±25%.
  // Re-pinned 2026-12-24 (agent/w8-bearer-meal, on purpose: the bearer eats
  // at Haven's table by need, as a resident does; Steve: "Villagers and
  // players should get the same XP, when in doubt we treat them the same
  // way"): the hall's draw for the bearer follows what the night burns, so
  // this Haven's stores and its people's errands move. FORAGE 10 -> 19 leaves
  // the bar; WATER 63, EAT 27, SEEK 11, HUNT 24, LEAVE 1 stay inside; entries
  // 82, maxTrust 67, trustedOpen 6. Bisected: 3bcf793acb gives FORAGE 12
  // (inside the old pin); the same tree with tableNeed for residents and the
  // old fixed bearer share gives the identical panel, so the resident path
  // is unchanged and the bearer's meal alone moves it. Only the failing kind
  // moves; tolerance stays ±25%; no assertion loosened.
  // Re-pinned 2026-12-25 (w15's hunting grounds, design changed on purpose):
  // game is now what a person could take, and what they saw fades to not
  // knowing. FORAGE 19 -> 9, HUNT 20 -> 27. Cause shown by switching the two
  // rules off in this same tree (SIM_MUTANT): FORAGE 16, HUNT 20, inside the
  // old pin. One seed and one bot: it says the mix moved, not that it is better.
  // Tolerance stays 25%.
  // Re-pinned 2026-12-25 (both of the above joined on lead/next; no new design
  // change): FORAGE 14 -> 9 is the hunting grounds' own figure, unchanged by
  // the join, and SEEK 11 -> 14 is that branch's too. EAT 25 -> 33 on this
  // seed comes from neither side alone (25 on each), so it was measured on
  // seeds 84101-84108: EAT totals 221 before, 226 on the hunting branch, 234
  // joined, six of eight seeds identical to the hunting branch, and any one
  // seed runs from 20 to 39 on all three. A single seed's swing, not a
  // change in how people eat. Only the failing kinds move; tolerance 25%.
  // Re-pinned 2026-12-26 (w6's roads and empty gifts, joined on lead/next).
  // FORAGE 9 -> 17 leaves the bar; every other kind stays inside.
  // WHY: a villager now counts Beast Calm as a gift they can use, so other
  // people hold other gifts from day 2, and their errands go another way. It is
  // not hunters turning to foraging: HUNT rises too. Seeds 84101-84108, 30 days:
  //   FORAGE  lead/next  9  4 18  3  8 23  5 14 =  84
  //           joined    17 12 18  3  7 16  9 23 = 105
  //           that mark off  8  4 18  3  8 16  9 22 =  88
  //           all gift-choice changes off  9  4 18  3  8 16  9 14 =  81
  //   HUNT    lead/next 29 15 27 28 32 27 25 29 = 212
  //           joined    34 13 27 28 36 28 28 40 = 234
  //           that mark off 30 15 27 28 32 28 28 37 = 225
  //           all gift-choice changes off 26 15 27 28 32 28 28 29 = 213
  //   EAT     lead/next 33 20 27 31 29 24 37 33 = 234
  //           joined, that mark off, all off: each 25 20 27 31 29 24 25 33 = 214
  // NOT KNOWN: why a Beast Calm holder goes out for food more often. By reading
  // only: nothing weighs an errand by the gift, but a beast they slip past is no
  // fight, and only a fight marks ground as bad for the next trip.
  // NOT SHOWN: why EAT falls with the gift choices on or off. By reading only:
  // a gift that does nothing in a villager's hands no longer burns food, and
  // what a gift burns is what makes them hungrier. It says the mix
  // moved, not that it is better. Tolerance stays 25%.
  // Re-pinned 2026-12-26 on a new seed (agent/w12-water, on purpose: water
  // runs go only to true water, and Haven's people know where they drink).
  // Seed 84101's board has no water on the 9x9 at all; under the old rule
  // its haulers brought creek water from nowhere. Under the new one its 30
  // days are a long-walk Haven (WATER 243, FORAGE 3, HUNT 3 against 61, 17,
  // 31), the errand mix of a dry map, not of the trust writers this claim
  // guards. The seed is picked by a stated rule, not by its result (the
  // lead's call): the first seed from 84101 up whose board has water within
  // 2 rings of Haven (fixed landing), 84102 (water 1 ring out, all 11
  // residents know it at the start). Measured twice on the water branch,
  // identical: LEAVE 1, WATER 62, EAT 18, VISIT 66, FORAGE 7, SEEK 19,
  // HUNT 10; maxTrust 66, entries 59, trustedOpen 2. The base 76a0f69ae8 on
  // 84102 gives WATER 71, EAT 23, VISIT 74, FORAGE 9, SEEK 21, HUNT 15 (all
  // within 25% but HUNT); 2 deaths more by day 30 on the branch (an ambush
  // on day 13 and a contest on day 17, not thirst: water came in from day 1).
  // Re-pinned again 2026-12-27 (agent/w12-water-fixes): the founders' own
  // water was noted as a visit today, game seen there included, so every
  // founder 'saw' prey on day 1 and a known-prey hunt duty fired for all
  // (test-combat-social-duty-dawn caught it). Founders now know their water
  // as origin ground. Same seed, same rule; measured on the fix: LEAVE 1,
  // WATER 59, EAT 20, VISIT 50, FORAGE 9, SEEK 19, HUNT 16 (the faulty
  // pin's 62, 18, 66, 7, 19, 10 above; the base's 71, 23, 74, 9, 21, 15).
  // Tolerance stays 25%; no assertion loosened.
  // Re-pinned 2026-12-27 (w6's feeding, on purpose: a villager eating past
  // full can deepen a gift). HUNT 16 -> 21 leaves the bar; every other kind
  // stays inside and keeps its number. Measured twice on the branch joined with
  // lead/next d85e52bc28, identical; that lead/next alone gives the old 16, and
  // the two differ in src only by feeding, so feeding is the cause.
  // It moves the course of a run, not its lean. On an earlier join the same
  // change took this seed's FORAGE from 7 to 3; here it goes 9 to 10. Nine
  // seeds then, 84101-84109, 30 days, lead/next ef55b03e75 against feeding:
  // FORAGE 45 and 35, HUNT 167 and 159, WATER 1291 and 1329, people left 91
  // and 89. Over 32 paired runs of 130 days the food Haven held did not move
  // (evidence/2026-12-26/fed-gifts). Tolerance stays 25%; nothing loosened.
  // Re-pinned 2026-12-27 (w5, traps that work on every land, joined with
  // lead/next 0a90c60774): HUNT 21 -> 14 and FORAGE 9 -> 4 leave the bar; the
  // rest stay and keep their numbers. Measured twice, identical. Traced by
  // switching parts off: with trapTakes giving the old eastern woodland list
  // the panel is inside the old pins (HUNT 21, FORAGE 11), and with the
  // neighbours' snare meat back in their stores too it is lead/next's exactly.
  // Mostly it is the shared draws moving when a neighbour's snare catches:
  // with that night on a stream of its own, old list against new gives HUNT
  // 21 and 18, FORAGE 6 and 5. Tolerance stays 25%; nothing loosened.
  // Re-pinned the same day (w5, traps close by nights): a neighbour's snare
  // draws nothing now, so the draws move once more: HUNT 14 -> 25, FORAGE
  // 4 -> 8; the rest stay in the bar. And the old animal list gives this very
  // panel, number for number, so what a trap can hold moved nothing by itself.
  // Re-pinned 2026-12-27 (w5, after the traps joined lead/next at c0cbc561d3):
  // HUNT 25 -> 17, the only kind outside the bar; nobody hunts less. The 25 was
  // one lucky order of the shared draws. lead/next WITHOUT the traps (b6ae6a6208)
  // also gives 17 on this seed, as the merged tree does. To see past the order,
  // the same seed was run 12 times on each tree with 0 to 11 draws burned after
  // setup: HUNT averages 16.3 without the traps (12 to 20), 17.0 on the traps
  // branch the 25 came from (12 to 25), and 16.2 on the merged tree (13 to 22).
  // So the pin now sits at the average, not at the top of the range. Tolerance
  // stays 25%; nothing loosened. One seed's count still moves by more than the
  // bar when any draw before it goes, so expect this again.
  // Re-pinned 2026-12-28 (field lane C18, everyone starts new, on purpose:
  // Steve "When the game starts, everyone is supposed to be new."): the
  // original body eats as a founder from day 1 and circles drawn at the start
  // carry no friendship. HUNT 17 -> 24 and SEEK 19 -> 27 leave the bar; WATER
  // 65, EAT 21, FORAGE 7, LEAVE 1 stay inside; maxTrust 76, entries 88,
  // trustedOpen 10. Parted on this same tree: the circles change alone gives
  // HUNT 19, SEEK 17, FORAGE 12; the founder's meal alone gives HUNT 16, SEEK
  // 25; agent/goal-field 3f43a1474c (before C18) gives HUNT 18, SEEK 17. Burning
  // 0 to 11 draws after setup moves nothing on either tree. Only the failing
  // kinds move; tolerance stays 25%; nothing loosened.
  // Re-pinned 2026-12-29 (world P1, on purpose: every village lives each
  // day, and a haven Haven has not met goes after held ground near it as a
  // met one does): EAT 20 -> 46, FORAGE 8 -> 11, HUNT 24 -> 17. Bisected to
  // the held-place try: with its old gate (met havens only) the panel reads
  // EAT 21, HUNT 17; with it, an unmet neighbour clears a second held place
  // in the 30 days (havenClears 1 -> 2), Haven takes one prize fewer (takes
  // 3 -> 2, its pantry 368k -> 318k) and its people go to eat more. Measured
  // twice, identical. Only the failing kinds move; tolerance stays 25%.
  // Re-pinned 2026-12-29 (world P2 foraging, on purpose: a neighbour's people
  // feed it by their own food trips, Haven's foodWorkPick and foodTripCatch,
  // so even on this WORKFOOD=0 panel the neighbours' stores sit near
  // targetDays, 110k-150k, where they sat at 17k-23k): EAT 46 -> 33, SEEK
  // 27 -> 20, HUNT 17 -> 23. Haven's own 30 days are otherwise alike (11
  // living on both, nobody fallen, no raids or demands, the same two held
  // places cleared, its pantry 65k vs 61k). Parted on this tree: the
  // neighbours' remembered ground (no foreign notePlace) changes nothing
  // (33); their trips taking no stock gives EAT 36 (the base, the same: 44);
  // holding their stores to the old 4 days a head gives EAT 21. The count
  // moves through 21-46 under each of these: trajectory, not a trust
  // writer. Measured twice, identical. Only the failing kinds move;
  // tolerance stays 25%.
  // Re-pinned 2026-12-29 (world R11, 0b5f8e7cfb, on purpose: a village
  // learns of Haven by sight, its people working within 2 tiles of Haven's
  // fire): EAT 33 -> 21, HUNT 23 -> 13. On this panel two neighbours now
  // know Haven by sight (village_1 on day 1, village_0 on day 7) where
  // before one had a rumor and one knew nothing; Haven's people's VISIT
  // errands go 64 -> 83 and EXPEDITION 9 -> 0, and their eat and hunt
  // errands give way. Haven's 30 days are otherwise alike (11 living on
  // both, no famine acts, its pantry 54k vs 65k). Measured twice,
  // identical. Only the failing kinds move; tolerance stays 25%.
  // Re-pinned 2026-12-29 (world (c) step 1, on purpose: water competes for
  // a neighbour's hands): EAT 21 -> 33, HUNT 13 -> 23. Some of village_0's
  // people now carry water instead of foraging, so none of its takes lands
  // within 2 of Haven and it does not see Haven on day 7 (village_1 still
  // does on day 1); the panel reads exactly as it did before R11 (VISIT 64,
  // EXPEDITION 9, Haven's pantry 65k, 11 living). Measured twice,
  // identical. Only the failing kinds move; tolerance stays 25%.
  // Re-pinned 2026-12-29 (world (c) step 3, on purpose: a neighbour keeps
  // its own upkeep): EAT 33 -> 47. By day 30 every neighbour has dug its
  // cistern to 160 L and built a yoke, so fewer of their hands carry water
  // and their stores stand at 110k-150k kcal where they stood at 82k-106k
  // with the wood alone; Haven's 10 living and its 57k-59k pantry are alike,
  // its people's HAVEN_CHORE errands go 77 -> 68 and their eating 36 -> 47.
  // Measured twice, identical. Only the failing kind moves; tolerance stays 25%.
  // Re-pinned 2026-12-30 (field lane, a neighbour's faces are its people, on
  // purpose: Steve "Rivals need to play the game like any other village."):
  // the faces are no longer invented names drawn on day 0, so the shared
  // draws move. HUNT 24 -> 16 and SEEK 27 -> 19 leave the bar. The old pin sat
  // at the top of its own range: d032bc454c (before the fix), run 12 times with
  // 0 to 11 draws burned after setup, averages HUNT 17.6 (12 to 24), SEEK 21.9
  // (18 to 27); the fix averages HUNT 17.2 (12 to 22), SEEK 19.3 (18 to 22);
  // WATER 72 vs 69, EAT 25 vs 26, FORAGE 7 vs 8, LEAVE 1 vs 1. Same
  // distribution, so the pin moves to the fix's averages, as on 2026-12-27.
  // The pin is a two-sided snapshot (withinTol: want x 0.75 to x 1.25), not a
  // floor: HUNT 17 passes 12.75 to 21.25, SEEK 19 passes 14.25 to 23.75. The
  // old faces rule's own draw-0 run (HUNT 24, SEEK 27) fails it on both, as
  // any single draw order at the top of the range would; its average passes.
  // Only the failing kinds move; tolerance stays 25%; nothing loosened.
  // Re-pinned 2026-12-30 (lead, merging the field lane's faces fix onto the
  // world lane's step 3, on purpose: a neighbour's faces and people are real
  // from day 0, genVillageRoster before ensureFaces). On the merged tree the
  // panel reads EAT 47 -> 27, FORAGE 11 -> 7; HUNT 21 and SEEK 20 stay inside
  // their bars. Measured twice, identical. Trajectory, not a trust writer:
  // every trust check above passes unchanged. Only the failing kinds move;
  // tolerance stays 25%; nothing loosened.
  // Re-pinned 2026-12-30 (world, foreign gifts and step 4, on purpose:
  // Steve 2026-12-30 "Of course other participants in this alien game show
  // have the same opportunities."): the neighbours' people now hold the
  // System's gifts and work their own gardens by Haven's rules, so their
  // trips and takes on the shared ground move. FORAGE 11 -> 15, HUNT
  // 23 -> 17. Bisected: with no foreign gift granted and no foreign garden
  // the panel still reads FORAGE 13, HUNT 21 (their deeds, sheets and
  // remembered returns alone move it), and none of src/js's other changed
  // files moves it alone; Haven's garden duty, its books and its telemetry
  // are as they were (test-foreign-gifts.js 8). Haven's 10 living are
  // alike. Measured twice, identical. Only the failing kinds move;
  // tolerance stays 25%.
  // Checked 2026-12-30 (lead, merging world's foreign gifts onto the faces
  // fix): the merged tree reads FORAGE 7, EAT 27, HUNT 21, SEEK 20, the same
  // as the faces merge, measured twice; inside every bar, so nothing moves.
  // Re-pinned 2027-01-01 (early stakes, on purpose: Steve "Your body drains
  // through the day as you walk and work"): the bearer's belly falls at the
  // turn of each day part, so the competent bot eats and works by a body
  // that is no longer full all day, and the 30-day seeded run moves: HUNT
  // 21 -> 17 (the only kind outside its bar; the pinned 23 was last met
  // before the world lane's foreign gifts). Bisected: with the drain
  // mutated off (mutants.json body-drain-off) the panel reads HUNT 21 and
  // passes; the one pot alone does not move it (HUNT 17 with the drain on
  // and the pot off). Measured twice, identical. Only the failing kind
  // moves; tolerance stays 25%.
  kinds: { LEAVE: 1, WATER: 59, EAT: 27, VISIT: 50, FORAGE: 7, SEEK: 20, HUNT: 17 },


};
const NON_AIMED = ['WATER', 'FORAGE', 'TRAPS', 'EAT', 'SEEK', 'LEAVE', 'HUNT', 'HAUL'];
const TOLERANCE = 0.25; // ±25% of baseline count; zero-baseline allows +2 absolute
// r136 bar shape: baseline counts under 4 allow ±1 absolute instead of
// ±25% (a count of 1 under ±25% admits only exactly 1 — any single-errand
// flip fails the test; see the header comment + r136 prereg).
function withinTol(got, want) {
  if (want === 0) return got <= 2;
  if (want < 4) return got >= want - 1 && got <= want + 1;
  const lo = want * (1 - TOLERANCE);
  const hi = want * (1 + TOLERANCE);
  return got >= lo && got <= hi;
}
// Old rule, kept for the bar-shape proof test: the r129 flip (2 vs 1)
// fails under ±25% and passes under the adopted rule.
function withinTolOld(got, want) {
  if (want === 0) return got <= 2;
  const lo = want * (1 - TOLERANCE);
  const hi = want * (1 + TOLERANCE);
  return got >= lo && got <= hi;
}
module.exports = { withinTol, withinTolOld, BASELINE, NON_AIMED };

// Main block runs only when executed directly; the bar-shape proof test
// requires this file for withinTol. (r136.)
if (require.main === module) { (async () => {
  const { Game } = await loadGame({ seed: 7, mode: 'herald', fullTelemetry: false });
  await setupGame(Game);

  ok('API: bumpPersonTrust', typeof Game.bumpPersonTrust === 'function');
  ok('API: personTrustOf', typeof Game.personTrustOf === 'function');
  ok('API: personTrustCensus', typeof Game.personTrustCensus === 'function');
  ok('bondAdd wrapped', !!(Game.bondAdd && Game.bondAdd._personTrustWrapped));

  const v = Game.state.village;
  const me = Game.villagerId;
  const npcs = (v.roster || []).filter(id => id !== me);
  ok('roster has 2+ NPCs', npcs.length >= 2, 'n=' + npcs.length);
  const a = npcs[0], b = npcs[1];

  // Unset reads as 0, not 10.
  ok('unset personTrustOf is 0', Game.personTrustOf(a, b) === 0, 'got=' + Game.personTrustOf(a, b));

  // Scholar trust is a different number — snapshot before bondAdd.
  v.trust = v.trust || {};
  const scholarBefore = Object.assign({}, v.trust);

  // Lived event: bondAdd (visit-shaped). Should move person maps both ways
  // and leave village.trust untouched.
  const bondOk = Game.bondAdd(a, b, 4, 'visit');
  ok('bondAdd accepts visit', !!bondOk);
  ok('A trusts B after visit', Game.personTrustOf(a, b) === 4, 'got=' + Game.personTrustOf(a, b));
  ok('B trusts A after visit', Game.personTrustOf(b, a) === 4, 'got=' + Game.personTrustOf(b, a));
  let scholarTouched = false;
  for (const k of Object.keys(v.trust || {})) {
    if ((scholarBefore[k] || 0) !== (v.trust[k] || 0) && (k === a || k === b)) {
      // bondAdd itself must not write scholar trust; allow unrelated churn
      if ((scholarBefore[k] === undefined && v.trust[k] !== undefined) ||
          (scholarBefore[k] !== undefined && scholarBefore[k] !== v.trust[k])) {
        // Only fail if a or b scholar slot changed from this call alone
        if (k === a || k === b) {
          const before = scholarBefore[k];
          const after = v.trust[k];
          if (before !== after) scholarTouched = true;
        }
      }
    }
  }
  // Stricter: a/b scholar slots identical to snapshot.
  ok('bondAdd does not write village.trust[a/b]',
    (scholarBefore[a] === v.trust[a] || (scholarBefore[a] === undefined && v.trust[a] === undefined)) &&
    (scholarBefore[b] === v.trust[b] || (scholarBefore[b] === undefined && v.trust[b] === undefined)),
    'a:' + scholarBefore[a] + '->' + v.trust[a] + ' b:' + scholarBefore[b] + '->' + v.trust[b]);
  void scholarTouched;

  // Bonds gate: closed at 0, open at 40.
  const pa = Game.getPerson(a);
  if (pa) pa.trust = {};
  ok('bonds gate closed at empty map', Game.vgoalGate(a, 'bonds') === 0, 'got=' + Game.vgoalGate(a, 'bonds'));
  Game.bumpPersonTrust(a, b, 40, 'test');
  ok('bonds gate opens at 40', Game.vgoalGate(a, 'bonds') === 1, 'got=' + Game.vgoalGate(a, 'bonds'));

  // Warmth window unchanged: bondDriveLive keys off bond.v, not person map.
  ok('bondDriveLive present', typeof Game.bondDriveLive === 'function');
  // Clear person trust; set warmth into the window.
  if (pa) pa.trust = {};
  const pb = Game.getPerson(b);
  if (pb) pb.trust = {};
  // Force a warmth of 20 via repeated bondAdd across days (daily cap 6).
  v.bonds = v.bonds || {};
  const key = Game.bondKey(a, b);
  v.bonds[key] = { v: 20, depth: 0, day: 0, dayGain: 0 };
  const drive = Game.bondDriveLive(a, b);
  ok('warmth window live at v=20 regardless of empty person map',
    !!(drive && drive.live === true && drive.warmth === 20),
    JSON.stringify(drive));
  ok('bonds gate still closed with empty person map', Game.vgoalGate(a, 'bonds') === 0);

  // --- Ordinary panel ---
  // Fresh process would be cleaner, but harness forbids two loads in one
  // process. Re-newGame via setup on a second load is impossible here; run
  // the panel in a child process instead.
  const { spawnSync } = require('child_process');
  const panel = spawnSync(process.execPath, [path.join(__dirname, 'person-trust-panel-20261108.js')], {
    cwd: REPO,
    encoding: 'utf8',
    // WORK FOOD (2026-12-17, design change on purpose): the prereg errand
    // baseline was recorded on the flat food day; with food from work,
    // villagers forage instead of hauling water by design. This claim
    // guards the trust writers, so the panel runs on the flat day it was
    // registered on (WORKFOOD=0).
    env: Object.assign({}, process.env, { WORKFOOD: '0' }),
    timeout: 120000,
  });
  if (panel.status !== 0) {
    ok('panel child exited 0', false, 'status=' + panel.status + ' err=' + (panel.stderr || '').slice(0, 200));
  } else {
    let row = null;
    try { row = JSON.parse((panel.stdout || '').trim().split('\n').filter(Boolean).pop()); }
    catch (e) { ok('panel JSON', false, String(e)); }
    if (row) {
      ok('panel maxTrust > 0', row.maxTrust > 0, 'maxTrust=' + row.maxTrust);
      ok('panel has map entries', row.entries > 0, 'entries=' + row.entries);
      ok('panel bonds gate opens for someone', row.trustedOpen > 0, 'trustedOpen=' + row.trustedOpen);
      let aimedOk = true;
      const drifts = [];
      for (const k of NON_AIMED) {
        const got = (row.kinds && row.kinds[k]) || 0;
        const want = BASELINE.kinds[k] || 0;
        if (!withinTol(got, want)) {
          aimedOk = false;
          drifts.push(k + ':' + got + ' vs ' + want);
        }
      }
      ok('non-aimed errands within ±25% of prereg baseline', aimedOk, drifts.join(', ') || 'ok');
      console.log('PANEL ' + JSON.stringify({
        maxTrust: row.maxTrust, entries: row.entries, trustedOpen: row.trustedOpen,
        kinds: row.kinds,
      }));
    }
  }

  console.log(fail ? ('FAIL ' + fail + ' / pass ' + pass) : ('PASS all ' + pass));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e && e.stack || e); process.exit(1); }); }
