# sim-scholarshow-b — prereg (scholar broadcast show-prize reachability diag)

Run `fleshout-b-20261205T2130Z`, Loop B, axis winnability-chain,
arm sim-scholarshow-b. Branch `sim-scholarshow-b` at master
`64d4270f0`. Canon read first (`docs/CANON.md`), then
`docs/CONTESTS.md`, `docs/FANS.md`, `docs/MEASUREMENT.md`
§§9–12, 14–15, `sim-stayrepeat-b-prereg.md` §3 (substrate),
`sim-broadcastgrant-b.md`, `sim-grantvoice-b.md`. Also read in
tree: `sim-scholarprize-b.md` + `sim-prizeorder-b.md` — the
prior census staged the scholar prize 6/8 seeds and prizeorder
12 scholar broadcast grants pooled 16, so this arm is NOT a
first asking: it re-prices the same gate on the current
stayrepeat substrate with PRIZEORDER default-on, with a full
conjunct funnel, because the coordinator brief still carries
the grantvoice+broadcastgrant 0/16 as the open blank. No canon
invention; cast-share and the fusion_pellet pool are
steve-calls, untouched.

## 1. Blank + gate (code census, before any sims)

Scholar show prize, `src/js/contests.js` `_showEnd` (~1616):

```
earnedGift = prize || (isPlayer && !isSummons && outcome === 'won'
  && Math.random() < (showGiftChance == null ? 0.35 : showGiftChance))
if (earnedGift && (isPlayer || isSummons)) {
  gift = apWackyGift(broadcastRewardTier('player'))
  if (gift && apGrantItem) { PRIZEORDER announcement sysSay;
    apGrantItem(gift.id, 'broadcast', 'system') }
  else sysSay vault-shy line }
```

Conjuncts, each counted per seed by the recorder: TV scheduled
(contest/show/summons) → show cast pulled (who/why: player /
villager / together) → entered (`fireShow` entered) → end
kind (show vs summons) → outcome (won/lost/mixed/refused;
villager fans/both/shame) → prize flag → gift roll reached
(player + not summons + won + no prize flag; short-circuit
means prize-flag ends never roll) → roll pass (inferred
logically by `apWackyGift` call inside the end context, never
RNG peeking) → gift pool null / vault-shy (wacky null or the
shy sysSay inside the end) → grant landed (`apGrantItem`
broadcast inside the end, ledger-joined) → recipient voice
fired / cap-explained silent. Villager (`_showVillagerEnd`,
fans + same 35%) and together/summons are counted identically
as contrasts. Static census inherited from scholarprize proof
(re-verified in this arm's proof): 30 pool shows, choice-0
(harness competent has no contest override) won 22 / mixed 8 /
lost 0, prize-flag choice-0 3/30, showGiftChance 0.35, tier
earned 3/6 wins or 40/70 favor (CONTESTS.md release note).

Question: on the current substrate, is player-show-won + 35%
reachable under competent verbatim at a priceable rate
(reachable-but-rare, funnel named), or decoration (binding
conjunct named from data + smallest lever documented)?

## 2. Design + sizing + substrate pins

- **Pilot: 8 paired seeds 125101–125108. Confirm: fresh 8
  paired 125109–125116, pooled 16 judged, ONLY if pilot
  stages 0 scholar prizes OR scholar shows entered < 8**
  (frozen rule, scholarprize precedent). Pilot staging ≥1
  prize with ≥8 scholar shows judges on pilot alone; confirm
  band stays reserved either way.
- **Freshness:** 125101–125116 re-verified by this worker
  before naming: 0 hits for `12510|12511` across
  `evidence/*/sim-*-prereg.md`, `evidence/2026-12-05/sim-*.md`,
  `docs/*.md`; 0 hits for the band endpoints across
  `evidence/2026-12-05/*.md` + `scripts/*.js`; no `1251*` /
  scholarshow perseed dirs. Coordinator grep at claim time
  also 0. Naming the band here reserves it.
- Legs paired, identical seeds, competent verbatim
  (single-policy disclosed), **120d death-aware horizon,
  win-truncated stated** (§10: reachability question, games
  end ~d90 by win on this substrate; exposure ends at
  win/loss both legs alike). Legs: plain (minimal capture) vs
  instrumented (record-only gate wrappers), SAME env both
  legs — identity proves the instrument neutral. Sole leg
  difference is recording.
- **Substrate pins exactly stayrepeat §3, both legs:**
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1
  PARTYSTART=1 GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`,
  `FLEESTAY=narrow` both legs; `CORPSEGEAR` / `GRANTVOICE` /
  `PRIZEORDER` / `GEARVOICE` / `SITVERB` / `COURT_ANSWER`
  unset (default ON), `BROADCASTGRANT` unset (default ON),
  `STAYVOICE` / `STAYSEVERITY` / `STAYREPEAT` unset
  (default-on-inside-narrow), `COUNTER_ANSWER` unset
  (recorded); off/unset: REALARMOR, CHAMPRESTRAINT,
  HYPOFLOOR, PINQUAD, ALLYSLOT3, DMGPIN, FLEEGUARD,
  FLEEREPAIR3, DOORFLEE2, FIELDCAPDMG, RAGEFREE, FREESTRIKE,
  VETVOICE, DEFERVOICE. (Coordinator brief listed the
  SENSEEXPED…LEADSHIELD tail of §3; the full §3 pins above
  are used, disclosed here — no deviation from stayrepeat.)
  Driver refuses any wrong env label, wrong MODE, DAYS≠120,
  and refuses to overwrite per-seed files.
- Instruments clone-adapted from scholarprize/prizeorder,
  old ones unbroken: `scripts/scholarshow-field-driver-b.js`
  (arm `scholarshow-b`, prefix `scholarshow-b-`),
  `scripts/analyze-scholarshow-b.js` (+`--selftest`),
  `scripts/build-scholarshow-b-panels.js`, proof
  `scripts/test-scholarshow-b.js`. Recorders are pure reads:
  no RNG draws, no state writes; say+sysSay capture with a
  unified sequence counter (announcement-before-voice order),
  grant ledger incl. voice sender, gate wrappers
  (contestTick, showCastPull, fireShow, fireRatingsSummons,
  contestChoose, _showEnd, _showVillagerEnd,
  showResolveVillager, apWackyGift, apGrantItem,
  alienLootGrant, _gearVoice).
- Encounter-gear staging for proofs (Steve 2026-11-13):
  geared scholar (tier>1 melee/ranged, hide torso) with a
  hatchet+hide party at day ~60, never fresh un-geared solo;
  real phase engine (`contestChoose` → `_showEnd`), not bare
  grant calls, wherever the gate lives in the engine.

## 3. Primary metric + frozen bars (§14 — a miss is NO-GO)

**Primary metric: scholar show prizes staged per seed + the
full conjunct funnel** (scheduled → pulled → entered →
summons-vs-show → outcome → prize flag → roll reached/pass/
fail → pool-null/vault-shy → granted → voiced), with rates
per seed, per scholar show, per won show, and per exposure
day (sum of gameDays). Villager/together/summons contrasts
beside it. Scale-wall numbers reported every stage (national
/ table / wins, wave-4/5 unlocks, median survival, lost, max
standing); identity requires them identical both legs.

- **A COMPLETENESS:** every conjunct counted every seed;
  sums reconcile (entered ≥ ends, ends ≤ entered; roll
  reached = roll pass + roll fail; scholar prizes =
  prize-flag grants + roll-pass grants − pool-null grants;
  voiced + cap/other-explained = grants; no wacky call
  outside a prize/roll/fans path; no together/summons curio
  grant); 0 instrument errors. Verdict staged-or-decomposed:
  ≥1 scholar prize staged, or zero fully attributed to named
  conjuncts with counts.
- **B IDENTITY:** plain vs instrumented byte-identical per
  seed on deaths/standing/peakWave/maxWave/scaleRank/
  villageLost/gameDays/won/endReason/sayCount/sysSayCount/
  grantLines/grantLedger/tvLines/orderEvents. Wall identical.
- **C TRUTHFUL:** every grant line joins the ledger (day/
  speaker/item/source, multiset); scholar broadcast opener
  sender = announcement sender (`The System sent me` after
  `presses something humming into your hands`; villager
  `A viewer sent me` after `A viewer sends … a gift:`);
  announcement seq < voice seq for every broadcast grant
  (PRIZEORDER default-on); no tier/stat/effect claim in any
  grant line; vault-shy, if staged, is said aloud (shy line
  present, no grant, no voice).
- **D PANEL:** balanced panel (§15) on judged seeds attached
  (`scholarshow-b-panel.md`); communityLost delta = 0
  exactly; observed-metric deltas zero (diag-only, zero
  src/js expected); `review_required` on not-observed rows
  acceptable and named.
- **E SENSE:** verbatim show/prize moments read whole;
  scholar prize moment (corpus if staged, fixture otherwise,
  labeled) reads as a named person receiving a televised
  gift after the announcement, sender matching; village
  assessment (who thrived/died and why) from the corpus.
  Failure = NO-GO even if numbers pass.
- **Validity:** exact seed sets, env labels exact in every
  file (pins `1`/`0`/`narrow` as §2, unset list null), arm
  `scholarshow-b` exact, anchor = build commit in every
  file. Validity failure = INVALID, never a quiet NO-GO.

**Verdict shape (frozen):** DIAG-GO = bars A–E pass (census
succeeded). Reachability verdict beside it:
reachable-but-rare (≥1 staged; rate priced per seed/day with
funnel) vs decoration (0 staged pooled; binding conjunct +
smallest lever named). **Conditional build leg:** ONLY if the
census/proof proves a reachable-but-broken defect — grant
fires but recipient silent for a non-cap reason, grant to
wrong person/inventory, announcement missing or after voice,
vault-shy silent, castable-but-never-castable by code
contradiction (not mere rarity) — then a minimal fix, small,
env-gated with exact opt-out restoring current behavior,
default-safe, preregged in evidence before any further corpus
spend, [needs-eyes]. No showGiftChance / cast-share /
win-price / deed-gate tuning on census evidence (steve-call,
filed as finding). No edits to win-plan.js, villager-build.js,
fieldFights.js, scripts/policies/competent.js (sibling/Loop A
surfaces). Telemetry vs scale-wall baseline
(`national,table,wins,exiled`) attempted; recorder-refusal
expected, reported as-is, baseline never re-seeded.

## 4. Proof plan (pre- AND post-corpus)

`scripts/test-scholarshow-b.js`: staged encounter-gear
fixtures through the real phase engine proving end-to-end
fire (prize-flag won with roll pinned fail; won + roll pass;
mixed + prize flag) with announcement-before-voice order,
sender truth, grant in scholar inventory, recipient voice;
each conjunct blocks when false (won + roll fail; mixed/lost/
refused no-flag with roll pinned pass; together won; summons
won = care-package lane, no curio voice; villager fans roll
pass/fail contrast); vault-shy (pool null → shy line, no
grant/voice); voice cadence cap (third same-day grant lands
silent, cap-explained); opt-outs (PRIZEORDER=0 exact old
order + `They sent me` opener; GRANTVOICE=0 / BROADCASTGRANT=0
grant lands silent); idempotent re-entry; reward-tier and
never-dinner pool pins; static gate census. **Broken-gate
control:** the same won+roll-pass fixture under a deliberately
broken gate (grant path stubbed out in the proof) must show
0 grants — the assertion that passes on current code fails
there, proving the proof can detect a dead gate. Analyzer
`--selftest` (funnel reconciliation, identity diff, ordering,
sender join). Inherited `test-scholarprize-b.js` +
`test-prizeorder-b.js` re-run pre/post, counts held, unedited
unless a line legitimately changes (disclosed).

Convergence entering: converging — scholar prize staged in
two prior corpora; this arm prices it on the current
substrate with the full funnel, then closes or files the
binding conjunct.
