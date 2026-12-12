# sim-sickfloor-b — prereg (sickness-aware sustained-thinness floor)

Run fleshout-loop-b-20261212T2230Z, axis winnability-chain.
Successor to sim-fragilescreen-b (evidence read in full):
screen 245101–245228 found 10/128 fragile (control pc20–50
median <1,000); pilot FRAGILEFLOOR=2 sustained floor on the
first 8 selected (245107, 245150, 245163, 245165, 245171,
245174, 245180, 245212) = NO-GO CONCEPT-DEAD killed-at-pilot:
floorPicks 434, subsistence deaths 2v8, people 40v44, pantry
trajectory +11%, but lost 2v1 and national 6v8 — both
treatment losses were sickness collapses (245180: 6 sickness
people deaths, lost d39; 245171: 5 sickness/bad-belly people
deaths, lost d47, zero subsistence). Its named next blank,
verbatim in substance: a sickness-aware mechanism only, never
a food-labor re-roll. This arm is that mechanism, and nothing
else: the sole delta vs the failed =2 is who the floor pulls
when fever is in the hall.

Canon read before design: docs/CANON.md (manifest),
docs/DISEASES.md (two pools; mundane diseases diagnosed/cured
by earthly medicine — herbal_remedy / field_medicine / triage
are the healing lanes; alien pool never touched by this lever),
docs/MEASUREMENT.md §§9–12, 14–15. No canon doc covers a
fragile-village labor floor; the lever stays on existing
machinery (objResourceBelief believed bins; v.sick as read by
the companion/departure gates in the same file;
isMedicDutyEligible / medicDutyHolder in game.js — read, not
edited). Only src file this arm may touch:
src/js/villager-objectives.js. villager-agency.js, table.js,
win-plan.js, competent.js untouched (Loop A 2215Z + sibling).

## Lever (ONE file, opt-in FRAGILEFLOOR=3)

Gate spellings: unset/=0 exact old behavior; =1 one-day floor
unchanged; =2 sustained floor unchanged; **=3 = sustained
floor (=2 exactly) PLUS the sickness-aware guard below**.
Browser-safe typeof guard as existing. No extra RNG on any
path (deterministic vid+day voice variant, as =2).

Sustained trigger, weights, bends, history (o.ffThinDays),
standdown: identical to =2, character for character. The
guard is evaluated only when the =2 floor would fire
(believed perCap <1,500 AND sustained window met) AND the
belief is fresh (resBelief.fromLive — the villager is at
Haven, saw the bins this pick, and can see who is feverish
in the hall; a stale/away belief fails closed to plain =2,
never a live sick read from the field). Unknown belief:
no floor, no sample, no guard — as =2.

Sick-present: ≥1 entry in v.sick whose person is not dead
(scholar included — fever in the hall is fever in the hall).
This is the same village sick state the objective code
already reads for companion exclusion and the departure
gate; perception justification is the fromLive gate above.

When sick-present and the floor would fire, labor divides:
- **Exempt** (floor suppressed for this pick): the villager
  is themselves sick (v.sick[vid]), OR heal-capable —
  goal 'heal', or isMedicDutyEligible(vid) (medical
  occupation, wound_care/herbal_medicine skill, or
  triage/herbal_remedy/field_medicine ability; the existing
  predicate, pure reads). Exemption is from the FLOOR only:
  ordinary FORAGE/TRAPS candidates at ordinary weights
  remain — nobody is banned from the field, the thin-bins
  pressure just stops pulling the hands the sick need.
  Overlap with medic duty named honestly: the duty holder
  already stays home at departure (medicDutyHolder gate);
  this guard extends the same logic to the other
  heal-capable villagers the floor would otherwise pull,
  and to the feverish themselves (whose floor pick today
  is a wasted ready-objective the departure gate refuses).
- **Care floor**: an exempt villager's HAVEN_CHORE candidate
  weight is floored at 3.6 (max-merge into the existing
  chore candidate; chore tag stays an ordinary hall chore —
  fire/cook/repair/sweep, the work of keeping a hall with
  sick in it; no invented 'tend' chore, no new tend slot:
  villagerCareTick's tend/cure channels are untouched).
- **Non-exempt** villagers: floor exactly as =2 (same
  weight, same traps bump) — the village still sends food
  labor; it just stops sending everyone.
- **Voice** (truthful, only on the picks named, deterministic
  variant, zero RNG): exempt heal-capable care pick —
  "Bins are thin, but the fever needs hands here. I'll
  stay." class; exempt sick-self care pick — "I'm feverish
  and the bins are thin. I'd only fall out there — staying
  by the fire." class; non-exempt floor-carried pick while
  sick-present — "Bins thin for days and fever in the hall.
  I'll bring food in; others tend." class. No sickness
  line may fire when nobody is sick; no thin-for-days line
  on a first dip (sustained trigger, as =2). Alignment
  replacing the objective strips the line (existing
  finishLottery discipline, extended to the new lines).
- **Stats** (gate-on, only when the guard actually engages
  — sick-present floor-would-fire picks; =3 with no sickness
  writes stats identical to =2): village.fragileFloorStats
  gains sickExemptions (heal-capable), sickSelfExemptions,
  carePicks (exempt villager chose the care-floored chore),
  sickFloorPicks (non-exempt floor-carried picks while
  sick-present), sickDays {day: count} (distinct
  sick-present floor days = its key count per seed).

Proof scripts/test-sickfloor-b.js must cover: unset/=0
identity; =1 one-day fire unchanged, no history; =2
sustained fire unchanged (incl. sick-present: =2 has NO
guard — heal villager still floor-pulled, no sick stats);
=3 no-sickness == =2 (candidate weights, pick, voice class,
stats shape); =3 sick-present heal-capable exempt + care
floor + voice + stats; =3 sick-self exempt; =3 non-exempt
floor unchanged weight + division voice; =3 stale belief
(fromLive false) fails closed to =2 even with sick present;
unknown belief closed; standdown on recovery; traps gate
for exempt (back to 1.6) vs non-exempt (2.4); voice never
claims sickness when none. Analyzer --selftest green.

## Substrate / legs (declared)

Paired pilot on the SAME fragilescreen-selected 8 seeds:
245107, 245150, 245163, 245165, 245171, 245174, 245180,
245212 (pool order). Control FRAGILEFLOOR=2 vs treatment
FRAGILEFLOOR=3, sole delta. The committed fragilescreen =2
corpus is NOT reused as control: its anchor (f30be478d)
predates current master (journey-scale r364 and siblings
landed since), so anchor/flags cannot be verified identical
— the =2 leg is re-run fresh in this tree (seeds are cheap;
this also gives the honest current-master =2 read on these
seeds as census). Equiv = fixture identity proof (above),
no =0 sim leg: =3-no-sick==2 and unset/=0/=1/=2-unchanged
are fixture-asserted, which is the identity this arm adds.
Organic shipped defaults both legs, env -i allowlist cloned
from fragilescreen driver (only PATH/HOME + named pins;
SECONDLINK_CENSUS=1 recorder both legs; driver refuses any
other env key, refuses wrong FRAGILEFLOOR spelling per leg).
Policy risk-aware both legs. Horizon **150d death-aware**
(win/loss-truncated, as fragilescreen: organic wins ~d90,
collapse tail d39–83, 150 covers stragglers; dead villages
stop). Identical seeds paired. Max 4 concurrent node sims.

Definitions: people deaths, subsistence {starvation, thirst,
dehydration}, national/sat(full/lesser)/wins, wave4/5
unlock, wave5 faced, median survival, lost, pantry
trajectory (median pc20–80, pooled median-of-medians),
filler share — fragilescreen analyzer definitions cloned.
**Sickness deaths** (new, frozen here): people deaths with
cause in {sickness, bad belly} — the two causes in the
245171/245180 treatment collapses. Mechanism: treatment
sickExemptions + sickSelfExemptions, carePicks,
sickFloorPicks, distinct sick-present floor seed-days
(sum over seeds of |sickDays|), seeds with ≥1 exemption;
floorPicks/pick-days as before. Forage+traps objective-days
census only, never a bar.

## Bars (frozen; pilot 8, paired; §14 binding)

Pilot GO requires ALL of:
1. Substrate/mechanism: 8/8 seeds both legs; treatment
   floorPicks ≥20 AND ≥4/8 seeds with ≥1 floor pick (the
   floor still staged) AND guard engaged: exemptions
   (heal + self) ≥10 pooled, carePicks ≥3, ≥3/8 seeds with
   ≥1 exemption, ≥10 sick-present floor seed-days pooled.
   Else NO-GO SUBSTRATE-INSUFFICIENT (guard never staged —
   e.g. no sickness while bins thin), no extension.
2. Primary (judges the fragilescreen failure mode):
   treatment lost ≤ control lost AND **sickness people
   deaths treatment < control** (strict — the mechanism
   must move the killer it names) AND national treatment
   ≥ control.
3. Guardrails: people deaths treatment ≤ max(control×1.10,
   control+5); subsistence treatment ≤ control+2 (a little
   food labor is deliberately diverted; more than +2 means
   the division starves people); wins, sat, full,
   wave5-faced each ≥ control−1; median survival ≥
   control−5d; pantry trajectory treatment ≥ control×0.90;
   filler share ≤ control+3pp.
4. Validity: residual 0, env labels exact per leg
   (control '2', treatment '3'), 0 instrument errors,
   proof + analyzer selftest green.

Class ordering on a miss: substrate → primary
(CONCEPT-DEAD: guard staged, sickness/lost/national did not
move as required) → guardrails (GUARDRAIL) → validity
(VALIDITY). n=8 butterfly caveat named now: two village
fates flipped fragilescreen's primary; the same can happen
here in either direction — the bars bind anyway (§14), and
a GO here earns only the extension below, never a flip.

Extension rule: NO confirm spend this run, pilot GO or not.
A GO earns a fresh-screen confirm arm next run (new pool
~205 seeds for 16 selected at the measured 7.8% incidence,
paired =2 vs =3 on 16 fragile-selected, bars re-registered
there). A miss parks the fragile-floor family: food-labor
floor with or without sickness guard does not rescue these
villages, and the next blank moves elsewhere. No default
flip this arm regardless of result — opt-in stays.

Sense bars: quoted voice divides labor truthfully (sick
named only when sick present, thin-for-days only sustained);
labor division reads as people — healers and feverish stay,
others go — not a thermostat; nobody becomes a chore
automaton (objective census varied). Village assessment
names who thrived/died and why, esp. 245171/245180.

Balanced panel (§15) compare attached (before =2 panel,
after =3 panel, same seeds/policy/horizon; intervention
flag FRAGILEFLOOR declared if the compare requires it);
panel is instrument, these bars are judge. Telemetry-check
attempted vs scale-wall baseline on the treatment corpus,
result quoted verbatim in evidence (recorder refusal
expected, as fragilescreen), baseline never rolled.
Metric review section in evidence (§14). Findings in
evidence only (coordinator appends sim-findings.md).
