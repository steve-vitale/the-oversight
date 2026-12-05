# sim-holderlaunch-b — PREREG (frozen before any judged sim)

**Arm:** sim-holderlaunch-b · **Loop B run:**
fleshout-loop-b-20261205T0130Z, axis winnability-chain ·
**Branch/worktree:** `sim-holderlaunch-b`
(`~/workspace/worktrees/sim-realarmor2-b`, reused merged Loop B tree,
coordinator-approved) · **Type:** paired 16-seed pilot (8-seed pilot
gate first, §1) of the holder-launch preference PAIRED with the
GEARACCESS deposit. Tracker blank #1 from sim-gearaccess-b NO-GO
(evidence/2026-12-04/sim-gearaccess-b.md + prereg, read first):
deposit-alone is CONCEPT-DEAD — 28 deposits, any-tier seeds 7→8
(bar +3), kills 5→1, and B-HOLDER-IDLE GREW 7 seeds/10 stranded →
8/13: tier>1 gear reaches villagers who never launch expeditions.
This arm does NOT retry deposit-alone and flips NO default.
**Base at freeze:** `2bf5bce29` (master). This prereg is committed
first, before instruments, lever, or any judged sim.

Canon: docs/CANON.md read first; docs/MONSTER-WAVES.md (wave law;
no loot section — loot law Steve 2026-10-05/06 in code comments,
monster tiers ≠ loot tiers 1–4, tier 4 earned at low rates, never
a quota; **no loot faucet proposed or touched**);
docs/MEASUREMENT.md §§9–12, 14–15. No canon doc covers launch-party
selection preference — the mechanism below is built from the
existing selection code, not invented canon.

## §0. Code root-cause read (before sims; verify, don't trust)

Why an equipped holder never launches, in code:

- **Companion pick (the launch party).** Two copies of
  `findCompanion` (villager-brain.js dawn feeder, win-plan.js
  departure path) build an eligible list from the roster filtered
  by: alive, not away, village trust ≥15, SAME NODE as haven
  (perceived/present), not engaged, not already on an expedition,
  and **range profile wanderer/explorer** (profile gate; waived
  only by PROFILEGATE4 for wave-4 plans, unset here). Ranking
  among eligibles is the shared `companionScore`
  (companion-score.js, context `'party'`): outdoor errand +4,
  bold/warm temper +2, relationship +1, social need +1 — **gear
  is not read at all**. A holder who is a homebody/forager profile
  is ineligible before ranking; a holder who is eligible ranks by
  errand/temper/trust, never by the alien weapon on their back.
- **Second/third companion** (`extraCompanionScan`, win-plan.js,
  VETREENGAGE/PARTYSIZE4 substrate): NO profile gate; tiers
  living wave-3+ killers → armed → rest, companionRank within
  tier. A holder is "armed" but ranks behind every killer and by
  companionScore within armed.
- **Lead.** The plan holder launches themself; plan seeding
  (winPlanHavenTick) is also profile-gated (wanderer/explorer +
  engaged knowledge), and the ordinary expedition chance roll
  (villager-agency.js) is profile-gated too. This arm does NOT
  touch lead seeding or the chance roll — documented scope limit;
  if companion preference cannot move the metric because holders
  must lead, that is the next blank, not a silent widening here.
- **Fight-time allies** (party-wiring.js villagerFightAllies):
  launch party first (SENSEEXPED), then trust-ordered earshot.
  Untouched — the launch party IS the fight party (PARTYSTART
  allyFromStart), so fixing launch selection fixes fight entry.
- **Perception.** Every candidate the preference can touch is
  already at the haven node, seen by the asker; equipped gear is
  worn openly in camp (armory/equipped gear is village-visible).
  The lever reads only the candidate's own equipped slots — no
  roster-wide search for a distant holder, no new perception
  surface. Eligibility gates (trust/sick/engaged/away/node/range
  at launch) all stay; the only gate relaxed is the profile gate,
  and only for a villager visibly carrying tier>1 (the village
  asks the blade-carrier to walk even if they usually stay home —
  they can still be refused by every other gate).

## §1. Design (frozen)

- **Band:** 113801–113816 (16 seeds × 150d death-aware —
  reachability, waves 4–5, MEASUREMENT §10; same horizon as
  gearaccess). **Freshness verified 2026-12-05 by this worker:**
  `git grep -w -E '11380[1-9]|11381[0-6]'` over tracked
  `evidence/**/*.md`, `scripts/*.js`, `docs/*.md` — no hits;
  same pattern over hidden_files convergence-tracker.md +
  sim-findings.md — no hits. (113201/113401/113601 bands checked
  first and rejected as named/spent.) No shift.
- **Policy:** competent verbatim (`scripts/policies/competent.js`).
- **Substrate env (BOTH legs, pinned):** `VETREENGAGE=1
  PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1
  BOWOPEN=1 PARTYSTART=1 TIERSTRIKE=1` (PARTYSTART/TIERSTRIKE are
  default-ON in code; pinned =1 both legs for corpus flags, as
  gearaccess). `REALARMOR` unset; guards/carriers unset as
  gearaccess (driver loud-stops).
- **Before leg:** `MODE=before`, `GEARACCESS` unset,
  `HOLDERLAUNCH` unset (current master defaults).
- **After leg:** `MODE=after`, same seeds/order/substrate +
  `GEARACCESS=1 HOLDERLAUNCH=1` (paired; deposit alone is
  concept-dead, holder preference alone has no supply path for
  scholar spares — the pair is the mechanism under test).
- **Pilot gate (§9):** Stage 1 = first 8 seeds (113801–113808)
  both legs, one process per leg. Continue to Stage 2 (remaining
  8 seeds, 113809–113816, both legs) ONLY if ALL hold on the
  pilot: (a) holder-launch fires ≥2 on pilot after leg (mechanism
  contact: a tier>1 holder actually launched in a party);
  (b) pilot any-tier seeds after ≥ before (no spread regression);
  (c) pilot B-HOLDER-IDLE stranded after ≤ before. Gate fail →
  killed-at-pilot, judged and evidenced on the 8, no confirm
  spend. Gate pass → full 16 judged against §3.
- **Lever (ONE mechanism, env-gated `HOLDERLAUNCH=1`, default
  OFF; off = no writes, no RNG, byte-identical):**
  1. `companionScore` (context `'party'` only; door/company
     contexts untouched): +12 if the candidate has an equipped
     tier>1 weapon (def.weapon && (tier||lootTier)>1, melee or
     ranged slot). +12 dominates the base formula max (+8), so a
     present holder is asked first. Pure read.
  2. Both `findCompanion` copies: the wanderer/explorer profile
     gate is waived for an equipped tier>1 holder when
     HOLDERLAUNCH=1. Every other eligibility gate unchanged.
     **Pre-sim correction (2026-12-05, before any judged sim):**
     code read during lever build found the waiver alone is dead
     for homebodies — `npcMaxDist` homebody = 0, and both
     `companionLaunchable` and `startExpedition` refuse maxD < 1.
     Lever therefore also floors a holder's `npcMaxDist` at 1
     (walk WITH a party; shared target from the leader; solo
     ranging still profile-gated elsewhere). Same env gate, off =
     profile range exactly. Bars unchanged.
  3. Voice + fire counter at the launch beat
     (`winPlanDepartLaunchBeat`, both departure paths): when a
     launched party (leader + launched companions) includes an
     equipped tier>1 holder, one spoken line names the holder and
     the weapon as volunteering/being asked (sense law — not a
     silent sort), `village.holderLaunchFires` increments, dedup
     per plan per day. Deterministic line rotation, no RNG draw.
- **Instruments:** copy-extend gearaccess instruments
  (`scripts/holderlaunch-field-driver-b.js`,
  `scripts/analyze-holderlaunch-b.js`,
  `scripts/build-holderlaunch-b-panels.js`,
  `scripts/test-holderlaunch-b.js`); gear recorders unchanged;
  additions: HOLDERLAUNCH flag pinning/presence, corpus fields
  `holderlaunchOn/Env/Present`, `holderLaunchFires`. Analyzer
  keeps gearaccess definitions (any-tier row/seeds, kills,
  B-HOLDER-IDLE, deaths) + kill-seed spread + all-deaths/100d;
  `--selftest` kept and extended.
- GO = lever pair lands env-gated OFF by default (default flip is
  a later confirm/Steve call). NO-GO/INSUFFICIENT = document;
  levers stay off; no re-scoring (§14).

## §2. Definitions (frozen, gearaccess-identical unless noted)

**Tier>1 weapon** = def.weapon && (def.tier || def.lootTier || 1)
> 1. **Holder** = living villager with a tier>1 weapon EQUIPPED
(melee/ranged). **Any-tier fought row** = expedition-origin
wave-4+ row, rounds ≥1, any gearTier multiplier >1;
**any-tier seeds** = distinct seeds with ≥1 such row. **Kills** =
wave-4+ expedition fought rows outcome vKill; **kill seeds** =
distinct seeds with ≥1 kill. **B-HOLDER-IDLE stranded** =
holders equipped tier>1 ≥14 snapshot-days, never lead/ally in any
expedition fight (any wave), seed launches ≥3 expedition fights
(gearaccess definition verbatim). **Holder-launch fires** =
`village.holderLaunchFires` summed over after leg (party launches
including a holder, voiced). **Deaths/100d, two definitions:**
(a) villager+person pooled (gearaccess G-DEATHS), (b) ALL deaths
in the deaths array (panel villageDeaths definition), both
per 100 simulated days pooled over the leg.

## §3. Bars (frozen BEFORE sims; judged on 16 if pilot gate passes)

Informed by gearaccess: deposit-alone netted any-tier +1 (7→8,
bar +3 missed), kills 5→1 on 3→1 kill-seeds (one-village-deep
churn), idle stranded 10→13. The pair must beat deposit-alone on
spread, hold kills with spread, and actually drain idle holders.

- **P-SPREAD:** any-tier seeds after ≥ before + 2.
- **P-KILLS:** wave-4+ expedition kills after ≥ before AND
  kill seeds after ≥ 2 (kill-spread term; a one-village kill
  pile does not pass).
- **P-IDLE:** B-HOLDER-IDLE stranded after ≤ before − 2 (the
  named blank must drain, against a before leg with no deposit
  feeding it — after leg's holder pool is larger by design).
- **G-DEATHS:** deaths/100d delta ≤ +2.0 under BOTH definitions
  (vp pooled and all-deaths).
- **G-LEAD:** lead deaths (vDie, fought expedition wave-4+)
  after ≤ before + 1.
- **G-COMMUNITY:** balanced panel (§15, holderlaunch panel
  builder + `balance-panel.js compare`, compare .md attached)
  communityLost observed 16/16 pairs, status ≠ regression_signal
  (≠ not_observed). No panel → PENDING-PANEL, never GO.
- **W0 validity:** 0 instrument errors both legs; tierstrike on
  all fought rows + files; partystart on all files;
  allyFromStart all fought rows; corpus flags match leg
  (GEARACCESS+HOLDERLAUNCH unset before, =1 after); gear
  recorders present both legs.
- **INSUFFICIENT:** holder-launch fires <3 OR gearaccess fires
  <3 across after leg (no mechanism contact) →
  INSUFFICIENT-DATA, not NO-GO.
- Verdict GO only if P-SPREAD + P-KILLS + P-IDLE + all guardrails
  + W0 pass. Kill taxonomy (§14a) + metric review (§14)
  mandatory either way.

## §4. Reporting (frozen)

Every leg: any-tier rows+seeds, tier strikes, kills by seed
(spread), holder-launch + gearaccess fires, B-HOLDER-IDLE
seeds/stranded/holders named, funnel (weapon grants by
source/destination), wall numbers (national/table/wins, wave-4/5
reach, median survival, villages lost), deaths by cause
(villager+person) + both deaths/100d definitions, village
assessment (who thrived/died why; sense-testing: read the launch
voice + transcripts — does the holder read like a person asked/
volunteering, or a silent sort with a caption?), telemetry vs
scale-wall baseline (reported as-is, baseline never rolled),
convergence line. Proof `scripts/test-holderlaunch-b.js`:
encounter-gear staged fixture (geared party, average gear at
encounter — never fresh un-geared solo): holder actually
selected/launches + voiced under HOLDERLAUNCH=1, off-mode inert
(old pick stands, no voice, no counter), byte-identical off-mode
score; green before judged sims and post-corpus. Analyzer
`--selftest` green. Evidence: this prereg +
`sim-holderlaunch-b.md` + `holderlaunch-b-*` corpora/analyses/
panel under evidence/2026-12-05/. No push/bump/live-verify/merge
by worker — coordinator merges --ff-only, "merged locally,
pending ship".
