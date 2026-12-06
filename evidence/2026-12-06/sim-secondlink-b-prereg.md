# sim-secondlink-b — prereg (second-link supply/perception diag)

Run `fleshoutb-20261206T0530Z`, Loop B arm sim-secondlink-b, axis
winnability-chain (0430Z next blank 1). Branch/worktree
`sim-secondlink-b`, base HEAD `9e66f2074`. **Scripts-only, zero
`src/js` changes**; touch NO `hierarchy.js`, `table.js`,
`competent.js`, plan/hunt files (Loop A 0515Z live on
w5seek/capstone, band 173101–173116). Canon read first
(`docs/CANON.md`), then `docs/MEASUREMENT.md` §§9–12,14–15,
`docs/SCALE.md` (polity = ≥3 seasoned relationships; one rung per
season), substrate `evidence/2026-12-06/sim-standscale-b.md`.
No canon doc covers second-link supply; SCALE.md + hierarchy.js /
bond-initiation.js headers cover the verbs. This arm invents no
canon and tunes no standing/ladder/scale threshold.

## 1. Substrate finding + question

standscale-b (pooled 16, risk-aware, residual 0, identity 16/16):
max active links = 1 on 16/16 (single Haven-primary link, first
formed d21–50), polity ever 0, pendingNational ever 0, diplomacy
standing 0 ever, national 0/16 — while ladder stage 3 on 16/16.
Conversion stops at link formation. Question: **after the first
link forms, why does no second link form?** Are second-link
proposals ever issued (by whom — villager bond-initiation raise,
scholar/policy direct propose, court), answered / declined /
countered, are candidate villages perceived/known
(`knowsVillage` / per-villager lore), does any gate refuse
(already-linked, pending-counter block, opinion shut-door /
peer opinion<10 prerequisite, knowledge gate)?

Channels in code at prereg time (read-only audit):
- Villager raise: `npcLinkRaiseTick` (daily, hash lottery p=0.5,
  ≤1 staging/day) → `bondLinkRaiseCand` gates per (villager,
  village): alive non-scholar, trust ≥20, `vgoalWeights`
  build_standing ≥1, villager's own lore entry for the village,
  no pending raise for that villager, 14d re-raise cooldown,
  not already linked to that village, village exists →
  scorer vs HOLD → `stageLinkRaise` (same gates + undelivered
  talkRequest blocks) → pending raise (expires >2d) → bearer
  accepts in conversation (`acceptLinkRaise`: tells scholar the
  lore, then PLAYER `proposeLink` — proposeLink is player-only,
  Steve 2026-10-26) or declines (`declineLinkRaise`).
- Scholar/policy direct: `proposeLink` (primary/subordinate),
  `proposeCovenant` / `proposeTrade` (peer). Gates in order:
  village exists + `knowsVillage` (scholar lore / generated /
  delivered rumor), not already linked, no `pendingCounter`
  (never expires; blocks every new propose), peer-only opinion
  ≥10 prerequisite, opinion ≤−20 shut door; then judged
  ≥55 accept / 35–54 counter (`pendingCounter`, answered via
  `answerCounter` accept/sweeten/walk) / <35 decline (−5).
  Risk-aware policy = competent base: NO direct propose verb;
  it answers pending counters daily (COUNTER_ANSWER default ON,
  sweeten if pantry ≥12,000 else walk) and answers court beats;
  link proposals reach it only via conversation raise-accept.
  RAISER_SEAT (talk prioritization for raisers) default OFF.
- Court: `pendingNational` requires a qualifying polity first,
  so it cannot supply the second link; censused as a channel
  count anyway (expected 0).

## 2. Instrument (frozen shape)

- **Driver:** clone `scripts/standscale-field-driver-b.js` →
  `scripts/secondlink-field-driver-b.js` (fixed live lineage,
  per-seed `rowSeq` reset inherited). Changes vs clone source,
  exhaustive: arm `secondlink-b`, mode labels, file prefix, sole
  variable `SECONDLINK_CENSUS` (before `=0`, after `=1`; all
  substrate/blocked-fallthrough envs identical to standscale),
  output `censusEnv` + `secondlinkDaily` + `secondlinkEvents`
  (after leg only; before leg carries both as `null`), the
  snapshot + event-wrapper functions below, and their exports.
  Everything else byte-preserved from the clone.
- **Neutrality design:** snapshot computation AND event wrappers
  run **identically on both legs**; the sole variable is output
  retention. (Some reads — `villageLoreOf` via `knowsVillage` /
  `vgoalWeights` — lazily create empty lore objects; running them
  both legs keeps legs identical. Wrappers are this-preserving
  passthroughs: pre-state read, call original, record return
  class; no RNG, no game-state writes.) Identity incl seq is a
  frozen bar; proof test checks snapshot RNG/state neutrality.
- **Event wrappers** (both legs, recorded after only):
  `proposeLink`, `proposeCovenant`, `proposeTrade`,
  `answerCounter`, `acceptLinkRaise`, `declineLinkRaise`,
  `stageLinkRaise`, `npcLinkRaiseTick`. Each event: day, channel,
  target village id/name, opts (asSubordinate/tribute/kind/how),
  pre-state {activeLinks, alreadyLinked, scholarKnows, opinion,
  pendingCounter target/kind or null}, return class
  (formed-link / counter / declined-or-refused / object / null /
  threw) + post activeLinks. Raise events carry raiser vid +
  villageId. `npcLinkRaiseTick` events carry pre/post pending
  raise sets so staged/expired between daily snapshots are seen.
- **Daily snapshot** `secondlinkSnapshot(Game)` (existing
  end-of-day block + final): day; active links list
  {kind, primary, subordinate, a, b, day, trust, status} +
  broken count; pendingCounter {targetId, kind, day} or null;
  pendingNational shape or null; scaleRank; standing gated/raw
  (pin replica); pending raises list {vid, villageId, day};
  linkRaiseState outcomes tally; candidate supply per
  otherVillage {id, name, scholarKnows, villagerKnowers (living
  non-scholar lore count), linkedActive, opinion, generated,
  rumored, courtshipDeclinedDay}; supply aggregates
  {villages, scholarKnownUnlinked, villagerKnownUnlinked,
  peerEligible (scholarKnown+unlinked+opinion≥10),
  shutDoor (opinion≤−20)}; raiser-gate decomposition over
  (living non-scholar villager × lore village) pairs:
  {lorePairs, unlinkedPairs, trustOk, driveOk, pendingFree,
  cooldownClear, talkFree, eligiblePairs (all gates, =
  bondLinkRaiseCand non-null replica), eligibleVillagers,
  eligibleVillages}; living roster count; won/over/lost.
  Gate replica cross-checked vs real `bondLinkRaiseCand` in proof.
- **Analyzer** `scripts/analyze-secondlink-b.js` (+`--selftest`):
  per-seed summary, frozen taxonomy (§4), channel census
  (pre-first vs post-first), candidate-supply peaks post-first,
  identity, guardrails, wall, validity.
- **Panel builder** `scripts/build-secondlink-b-panels.js`
  cloned from standscale pattern (before=census-off,
  after=census-on, paired seeds).
- **Proof** `scripts/test-secondlink-b.js`: synthetic taxonomy
  (every class + broken controls: missing census → residual,
  pre-first-only proposals ≠ post-first, counter-unanswered ≠
  declined), staged encounter-gear fixture (geared scholar +
  party, Steve 2026-11-13; real load via sim-harness, seeded,
  never stub `Game.save`): snapshot purity (RNG stream + state
  JSON modulo empty-lore-object creation), gate replica ==
  `bondLinkRaiseCand` on staged pairs, and **proof of effect**:
  staged second proposal actually fires through the wrappers
  (known unlinked candidate + raise staged → accept →
  proposeLink event recorded with return class; direct
  proposeLink to unknown village recorded gate-refused;
  perceived-candidate snapshot counts the staged candidate),
  broken control (wrapper absent → no event recorded).
  Analyzer `--selftest` synthetic corpora.

## 3. Design + sizing + substrate

- **Pilot: 8 paired seeds 176101–176108.** Frozen staging:
  pilot judged on instrument bars only (identity, residual,
  validity, census coverage, event capture sanity). Any pilot
  identity/residual/validity failure ⇒ STOP, fix instrument, no
  confirm spend (§9). Pilot instrument bars pass ⇒ confirm
  fresh 8 paired 176109–176116; judged pooled 16.
- **Freshness:** band 176101–176116 verified by this worker:
  `rg -w '17610[1-9]|17611[0-6]'` over evidence `*.md` + docs +
  scripts (max-depth 3) → **0 hits** (exit 1); no perseed
  filenames carrying 1761xx. Live claims: Loop A 173101–173116
  (w5seek), playtest 175101–175108, sibling 177101–177116 —
  none is this band. (Full-evidence rg incl perseed JSON timed
  out; md + filename check is the standscale precedent.)
- Legs paired identical seeds, **risk-aware** policy (match
  standscale substrate), **120d death-aware win-truncated**
  (standscale horizon; contains first-link d21–50 + lesser-seat
  d90–98 window; §10).
- Substrate pins identical both legs, exactly standscale §3:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1
  GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`, `FLEESTAY=narrow`,
  default-ON unset list as standscale driver guards.
  **Sole variable: `SECONDLINK_CENSUS=0` before vs `=1` after.**
- Pool sizing (§14b): standscale first link formed 16/16,
  second 0/16 — target pool (first formed, second never)
  ≈16/16. Bars are completeness-form, not effect-size.
  Contact check: raise/propose channels exist and fired for the
  first link on the substrate band; verb existence verified in
  §1 audit; horizon contains the post-first window (≥40d/seed).

## 4. Primary definition + frozen taxonomy

**Primary metric: classification completeness + binding-conjunct
distribution** — every pooled seed in exactly one terminal class
for the post-first-link window, residual 0. Co-primary:
**identity** (census-on vs census-off byte-identical incl seq
after removing only `mode`/`leg`/`censusEnv`/`secondlinkDaily`/
`secondlinkEvents`). Guardrails zero-delta expected. Wall
reported pooled (national/table-where-observed/wins, wave-4/5,
median, lost, max standing, links). Sense-read: raise/proposal
dialogue quoted verbatim, judged robotic/repeated.

Definitions: firstLinkDay = first day any active link exists
(daily census or formed event, earliest). Post-first = events /
snapshots with day > firstLinkDay, plus same-day events after
the first formation event in event order. Second-link-formed =
max active links ≥2 ever OR a formation event whose pre-state
activeLinks ≥1. Perceived candidate (post-first) = any snapshot
with scholarKnownUnlinked ≥1 OR villagerKnownUnlinked ≥1.
Judged proposal = propose* event to an unlinked-at-call target
that passed knowledge/already-linked/pending-counter/peer-
opinion gates (return formed/counter, or decline/shut-door —
distinguished by pre-state opinion ≤−20 = shut-door decline,
counted judged). Gate-refused = propose* event failing a
pre-judgment gate (unknown / already-linked / pending-counter
block / peer opinion<10), by pre-state replica.

Terminal class (mutually exclusive, furthest stage reached):
1. `no-first-link` — active links never ≥1.
2. `second-link-formed` — as defined above.
3. `proposed-counter-unanswered` — post-first counter staged
   for a second candidate and still pending at run end (or
   staged and never answered before end).
4. `proposed-declined` — ≥1 post-first judged proposal, all
   declined / shut-door / counter answered walk-or-failed,
   no second link.
5. `gate-refused` — ≥1 post-first propose attempt, every one
   gate-refused, no judged proposal.
6. `raise-staged-unanswered` — ≥1 post-first villager raise
   staged for an unlinked candidate, never accepted into a
   propose attempt (expired / bearer-refused / pending at end).
7. `candidates-never-proposed` — perceived candidate supply
   post-first, no raise staged, no propose attempt.
8. `no-candidates-perceived` — first link formed, perceived
   candidate supply post-first always 0.
9. `residual-other` — anything else incl missing/empty census.
   **Residual must be 0.**

Secondary per seed: channel counts pre/post-first (raises
staged/accepted/refused/expired, proposeLink/covenant/trade
attempts by outcome, counter staged/answered by how, court
beats), candidate-supply peaks + eligible-pair peaks/days
post-first, gate-decomposition medians post-first, first/second
link days, max active links, won/lost. Binding conjunct = modal
terminal class; mechanism read from channel + supply counts.

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Judged pooled 16 (pilot instrument gate per §3):

- **INSUFFICIENT:** seeds with first link formed <4 ⇒
  INSUFFICIENT-DATA, never GO.
- **COMPLETENESS (primary):** 16/16 classified,
  residual-other == 0, identity of class counts exact
  (sum == 16).
- **IDENTITY:** 16/16 byte-identical incl seq after removing
  only the §4 fields. Any other diff = NO-GO + investigation.
- **COVERAGE:** census rows ≥ days−2 per after seed, 0 census
  errors; event capture present (array, may be empty only if
  no channel fired — cross-checked vs link formation: a seed
  with a formed link must carry ≥1 formation-path event or a
  named explanation).
- **GUARDRAILS:** wins/national/wave-5 after ≥ before −1;
  median ≥ before −5d; lost ≤ before +1 (zero-delta expected).
- **SENSE:** raise/proposal dialogue quoted verbatim; coherent,
  no refusal spam (max refusal ≤2/seed-day either leg).
- **Validity:** exact seed sets, arm `secondlink-b`, policy
  `risk-aware`, `censusEnv` `'0'`/`'1'`, capture completeness
  (sysSays == sysSayCalls), substrate labels exact, 0
  instrument errors, `allFights` every file. Failure = INVALID.
- **PANEL:** balanced panel (§15) attached
  (`secondlink-b-panel.md`), zero-delta expected on observed
  metrics; status is evidence, never judge. Telemetry vs
  scale-wall baseline attempted — recorder-refusal reported
  verbatim if so, baseline not re-seeded.
- **GO** = not insufficient + completeness + identity +
  coverage + guardrails + sense + validity. GO means the
  classification is trustworthy and the binding conjunct is
  named with counts — diagnostic verdict, not a balance claim.
  Next lever (perception-first build shape; NPC raises idea,
  player proposes) goes to findings. No threshold tuning.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-secondlink-b.js` per §2 (synthetic taxonomy +
broken controls + staged encounter-gear purity/replica/
proof-of-effect fixture). Analyzer `--selftest`. Inherited
proof re-run: standscale (driver lineage) count reported.
No concurrent jest; `--cacheDirectory=/tmp/jest-cache-sim-secondlink-b`
if needed.

## 7. Metric review placeholder

Filled in evidence: did completeness + terminal distribution
measure the second-link blank Steve cares about (why villages
never reach a polity), or only prove the classifier? Which
channel/supply counts carried the information? Residuals named
with counts. Convergence: converging | converged | parked |
killed-at-pilot, reported in evidence.

## 8. Amendment — pilot instrument repair (2026-12-06, before confirm)

Pilot 176101–176108 ran paired: identity 8/8, residual 0,
distribution raise-staged-unanswered 7 / no-first-link 1 — but
validity FAILED: formed links carried no formation event, and
coverage failed on 176103 (96 rows vs 99 days). Cause found in
code: the first link on this surface forms via the ladder
stage-3 reward (`_ladderRewardLink` → `_formLink`,
metaProgression.js), never via `proposeLink`; and policy-daily
snapshots miss contest days. Repair (bars/taxonomy/seeds
unchanged, channels expanded): wrappers added for `_formLink`,
`_formPeerLink`, `_ladderRewardLink`, `ladderGrantStageReward`;
daily census row moved to the `npcLinkRaiseTick` wrapper (fires
every simulated day) + final row; pending-raise line captured
for sense-read; analyzer formation = formLink/formPeerLink/
propose formed, with same-day same-target formation-cluster
outer events counted pre-first. Pilot corpora discarded and
re-run on the same pilot seeds with the repaired instrument
(§9: fix instrument, no confirm spend on a broken classifier).
