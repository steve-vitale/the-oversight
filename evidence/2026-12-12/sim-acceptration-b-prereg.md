# sim-acceptration-b — prereg (rationed-accept successor)

Run Loop B arm sim-acceptration-b, run
fleshout-loop-b-20261212T0330Z, axis winnability-chain.
Worktree `sim-acceptration-b`, base HEAD `8ed70fe6b`.
**Policy-side only** (`scripts/policies/competent.js`
ACCEPTFLOOR region + `holdConversation` pending-raise
plumbing + cloned instruments); zero `src/js`. Sibling arms
untouched: Loop A trickopen (`fieldFights.js`) + firstcontact
(`win-plan.js`), Loop B rolevacancy (competent.js ROLEFIT
region). Canon read first: `docs/CANON.md`,
`docs/CONVERSATIONS.md` (a question/invitation/live request
owns its decision menu; short real beats long loop; silence
and leaving are options), `docs/MEASUREMENT.md` §§9–12,
14–15, and predecessor `sim-acceptfloor-b.md` + its prereg in
full. No canon doc covers bot turn-picking; this arm invents
no canon and changes no dialogue mechanics — only which
offered choice the competent policy takes. Heartbeat attempt
at start stalled on registry lock (30s timeout, hb=124);
noted, retry during run, not blocking.

## 1. Substrate finding + question

Predecessor `evidence/2026-12-12/sim-acceptfloor-b.md`
(blank 1, this arm): ACCEPTFLOOR pilot (8, band 200101–108)
restored consequential accepts **118** (commit 72 /
betrayal:accept 35 / secret:promise 11, ratio
118/(118+270)=**30.4%**) vs combo control 0, rarefied
distinct **237.24 vs 192**, entropy +0.245, filler 13.7% vs
11.7% (+2.1pp, inside bars) — **killed-at-pilot on one
guardrail: post-first raise accepted 21 vs 27 (−6, bar
≥ control−3)**. Mechanism named there: the floor never
displaces `link:accept` (score 100 > trigger ceiling 60);
the cost is upstream calendar competition — 72 commits mint
tracked obligations the policy then works (`keepPromises`
diverts days), 35 betrayal accepts take the scholar along on
plot invitations, both eat sitting slots/days in which
raisers get seated before expiry (seated-raise sittings
41→32, expired 2→5, offer-with-accept sittings 59→44).

Question: **does rationing the accept floor — no promotion
in a sitting where a link raise is pending for that
villager, and commit fraction halved — keep accepts restored
to a people-like sometimes-rate and the combo win retained,
while bringing raise accepted back inside ≥ control−3?**
Sole variable: control `TURNPICK=1 ENDFILLER=1
ACCEPTFLOOR=1 ACCEPTRATION=0` (acceptfloor exactly as
piloted), treatment same + `ACCEPTRATION=1`. Talk/raiser
default-ON substrate both legs; all other substrate env
pins inherited byte-preserved from the acceptfloor driver
(cloned instruments, `-acceptration-b` names, originals
untouched).

## 2. Lever design (frozen before corpus — BOTH rations)

New opt-in gate **`ACCEPTRATION=1`** in
`scripts/policies/competent.js`, ACCEPTFLOOR region +
`holdConversation` plumbing only. Unset/`=0` = exact current
behavior (ACCEPTFLOOR as-is, byte-for-byte picker sequence).
No RNG draws anywhere. Both rations, decided here, not
tuned after corpus:

- **(a) Pending-raise sitting exclusion.** When
  `ACCEPTRATION=1`, `holdConversation` refreshes
  `seen.__pendingRaise` every turn from
  `Game.pendingLinkRaise(vid)` (pure read, same call the
  TURNPICK paging shortcut and ENDFILLER guard already make)
  and `acceptfloorPromote` returns the base pick untouched
  when the flag is true: no accept promotion in a sitting
  where a link raise is pending for that villager, so the
  sitting's turns go to answering/seating the raise.
  **Fail-open on error/doubt, stated:** if
  `pendingLinkRaise` is absent or throws, the flag is false
  and promotion proceeds exactly as ACCEPTFLOOR (the
  ENDFILLER-guard convention: doubt never invents a block).
  Flag is stamped only when the gate is on (the `__fit`
  precedent), so gate-off sittings are untouched.
- **(b) Commit fraction 1/3 → 1/6.** Commit is 72 of the
  predecessor's 118 accepts and the obligation-minting kind
  — the calendar cost itself. Under `ACCEPTRATION=1`,
  `dlg:commit` promotes when `hash % 6 === 0` (a strict
  subset of the 1/3 set, so rationed commits are a subset
  of unrationed ones on identical salts). **Betrayal 1/4
  and promise 1/3 unchanged:** betrayal accepts are the
  sometimes-go-along act itself (deaths were +0.6%, inside
  guardrail; going along is the people-like behavior Steve
  ruled for), promise is cheap (11 accepts, a confidence
  kept, no tracked obligation days). Cutting them would
  ration the wrong thing.
- Why both, not either: (a) alone protects only sittings
  with that villager's raise already pending; the named
  mechanism is broader calendar competition (obligations
  worked on other days, raisers expiring while the scholar
  is elsewhere). (b) alone halves the obligation mint but
  still lets a commit/betrayal accept consume turns inside
  a pending-raise sitting. The predecessor evidence named
  both as the successor; this arm tests the pair as one
  gate. If it fails, the autopsy says which ration was
  insufficient — no mid-run unbundling.
- Everything else inherited unchanged from ACCEPTFLOOR:
  eligible set {`dlg:commit`, `betrayal:accept`,
  `secret:promise`}; trigger base pick ≤60; never displaces
  `link:accept` (100), `ans:*` (90), comfort/help/heed/stay
  (82), `teach` (78), canon questions (72), `ask` (68),
  `agency:ask` (64); `trade_yes`/`hawker_yes` never
  promoted (price-bearing, picker sees no price — blank
  stands); ACCEPTFLOOR without TURNPICK still inert;
  ENDFILLER unchanged.

Pool sizing (§14b): predecessor pilot treatment accepts
118/8 seeds. Rationed expectation: commit ~36 (half of 72),
betrayal ~35 and promise ~11 minus pending-raise-sitting
exclusions (unknown share, bounded by offer-with-accept
sittings 44) ⇒ pilot accepts roughly 60–82, ratio still
well above 10% (counterparts ~270 + displaced commits).
Bars below are sized under that expectation, not at it.

## 3. Analyzer change (frozen)

Clone acceptfloor instruments with `-acceptration-b` names
(driver, analyzer, panel builder, proof); originals
untouched. Analyzer deltas only: arm `acceptration-b`;
env-label validity `acceptrationEnv` exact (`'0'` control /
`'1'` treatment) with turnpick/endfiller/acceptfloor
`'1'`/`'1'`/`'1'` both legs; accept census, rarefied
distinct, filler share, entropy, guardrails as predecessor.
Selftest keeps rarefied known values + broken controls and
adds acceptration label/floor/raise-guardrail miss controls.

## 4. Design + sizing + substrate

- **Band 204101–204116.** Pilot paired 8 (204101–204108),
  confirm 204109–204116 only if pilot extension rule (§5)
  met; judged pooled 16, else pilot-only NO-GO/
  killed-at-pilot. Freshness re-verified here by this
  worker: whole-token grep for each of 204101…204116 over
  `evidence/` `*.md` → 0 hits; over convergence tracker +
  sim-findings + lever-claims → only this run's own
  coordinator claim naming the band.
- Paired identical seeds, **risk-aware**, **120d
  death-aware win-truncated** (predecessor substrate:
  first-link + national + seat window; conversation tail
  needs the long window).
- Control is the unrationed floor, so treatment accepts
  will be *lower* than control by design; "restored" is
  judged against the combo's zero (absolute floor + ratio
  + each kind >0), never as ≥ control.

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary: accepts still restored under rationing**
(pooled count + ratio + each kind >0) **with raise
accepted back inside its guardrail** and the combo win
retained (filler share, rarefied distinct, entropy).
Co-primary: remaining guardrails, validity, sense.

- **PILOT EXTENSION (frozen):** confirm iff pilot treatment
  filler share **≤20%** AND **≤ control +3pp** AND pilot
  pooled consequential accepts **≥40** AND pilot
  accept/(accept+counterparts) **≥10%** AND pilot
  guardrails hold (below, n=8 — **raise accepted ≥
  control−3 binding at pilot**, the bar that killed the
  predecessor, kept binding here by design) AND validity
  clean. Else NO-GO killed-at-pilot, confirm NOT run.
  (Rarefied/entropy/each-kind judged pooled.)
  Instrument validity failure ⇒ STOP, fix, re-run pilot
  same seeds.
- **GO (pooled 16), all required:**
  - filler share **≤20%** AND **≤ control +3pp**;
  - rarefied distinct **≥ control-rarefied −5**;
  - consequential accepts pooled **≥80** AND
    accept/(accept+decline counterparts) **≥10%** AND
    **each of the 3 kinds >0**;
  - entropy **≥ control −0.05 bits**;
  - guardrails hold; completeness/coverage/validity/
    sense clean (below).
  GO pilot-only not claimable.
- **GUARDRAILS (pooled; pilot same form):** national ≥
  control −1, second-link ≥ control −1, wins ≥ control −1,
  lost ≤ control +1, median survival ≥ control −5d,
  **post-first raise accepted ≥ control −3**, deaths
  pooled ≤ control +10%. Breach ⇒ NO-GO.
- **INSUFFICIENT:** treatment convoTurns <2,000 pooled (or
  <1,000 pilot) ⇒ INSUFFICIENT-DATA, never GO.
- **COMPLETENESS/COVERAGE/VALIDITY:** residual 0, census
  contiguous ≥ gameDays−2, exact seed sets, arm
  `acceptration-b`, policy risk-aware, censusEnv '1',
  turnpickEnv '1' + endfillerEnv '1' + acceptfloorEnv '1'
  both legs, acceptrationEnv '0' control / '1' treatment,
  talk/raiser env null both legs, capture complete
  (sysSays length == sysSayCalls, cap 60,000), 0 instrument
  errors, table fields present.
- **SENSE:** sittings quoted verbatim both legs incl. at
  least one treatment sitting where a consequential accept
  was taken, one where it was declined, and (if the corpus
  stages one) a pending-raise sitting answered without an
  accept promotion; judge robotic/repeated talk
  (SENSE-TESTING LAW); refusal spam ≤2/seed-day.
- **WALL:** national / table offered+sat (full/lesser) /
  wins / wave-4 / wave-5 / median survival / lost / deaths
  / raise accepted, both legs, every report.
- **PANEL:** balanced panel (§15, `scripts/balance-panel.js`
  compare) attached; evidence, never judge. Telemetry vs
  scale-wall baseline attempted
  (`scripts/telemetry-check.js --baseline
  ~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/telemetry-baselines/scale-wall.json
  --current '<perseed glob>' --metrics
  national,table,wins,exiled`); LOUD lines reported,
  recorder-refusal verbatim if so (expected, predecessor
  precedent), baseline NOT rolled.
- **NO-GO taxonomy (§14a):** CONCEPT-DEAD if rationing
  restores raise but accepts collapse under floor/ratio
  (ration too deep), or accepts hold but raise still
  breaches (calendar mechanism not the binding one / ration
  too shallow — named, not re-tuned in-run);
  SUBSTRATE-MISSING if accept menus or pending raises never
  reach the picker; METRIC-BROKEN only with named mechanism.

## 6. Enablement (frozen, explicit)

Pooled GO ⇒ flip **all four** defaults in competent.js to
default-ON (`TURNPICK`, `ENDFILLER`, `ACCEPTFLOOR`,
`ACCEPTRATION`: `!== '0'`, `=0` exact old for each), update
proofs, commit in this branch after corpus. (This carries
acceptfloor's frozen enablement forward: combo vs
old-default proven pooled in sim-combofill-b, floor delta
piloted in sim-acceptfloor-b, ration delta proven here;
coordinator fresh-confirms default equivalence.) Pooled
NO-GO / killed-at-pilot ⇒ all four stay opt-in `=== '1'`,
no default change, evidence lands.

## 7. Proof plan

`scripts/test-acceptration-b.js`: gate semantics (unset/=0
exact acceptfloor sequence on identical menus; =1 rations);
pending-raise sitting never promotes (all 3 kinds, salts
that would otherwise promote); commit fraction measured
over salts both outcomes, neither 100%, near 1/6 rationed
vs 1/3 unrationed, rationed set ⊆ unrationed set; betrayal
1/4 and promise 1/3 unchanged under ration; `ans:*`/
`link:accept`/`teach` never displaced; `trade_yes` never
promoted; seen accept not re-taken; no RNG (Math.random
tripwire); staged encounter-gear fixture (geared scholar
WITH PARTY, Steve 2026-11-13, never fresh solo): raiser
sitting answers the raise (`link:accept` taken, no accept
promotion ahead of it) and a non-raiser sitting can still
take a commit/promise. Analyzer `--selftest` with broken
controls. Inherited `test-acceptfloor-b.js` re-run (adjust
only if a GO default flip requires, saying so). No
concurrent jest; `--cacheDirectory=/tmp/jest-cache-sim-acceptration-b`
if jest needed. Seeds in small parallel batches (≤4).

## 8. Metric review placeholder

Filled in evidence: did rationing protect the conversion
calendar or just thin the sometimes-yes? Is raise accepted
at n=8 pilot measuring mechanism or small-count noise, and
did keeping it binding at pilot (vs pooled-only, the
predecessor's offered alternative) judge fairly?
Convergence: converging | converged | parked |
killed-at-pilot.
