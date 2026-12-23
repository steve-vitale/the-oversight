# sim-sickconfirm-b — prereg (sickfloor fresh-screen confirm)

Run fleshout-loop-b-20261213T0030Z (adoption of dead 2330Z),
axis winnability-chain. Successor to sim-sickfloor-b (evidence
+ prereg read in full) and sim-fragilescreen-b (prereg read,
evidence skimmed for the screen definitions). Sickfloor pilot
was GO at pilot on the fragilescreen-selected 8, paired
FRAGILEFLOOR=2 vs =3: sickness people deaths 10<13, lost 2=2,
national 6=6, wins/sat/full 6/6/1 both legs, people 41v40,
guard engaged 236 exemptions / 76 care picks / 120 sick
seed-days / 7-8 seeds; margin one village (245180 sickness
6→2, lived d39→62, still lost; 245171 zero exemptions, died
identically — the zero-exemption hole). That GO earns exactly
this arm: a fresh-screen confirm. **No default flip in this
arm regardless of result** — a confirm GO makes the lever
flip-eligible for a later arm, nothing more. Gate stays
opt-in. No src/js change expected (lever already landed
opt-in in src/js/villager-objectives.js); a defect found is
documented as a finding, never silently fixed in a confirm
arm. Loop A live on win-plan/villager-agency/table — not
touched. competent.js not touched (sibling arm owns it; this
arm only runs the policy).

Canon read before design: docs/CANON.md (manifest),
docs/DISEASES.md (two pools never mix; mundane fever/gut-rot
diagnosed/cured by earthly medicine — herbal_remedy /
field_medicine / triage lanes the guard's heal-capable
predicate already reads; alien pool untouched by this lever),
docs/MEASUREMENT.md §§9–12, 14–15. No canon doc covers a
fragile-village labor floor; the lever stays on existing
machinery (objResourceBelief believed bins, v.sick,
isMedicDutyEligible — all read, none edited here).

Base: tree registered at aef9b71d9 (sickfloor evidence tip),
fast-forwarded before any sim to current master dfb0c37fb
(capreserve/signflip landed since; conversation.js/table.js
changed — sims run on current master, anchor recorded per
corpus file). Rebase onto master again before finishing if
it advances.

## Seed pool (freshness verified before writing)

Screening pool **253101–253328** (228 seeds, pool order =
ascending), as suggested in the claim. Whole-token check by
this worker before freezing: rg -w '253[0-9]{3}' over
evidence/scripts/docs/src *.md/*.js/*.txt = **zero tokens at
all** (so no prereg, evidence, dated screen, or script names
any seed in the pool); git ls-files names = one hash-substring
filename (…253159… inside a panel-case hash, not a seed
token); goal hidden_files lever-claims/tracker/findings =
only this run's own claim and its dead 2330Z predecessor
naming the suggested pool (tree untouched then — nothing was
screened). No shift needed. Extension block (fallback below)
253329–253456 is covered by the same zero-token check.

## Design (frozen)

1. This prereg committed BEFORE any sim.
2. Instruments cloned from sickfloor-b with sickconfirm-b
   names; predecessors unedited. Changes vs the clone source,
   declared: policy competent (coordinator brief for this
   confirm; sickfloor pilot ran risk-aware, which wraps
   competent with contest hedging — the confirm therefore
   also tests the guard under the unhedged competent player,
   named here so the policy delta is never mistaken for a
   lever delta); a third MODE=screen leg (FRAGILEFLOOR
   unset = shipped defaults, DAYS=60 — see below); arm/run
   labels sickconfirm-b; analyzer screen mode + n-scaled
   bars + zero-exemption census.
3. SCREEN: shipped defaults (FRAGILEFLOOR unset), competent
   policy, pool order, in waves of 32 consecutive seeds
   (≤4 concurrent node sims). Horizon **60d**: selection reads
   only sampled days 20–50, and a deterministic forward sim's
   days 20–50 samples cannot be changed by truncating at 60
   vs 150 — the screen corpus is selection-only and is never
   reused as a paired leg (the =2 control is re-run fresh at
   150d), so the extra 90 days would buy nothing. Screening
   stops after the wave in which the 16th fragile village is
   in hand; selected = first 16 fragile in pool order (extra
   fragile villages screened in that final wave are census,
   not selected — pool-order definition cannot be biased by
   the stop). Screen summary JSON (every screened seed:
   pc20–50, days, lost, scale, people/sickness deaths,
   validity fields) is committed; full screen per-seed JSONs
   are committed only for the selected seeds (the rest are
   reproducible from seeds+anchor and are pruned before
   commit — 128-seed fragilescreen screen corpus was 378MB;
   this arm does not repeat that).
4. Selection criterion (frozen, copied exact from
   fragilescreen/sickfloor): **fragile = screen-leg pantry
   kcal/capita median over sampled days 20–50 < 1,000**
   (samples.pantry / samples.pop, analyzer pantryCapMedian,
   rounded median). Treatment/control values on the same
   seeds are outcomes, never re-classified.
5. Fallback if screen yields <16 (declared now, not after
   treatment): if the 228 pool is exhausted with <16
   selected, screen extension block **253329–253456** in
   waves of 32 under identical screen conditions until 16
   selected or the block is exhausted. If final selected
   n is 12–15, judge paired legs on that n with substrate
   thresholds scaled ×n/16 rounded up (primary/guardrail
   rules unchanged) and name the judgment n<16 in evidence.
   If n<12: **NO-GO SUBSTRATE-INSUFFICIENT**, no treatment
   spend, complete result.
6. PAIRED legs on the selected seeds, identical seeds,
   competent policy, organic shipped defaults, env -i
   allowlist cloned from sickfloor driver (only PATH/HOME +
   named pins; SECONDLINK_CENSUS=1 recorder both legs;
   driver refuses any other env key and wrong FRAGILEFLOOR
   spelling per leg): control **FRAGILEFLOOR=2** (fresh run,
   sustained floor) vs treatment **FRAGILEFLOOR=3**
   (sustained + sickness-aware guard). Sole variable.
   Horizon **150d death-aware** (win/loss-truncated, matching
   sickfloor: organic wins ~d90, collapse tail d39–83, 150
   covers stragglers; dead villages stop).

## Definitions (frozen, sickfloor analyzer cloned)

People deaths (kind villager/person); **sickness deaths =
people deaths with cause in {sickness, bad belly}**;
subsistence {starvation, thirst, dehydration};
national/sat(full/lesser)/wins, wave4/5 unlock, wave5 faced,
median survival, lost; pantry trajectory (median pc20–80,
pooled median-of-medians); filler share. Mechanism:
treatment exemptions (sickExemptions + sickSelfExemptions),
carePicks, sickFloorPicks, distinct sick-present floor
seed-days (sum |sickDays|), seeds with ≥1 exemption,
floorPicks/pick-days. **Zero-exemption hole census**:
selected seeds where treatment exemptions = 0, split into
(a) sick-present floor days >0 (the 245171 pattern — guard
had occasion and never divided labor) vs (b) no sick-present
floor days (no occasion); each hole seed's sickness/lost/
national reported both legs. Census, not a bar — but a GO
carried while hole-(a) seeds are ≥half the selected set must
be named as such in the flip-eligibility statement.
Forage+traps objective-days census only, never a bar.

## Bars (frozen; paired selected n=16, §14 binding)

Confirm GO requires ALL of:
1. Substrate/mechanism: 16/16 seeds both legs; treatment
   floorPicks ≥40 AND ≥8/16 seeds with ≥1 floor pick AND
   guard engaged: exemptions ≥20 pooled, carePicks ≥6,
   ≥6/16 seeds with ≥1 exemption, ≥20 sick-present floor
   seed-days pooled. (Pilot actuals on 8 were 452/8/236/76/
   7/120 — these are staging floors, not effect bars.)
   Else NO-GO SUBSTRATE-INSUFFICIENT, no extension.
2. Primary: treatment lost ≤ control lost AND **sickness
   people deaths treatment < control** (strict, pooled
   paired — the killer the mechanism names) AND national
   treatment ≥ control.
3. People-deaths trade watch (tightened from pilot per
   sickfloor metric review — the family must not trade
   fever deaths for wound deaths in longer-lived villages):
   people deaths treatment ≤ max(control×1.05, control+5).
4. Guardrails: subsistence treatment ≤ control+2; wins,
   sat, full, wave5-faced each ≥ control−1; median survival
   ≥ control−5d; pantry trajectory treatment ≥ control×0.90;
   filler share ≤ control+3pp.
5. Validity: residual 0, env labels exact per leg (screen
   unset, control '2', treatment '3'), policy competent all
   legs, 0 instrument errors, proof + analyzer selftest
   green, selection recomputed from screen corpus by the
   analyzer (not hand-copied).

Class ordering on a miss: substrate → primary
(CONCEPT-DEAD: guard staged, sickness/lost/national did not
move as required) → people-trade/guardrails (GUARDRAIL) →
validity (VALIDITY). Butterfly caveat named now: pilot
margin was one village; n=16 fresh fragile villages is the
test of whether that was mechanism or luck — bars bind
either way (§14). A GO = flip-eligible (later arm decides
the flip; this arm flips nothing). A miss parks the
fragile-floor family pending a new mechanism, per sickfloor
prereg's extension rule.

Sense bars: labor division reads as people (healers and
feverish stay, others forage; objective census varied,
nobody a chore automaton); voice truthful (sick named only
when sick present — proof-asserted in sickfloor, re-asserted
by this arm's proof clone); village assessment names who
thrived/died and why in 2–3 selected villages, sense-read
from corpus (deaths, objectives, scale/table trajectory).

Balanced panel (§15) compare attached (before =2 panel,
after =3 panel, same selected seeds/policy/horizon;
pseudo-policy sickconfirm-b, case identity = seed, as
sickfloor builder); panel is instrument, these bars are
judge. Telemetry-check attempted vs scale-wall baseline on
the treatment corpus:
`node scripts/telemetry-check.js --baseline ~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/telemetry-baselines/scale-wall.json --current 'evidence/2026-12-12/perseed-sickconfirm-b-after/*.json' --metrics national,table,wins,exiled`
result quoted verbatim in evidence (recorder refusal
expected, as sickfloor), baseline never rolled. Metric
review section in evidence (§14). Findings in evidence only
(coordinator appends sim-findings.md).

Instruments: scripts/sickconfirm-field-driver-b.js,
scripts/analyze-sickconfirm-b.js (screen + paired modes,
--selftest), scripts/build-sickconfirm-b-panels.js,
scripts/test-sickconfirm-b.js. Corpora:
evidence/2026-12-12/perseed-sickconfirm-b-{screen,before,after}/.
