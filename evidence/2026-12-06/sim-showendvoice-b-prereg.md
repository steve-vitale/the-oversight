# sim-showendvoice-b — prereg (_showEnd landing + broadcast commentary voice)

Run `fleshoutb-20261206T0530Z`, Loop B arm sim-showendvoice-b,
base `da6b3b6e9` (Loop A w5seek NO-GO opt-in merged). Canon read
first (`docs/CANON.md` skim), `docs/MEASUREMENT.md` §§9–12,14–15,
`evidence/2026-12-06/sim-summonsvoice-b.md` (+prereg, exact shape
precedent). This closes its named residual: "`_showEnd` landing
lines and the broadcast commentary pool are still 1-line verbatim
pools" (sim-findings 2026-12-06). NOT touched: plan/hunt/table/
hierarchy/competent files, `_showVillagerEnd` (already RNG pools),
per-show `SHOW_BEATS` win/lose/mixed copy (show-specific truth),
prize/vault lines (named residual, §7).

## 1. Blank (verified in code at prereg time)

`_showEnd` (contests.js ~1505) lands every player/summons show
with one verbatim line per surface: summons-won "Stunt
delivered…", summons-lost "You phoned it in…" + secondary
"(+1 showbiz favor, quietly.)", refused "You say no — on
camera…", won/lost/mixed fallbacks (fire only when the show's
beat lacks that copy — e.g. nap_wars has no mixed), and the
no-care-package line. Summonsvoice corpus (16 seeds): 10
landings, all "Stunt delivered" verbatim, 7 no-package verbatim.
Broadcast (`src/js/broadcast.js`): pools already hold 3–8 lines,
BUT `broadcastStart` resets `lineIdx: 0` every broadcast, so the
first commentary line of every broadcast is the same pool[0]
line, and 8 pools are short (pull/triumph/embarrassment/
deathreel/refused 4; summons/together/generic 3; declare/
tension 6, feast 8). 418 commentary lines in that corpus.

Mechanics read before copy (truth law): summons-won +2
viewership + recordMoment +1, dip cleared, favor +3, care-package
attempt may whiff (said aloud); summons-lost numbers do NOT move
up, favor +1 filed; refused favor −2 summons / −1 show;
won-fallback favor +2 (player), lost-fallback favor +1 (shame
fans), mixed favor +2 both. No variant may claim fans/prize/
viewership movement beyond these, guarantee a package, claim
no-cost refusal, or name a specific stunt act (brief act varies
— act-matching, summonsvoice sense-fix precedent).

## 2. Build (frozen shape, bounded subset stated)

- **Landing pools:** 6 variants each for summonsWon,
  summonsLost, summonsLostNote (secondary, paired index with
  summonsLost), refused, wonFallback, lostFallback,
  mixedFallback, noPackage. Variant 0 = exact old verbatim.
  Beat copy (`beat.win/lose/mixed`) still wins when present.
- **Broadcast bounded subset:** pad the 8 short pools to 6
  (new lines truthful to beat type only); declare/tension/feast
  content untouched. Hash-picked starting offset at
  `broadcastStart` so first lines vary across broadcasts;
  rotation thereafter unchanged.
- **Pick:** FNV-1a hash, no RNG draws. Landing anchor
  `villagerId|day|completed` (completed = `showStale[showId|
  __summons]` read read-only after _showEnd's own increment).
  Broadcast anchor `villagerId|day|kind|showId|totalStale`
  (sum of showStale values, read-only). No state writes beyond
  the pre-existing `lineIdx` field's initial value.
- **Gate:** `SHOWENDVOICE=0` = exact old everywhere (landing
  variant 0; broadcast offset 0 + pools truncated to old
  lengths). Default-ON only under frozen enablement: GO, or
  INSUFFICIENT field exposure with staged proof + identity +
  guardrails green ⇒ default-ON stands. NO-GO ⇒ flip to opt-in
  (`SHOWENDVOICE=1` required) in a final commit, finding open.

## 3. Design + sizing + substrate

Pilot 8 paired 177101–177108, confirm 8 fresh 177109–177116,
judged pooled 16. Confirm runs unless pilot is a build-defect
NO-GO (identity breach, control variety, truth miss, instrument
errors). Freshness verified whole-token `17710[1-9]|17711[0-6]`:
0 hits in evidence/*/sim-*-prereg.md, scripts/*.js, docs/*.md,
evidence/2026-12-0{5,6}/*.md; live claims checked (173101 A
w5seek, 175101 playtest, 176101 sibling secondlink-b, 178/179101
Loop A next) — 177101 unclaimed except this arm.
Risk-aware, 120d death-aware win-truncated. Substrate pins
identical both legs, exactly summonsvoice §3 (driver guards);
sole variable `SHOWENDVOICE=0` before vs unset after.
Driver clone of summonsvoice driver (rowSeq-reset lineage):
`scripts/showendvoice-field-driver-b.js`, capture both legs:
wrap `_showEnd` (day, kind, showId, outcome, participant,
sysSays during call) + `broadcastBeat` (beat, type line) +
`broadcastStart` (kind/showId, first-beat line). Analyzer
`scripts/analyze-showendvoice-b.js` (+`--selftest`), panel
builder cloned. Originals unedited.

## 4. Primary metric + identity strip (exact)

Primary: **landing + broadcast-first-line variety at zero
outcome delta** — per leg landing events, distinct
(surface,line) shapes, max line share; broadcasts, distinct
first-commentary lines, max share; distinct broadcast lines
overall. Co-primary identity + truth anchors. Wall both legs
(national/table-where-observed/wins, wave4/5, median, lost).

Strip: delete `mode`/`leg`/`showendvoiceEnv`; in captured
events replace landing/broadcast line texts with
`<SHOWENDVOICE>` (day/kind/showId/outcome/participant/beat and
counts exact); in `sysSays` replace text only for exact
multiset matches (in order) of that seed's captured landing
lines (excluding separator/prize/vault lines, which must match
byte-exact) or broadcast commentary lines. Everything else
incl `seq` byte-identical.

## 5. Frozen bars (pooled 16; miss = NO-GO, no re-scoring)

- INSUFFICIENT: pooled before landings < 8 or broadcasts < 12
  ⇒ INSUFFICIENT-DATA, never GO (enablement §2).
- VARIETY: landing events after==before (total+per seed);
  before per-surface distinct == 1 (verbatim control); after
  distinct landing shapes ≥ 4; after max landing-line share
  ≤ 50%; after distinct broadcast first-lines ≥ 4, max share
  ≤ 50%. Pilot gate: after distinct landing shapes ≥ 3 when
  pilot landings ≥ 4.
- TRUTH: 100% anchors — summonsWon /numbers tick/ + no package
  guarantee; summonsLost /phoned|smallest|minimum|wave|nod/ +
  /numbers don't move|don't move up|not move/ class, note
  /\+1 showbiz favor/; refused /say no|said no/ + no no-cost
  claim; noPackage /no care package/; fallbacks outcome-true
  (analyzer regex + sense-read of every distinct line).
- IDENTITY 16/16 modulo §4 strip (pilot 8/8).
- GUARDRAILS wins/national/wave5 ≥ before−1, median ≥ −5d,
  lost ≤ +1 (zero-delta expected by construction).
- SENSE: read every distinct after line; act-generic stunt
  copy, commentators like people, no robotic repeat.
- Validity: seed sets, arm/policy/env labels, capture
  completeness (sysSays==sysSayCalls), 0 errors, allFights.
- PANEL §15 attached, zero-delta expected; telemetry vs
  scale-wall baseline verbatim, never roll baseline.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-showendvoice-b.js`, encounter-gear fixture
(geared scholar + party), full src/js index order minus
DOM-only, Math.random seeded before eval, never stub Game.save:
(a) staged `_showEnd` fires every surface across days/counts
until all 6 variants each seen (or ≥5 + deterministic search
recorded), anchors truthful, act-generic; (b) `SHOWENDVOICE=0`
byte-exact old landing + broadcast first lines/pool lengths;
(c) mechanics per surface unchanged (favor/viewership/package
attempt class) voice on/off; (d) no RNG draws in pick/offset
(counting wrapper), deterministic re-stage; (e) broadcast
staged starts vary first line, beat-type truth, broken control
(offset forced 0 ⇒ verbatim first line caught). Analyzer
selftest: verbatim-after NO-GO, thin INSUFFICIENT, identity
breach, untruthful line. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-showendvoice-b`.

## 7. Residuals named up front

Prize/vault-shy lines, broadcastStart LIVE/watching lines,
broadcastEnd line, guest titles, `_showVillagerEnd` comfort
line — untouched, filed for coordinator. Metric review in
evidence. Convergence reported in evidence.
