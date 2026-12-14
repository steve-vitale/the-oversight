# sim-fragilefloor-b — prereg (fragile-village food-labor floor)

Run fleshout-loop-b-20261212T1530Z, axis winnability-chain,
1430Z blank 2. Context: sim-collapsetail-b (read) +
sim-organicpool2-b (read). Pooled organic losses 235103t
starvation-cascade+healer-absence (pantry 40,170→0, control
buried 20 and won), 235104t monster-wipe. Role-displacement
refuted; staffing parked (organicpool2 pooled NO-GO composite
29v33) — no staffing/trade opt-ins enabled here. Fragile
marker: pantry kcal/capita median d20–50 <~1,000 in both
losses, 0/14 treatment survivors (3 control survivors also
below). Canon read: docs/CANON.md, docs/PRESERVATION.md,
docs/PARTY.md. No canon doc covers a fragile-village labor
floor; lever is built on existing perceived-pantry machinery
(objResourceBelief), not invented canon.

Band **241101–241116**: whole-token rg over evidence/2026-12-12
+ scripts + docs + src found only the collapsetail suggestion
line; findings/tracker carry only the suggestion; sibling
claims Loop A 239/240, Loop B tradecontact 242 pool — no
overlap. Pilot 241101–241108, confirm 241109–241116 only on
pilot GO (pooled 16). Fast kill honored: pilot miss = NO-GO,
no confirm spend.

## Lever (ONE file: src/js/villager-objectives.js)

Opt-in `FRAGILEFLOOR=1`, browser-safe typeof guard, unset/0 =
exact old behavior (no RNG draw, no state write, no voice).
Rationale for file: objPick already reads believed pantry via
objResourceBelief (perception-filtered: at haven refreshes
from seeing the bins, away freezes at last-seen, never-seen
fails closed unknown) and already weights FORAGE/TRAPS there.
villager-agency.js owns ranging/expeditions — sending fragile
villagers ranging is the wrong labor; the food-labor floor
belongs in the objective scorer. No competent.js / win-plan.js
/ conversation.js touch.

Perception audit (inputs, all pre-existing):
- resBelief.pantryKcal + resBelief.rosterN from
  objResourceBelief(vid) ONLY. If belief unknown or either
  field non-numeric, lever does not fire (no live-global
  fallback; the existing objPick pantry fallback is NOT used
  by the lever). rosterN is the headcount snapshot taken when
  this villager last saw the bins — perceived, not a roster
  scan by the lever.
- Own state only for the bend: npcTemper(vid), npcGoal(vid)
  (already read by objPick), own hunger need, own range
  profile, own snare/pit knowledge. No other villager read.

Trigger (early warning, before the <1,000 marker):
perCap = believed pantryKcal / believed rosterN.
thin <1,500; desperate <1,000 (the collapse marker);
empty-ish <500. Standdown is automatic: perCap ≥1,500 at a
later pick = no floor, no voice (stores recovered).

Effect (bent by character/conditions, not on/off):
- FORAGE candidate floor weight: thin 2.8 / desperate 3.8 /
  empty-ish 4.6, then bend: goal feed +0.8, protect +0.4,
  survive +0.3; temperament bold/restless/intense +0.3,
  cautious/withdrawn −0.5, gentle −0.2; homebody profile
  −0.7; own hunger >50 +0.5. Floor weight minimum 1.2.
  Merged into the existing FORAGE candidate as
  max(existing, floor) — never a duplicate candidate. The
  existing homebody zeroing (pantry ≥2,000, hunger ≤60) does
  not zero a fragile floor pick: thin stores are exactly when
  a homebody who counted the bins goes out anyway, at bent
  (lower) weight.
- TRAPS candidate (only hands that know snare/pit, existing
  knowledge gate): +0.8 when fragile.
- No other candidate touched. Departure danger gates, heal
  gate, night ban, assignment binding all unchanged — the
  floor only re-weights the dawn lottery; people can still
  choose otherwise, defer, or be turned back by danger.
- Voice: a chosen FORAGE/TRAPS objective that carried the
  floor gets a truthful goalLine (deterministic vid+day hash
  variant, zero extra RNG), spoken on the named departure
  line: stores counted/thin, going for food. No voice when
  not fragile, none when another objective wins.
- Stats (gate-on only): village.fragileFloorStats
  {floorPicks, foragePicks, trapPicks, desperatePicks,
  pickDays{}} for the driver/analyzer. No stats write when
  gate off.

Interaction declaration: staffing defaults (ROLEFIT/
ROLEVACANCY shipped ON) run organically both legs; the floor
does not read or write role assignments and does not enable
any staffing/trade opt-in. If a standing assignment binds a
villager, existing assignment machinery wins as before.

## Substrate / legs

Organic defaults both legs (stack defaults ON as shipped),
env -i allowlist discipline cloned from organicpool2 driver.
Sole variable: control FRAGILEFLOOR unset vs treatment
FRAGILEFLOOR=1. Equiv leg FRAGILEFLOOR=0 vs unset on pilot
seeds must be byte-identical in outcome fields 8/8.
Policy risk-aware both legs. Horizon 150d win/loss-truncated
(death-aware: run ends on win/loss; collapse tail in
organicpool2 landed d76–83 and organic wins ~d90, so 150
covers stragglers without fixed-200 waste; dead villages
stop). Identical seeds paired.

## Definitions (frozen)

- Fragile seed: CONTROL leg pantry kcal/capita median over
  sampled days 20–50 < 1,000 (samples.pantry / samples.pop,
  collapsetail definition). Defined from control only, frozen
  before treatment comparison. Treatment values on the same
  seeds are outcomes, never re-classified.
- Pantry trajectory metric: median pantry kcal/capita over
  sampled days 20–80 (same samples), pooled across fragile
  seeds per leg (median of per-seed medians).
- Subsistence deaths: people deaths with cause in
  {starvation, thirst, dehydration} verbatim-family.
- People deaths, national, sat (full/lesser), wins, wave5
  faced/unlock, median survival, lost: organicpool2 analyzer
  definitions cloned.
- Filler share: organicpool2 turn-census definition.
- Mechanism: treatment fragileFloorStats floorPicks total +
  forage/trap picks; objective census (driver daily objective
  kinds) forage+traps objective-days both legs.

## Bars (frozen, pilot 8 then pooled 16)

Pilot GO requires ALL of:
1. Substrate: control fragile seeds ≥1 AND treatment
   floorPicks ≥20. Else NO-GO class SUBSTRATE-INSUFFICIENT,
   killed-at-pilot, no confirm.
2. Primary (fragile subset, paired same seeds): treatment
   lost ≤ control lost AND subsistence deaths treatment ≤
   control AND (pantry trajectory treatment ≥ control ×1.10
   OR fragile people deaths treatment < control).
3. Mechanism direction: forage+traps objective-days
   treatment ≥ control (floor actually shifts labor, does
   not merely relabel).
4. Guardrails (all pilot seeds): people deaths treatment ≤
   max(control×1.10, control+5); lost ≤ control+1; national,
   wins, sat, full, wave5-faced each ≥ control−1; median
   survival ≥ control−5d; filler ≤ control+3pp.
5. Equiv 8/8 (FRAGILEFLOOR=0 ≡ unset outcome fields) and
   proof test green; validity residual 0, env labels exact,
   0 instrument errors.

Pooled GO (only if pilot GO, confirm 241109–116 spent):
same bars at pooled 16, with substrate fragile seeds ≥2
pooled and floorPicks ≥40, primary trajectory bar ×1.10
unchanged. GO pooled = lever stays opt-in, earns a flip arm
(do NOT flip here). Any pooled miss = NO-GO, class named
(SUBSTRATE-INSUFFICIENT / MECHANISM-WEAK / CONCEPT-DEAD /
GUARDRAIL), gate stays opt-in.

Sense bars: quoted departure lines name the villager, state
thin stores truthfully (only on fragile picks), variants
rotate (no single thermostat line); labor shift reads as
people noticing hunger. Voice on non-fragile picks = fail.

Balanced panel (§15) compare attached for the judged corpus
(pilot if killed, pooled if spent); panel is instrument,
these bars are judge. Telemetry-check attempted verbatim,
result quoted. Metric review section in evidence (§14).

Instruments cloned with new names (predecessors unedited):
scripts/fragilefloor-field-driver-b.js (from organicpool2),
scripts/analyze-fragilefloor-b.js,
scripts/build-fragilefloor-b-panels.js,
scripts/test-fragilefloor-b.js.
