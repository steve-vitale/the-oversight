# sim-tradegiveup-b — prereg (give-up escalation after N declines)

Loop B arm 1, run fleshout-loop-b-20261212T1430Z, axis
winnability-chain. Worktree `sim-tradegiveup-b`, base
`92505bc2f` (sim-traderetain-b evidence tip). Canon read first
(`docs/CANON.md`), then `docs/CONVERSATIONS.md`,
`docs/MEASUREMENT.md` §§9–12, 14–15, predecessor
`sim-traderetain-b.md` + `-prereg.md`, and current
TRADECOOL code in `src/js/conversation.js`. **No canon doc
covers trade pricing/give-up** (predecessors stated);
conversation canon governs (no repeats ever, replies belong
to the spoken exchange, no silent actions). `win-plan.js` /
`villager-agency.js` (Loop A live) and
`scripts/policies/competent.js` NOT touched. Only src file
expected: `src/js/conversation.js`.

## 1. Why this arm (1330Z next blank 1)

sim-traderetain-b NO-GO killed-at-pilot: TRADECOOL=2 spaces
re-pitches (within-window repeats 76→0) but the seller never
gives up — 234103 jovan_milic hawker 22 terms / 22 declines
d60–119, same ware @700, ~3-day metronome; accepted 5/11
(45%) < 80% frozen. Its metric review: a spacing lever
cannot cap a lifetime decline count; that needs a
give-up/escalation mechanism, and a successor should bar
decline spacing/density or pair the count with give-up, and
not freeze 80% retention again without a mechanism that
plausibly retains more deals. This arm builds that mechanism
and freezes bars matched to it (§5).

Question: **on a fresh band, with TRADECOOL=2 in BOTH legs,
does give-up after 3 declines (30-day rest, voiced) cap
decline density at ≤3 per 30 days per person+verb with a
≥28-day terms gap after the 3rd consecutive decline, while
retaining accepted/successful deals (pilot ≥ control−1;
pooled ≥80% and ≥ control−2) above an absolute terms floor,
within-window repeats = 0, filler ≤ control +1pp?**

## 2. Lever (BUILD, opt-in TRADEGIVEUP=1, default OFF)

House env-guard pattern in `src/js/conversation.js` only,
browser-safe typeof guard, exact spelling `'1'`; unset /
`=0` / other = byte-identical current behavior (no writes,
no reads, stale records ignored — equiv leg §7).

Mechanism (simplest shape that visibly gives up; reuses
TRADECOOL decline sites + menu-suppression surface, does
not rebuild staging/price/cooldown):

- Per person+verb (`trade`|`hawker`) record on that person's
  convo record: `c.tradeGiveUp[verb] = {n, until}` (village
  state, survives save/load with it; per-person, written only
  from witnessed sittings with that person — no roster magic.
  Verb grain, same as TRADECOOL: `pendingHawk` stores no ware
  identity, so person+verb is the available grain).
- **Counted declines:** explicit `trade_no` / `hawker_no`,
  and failed yes (decline-in-effect, existing TRADECOOL
  comment: can't-pay / known / nothing / contested).
  **Not counted:** terms laid out and left unanswered (no
  answer is not a no — predecessor trade yeses arrived after
  many unanswered terms; counting those would kill the deal
  flow this arm must retain), empty pitch / sold-out.
- **N = 3 consecutive counted declines** (no success between)
  triggers give-up: verb rests until decline day + **30
  days**. While resting, the verb is not owed (no TRADESTAGE
  guarantee injection / resume exemption / page-1 rank) and
  is stripped from non-owned menus — same surface as
  TRADECOOL, independent of whether TRADECOOL is on. A
  choosing-subject menu keeps it: the seller stops pushing;
  the player deliberately asking is their move (same
  exception as TRADECOOL).
- **Voiced at the trigger** (existing handler dialogue, no
  new system): the 3rd decline's reply names the give-up —
  hawker: "Fair enough. I'll stop bringing it up for a
  while."; trade: "Another time, then. I won't keep asking."
  Failed-yes trigger keeps its honest refusal line (the
  reason is already voiced; rest is continuity).
- **Reset:** a successful deal clears count + rest
  immediately (done deal reopens trade, as TRADECOOL).
  Rest expiry resets the count (fresh chance after a month;
  a 4th pitch a month later is a person trying again, not
  the metronome). No RNG draws, no price/ware change (that
  would be a second mechanism; rest+voice is this arm).

**Substrate: `TRADEPRICE=1` + `TRADESTAGE=1` +
`TRADECOOL=2` BOTH legs** (traderetain treatment substrate
carried whole). **Sole variable: control TRADEGIVEUP UNSET
vs treatment `TRADEGIVEUP=1`.**

## 3. Design + sizing + substrate (frozen)

- **Pilot 8 paired seeds 238101–238108; confirm
  238109–238116 only if pilot extension (§5) met; judged
  pooled 16, else killed-at-pilot.**
- **Band freshness verified BEFORE corpus:** whole-token
  grep `\b2381(0[1-9]|1[0-6])\b` over
  `evidence/*/sim-*-prereg.md` + `evidence/*/journey-*-prereg.md`
  (worktree), goal `hidden_files/sim-findings.md`,
  `hidden_files/convergence-tracker.md`, and
  `hidden_files/lever-claims/` — zero hits except this run's
  own claim (`fleshout-loop-b-20261212T1430Z.json`, naming
  238101–238116 as ours; Loop A live on 236/237 bands).
  No collision, no shift needed. (Heartbeat attempt at arm
  start: registry lock held >120s, skipped — retry later,
  noted in evidence.)
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (predecessor horizon: shaped villages win
  ~d90–95 median, hawker spam ran d60–119 — a shorter
  horizon would truncate the phenomenon; §10 reachability
  band, dead/won villages stop).
- **Substrate = predecessor pins exactly, both legs** (cloned
  driver guards verbatim): all conversation/role gates UNSET
  (labels `null`), census ON (`SECONDLINK_CENSUS=1`), capture
  cap 250,000, predecessor shipped-default pins, `env -i`
  discipline, plus `TRADEPRICE=1` + `TRADESTAGE=1` +
  `TRADECOOL=2` both legs.
- Pool sizing (§14b): predecessor treatment leg (= this
  arm's control substrate) staged accepted 5 / successful 5
  / terms 59 / max declines 22 on 8 seeds. Hence ratio bars
  carry small-pool allowances (§5), an insufficient-pool
  rule, and a contact rule (spam must be present in control
  or there is nothing to fix — never a cheap pass).

## 4. Instrument (frozen shape)

Clone traderetain instruments with `tradegiveup` names,
originals untouched:

- Driver `scripts/tradegiveup-field-driver-b.js`: arm
  `tradegiveup-b`, modes before (TRADEGIVEUP unset) / after
  (=1) / equiv (TRADEGIVEUP=0 identity leg); guards:
  TRADEPRICE=1, TRADESTAGE=1, TRADECOOL=2 both legs;
  TRADEGIVEUP sole variable; all predecessor substrate
  guards verbatim. Trade recorder identical both legs.
- Analyzer `scripts/analyze-tradegiveup-b.js` (+`--selftest`
  broken controls for every new bar: density >3, give-up
  gap <28, accepted/successful allowance miss, terms-floor
  miss, within-window >0, filler breach, people-deaths
  breach, insufficient pool, no-contact, validity labels,
  equivalence divergence): predecessor census/filler/
  guardrails/wall + trade census + repeat census
  (within-window gap<2 unchanged) + **decline density**
  (max explicit declines per seed+person+verb in any
  [d, d+29] window) + **give-up gap census** (after every
  3rd consecutive explicit decline with no successful yes
  between, days to next terms same person+verb; min gap,
  violations <28) + secondary metrics reported, never
  judged: lifetime max declines, old terms-retention ratio,
  accepted/successful retention ratios. `--equiv` deep-equal
  dropping only {mode, leg, tradegiveupEnv}.
- Panel builder clone `scripts/build-tradegiveup-b-panels.js`.
- Proof `scripts/test-tradegiveup-b.js` (§7); inherited
  suites re-run: test-tradecool2-b, test-tradecool-b,
  test-tradestage-b, test-tradeprice-b.

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary: decline density capped by give-up, deal flow
retained.** Retention level justified, not blind 80%:
give-up removes only pitches already declined 3 times
consecutively — pitches the control shows being declined
again — so expected retention is ~100%, unlike cooldown
which spaced every pitch. Pilot pool is ~5 deals, where
one trajectory-variance deal is 20pp; pilot therefore
allows control−1, pooled 16 freezes the stricter 80% +
control−2. Filler definition KEPT: (`recap`+`silence`+
`menu:more`) / total convoTurn turns.

- **CONTACT + POOL (frozen):** pilot control accepted ≥4
  AND successful ≥4 AND control max declines per
  person+verb ≥6 (spam present); pooled control accepted
  ≥8 AND successful ≥8 AND control max declines ≥6.
  Below ⇒ substrate-insufficient NO-GO, gates stay opt-in,
  census is the finding — never re-scored, never a cheap
  pass on a spam-free band.
- **PILOT EXTENSION (frozen):** confirm iff ALL of —
  contact+pool above AND treatment decline density
  **≤3 per 30d** per person+verb AND give-up gap
  **violations = 0** (every post-3rd-decline next-terms
  gap ≥28d or none) AND treatment accepted
  **≥ control−1 AND ≥ ceil(0.6×control)** AND successful
  **≥ control−1 AND ≥ ceil(0.6×control)** AND treatment
  terms **≥15 absolute** (floor below predecessor 20:
  this mechanism intentionally deletes declined terms —
  predecessor treatment staged 59, give-up should still
  stage dozens; 15 proves staging alive without punishing
  the deletion that is the point) AND within-window
  (gap<2) repeat terms **= 0** AND filler
  **≤ control +1pp** AND pilot guardrails hold AND
  validity clean.
- **GO (pooled 16):** contact+pool pooled AND density ≤3
  AND gap violations = 0 AND accepted **≥80% of control
  AND ≥ control−2** AND successful **≥80% AND
  ≥ control−2** AND terms **≥30 absolute** AND
  within-window = 0 AND filler ≤ control +1pp AND
  guardrails hold AND validity clean. GO pilot-only not
  claimable.
- **SECONDARY (reported every time, NEVER judged):**
  lifetime max declines per person+verb both legs; old
  terms-retention ratio; accepted/successful retention
  ratios; initiation offered/taken by kind; yes/no by
  kind; knowledge levels / kcal / wares; hawker
  yes-no-ware census.
- **GUARDRAILS (pooled; pilot same form, carried exactly
  from predecessor):** national ≥ control −1, second-link
  ≥ control −1, wins ≥ control −1, lost ≤ control +1,
  median survival ≥ control −5d, post-first raise accepted
  ≥ control −3, **people deaths (villager/person only) ≤
  max(control × 1.10, control + 5)**; monster deaths census
  only. Breach ⇒ NO-GO.
- **VALIDITY:** residual 0, census contiguous ≥ gameDays−2,
  exact seed sets, arm `tradegiveup-b`, policy risk-aware,
  censusEnv `1`, tradecoolEnv `'2'` both legs,
  tradegiveupEnv `null` control / `'1'` treatment,
  tradestageEnv `'1'` both, tradepriceEnv `'1'` both,
  substrate env labels `null` both, capture complete at
  cap 250,000, 0 instrument errors, table fields present.
- **SENSE:** decline/terms cadence quoted both legs; judged
  honestly — does the seller read as a person who gives up
  (voiced trigger, month of quiet, fresh try after) or a
  slower robot? Declines honored, success clears, unanswered
  terms still spaced by cooldown. Refusal spam ≤2/seed-day.
- **PANEL:** balanced panel (§15) attached; evidence, never
  judge. Telemetry vs scale-wall baseline attempted;
  recorder-refusal verbatim if so, baseline NOT rolled.
- **WALL:** national / table offered+sat (full+lesser) /
  wins / wave-4 / wave-5 unlock+faced / median / lost /
  people deaths (+ monster deaths, second-link), both
  legs. Shaped substrate — no organic-convergence claim.
- **NO-GO taxonomy (§14a):** substrate-insufficient if
  pool/contact < floor; CONCEPT-DEAD if density/gap bars
  fail (give-up as built does not rest the verb) or deal
  flow collapses past allowance; guardrail breach likewise.

## 6. Enablement rule (frozen)

- **NO flip this arm regardless of verdict.** GO earns an
  enablement/flip decision for a LATER arm (staging +
  cooldown + give-up stack) on pooled evidence. NO-GO:
  TRADEGIVEUP, TRADECOOL (`'1'`/`'2'`), TRADESTAGE all
  stay opt-in.

## 7. Proof plan

`scripts/test-tradegiveup-b.js` proving observable effect
(fails on old code / gate off): seller declined 3× then
rests (verb stripped/not owed, voiced trigger line),
rest window 30d honored and expiry resets count, success
clears count+rest, failed-yes counts, unanswered terms and
empty pitch do not count, choosing-subject deliberate ask
kept, gate-off identity incl. stale record, save/load
persistence, no RNG draws, encounter-gear party fixture
(geared scholar + party, per standing test rule).
Inherited suites green pre-corpus: `test-tradecool2-b.js`,
`test-tradecool-b.js`, `test-tradestage-b.js`,
`test-tradeprice-b.js`. Analyzer `--selftest` broken
controls per §4. Equiv leg TRADEGIVEUP=0 vs unset
deep-equal on pilot seeds (both TRADECOOL=2). Node harness:
eval FULL src/js in index.html order minus DOM-only
(app.js/sprites.js/tile-scenes.js/move-anim.js/drama.js),
seed Math.random BEFORE eval, never stub Game.save. No
concurrent jest; `--cacheDirectory=/tmp/jest-cache-sim-tradegiveup-b`
if needed.

## 8. Metric review placeholder

Filled in evidence: did density+gap discriminate where
lifetime count could not? Did deal flow retain at the
justified level? What did lifetime max declines and the
secondary ratios read? Convergence: converging | converged
| parked | killed-at-pilot.
