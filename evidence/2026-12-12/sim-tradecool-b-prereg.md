# sim-tradecool-b — prereg (trade cooldown / decline-memory staging)

Loop B arm sim-tradecool-b, run fleshout-loop-b-20261212T1030Z,
axis winnability-chain. Worktree `sim-tradecool-b`, base
`ea1eb8566` (sim-tradestage-b evidence tip). Canon read first
(`docs/CANON.md`), then `docs/CONVERSATIONS.md` (a price/live
request owns its decision menu; replies belong to the spoken
exchange; short real beats long loop; "No repeats, ever";
final `convoMenuPage` filter runs after additive injectors),
predecessor `sim-tradestage-b.md` + `-prereg.md` and
`sim-tradeprice-b.md`. **No canon doc covers trade pricing**
(predecessors stated); conversation canon governs menu/talk
behavior. This arm invents no canon, changes no dialogue
text, and touches only `src/js/conversation.js` game code
(ships to phone ⇒ `[needs-eyes]` on the game-code commit)
plus cloned instruments. Loop A this run touches
win-plan.js — NOT touched here; TRADEPRICE score in
competent.js NOT touched/retuned.

## 1. Substrate finding + question

Predecessor sim-tradestage-b pilot 222101–222108: TRADESTAGE
stages the pool hard (initiation offered trade/hawker
384/197 vs 2/1, terms 127 vs 0, accepted 23, successful 20)
but filler 19.44% vs 15.64% (+3.81pp > +3pp frozen bar)
killed it at pilot; TRADESTAGE stays opt-in. Sense finding,
same fact as the filler miss: the guarantee has no memory —
222108 took `trade` 54× (7 yes, 47 terms laid out and never
answered in-sitting, daily bursts d37–51 and d52–89),
222106 took `hawker` 36× declining the same "Smoked strips
@300" 32× with finished pack food 0. A person stops asking;
a hawker stops pitching the same ware daily to someone who
cannot pay in finished food.

Autopsy addition this run (predecessor corpus, seed 222106
d14/d82/d96): hawker_yes 3× with finished food 0 and wares
acquired 0 is NOT a payment/recorder divergence —
`hawkerBuy`/`traderPay` and the recorder share
`isFinishedFood`, and payment honestly failed ("couldn't
pay"). The yeses are a picker path: pendingHawk carried
into the sitting, picker declines (`hawker_no`), pages
`menu:more` ×4, takes `hawker` again the SAME sitting, and
the yes/no menu then has `hawker_no` already seen this
sitting, so the TRADEPRICE deliberate pick (which requires
both yes and no live) fails open and yes is taken. A
cooldown that suppresses re-staging after terms/decline —
including within the same sitting — closes this path too.
This arm reports the census either way; fixing the picker
is out of scope (competent.js untouched).

Question: **does a per-person+verb decline/terms memory —
after terms are laid out to a person and not successfully
accepted, the owed verb is not re-staged to that person for
a short window — keep the staged deal flow (terms /
accepted / successful retained) while cutting the robotic
repetition and the paging filler that killed TRADESTAGE?**

## 2. Lever design (frozen before corpus)

New opt-in gate **`TRADECOOL=1`** in `src/js/conversation.js`,
house guard form
`(typeof process !== 'undefined' && process.env && process.env.TRADECOOL === '1')`
in try/catch, browser-safe default OFF; unset/`=0`/other =
exact current TRADESTAGE behavior (no state writes, no menu
reads of cooldown state — identity proven in proof §7).
Layered on TRADESTAGE: cooldown only restrains staging;
with TRADESTAGE off there is no guarantee/rank to restrain
(memory may still record under TRADECOOL=1, menus unchanged
except the strip below — see design; corpus substrate pins
TRADESTAGE=1 both legs regardless).

- **Memory.** `c.tradeCool = { trade: <untilDay>, hawker:
  <untilDay> }` on the per-villager convo record
  (`state.village.conv[vid]`, the same record that carries
  `traderMentioned`/`pendingTrade`/`spent`). That record is
  part of village state and survives save/load with it
  (proof §7 round-trips it through JSON state
  serialization; no separate store). Per-person+verb by
  construction; written only from witnessed events in a
  sitting with that person (terms laid out / declined /
  sold-out / nothing-known / accepted) — perception-grounded,
  no roster magic, no other villager's memory is read.
- **Window: 3 days.** Terms laid out on day D ⇒ verb
  suppressed while `scholar.day < D+3` (rest of D, D+1,
  D+2), re-staged from D+3. Justification: predecessor
  repeats were daily bursts (trade taken 39× in 38 days,
  15× in 15 days); 3 days is the shortest window that
  breaks the daily robotic pitch (a person re-asking after
  three days reads human, "another time, then" honored)
  while delaying a re-ask by at most two days, so
  affordability-driven accepts (pantry/finished-food/kcal
  move slowly) are delayed, not lost. Longer (5d) risks
  starving terms below the frozen retention bar; 2d leaves
  every-other-day pitching, still robotic.
- **What sets it.** (a) Terms laid out: `trade` pick sets
  `pendingTrade`, or `hawker` pick sets `pendingHawk` —
  cooldown starts at terms, so decline, abandonment
  (leave/silence with terms pending), and never-answered
  terms (the 47× predecessor pattern) all cool down; a
  decline-only memory would miss the dominant repeat mode.
  (b) `trade_no` / `hawker_no` re-stamp the window from the
  decline day (decline is the witnessed answer; window
  runs from the answer, not the pitch). (c) Empty pitch:
  `trade` with nothing tradeable ("Nothing I know that you
  don't") and `hawker` sold-out also set it — re-pitching
  an empty stall daily is the same robot.
- **What clears it.** A SUCCESSFUL deal only: `trade_yes`
  resolving ok/taught-wrong/level gained, or `hawker_yes`
  with `hawkerBuy` returning truthy. A done deal is a
  reason to talk trade again next sitting (next plant, next
  ware); the picker's per-sitting no-repeat still prevents
  same-sitting loops. Failed yeses keep the cooldown:
  trade_yes refused (known/nothing/contested/can't pay)
  and hawker_yes couldn't-pay are declines in effect.
- **What suppression does.** While cooled down for that
  person+verb, under TRADESTAGE the verb is not owed: no
  mention→verb injection, no resume-strip exemption, no
  page-1 rank. Additionally the verb is stripped from the
  menu even when the builder included it naturally —
  EXCEPT on a choosing-subject menu (`c.choosingSubject`),
  where the player deliberately browsed to subjects and
  initiating trade is their explicit move (canon: other
  subjects wait behind an explicit subject change; the
  restraint targets the pushed verb, not deliberate player
  initiation). Strip rationale, stated plainly: rank-3
  alone does not stop re-staging — predecessor d14 paged
  `menu:more` ×4 to reach natural `hawker` the same sitting
  after declining it; without the strip the repeat cap and
  filler bars are unjudgeable. Owned menus (pending
  terms/question/ask/want/closing) are untouched exactly as
  TRADESTAGE left them; the strip runs in `convoMenuPage`
  alongside the owed computation and never removes
  yes/no answers to live terms.
- **Voicing.** Silent suppression: the menu simply does not
  re-offer the verb. No silent-action violation — no action
  is taken or narrated falsely; the decline itself was
  already voiced honestly ("Another time, then. Knowledge
  keeps." / "No hurry. It'll keep."), and honoring it by
  not re-pitching IS the continuity. No new dialogue text,
  no fake claims. No RNG draws added anywhere.
- **Gate-off identity.** TRADECOOL unset/`=0`/other: no
  `tradeCool` writes in handlers, no reads in
  `convoMenuPage` — menus and state evolution byte-identical
  to current TRADESTAGE behavior even if a stale
  `tradeCool` record exists in a save (proof §7).

**Substrate: `TRADEPRICE=1` + `TRADESTAGE=1` BOTH legs**
(predecessor substrate carried whole: staging is the thing
being restrained, price-aware picker is what closes deals).
**Sole variable: TRADECOOL unset (control = TRADESTAGE as
killed at pilot) vs `=1` (treatment).**

## 3. Design + sizing + substrate (frozen)

- **Pilot 8 paired seeds 227101–227108; confirm
  227109–227116 only if pilot extension (§5) met; judged
  pooled 16, else killed-at-pilot.** Band 227101–227116
  assigned fresh for this arm (Loop A bands 223/225 not
  ours); freshness re-verified this run BEFORE corpus:
  whole-token grep `22710[1-9]|22711[0-6]` over
  `evidence/2026-12-12/sim-*-prereg.md`, goal
  `hidden_files/sim-findings.md` and
  `hidden_files/convergence-tracker.md` → zero hits.
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (predecessor horizon).
- **Substrate = predecessor pins exactly, both legs:**
  `ROLEFIT`/`ROLEVACANCY`/`ROLETRIM`/`TURNPICK`/`ENDFILLER`/
  `ACCEPTFLOOR`/`ACCEPTRATION`/`ROLEPICK`/`COMPETENT_TALK`/
  `RAISER_SEAT` all UNSET (labels `null`); census ON
  (`SECONDLINK_CENSUS=1`), capture cap 250,000 both legs,
  `TIERSTRIKE=1 GEARACCESS=1 HOLDERLAUNCH=1 PARTYSTART=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 VETREENGAGE=1
  PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1`, `FLEESTAY=narrow`,
  `LEADSHIELD=0`, funnel recorders, table observation; every
  other predecessor unset-guard preserved verbatim. Runs
  under `env -i` discipline (only PATH/HOME + named pins).
  Driver guards refuse every other combination. **Plus
  `TRADEPRICE=1` and `TRADESTAGE=1` both legs** (§2).
- **Sole variable:** control `TRADECOOL` **UNSET** vs
  treatment `TRADECOOL=1`.
- Pool sizing (§14b, honest): control is the predecessor
  treatment shape (terms 127, accepted 23, successful 20,
  filler 19.44% on its pilot band); fresh band variance is
  large (2/8 predecessor seeds had no trade turns at all),
  so retention bars are ratios against the paired control
  with absolute floors, not absolutes alone. Cooldown
  arithmetic on predecessor bursts: daily terms bursts cut
  to one per 3 days ⇒ terms retention plausibly 40–60%,
  accepted retention higher (accepts delayed ≤2d, clears on
  success); filler should fall toward the unstaged share
  as cooled menus lose 1–2 content verbs. If the control
  pool itself is near-zero on this band (terms <12 pooled),
  that is substrate-insufficient, never re-scored.

## 4. Instrument (frozen shape)

Clone tradestage instruments with `-tradecool-b` names,
originals untouched:

- Driver `scripts/tradecool-field-driver-b.js`: arm
  `tradecool-b`, prefix `tradecool-b`, modes `before`
  (TRADECOOL unset) / `after` (=1) / `equiv` (unset,
  identity leg only). Guards: `TRADEPRICE=1` AND
  `TRADESTAGE=1` required BOTH legs; TRADECOOL sole
  variable; all predecessor substrate guards verbatim.
  Trade recorder retained identical both legs (offered-union
  trade ids picker-seen, pre/post pending context, outcome;
  never records `ware.scam`); adds `tradecoolEnv` label.
  Events already carry `vid` + `day` — repeat census needs
  no recorder change.
- Analyzer `scripts/analyze-tradecool-b.js` (+`--selftest`
  broken controls incl. terms-retention miss, accepted
  miss, filler breach, repeat-cap breach, within-window
  repeat breach, people-deaths breach, validity labels incl.
  spelled substrate/TRADESTAGE/TRADEPRICE/TRADECOOL labels,
  equivalence divergence): predecessor census/filler/
  guardrails/wall + trade census both legs + **repeat
  census** (per seed+vid+verb: terms count, decline count,
  max declines, terms repeated within <3 days of previous
  terms for same person+verb without intervening successful
  yes — the mechanism census) + **hawker yes-no-ware
  census** (hawker_yes with wareAcquired null, finished
  before/after, ware price — predecessor divergence check)
  + deaths split people vs monster + env-label validity
  (tradecool `null` control / `'1'` treatment, tradestage
  `'1'` BOTH, tradeprice `'1'` both, substrate eight `null`
  both) + `--equiv` deep-equal dropping only {mode, leg,
  tradecoolEnv}.
- Panel builder clone `scripts/build-tradecool-b-panels.js`;
  proof `scripts/test-tradecool-b.js` (§7).

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary: repetition cut with deal flow retained** —
filler share (treatment vs paired staged control) AND
terms/accepted/successful retention vs control, with the
repeat census as mechanism co-bar. Initiation offered
(picker-seen) by kind reported both legs every time.

**Filler definition — KEPT from predecessor, explicitly:**
filler = (`recap` + `silence` + `menu:more`) / total
convoTurn turns. NOT redefined to recap+silence: the
predecessor breach was driven by `menu:more` paging, and
cooldown's claim is precisely that restraining the pushed
verb cuts paging turns; quietly dropping `menu:more` would
pass by definition, not by mechanism. Recap+silence share
reported secondary both legs.

- **PILOT EXTENSION (frozen):** confirm iff ALL of —
  control terms ≥6 (pool exists) AND treatment terms
  **≥40% of control** AND ≥6 AND treatment accepted
  **≥50% of control** AND ≥3 AND treatment successful ≥2
  AND filler **≤ control +1pp** AND treatment max declines
  per seed+person+verb **≤ max(4, ⌈control max / 2⌉)** AND
  within-window repeat terms **≤10% of treatment terms**
  AND pilot guardrails hold AND validity clean (capture
  cap rule included). Instrument validity failure ⇒ STOP,
  no confirm spend.
- **GO (pooled 16):** control terms ≥12 AND treatment
  terms **≥50% of control** AND ≥12 AND treatment accepted
  **≥50% of control** AND ≥8 AND treatment successful
  **≥50% of control** AND ≥5 AND filler **≤ control**
  (no-worse; cooldown must pay for staging, not merely
  cost less) AND repeat cap as pilot form AND
  within-window repeats ≤10% of treatment terms AND
  guardrails hold AND validity clean. GO pilot-only not
  claimable.
- **INSUFFICIENT-POOL (frozen):** pooled control terms
  <12 (or pilot control terms <6) ⇒ substrate-insufficient
  NO-GO, gate stays opt-in, census is the finding — never
  re-scored.
- **GUARDRAILS (pooled; pilot same form):** national ≥
  control −1, second-link ≥ control −1, wins ≥ control −1,
  lost ≤ control +1, median survival ≥ control −5d,
  post-first raise accepted ≥ control −3, **people deaths
  (kind villager/person only) ≤ max(control × 1.10,
  control + 5)**; monster deaths census only, both legs.
  Breach ⇒ NO-GO.
- **COMPLETENESS/COVERAGE/VALIDITY:** residual 0, census
  contiguous ≥ gameDays−2, exact seed sets, arm
  `tradecool-b`, policy risk-aware, censusEnv `1`,
  tradecoolEnv `null` control / `'1'` treatment,
  tradestageEnv `'1'` both, tradepriceEnv `'1'` both,
  rolefit/rolevacancy/roletrim/turnpick/endfiller/
  acceptfloor/acceptration/rolepick/talk/raiser env `null`
  both, capture complete at cap 250,000, 0 instrument
  errors, table fields present.
- **SENSE:** trade sittings/terms contexts quoted both
  legs; judged honestly — repetition actually drops (same
  person+verb terms spacing quoted), conversations read
  like people (decline honored for days, re-ask after
  window, deal clears), hawker yes-no-ware census reported
  with the same-sitting seen-exclusion check. Refusal spam
  ≤2/seed-day.
- **PANEL:** balanced panel (§15) attached; evidence, never
  judge. Telemetry vs scale-wall baseline attempted;
  recorder-refusal reported verbatim if so (expected,
  predecessor precedent), baseline NOT rolled. LOUD lines
  investigated same-run.
- **WALL:** national/table(full/lesser)/wins/wave-4/wave-5/
  median/lost/people+monster deaths, both legs, every
  report. Shaped-substrate risk-aware villages — no
  organic-convergence claim.
- **NO-GO taxonomy (§14a):** SUBSTRATE-MISSING /
  substrate-insufficient if control pool < floor;
  CONCEPT-DEAD if repetition/filler do not fall or deal
  flow collapses below retention (cooldown as built does
  not pay); guardrail breach likewise.

## 6. Enablement rule (frozen)

- **NO flip this arm regardless of verdict.** TRADECOOL
  stays opt-in `=== '1'` even on pooled GO; TRADESTAGE
  stays opt-in `=== '1'` (its own frozen rule stands;
  predecessor NO-GO is not overturned by this arm).
  Enablement of the staging+cooldown pair is a later
  decision on pooled evidence, not this arm's to take.
- TRADEPRICE enablement is NOT decided here either.

## 7. Proof plan

`scripts/test-tradecool-b.js`, pre-corpus: gate spellings
(opt-in `=== '1'` named; unset/`=0`/other exact TRADESTAGE
behavior incl. no `tradeCool` writes on decline and stale
`tradeCool` ignored); browser-guard form (source check:
typeof-process guard, no bare `process.env.TRADECOOL`);
cooldown fires (terms laid out ⇒ same-sitting and D+1/D+2
menus: no injection, no page-1 rank, natural verb stripped
except choosing-subject); expires (D+3 re-staged page 1);
decline re-stamps from decline day; abandonment (terms,
no answer) cools down; empty pitch (nothing-known /
sold-out) cools down; successful yes clears (trade level
gain and hawker buy), failed yes keeps; per-person
isolation (other villager unaffected) and per-verb
isolation (trade cooldown does not suppress hawker);
save/load round-trip (`tradeCool` survives JSON state
serialization and still suppresses after restore — the
convo record is village state); owned menus untouched
(pending terms yes/no never stripped); no RNG draws
(Math.random tripwire on menu builds + handlers gate
on/off); staged encounter-gear fixture — geared scholar
WITH PARTY (Steve 2026-11-13, never fresh solo), real
convo with a mentioned trader: verb offered, terms laid
out, decline, verb gone next sitting, back after window.
Analyzer `--selftest` broken controls. Inherited proofs
green: `test-tradestage-b.js`, `test-tradeprice-b.js`.
Node harness: eval FULL `src/js` in index.html order minus
DOM-only, seed Math.random BEFORE eval, never stub
`Game.save` (via sim-harness). No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-tradecool-b` if needed.

## 8. Metric review placeholder

Filled in evidence: did filler (menu:more kept) measure
paging restraint or trajectory noise? Are retention ratios
the right deal-flow bars vs absolutes? Did the repeat
census (max declines, within-window repeats) capture the
robotic pattern? Convergence: converging | converged |
parked | killed-at-pilot.
