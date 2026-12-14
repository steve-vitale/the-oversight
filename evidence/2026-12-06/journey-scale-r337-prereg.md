# Journey scale r337 — prereg (frozen before pilot)

Run `playtest-loop-a-20261206T0543Z`, Lane A leg 3 scale
(days 80–140: regional → national, hierarchy, table approach).
Base master `9e66f2074`. Worktree `journey-scale` (coordinator
owns lock/rotation/merge/release/heartbeat).

Canon read: docs/CANON.md manifest; docs/SCALE.md TRADE road
(≥3 seasoned trade links, tariff 1,000/route/week, 400 upkeep,
no mutual defense, help may be refused aloud); hierarchy.js
header rules (peer_binding_needs_courtship opinion 10+,
diplomacy_is_knowledge_gated, trade_has_no_swords,
polity_links_must_be_seasoned 30d + trust 40). No canon doc
covers a charter-road *voice*; the voice follows the
COURTVOICE/TRUSTVOICE precedent (truthful anchors, throttle,
env kill-switch) and invents no mechanics. Gating freeze: no
threshold/bar/price/gate changes anywhere in this run.

## Why (capstone census, today)

sim-capstone-a (16 door-substrate seeds): charter road dead in
ordinary play — 0 ready-days, 0 chartered links, 0 active trade
links on 16/16; national by lead shape 11/16 or not at all.
`proposeTrade` is player-button-only (app.js data-trade-propose);
the competent policy never calls it; no villager ever names the
road. Ranked lever (3) = charter road staging. This run stages
it in two halves and measures whether the road becomes real.

## Build (frozen design)

1. **CHARTERVOICE** (game, `src/js/hierarchy.js`, default ON,
   `CHARTERVOICE=0` exact old): daily tick inside
   `hierarchyDaily` (after `_courtWaitingVoice`, before
   `_checkGlobal`). A named living in-village speaker
   (`_availableRepresentative`, fallback `representative()` if
   living non-scholar) names the charter road when ALL hold:
   `scaleRank()` regional+ (cheapest honest read; ladder stage
   not computed), active Haven trade bonds < 3, capstone not
   delivered (`ladderCapstoneDelivered()`), game not over/won/
   villageLost, scholar not exiled/joined, no `pendingCounter`
   (table occupied), and ≥1 known peer (`knowsVillage` via
   player knower) with opinion ≥ 10 and no active link of any
   kind with Haven (`linkWith` null). Best peer = highest
   opinion, tie by id. Line is truthful: peer name, current
   bond count "X of three", three seasoned routes seal a
   charter, tariff 1,000 kcal/week, no mutual defense in plain
   words; every variant carries the strict marker "charter
   road". 5 hash-picked variants (hash of peer|day|count; no
   RNG draws, no opinion/trust/state writes beyond throttle
   marks `state._charterVoice`). Throttle: ≥14 days per peer,
   ≥7 days village-wide. Pure line builder
   `_charterVoiceLine(speaker, peerName, bonds, day, peerId)`
   for proof.
2. **TRADEPEER** (sim policy, `scripts/policies/competent.js`,
   opt-in `TRADEPEER=1`, default exact old = zero reads/no ctx
   writes): dawn verb after counter/court answers + retend,
   before take-seat. Same eligibility as the voice (regional+,
   bonds < 3, capstone undelivered, not over/exiled/joined, no
   pendingCounter, known peer opinion ≥ 10, no active link).
   Calls `Game.proposeTrade(bestPeer)`; ≥7 days between
   proposals; never re-asks a peer who declined or whose
   counter was walked within 28 days (ctx memory + engine
   `courtshipDeclined` stamp); best peer = highest opinion.
   **Visible threshold reasoning:** opinion is shown to the
   player and 10 is the game's own courtship prerequisite —
   the designed ask point. The policy never reads the hidden
   judge score; reading its inputs as a designer, the peer
   score's visible terms (equals-at-table, representative
   standing, opinion) put an opinion-10 ask in counter/accept
   territory, not decline territory, and a counter is the
   played negotiation, not a failure. Asking higher would
   only shrink an already scarce eligible pool.
   **Counters:** existing COUNTER_ANSWER machinery covers peer
   counters (`answerCounter` handles kind trade: sweeten
   1,500 kcal → tariff 1,000 terms, or walk when pantry
   < 12,000). Frozen: TRADEPEER does not answer counters
   itself; substrate pins COUNTER_ANSWER=1 both arms; a walked
   counter counts as a decline for the 28-day cooldown.
   Exports: `tradePeerOn`, `tradePeerVerb`,
   `tradePeerEligible`, `TRADEPEER_*` constants.

## Instruments

Fresh band **175101–175108**, probe 175109 reserved, not run.
Freshness: targeted grep over evidence 2026-12-04/05/06 *.md,
evidence filenames, lever-claims — only hit is the
coordinator's own claim for this run (full-tree rg/git-grep
timed out under load with no hits printed; disclosed).
Taken bands avoided: 173101 w5seek, 174101 capstone,
176101 secondlink-b, 177101 showendvoice.

Driver `scripts/journey-scale-r337-driver.js` cloned from
capstone-driver-20261206 (door substrate DOORCHOICE=1
DOORPERSON=1, DOORVOICE/DOORREACT default ON, WAITFULL/
CAPFIRST OFF sit-first, COUNTER_ANSWER=1, COURT_ANSWER=1
host), DAYS=140 death-aware, paired arms ARM=off|on
(TRADEPEER unset vs =1; CHARTERVOICE default ON both arms —
the paired variable is the policy verb, the voice is shipped
game). Per-seed JSON under
`evidence/2026-12-06/perseed-journey-scale-r337-{off,on}/`,
refuse overwrite. Daily census adds: known peers, max
opinion, eligible peers (id/name/opinion), trade bonds,
chartered bonds, charter-ready, national shape, pending
counter kind. Record-only wraps incl. `proposeTrade` +
outcomes; strict charter-voice lines captured at say-time
with a truth snapshot (bonds, eligible peer names) for
analyzer cross-check. Analyzer
`scripts/journey-scale-r337-analyze.js` paired verdict.
Proof `scripts/test-journey-scale-r337.js` staged fixtures +
broken controls, run pre- and post-panel.

Deviation disclosed: no SITVERB pin (r332 pinned SITVERB=0;
door substrate is the current competent player). Never score
against r332's pinned zeros.

## Frozen bars (§14 metric binding)

- **GATE:** pilot 175101–175104 paired first; extend to full
  8 paired only if pilot instrument errors 0, residual
  (unclassifiable seeds) 0, census rows present every seed.
- **PRIMARY (trade-link formation):** GO iff ON ≥3/8 seeds
  form ≥1 active trade bond at any census day AND ON
  seeds-with-bond > OFF seeds-with-bond AND ≥1/8 ON seeds
  reach 3 bonds OR ≥1 charter-ready census day OR national
  shape trade. Anything less = NO-GO (report which clause
  missed; no re-scoring).
- **VOICE:** GO iff strict charter-voice lines fire on ≥50%
  of eligible seeds (pooled 16; eligible seed = ≥1 census day
  regional+, bonds <3, ≥1 eligible peer, capstone
  undelivered) AND 0 untruthful lines (analyzer: named peer
  in say-time eligible snapshot, stated bond count = snapshot
  bonds, tariff/no-defense clause present).
- **GUARDRAIL:** wins ON ≥ wins OFF − 2 AND national-ever
  ON ≥ national-ever OFF − 2 (of 8). Breach = NO-GO overall
  regardless of primary.
- **PEOPLE:** read full transcripts (says) from panel seeds;
  charter lines in context (speaker wants something,
  sensical, no fabricated history), double-goodbye watch,
  senseless dialogue quoted in run note.
- **§15 panel:** paired off/on same-seed census is the
  comparison (voice default-ON + opt-in verb; balance-panel.js
  measures fight balance, not link formation — disclosed,
  paired census suffices).
- **Telemetry:** attempt telemetry-check vs scale baseline;
  recorder-refusal is known — report LOUD lines with verdict,
  do not roll baseline on refusal.

Metric review required in run note. [needs-eyes] on the build
commit (voice is player-facing).
