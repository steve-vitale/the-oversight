# sim-tradeprice-b — prereg (price-aware trade/hawker accept + deliberate initiation)

Loop B arm sim-tradeprice-b, run fleshout-loop-b-20261212T0830Z,
axis winnability-chain / conversation policy, 0630Z blank 1.
Worktree `sim-tradeprice-b`, base `e412e6299`. Canon read first
(`docs/CANON.md`), then `docs/CONVERSATIONS.md` (a price/live
request owns its decision menu; short real beats long loop),
`docs/MEASUREMENT.md` §§9–12, 14–15, and
`evidence/2026-12-12/sim-stackflip-b-prereg.md` +
`sim-acceptration-b-prereg.md` for substrate/driver/analyzer
lineage. **No canon doc covers trade/hawker pricing** (grep of
CONVERSATIONS/DESIGN/BALANCING: no trade-price design); this arm
invents no canon and changes no dialogue mechanics — only which
offered choice the competent policy takes, in
`scripts/policies/competent.js` ONLY (policy-only, not loaded by
`index.html`, no `[needs-eyes]`). Loop A live on
holderbypass/sweepcombo: win-plan.js, agency files, firstcontact,
conversation.js, party-formal.js untouched. Heartbeat attempt at
start failed (registry lock held >120s, hb=1); retry during run.

## 1. Substrate finding + question

Verified on master `e412e6299`: `talkChoiceScore` scores
`trade_yes`/`hawker_yes` 34, `trade_no`/`hawker_no` fall to
unknown 50, `leave` structural — on the focused menus
(conversation.js: trade `[trade_yes, trade_no, leave]` with
`pendingTrade {pid, price: trust|food|knowledge}`; hawker
`[hawker_yes, hawker_no, leave]` with `pendingHawk`) the picker
**always declines**. ACCEPTFLOOR explicitly excludes trade/hawker
because the picker sees no price/pantry/need — blind sometimes-buy
is not deliberate. Initiation choices `trade`/`hawker` score
unknown-50 today, and the offer pool is tiny: coordinator grep of
stackflip+acceptration treatment corpora (32 runs) found 3
`trade` and 0 hawker/trade_no/hawker_no turns — initiation may
bind before accept does. Engine facts read before freezing:
food price is 300 kcal paid from **scholar kcal** (body fullness,
`tradeKnowledge`), trust price is free (trust ≥60), knowledge
price collects a plant the scholar knows (L1+, not wrongly-known)
that the trader does not; hawker ware (tool 400–800 or smoked
strips 300–500, 2×300 kcal) is paid in **finished pack food**
(`traderPay` rails, quoted price via `goodsTradePrice`); the
scam hint line shows only when `tradeSavvy() >= 4`
(knowledge-gating: the picker must never read `ware.scam`).

Question: **does a price-aware picker — deliberate initiation
plus accept only when affordable with margin and needed, decline
deliberately otherwise, using only perceivable offer/pantry/body
facts — actually lay out terms and close deals on the shipped-
default substrate, without costing filler, conversion, or lives?**

## 2. Lever design (frozen before corpus)

New opt-in gate **`TRADEPRICE=1`** in
`scripts/policies/competent.js`. Unset/`=0`/other = exact old
picker (decline-always on focused menus, initiation unknown-50),
byte-identical behavior; no stamp written when off. No RNG draws
anywhere; deterministic rules only.

- **Stamp.** When the gate is on, `holdConversation` refreshes
  `seen.__tradePrice` every turn (same pattern as
  `__pendingRaise`) via `tradepriceContext(Game, vid)`: pure
  reads of perceivable facts only — pending kind
  (trade/hawker/null), price kind + kcal (food=300), plant id +
  scholar's already-known level, teachable surplus (own
  plantKnown L1+ not wrongly-known, excluding the offered plant,
  minus what `plantsKnownBy(vid)` says they know — the same
  teachable computation the teach verb uses), pantry kcal +
  gross pantryDays (pantry / (2000 × living roster)), scholar
  kcal + cap, finished pack-food kcal (`isFinishedFood` rails),
  ware name/kind/quoted price/food value/already-carries (own
  pack), `tradeSavvy()` (own sharpness). **Never reads
  `ware.scam`** — an overpriced ware is declined because its
  quoted price is steep for its perceivable value, scam or not.
  Absent/throwing reads fail open to exact old behavior.
- **Accept rule (frozen thresholds).** Applies only when the
  yes/no pair is live and no other live choice scores >60
  (raise 100 / ans 90 / comfort 82 / teach 78 / ask 68 /
  agency:ask 64 are never displaced; focused menus are the
  normal case). Accept iff:
  - trade, trust price: plant level <3 (free deep knowledge).
  - trade, food price (300 scholar kcal): plant level <3 AND
    scholar kcal ≥1100 (≥800 reserve after paying — not buying
    hungry) AND pantryDays ≥1.0 (village margin).
  - trade, knowledge price: plant level <3 AND teachable
    surplus ≥1.
  - hawker: not already carrying that item AND finished pack
    food ≥ price AND price ≤ 1/3 of finished pack food (never
    spend more than a third of finished food on one ware) AND
    need/value: food ware value ≥1.15× price (buying food at a
    discount), or tool ware with pantryDays ≥0.75 AND scholar
    kcal ≥800 (a tool is not bought by a hungry scholar from a
    thin pantry).
  Otherwise decline deliberately (`trade_no`/`hawker_no`).
  No stamp / unknown price kind = old picker (decline).
- **Initiation (frozen score).** Under `TRADEPRICE=1` only,
  `trade`/`hawker` score **62** — above generic engage (60),
  unknown (50), dlg (52); below agency:ask (64), ask (68),
  teach (78), ans (90), link:accept (100). Both halves together:
  initiation without price-aware accept is blind buying.
- ACCEPTFLOOR unchanged: trade/hawker still never hash-promoted;
  this gate is the deliberate channel, not a sometimes-coin.

## 3. Design + sizing + substrate (frozen)

- **Pilot 8 paired seeds 217101–217108; confirm 217109–217116
  only if pilot extension (§5) met; judged pooled 16, else
  killed-at-pilot.** Band freshness verified this run BEFORE
  corpus: whole-token grep `21710[1-9]|21711[0-6]` over
  `evidence/*/sim-*-prereg.md` + `evidence/*/journey-*-prereg.md`,
  `hidden_files/sim-findings.md`,
  `hidden_files/convergence-tracker.md`, and
  `hidden_files/lever-claims/` → **zero hits except this run's
  own claim file** (fleshout-loop-b-20261212T0830Z.json).
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (stackflip horizon: first-link + national +
  seat window and the long conversation tail).
- **Substrate = shipped defaults, both legs, exactly as stackflip
  prereg:** `ROLEFIT`/`ROLEVACANCY` now default-ON, **UNSET both
  legs** (labels `null`); `ROLETRIM`, `TURNPICK`, `ENDFILLER`,
  `ACCEPTFLOOR`, `ACCEPTRATION`, `ROLEPICK`, `COMPETENT_TALK`,
  `RAISER_SEAT` all UNSET. Runs under `env -i` discipline (only
  PATH/HOME + named pins) so unset is truly deleted, never blank.
  All other substrate pins byte-preserved from stackflip lineage:
  census ON (`SECONDLINK_CENSUS=1`), capture cap 250,000 both
  legs, `TIERSTRIKE=1 GEARACCESS=1 HOLDERLAUNCH=1 PARTYSTART=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 VETREENGAGE=1 PARTYSIZE4=1
  FLEEREPAIR2=1 FIGHTALLY2=1`, `FLEESTAY=narrow`, `LEADSHIELD=0`,
  funnel recorders, table observation; every other predecessor
  unset-guard preserved verbatim. Driver guards refuse every
  other combination.
- **Sole variable:** control `TRADEPRICE` **UNSET** (exact
  shipped picker today) vs treatment `TRADEPRICE=1`.
- Pool sizing (§14b, honest): historical pool is ~3 trade
  initiations / 32 runs and zero yes/no turns — at that rate the
  arm is unjudgeable, which is precisely why initiation is half
  the lever. `trade` is offered only to knowledge traders with
  tradeable plants once discovered/mentioned; `hawker` only to
  tradeSpirit ≥1 villagers (entrepreneurial/merchant-occupation/
  bold-rolled). Score 62 + no-repeat sittings should multiply
  initiation by an unknown factor; bars below are sized as a
  sniff test, not a promise: pilot must lay out ≥6 terms and
  close ≥3 deals to earn confirm spend. If initiation does not
  move, that census IS the finding (substrate-insufficient),
  never re-scored.

## 4. Instrument (frozen shape)

Clone stackflip instruments with `-tradeprice-b` names,
originals untouched:

- Driver `scripts/tradeprice-field-driver-b.js`: arm
  `tradeprice-b`, prefix `tradeprice-b`, modes `before`
  (TRADEPRICE unset) / `after` (=1) / `equiv` (unset, §6
  equivalence leg only; guards refuse equiv spelling confusion).
  ROLEFIT/ROLEVACANCY guards inverted to UNSET both legs
  (default-ON now). Recorder additions, both legs identical,
  pure reads, no RNG/state writes, **never records `ware.scam`**:
  on every convoTurn, the offered-union trade ids
  (`trade`/`hawker`/`trade_yes`/`trade_no`/`hawker_yes`/
  `hawker_no` the picker saw since last non-navigation turn),
  pre-turn pending context (price kind, plant level, scholar
  kcal, pantry kcal, finished kcal, ware name/kind/price/value)
  and post-turn outcome (pending laid out?, plant level after,
  scholar kcal after, finished kcal after, ware acquired name).
- Analyzer `scripts/analyze-tradeprice-b.js` (+`--selftest`
  broken controls incl. insufficient-pool, accepted miss,
  success miss, filler breach, deaths breach, validity labels
  incl. spelled substrate/TRADEPRICE labels, equivalence
  divergence): predecessor census/filler/guardrails/wall +
  trade census both legs (initiation offered/taken by kind,
  terms laid out, yes/no by kind, successful deals, knowledge
  levels gained, kcal spent, wares acquired) + deaths both
  definitions (pooled total AND per-run, player subset) +
  env-label validity (tradeprice `null` control / `'1'`
  treatment, substrate eight `null` both) + `--equiv` deep-equal
  dropping only {mode, leg, tradepriceEnv}.
- Panel builder clone `scripts/build-tradeprice-b-panels.js`;
  proof `scripts/test-tradeprice-b.js` (§7).

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary: accepted deals** (`trade_yes` + `hawker_yes` turns,
treatment) **on a sufficient offered pool** (terms laid out),
with successful deals (knowledge level gained or ware acquired)
as the honesty co-bar. Offered-pool census (initiation
offered/taken, terms, yes/no) reported both legs every time.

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
  substrate-insufficient NO-GO, lever stays opt-in, initiation
  census is the finding — never re-scored against a friendlier
  metric. Pilot terms <6 ⇒ killed-at-pilot, same classification.
- **GUARDRAILS (pooled; pilot same form):** national ≥
  control −1, second-link ≥ control −1, wins ≥ control −1,
  lost ≤ control +1, median survival ≥ control −5d,
  post-first raise accepted ≥ control −3, **deaths pooled
  total ≤ control +10%** (per-run mean is the same ratio at
  equal n, reported both definitions; player-death subset
  named). Breach ⇒ NO-GO.
- **COMPLETENESS/COVERAGE/VALIDITY:** residual 0, census
  contiguous ≥ gameDays−2, exact seed sets, arm
  `tradeprice-b`, policy risk-aware, censusEnv `1`,
  tradepriceEnv `null` control / `'1'` treatment, rolefit/
  rolevacancy/roletrim/turnpick/endfiller/acceptfloor/
  acceptration/rolepick/talk/raiser env `null` both, capture
  complete at cap 250,000, 0 instrument errors, table fields
  present.
- **SENSE:** sittings quoted verbatim both legs; treatment
  judged honestly — a person buys when they can afford it and
  need it, declines when hungry/poor (quoted price + pantry/
  body context from the recorder); control decline-always /
  initiation-starved counterpoint quoted. Refusal spam
  ≤2/seed-day.
- **PANEL:** balanced panel (§15) attached; evidence, never
  judge. Telemetry vs scale-wall baseline attempted;
  recorder-refusal reported verbatim if so (expected,
  predecessor precedent), baseline NOT rolled. LOUD lines
  investigated same-run.
- **WALL:** national/table(full/lesser)/wins/wave-4/wave-5/
  median/lost/deaths both definitions, both legs, every
  report. Shaped-substrate risk-aware villages (substrate pins
  on) — no organic-convergence claim.
- **NO-GO taxonomy (§14a):** SUBSTRATE-MISSING /
  substrate-insufficient if terms < floor (initiation pool does
  not stage); CONCEPT-DEAD if terms stage but accepts/success
  miss (price rule too tight/loose to close) or guardrails
  breach (deliberate buying costs conversion/lives).

## 6. Enablement rule (frozen)

- **Pooled GO ⇒ flip `TRADEPRICE` default-ON** in
  `scripts/policies/competent.js` (`tradepriceOn`: `!== '0'`;
  `=0` exact old; gate comment records this verdict), **THEN**
  default-equivalence leg: fresh pilot-8 pair post-flip, unset
  (`equiv`) vs `=1` (`after` re-run into equiv-ref dir, same
  anchor, no commit between legs), deep-equal dropping only
  {mode, leg, tradepriceEnv}. **The flip stands only if
  equivalence passes 8/8; if it fails, revert the flip and
  report FAIL loudly.** Proof gate assertions updated to
  default-ON semantics in the flip commit.
- **NO-GO / killed-at-pilot / insufficient-pool ⇒ stays
  opt-in `=== '1'`, no flip.**
- Policy-only flip: no player-visible change, no `[needs-eyes]`
  (stated in evidence either way).

## 7. Proof plan

`scripts/test-tradeprice-b.js`, pre- and post-corpus (and
post-flip if GO): gate spellings (pre-flip opt-in `=== '1'`:
unset/`=0`/other exact old incl. decline-always and initiation
50; post-flip default-ON `!== '0'`: unset/`=1` price-aware,
`=0` exact old — proof detects spelling and pins the matching
contract, naming which); price-aware accepts (trust accept,
food affordable+margin accept, hungry scholar decline, thin
pantry decline, knowledge surplus accept / no-surplus decline,
hawker affordable+need accept, poor finished-food decline,
over-third decline, duplicate-tool decline, food-ware discount
accept / steep food decline); scam never read (context-builder
source has no `.scam`; staged ware with scam flag at fair price
still accepts, steep price declines with or without the flag);
no stamp / throwing context fail-open to old; raise/ans/teach/
ask never displaced by initiation or accept; no RNG draws
(Math.random tripwire); staged encounter-gear fixture — geared
scholar WITH PARTY (Steve 2026-11-13, never fresh solo), real
pendingTrade/pendingHawk staged on a real convo: affordable
deal accepted, hungry/poor declined, raise still answered.
Analyzer `--selftest` broken controls. Inherited proofs for the
touched picker (`test-acceptration-b.js`, `test-stackflip-b.js`,
roletrim as applicable) re-run green. Node harness: eval FULL
`src/js` in index.html order minus DOM-only, seed Math.random
BEFORE eval, never stub `Game.save` (via sim-harness). No
concurrent jest; `--cacheDirectory=/tmp/jest-cache-sim-tradeprice-b`
if needed.

## 8. Metric review placeholder

Filled in evidence: did accepted-deals measure deliberate buying,
or initiation-pool artefacts? Did the price rule decline for the
right reasons (hungry/poor) or merely never fire? Is terms-laid-
out the right pool denominator vs initiation offered?
Convergence: converging | converged | parked | killed-at-pilot.
