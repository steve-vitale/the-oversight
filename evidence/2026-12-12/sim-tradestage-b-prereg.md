# sim-tradestage-b — prereg (trade/hawker staging build)

Loop B arm sim-tradestage-b, run fleshout-loop-b-20261212T0930Z,
axis winnability-chain. Worktree `sim-tradestage3-b`, base
`6b5351fc3` (rebased onto master at start; clean tree, heartbeat
ok). Canon read first (`docs/CANON.md`), then
`docs/CONVERSATIONS.md` (a price/live request owns its decision
menu; replies belong to the spoken exchange; short real beats
long loop; final `convoMenuPage` filter runs after additive
injectors and trading retains ownership there),
`docs/MEASUREMENT.md` §§9–12, 14–15, and predecessor
`sim-tradeprice-b.md` + `-prereg.md`. **No canon doc covers
trade pricing** (predecessor stated); conversation canon governs
menu/talk behavior — this arm invents no canon, changes no
dialogue text, and touches only `src/js/conversation.js` game
code (ships to phone ⇒ `[needs-eyes]` on the game-code commit)
plus cloned instruments. Loop A this run touches win-plan.js
only — win-plan.js and the TRADEPRICE score in competent.js are
NOT touched/retuned here.

## 1. Substrate finding + question

Predecessor sim-tradeprice-b: price-aware accept/initiation
proven in isolation (59/59) but pilot pool ZERO — initiation
offered 0/4,828 turns both legs, terms/accepted/success 0,
legs identical, killed-at-pilot substrate-insufficient.
Autopsy three gates: (1) `trade` verb only for knowledge
traders after `hasDiscovered('trade')`/`traderMentioned`;
discovery bootstrap loop (only completing a trade discovers
it), mention seed fires but verb competes in owned menus;
(2) focused/owned menus strip/crowd pivots, resume-ownership
strip in `convoMenuPage` names `trade|hawker` — the pitch
becomes unfinished-topic debt that keeps the verb stripped;
(3) trade/hawker rank 3 in paging, TURNPICK page-1 shortcut
(score ≥68) never pages to earned verbs, so picker-seen
offered pool is zero even when the full menu lists them.
Beat-menu early return and `suppressPivot` (reactive/generic/
grief/cheer/resume) also bypass the main-menu trade assembly.

Question: **does the smallest staging fix — owed trade/hawker
verb exempt from the resume strip, guaranteed present on
non-owned menus, and paged on page 1 — actually lay out terms
and close deals (with the carried price-aware picker), without
costing filler, conversion, or people?**

## 2. Lever design (frozen before corpus)

New opt-in gate **`TRADESTAGE=1`** in `src/js/conversation.js`,
house guard form
`(typeof process !== 'undefined' && process.env && process.env.TRADESTAGE === '1')`
in try/catch, browser-safe default OFF; unset/`=0`/other =
exact old menu behavior, no extra reads that draw RNG.

All three autopsy gates are addressed at the single final
filter `convoMenuPage` (canon: runs after additive injectors),
the smallest combination that covers them:

- **Owed definitions (knowledge gating preserved exactly).**
  Trade owed iff `isKnowledgeTrader(vid)` &&
  `traderKnowledge(vid).length` &&
  (`hasDiscovered('trade')` || `c.traderMentioned`) — the
  existing main/subject-menu gate verbatim; never shown to
  undiscovered/non-trader villagers. Hawker owed iff the
  villager's trade spirit is already established without an
  RNG draw: entrepreneurial flag, merchant-family occupation,
  or a previously rolled `_tradeSpiritRolled === 1` (the
  deterministic part of `tradeSpirit`; the bold-roll itself is
  never triggered by staging, so gate-ON menus draw no RNG the
  old menu wouldn't). A hawker verb already in the menu is
  likewise preserved/promoted.
- **(a) Resume-strip exemption.** Under the gate, the
  resume-ownership pivot strip no longer strips an owed
  `trade`/`hawker` (other pivots still stripped). The owed
  verb is the unfinished business itself, not a pivot away
  from it.
- **(b) Mention→verb guarantee.** Under the gate, on any
  non-owned menu (no ambush/winding-down/ask-union/pendingQ/
  reactiveQ/genericQ/pendingTrade/pendingHawk/want-stage
  ownership), not nonverbal/grief/cheer, not an unanswered
  secret, and the verb not already spent this sitting, an
  owed trade/hawker verb missing from the choices is injected
  with its existing label. Owned menus are untouched: a
  question, price, invitation, or want stage still owns its
  decision menu (CONVERSATIONS canon). This covers beat-menu
  early returns and suppressPivot crowding.
- **(c) Paging exemption.** Under the gate, owed trade/hawker
  rank 1 in `convoMenuPage` paging (was rank 3), so the earned
  verb is picker-seen on page 1 and the TURNPICK ≥68 shortcut
  cannot skip past it unseen. Rank 0 (betrayal/agency) and
  urgent favor-cancel (-1) still lead.
- No dialogue text changes, no silent actions: picking the
  verb runs the existing handlers, which narrate terms/prices
  honestly. No RNG draws added. Spent verbs are not
  re-injected within a sitting (no repeat-yourself).

**Substrate choice — TRADEPRICE=1 in BOTH legs.** Justified:
staging alone with the shipped decline-always picker cannot
close a deal (trade_yes/hawker_yes 34 vs no 50), so accepted/
successful bars would be unjudgeable by construction; the
predecessor metric review prescribes carrying the accept rule
as the second half. TRADEPRICE score/thresholds are not
retuned. **Sole variable: TRADESTAGE unset vs `=1`.**

## 3. Design + sizing + substrate (frozen)

- **Pilot 8 paired seeds 222101–222108; confirm 222109–222116
  only if pilot extension (§5) met; judged pooled 16, else
  killed-at-pilot.** Band freshness re-verified this run
  BEFORE corpus: whole-token grep `22210[1-9]|22211[0-6]` over
  `evidence/*/sim-*-prereg.md` + `evidence/*/journey-*-prereg.md`,
  goal `hidden_files/sim-findings.md`,
  `hidden_files/convergence-tracker.md`, and
  `hidden_files/lever-claims/` → **zero hits except this run's
  own claim file** (fleshout-loop-b-20261212T0930Z.json, which
  names the band).
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (predecessor horizon: first-link + national
  + seat window and the long conversation tail; villages stop
  at win/death per driver).
- **Substrate = predecessor shipped-default pins exactly, both
  legs:** `ROLEFIT`/`ROLEVACANCY`/`ROLETRIM`/`TURNPICK`/
  `ENDFILLER`/`ACCEPTFLOOR`/`ACCEPTRATION`/`ROLEPICK`/
  `COMPETENT_TALK`/`RAISER_SEAT` all UNSET (labels `null`);
  census ON (`SECONDLINK_CENSUS=1`), capture cap 250,000 both
  legs, `TIERSTRIKE=1 GEARACCESS=1 HOLDERLAUNCH=1 PARTYSTART=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 VETREENGAGE=1
  PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1`, `FLEESTAY=narrow`,
  `LEADSHIELD=0`, funnel recorders, table observation; every
  other predecessor unset-guard preserved verbatim. Runs under
  `env -i` discipline (only PATH/HOME + named pins) so unset
  is truly deleted, never blank. Driver guards refuse every
  other combination. **Plus `TRADEPRICE=1` both legs** (§2).
- **Sole variable:** control `TRADESTAGE` **UNSET** (exact
  shipped staging today) vs treatment `TRADESTAGE=1`.
- Pool sizing (§14b, honest): predecessor offered pool was
  exactly 0/4,828 turns; mention seeds fired in ≥3/8 pilot
  seeds and traders exist in rosters, so a guarantee that
  stages the verb on every non-owned menu with that trader
  should multiply the pool by an unknown factor. Bars below
  are the predecessor's, unchanged, as a sniff test: pilot
  must lay out ≥6 terms and close ≥3 deals to earn confirm.
  If initiation still does not move, that census IS the
  finding (substrate-insufficient), never re-scored.

## 4. Instrument (frozen shape)

Clone tradeprice instruments with `-tradestage-b` names,
originals untouched:

- Driver `scripts/tradestage-field-driver-b.js`: arm
  `tradestage-b`, prefix `tradestage-b`, modes `before`
  (TRADESTAGE unset) / `after` (=1) / `equiv` (unset, §6
  equivalence leg only). Guards: `TRADEPRICE=1` required BOTH
  legs; TRADESTAGE sole variable; all predecessor substrate
  guards verbatim. Trade recorder retained identical both
  legs (offered-union trade ids picker-seen, pre/post pending
  context, outcome; never records `ware.scam`); adds
  `tradestageEnv` label.
- Analyzer `scripts/analyze-tradestage-b.js` (+`--selftest`
  broken controls incl. insufficient-pool, accepted miss,
  success miss, filler breach, people-deaths breach, validity
  labels incl. spelled substrate/TRADESTAGE/TRADEPRICE labels,
  equivalence divergence): predecessor census/filler/
  guardrails/wall + trade census both legs + deaths split
  people (kind villager/person) vs monster census + env-label
  validity (tradestage `null` control / `'1'` treatment,
  tradeprice `'1'` both, substrate eight `null` both) +
  `--equiv` deep-equal dropping only {mode, leg,
  tradestageEnv}.
- Panel builder clone `scripts/build-tradestage-b-panels.js`;
  proof `scripts/test-tradestage-b.js` (§7).

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary: terms laid out** (initiation taken with pending
set, treatment) **and accepted deals** (`trade_yes` +
`hawker_yes` turns, treatment), with successful deals
(knowledge level gained or ware acquired) as honesty co-bar.
Initiation offered (picker-seen) by kind reported both legs
every time — the staging census.

- **PILOT EXTENSION (frozen):** confirm iff pilot treatment
  terms laid out **≥6** AND accepted **≥3** AND accepted >
  control AND successful **≥2** AND filler **≤ control +3pp**
  AND pilot guardrails hold AND validity clean (capture cap
  rule included). Instrument validity failure ⇒ STOP, no
  confirm spend.
- **GO (pooled 16):** terms **≥12**, accepted **≥8** AND
  **≥ control +6**, successful **≥5**, filler **≤ control
  +3pp**, guardrails hold, validity clean. GO pilot-only not
  claimable.
- **INSUFFICIENT-POOL (frozen):** pooled terms **<12** ⇒
  substrate-insufficient NO-GO, gate stays opt-in, initiation
  census is the finding — never re-scored. Pilot terms <6 ⇒
  killed-at-pilot, same classification.
- **GUARDRAILS (pooled; pilot same form):** national ≥
  control −1, second-link ≥ control −1, wins ≥ control −1,
  lost ≤ control +1, median survival ≥ control −5d,
  post-first raise accepted ≥ control −3, **people deaths
  (kind villager/person only, NOT total incl. monsters) ≤
  max(control × 1.10, control + 5)** — successor form per
  organicconfirm metric review; monster deaths are census
  only, reported both legs. Breach ⇒ NO-GO.
- **COMPLETENESS/COVERAGE/VALIDITY:** residual 0, census
  contiguous ≥ gameDays−2, exact seed sets, arm
  `tradestage-b`, policy risk-aware, censusEnv `1`,
  tradestageEnv `null` control / `'1'` treatment,
  tradepriceEnv `'1'` both, rolefit/rolevacancy/roletrim/
  turnpick/endfiller/acceptfloor/acceptration/rolepick/talk/
  raiser env `null` both, capture complete at cap 250,000,
  0 instrument errors, table fields present.
- **SENSE:** trade sittings/terms dialogue quoted verbatim
  both legs; judged honestly — a trader who pitched now names
  a plant/ware and a price next sitting, a person buys when
  they can afford it and declines when hungry/poor (quoted
  price + pantry/body context from recorder); control
  pitch-and-never-transact counterpoint quoted. Refusal spam
  ≤2/seed-day.
- **PANEL:** balanced panel (§15) attached; evidence, never
  judge. Telemetry vs scale-wall baseline attempted;
  recorder-refusal reported verbatim if so (expected,
  predecessor precedent), baseline NOT rolled. LOUD lines
  investigated same-run.
- **WALL:** national/table(full/lesser)/wins/wave-4/wave-5/
  median/lost/people+monster deaths, both legs, every report.
  Shaped-substrate risk-aware villages (substrate pins on) —
  no organic-convergence claim.
- **NO-GO taxonomy (§14a):** SUBSTRATE-MISSING /
  substrate-insufficient if terms < floor (verb still does
  not stage/taken); CONCEPT-DEAD if terms stage but accepts/
  success miss (staging works, deals don't close) or
  guardrails breach (staging costs conversion/lives/filler).

## 6. Enablement rule (frozen)

- **Pooled GO ⇒ flip `TRADESTAGE` default-ON** in
  `src/js/conversation.js` (gate: `!== '0'` inside the same
  typeof-process guard; `=0` exact old; gate comment records
  this verdict; `[needs-eyes]` on the flip commit — it ships
  to Steve's phone), **THEN** default-equivalence leg: fresh
  pilot-8 pair post-flip, unset (`equiv`) vs `=1` (`after`
  re-run into equiv-ref dir, same anchor, no commit between
  legs), deep-equal dropping only {mode, leg, tradestageEnv}.
  **The flip stands only if equivalence passes 8/8; if it
  fails, revert the flip and report FAIL loudly.** Proof gate
  assertions updated to default-ON semantics in the flip
  commit.
- **NO-GO / killed-at-pilot / insufficient-pool ⇒ stays
  opt-in `=== '1'`, no flip.**
- TRADEPRICE enablement is NOT decided here (its own frozen
  rule stands; this arm only carries it as substrate).

## 7. Proof plan

`scripts/test-tradestage-b.js`, pre- and post-corpus (and
post-flip if GO): gate spellings (pre-flip opt-in `=== '1'`:
unset/`=0`/other exact old incl. resume strip removing owed
trade and rank-3 paging; post-flip default-ON `!== '0'`:
unset/`=1` staged, `=0` exact old — proof detects spelling
and pins the matching contract, naming which); browser-guard
form (source check: typeof-process guard, no bare
`process.env.TRADESTAGE`); mention→verb reachable (staged
traderMentioned trader, beat/resume-owned menu: verb present
page 1 under gate, absent/stripped gate-off); resume-strip
exemption (owed trade/hawker survive, teach/theorize still
stripped); undiscovered/non-trader still hidden (no mention +
undiscovered ⇒ no trade; non-trader ⇒ no trade; spiritless ⇒
no hawker); owned menus untouched (pendingQ/pendingTrade/
want-stage/winding-down/grief/secret menus gain no verb);
spent verb not re-injected; paging rank (owed verb page 1 on
a >7 menu under gate); no RNG draws (Math.random tripwire on
menu builds gate on/off); staged encounter-gear fixture —
geared scholar WITH PARTY (Steve 2026-11-13, never fresh
solo), real convo with a mentioned trader: verb offered,
terms laid out on pick, price-aware accept/decline sane.
Analyzer `--selftest` broken controls. Inherited proofs as
applicable (`test-tradeprice-b.js`). Node harness: eval FULL
`src/js` in index.html order minus DOM-only, seed Math.random
BEFORE eval, never stub `Game.save` (via sim-harness). No
concurrent jest; `--cacheDirectory=/tmp/jest-cache-sim-tradestage3-b`
if needed.

## 8. Metric review placeholder

Filled in evidence: did terms-laid-out measure staging, or
picker artefacts? Is initiation offered (picker-seen) the
right staging denominator vs mentions? Did people-deaths
guardrail behave better than total-deaths? Convergence:
converging | converged | parked | killed-at-pilot.
