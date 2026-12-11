# sim-linktalk-b — prereg (COMPETENT_TALK+RAISER_SEAT raise-conversion arm)

Run `fleshout-loop-b-20261211T1930Z`, Loop B arm sim-linktalk-b, axis
winnability-chain (0530Z blank 1). Branch/worktree `sim-linktalk-b`,
base HEAD `60f7b555e`. **Policy/instrument-side only, zero `src/js`
changes expected**; touch NO win-plan/table files (Loop A live on
scale-onramp), NO `scripts/policies/*` edits (flags already exist in
live competent.js), NO hierarchy/table edits. Canon read first
(`docs/CANON.md`), then `docs/CONVERSATIONS.md`, `docs/SCALE.md`
(polity = ≥3 seasoned relationships), `docs/MEASUREMENT.md`
§§9–12,14–15, substrate `evidence/2026-12-06/sim-secondlink-b.md`
+ its prereg. No canon doc covers raise-answer conversion rates;
CONVERSATIONS + SCALE + bond-initiation headers cover the verbs.
This arm invents no canon and tunes no threshold. A genuine game
defect, if found, is documented, not bundled as a fix.

## 1. Substrate finding + question

secondlink-b (pooled 16 paired, risk-aware, residual 0, identity
16/16): first link 14/16, every one via the ladder stage-3 reward
(`_ladderRewardLink` → `_formLink`), never propose/raise-accept.
Post-first villagers staged 137 link raises across 14/14 seeds —
0 accepted, 0 refused, 133 expired; direct propose attempts 0;
max active links 1; national 0/16. Binding conjunct = answer
channel: a raise can only be accepted inside a held conversation
(`bondChoices` offers `link:accept`/`link:decline` only when the
ask was spoken this sitting, `c.linkRaiseSpoken`), and the
risk-aware surface held none (`COMPETENT_TALK` unset → `deepTalk`
off; `talkRound` opens and walks out with zero turns;
`RAISER_SEAT` off).

Question: **does switching the held-conversation surface on
(`COMPETENT_TALK=1` + `RAISER_SEAT=1`) convert staged raises into
a second link?** If still 0, classify why per seed: raiser never
seated / seated but ask never spoken-or-offered / offered but
never picked / accepted but proposal declined-countered-gated /
no first link / no candidates. That classification is the
deliverable and points at game-side raise surfacing.

Channel audit at prereg time (read-only):
- `risk-aware.js` wraps live `competent.js`
  (`COMPETENT_PIN` unset → `./competent`), so both flags work on
  the exact predecessor substrate/policy — no substrate change
  is needed. Control = identical risk-aware policy, flags unset
  (exact predecessor conditions); treatment = flags `=1`. The
  paired contrast is the judge.
- `deepTalk` (COMPETENT_TALK=1): up to 2 held sittings/day, ≤5
  turns each (`holdConversation`: `talkTo` → `convoTurn` picks →
  `endConvo('left')`). Choice picker `pickTalkChoice`: `ans:*`
  first, then `teach`, `gq*`, `ask`, else first live choice —
  `link:accept` is prepended by `bondChoices` when offered, so
  it is reachable but can be outranked for several turns.
- `RAISER_SEAT=1`: +35 talkScore for a villager with a pending,
  answerable (shared-language) link raise — above stranger/
  least-talked spread, below grief (+50) and unresolved want
  (+100). Prioritizes talking; never decides the link.
- `acceptLinkRaise` tells the scholar the raiser's lore, then
  calls player-only `proposeLink` (Steve 2026-10-26: NPC raises,
  player proposes). Judged ≥55 accept / 35–54 counter
  (`pendingCounter`, answered daily by policy, COUNTER_ANSWER
  default ON both legs) / <35 decline. Raise expiry >2d.
- raiserseat-a history (competent.js header): seating alone
  NO-GO'd 2026-11-10 when the counter wall blocked conversion;
  counter-answer is now default ON, which is what makes this
  re-test on current master a new question, not a re-run.

## 2. Instrument (frozen shape)

- **Driver:** clone `scripts/secondlink-field-driver-b.js` →
  `scripts/linktalk-field-driver-b.js`. Changes vs clone source,
  exhaustive: arm `linktalk-b`, mode labels, file prefix
  `linktalk-b-s<seed>-field.json`, output dir under
  `evidence/2026-12-11/`, census retention ON **both** legs
  (`SECONDLINK_CENSUS=1` both — the census is no longer the
  variable; both legs must be classifiable), sole variable =
  `COMPETENT_TALK`+`RAISER_SEAT` (before/control: both UNSET;
  after/treatment: both `=1`; guards refuse any other
  combination), output `talkEnv`/`raiserEnv` + `talkSummary`
  (ctx `deepConvos`/`deepTurns`/`talked`/`convoActionRefused`),
  and three added passthrough recorders below. Everything else
  byte-preserved from the clone (substrate pins, capture ON,
  wrappers, snapshot).
- **Added recorders** (both legs, identical, this-preserving
  passthroughs, no RNG, no state writes beyond the original
  call; recorded into `secondlinkEvents`):
  `talkOpen` (wrap `talkTo`: vid, pending-raise village at open
  or null, activeLinks pre), `convoTurn` (wrap: vid, choiceId,
  pending-raise village pre, `linkRaiseSpoken` pre),
  `convoOffer` (wrap `convoChoices`: recorded ONLY when a link
  raise is pending for that vid or `link:*` ids are offered;
  choice ids offered). These classify the seating→spoken→
  offered→picked funnel. Predecessor events/snapshot unchanged.
- **Analyzer** `scripts/analyze-linktalk-b.js` (+`--selftest`):
  summarizes BOTH legs with the secondlink summarize lineage
  (first/second link, channel census pre/post-first, supply
  peaks) plus talk funnel counts post-first (sittings,
  sittings-with-pending-raise, held turns, offers with
  `link:accept`, `link:accept`/`link:decline` turns), frozen
  conversion taxonomy (§4), wall both legs, guardrails,
  validity. No identity bar (legs intentionally differ); the
  paired contrast + validity labels are the judge.
- **Panel builder** `scripts/build-linktalk-b-panels.js` cloned
  from secondlink pattern (before=control, after=treatment,
  paired seeds; pseudo-policy `linktalk-b`).
- **Proof** `scripts/test-linktalk-b.js`: synthetic taxonomy
  (every conversion class + broken controls: missing census →
  residual; offered-not-picked ≠ never-seated; accepted-declined
  ≠ second-formed), staged encounter-gear fixture (geared
  scholar + party, Steve 2026-11-13; real load via sim-harness,
  seeded, never stub `Game.save`): snapshot purity (RNG 0 draws
  + state unchanged modulo empty lore), **proof of effect**:
  staged raise + held conversation through the real verbs with
  wrappers installed — `talkOpen` records the pending raise,
  `convoOffer` records `link:accept` offered once spoken,
  `convoTurn link:accept` fires `acceptLinkRaise` →
  `proposeLink` event with first link in pre-state (second link
  forms or counter/decline recorded honestly); broken control
  (wrappers absent → no funnel events). Flag-gate checks:
  `talkOn()`/`raiserSeatOn()` read env exactly. Analyzer
  `--selftest` synthetic corpora.

## 3. Design + sizing + substrate

- **Pilot: 8 paired seeds 183101–183108** (control + treatment,
  identical seeds). **Confirm extension: 183109–183116 only if
  the pilot extension rule (§5) is met**; judged pooled 16 when
  run, else judged on pilot 8 as killed-at-pilot / NO-GO.
- **Freshness:** band 183101–183116 re-verified by this worker
  before sims: whole-token `rg -w '18310[1-9]|18311[0-6]'` over
  `evidence --glob '*.md'` + `scripts` + `docs` → **0 hits**.
  (Claim-time check was scripts/Dec evidence; this re-check is
  wider. No perseed filename check needed — no hits at all.)
- Legs paired identical seeds, **risk-aware** policy (exact
  predecessor substrate), **120d death-aware win-truncated**
  (predecessor horizon; contains first-link d21–54 + lesser-seat
  window; §10).
- Substrate pins identical both legs, exactly secondlink §3:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1
  GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`, `FLEESTAY=narrow`,
  `SECONDLINK_CENSUS=1` both legs, default-ON unset list as
  driver guards. **Sole variable: `COMPETENT_TALK` +
  `RAISER_SEAT` unset (control) vs `=1` (treatment).**
- Pool sizing (§14b): predecessor first link 14/16, post-first
  raises staged on 14/14 first-formed seeds — addressable pool
  ≈7/8 pilot seeds. Contact: raise channel fires on substrate;
  verb existence verified §1; horizon contains ≥40d post-first
  window per predecessor. Bar (§5) is sized inside the pool.

## 4. Primary definition + frozen taxonomy

**Primary metric: second-link formation rate in treatment**
(seeds reaching ≥2 active links ever / seeds with first link
formed), with the paired control rate reported alongside.
Co-primary counts: raise staged/accepted/refused/expired
post-first both legs; talk funnel post-first (treatment).
Wall both legs: national / table-where-observed (sitting not
observed by this instrument — wins reported, table named
unobserved) / wins / wave-4 / wave-5 / median survival / lost /
max standing / max active links. Sense-read: raise + accept
dialogue quoted verbatim, judged robotic/repeated; held-
conversation turns sampled from events/sysSays.

Definitions inherit secondlink §4 (firstLinkDay, post-first in
event order, second-link-formed, judged/gate-refused). Talk
funnel post-first (treatment): sittings = `talkOpen` events;
seatedRaise = sittings whose pending-raise village is non-null;
heldTurns = `convoTurn` events; offerWithAccept = `convoOffer`
events whose ids include `link:accept`; acceptTurns /
declineTurns = `convoTurn` choiceId `link:accept`/`link:decline`.

Terminal conversion class per treatment seed (mutually
exclusive, furthest stage reached):
1. `no-first-link` — active links never ≥1.
2. `second-link-formed` — max active ≥2 or formation event
   with pre-state activeLinks ≥1.
3. `accepted-no-second` — ≥1 post-first raise accepted
   (`acceptLinkRaise` ok) but no second link (proposal
   declined / countered-unanswered / gate-refused — sub-counts
   reported).
4. `offered-not-picked` — `link:accept` offered ≥1 post-first,
   never picked, none accepted.
5. `seated-ask-not-offered` — raiser seated ≥1 post-first
   (sitting with pending raise), `link:accept` never offered.
6. `raiser-never-seated` — raises staged post-first, no sitting
   ever opened with a pending raise.
7. `no-raises-staged` — first link formed, no post-first raise
   staged (supply/drive blank, sub-counts reported).
8. `residual-other` — anything else incl missing/empty census.
   **Residual must be 0.** Control seeds classified with the
   secondlink taxonomy for comparison.

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

- **PILOT EXTENSION RULE (frozen):** run confirm 183109–183116
  iff pilot treatment second-link seeds ≥2/8 **or** pilot
  treatment raise-accepted post-first ≥3 (conversion channel
  demonstrably firing but formation lagging). Otherwise stop
  at pilot: verdict NO-GO / killed-at-pilot with classification.
  Instrument validity failure at pilot ⇒ STOP, fix instrument,
  re-run pilot on same seeds, no confirm spend (§9).
- **GO (pooled 16, when confirm runs):** treatment second-link
  seeds **≥4/16** AND treatment rate > control rate (control
  expected 0) AND residual 0 AND validity clean AND guardrails
  hold. **GO (pilot-only, if extension rule met but confirm
  cannot run):** not claimable — pilot ≥3/8 second-link is
  reported as pilot-GO-pending-confirm, never pooled GO.
- **INSUFFICIENT:** treatment first-link formed <4 (pooled) or
  <3 (pilot) ⇒ INSUFFICIENT-DATA, never GO.
- **COMPLETENESS:** every judged seed classified, residual 0,
  class counts sum to seed count, both legs.
- **COVERAGE:** census rows ≥ days−2 per seed both legs, 0
  census/instrument errors; formed link ⇒ ≥1 formation event.
- **GUARDRAILS:** treatment wins/national/wave-5 ≥ control −1
  (pooled; pilot: ≥ control −1 likewise), median survival ≥
  control −5d, lost ≤ control +1. A GO with a breached
  guardrail is NO-GO (§14).
- **SENSE:** raise/accept dialogue quoted verbatim; coherent;
  refusal spam ≤2/seed-day either leg.
- **Validity:** exact seed sets, arm `linktalk-b`, policy
  `risk-aware`, `censusEnv '1'` both legs, control
  `talkEnv`/`raiserEnv` null, treatment `'1'`/`'1'`, capture
  completeness (sysSays == sysSayCalls), substrate labels
  exact, 0 instrument errors, `allFights` every file.
  Failure = INVALID.
- **PANEL:** balanced panel (§15) attached
  (`linktalk-b-panel.md`); status is evidence, never judge.
  Telemetry vs scale-wall baseline attempted — recorder-refusal
  reported verbatim if so, baseline not re-seeded.
- **NO-GO classification:** if treatment second-link < bar, the
  §4 distribution + funnel counts name the binding stage; kill
  taxonomy (§14a) stated: CONCEPT-DEAD only if raises were
  seated, offered, and picked yet formation failed on merits;
  SUBSTRATE-MISSING if the ask never surfaces in held
  conversation; METRIC-BROKEN only with named mechanism.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-linktalk-b.js` per §2 (synthetic taxonomy + broken
controls + staged encounter-gear purity/proof-of-effect
fixture + flag gates). Analyzer `--selftest`. Inherited proof
re-run: secondlink count reported. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-linktalk-b` if needed.

## 7. Metric review placeholder

Filled in evidence: did second-link rate measure the blank
Steve cares about (villages reaching a polity), or only the
talk surface? Which funnel stage carried the information?
Convergence: converging | converged | parked | killed-at-pilot,
reported in evidence.

## 8. Amendment — pilot coverage denominator (2026-12-11, before confirm)

Pilot 183101–183108 ran paired: treatment second-link 8/8,
control 0/8, residual 0, validity clean, guardrails hold —
pilot extension rule met. One bar failed as written: COVERAGE
on control 183102 (census rows 95 vs harness `days` 98, bar
rows ≥ days−2). Diagnosis: census rows are contiguous game
days 1–95 with no dupes/gaps on **every** pilot seed both legs
(verified per file); harness `days` exceeds `gameDays` (95) by
contest/epilogue tail days on which no game day ticks and the
daily census correctly does not fire. The denominator was
mis-scoped (§14 metric review), the census is complete.
Amendment (primary metric, GO bar, seeds, taxonomy unchanged;
made before confirm spend, pilot numbers already seen and
disclosed here): coverage = census rows ≥ `gameDays`−2 AND row
days contiguous. Pilot corpora retained — re-running the same
seeds deterministically would reproduce the identical corpora
and the identical denominator mismatch. Analyzer updated
accordingly; confirm judged pooled under the amended coverage
definition, original failure reported in evidence.
