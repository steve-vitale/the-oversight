# ASKSWEEP+ASKGATE flip re-test, need-screened — PREREG (arm sim-askneed-a, FROZEN)

Run fleshout-20261219T0315Z Loop A, axis scale-onramp.
Base f49beda20. Canon read: docs/CANON.md — no canon
doc covers dawn-ask launch gates / their default flip
by name (askscreen prereg same finding). MEASUREMENT
§§9-12,14-15 standing. Prior read fully:
sim-askscreen-a.md + prereg (pilot NO-GO sole miss
never-launch 8->6 vs -3; launches 0->5 pass; selection
selected binding not need: 3/6 residuals already
vets>=2, 276113 diplomacy-bound; named successor =
this arm). ZERO src/js change, NO flip in-arm either
way: GO earns a flip arm next; NO-GO leaves stack
opt-in. Territory only scripts/*askneed*,
scripts/test-sim-askneed-a.js,
evidence/2026-12-19/sim-askneed-a* + corpora/panel.
No competent.js/table.js/win-plan.js edits.

SUBSTRATE CHANGE DISCLOSED: capflip landed since
askscreen — CAPSPEND/CAPRESERVE/CAPDAMP are now
default ON in shipped code (table.js: unset = ON,
=0 opt-out). This arm leaves all three UNSET in both
legs + panel (askscreen pinned =0 to isolate the
then-sibling flip). Incidence/conversion therefore
NOT directly comparable to askscreen's CAP-off pool;
that is the point — a flip decision must price the
stack on today's shipped substrate. ASKSWEEP/ASKGATE
explicit 0 control / 1 treatment. Other opt-ins
(ASKATWARM/LEADRESTRAINT/OPINIONWARM/HEALHANDS and
askscreen's pinned-off set) unset=off or =0 exactly
as askscreen driver, env pins recorded per seed in
flags{} and asserted in-driver. Competent policy,
150d death-aware win-truncated horizon (askscreen
median 90-93; never fixed 200).

## Screen (frozen, before any sim)

Pool 280101-280148 (48 seeds). Freshness re-verified
whole-token: git grep -lwE '2801(0[1-9]|[1-4][0-9])'
over evidence/**/*prereg*.md + scripts/ + docs/ +
src/ = no hits; git grep -lwE '280101|280148' over
evidence/ = no hits; no forbidden/seed list files in
goal hidden_files matched (grep -rl whole-token over
*forbid*/*seed* there = no hits). Deep perseed-json
numeric value collisions not searched — value
collisions are not seed use (askscreen precedent;
disclosed). Control-only screen: LEG=control
(ASKSWEEP=0 ASKGATE=0 LAUNCHCENSUS=1), substrate as
above. Screen control files ARE the paired control
leg (identical leg/env; no rerun).

SELECTION RULE (frozen, seed order, no ranking):
selected iff ALL of, in control screen corpus
(daily gate census rows with day <= endDay, askscreen
classify fields verbatim):
(a) never-launch: vetaskLaunches == 0;
(b) binding with gate-would-open stretch: max
    consecutive binding dawns >= 8, binding dawn =
    defer5.deferred AND rd5.short includes
    'veterans' (askscreen verbatim);
(c) heard-or-pool present: >= 1 binding dawn whose
    deepest census code is NOT heard-none and NOT
    pool-none (askscreen verbatim);
(d) NEED — vets<2 during the binding stretch: a
    consecutive binding stretch of >= 8 dawns exists
    where EVERY dawn has w4KillersLiving < 2
    (maxConsecNeedBinding >= 8; w4KillersLiving is
    the field askscreen's vets2ever/maxLivingVets
    derives from). A binding village whose stretch
    runs at vets>=2 — askscreen would select it —
    is rejected here;
(e) NOT wave5-released: max unlockedWave over gate
    rows < 5 (wave5 never released in control; the
    276106/107/119 already-released class);
(f) NOT diplomacy-bound: NOT (national == false
    AND max standing.diplomacy over gate rows == 0)
    (the 276113 national-miss/diplomacy-0 class;
    national = any daily nationalLive, classifySeed
    verbatim). National villages with diplomacy 0
    and national-miss villages with diplomacy > 0
    remain eligible.
Pricing (retrospective, askscreen CAP-off corpus,
rule applied exactly): 6/48 selected (276102/112/
118/122/123/145) = 12.5% vs askscreen's 19/48.
48 seeds expect ~6; P(selected>=8) is well under
half on that rate — screen-gate NO-GO is a live,
priced outcome, and CAP-default-ON substrate may
move incidence either way. That is the measurement:
need-addressable incidence on today's substrate.
SCREEN GATE: selected < 8 = screen-gate NO-GO, no
paired spend, verdict = incidence selected/48 +
pool size needed at observed rate (ceil(8/rate),
and ceil(16/rate) for pooled). No silent pool
extension. Selected >= 8: paired pilot = first 8
selected (seed order).

## Paired pilot + extension (frozen)

Treatment on selected seeds: ASKSWEEP=1 + ASKGATE=1
+ LAUNCHCENSUS=1, substrate otherwise identical
(CAP trio unset both legs). Identity: equiv
(LAUNCHCENSUS=0) and gatealone (ASKGATE=1,
ASKSWEEP=0) on first 2 selected seeds, whole-file
identical to screen control modulo leg/flags/anchor
(+census equiv). EXTENSION: pilot GO on ALL bars
AND selected >= 16 -> treatment on next 8 selected,
pooled 16 judged on pooled bars; final verdict
pooled. Pilot GO with selected 8-15 = GO at 8.
Pilot NO-GO = killed-at-pilot, extension unspent,
no re-scoring (§14).

## Bars (frozen, §14 binding; pilot 8 / pooled 16)

PRIMARY METRIC: never-launch conversion breadth —
treatment never-launch count vs control (by
construction control = 8 pilot / 16 pooled).
GO threshold: <= 5 pilot (-3) / <= 11 pooled (-5),
askscreen bars carried verbatim. Launches is the
co-bar (concentration guard, askscreen lesson:
+5 launches on 2 villages passed launches while
breadth failed).
GO iff ALL:
- gate: errors 0, flags exact (incl CAP trio null/
  unset, opt-ins off), identity exact (equiv +
  gatealone, 2 seeds);
- launches >= control + 3 pilot / + 5 pooled;
- never-launch <= control - 3 pilot / - 5 pooled
  (PRIMARY);
- people deaths <= ceil(control x 1.10) (askscreen
  PRIMARY guardrail verbatim); report people-per-
  launch-gained (n/a if dLaunches <= 0);
- wins/national/sat/fullEver/wave5 each >=
  control - 1;
- lost <= control + 1;
- median gameDays >= control - 5;
- heavy-contact-lost verbatim: NO seed where
  treatment village lost AND control same seed not
  lost AND treatment contacts >= 4.
Conversions/counter-conversions named seed-by-seed;
gate open/blocked days + binding stretch reported.
Report-only: asks, contacts, directed/blind, sweep
tries/launches, heard-none dawns + share,
starvation, causes, maxLivingVets/unlockedWave/
diplomacy per selected seed (need audit).
§15 panel: balance-panel competent on paired seeds
(pilot 8; pooled 16 if extended), ASKSWEEP+ASKGATE
declared intervention flags, LAUNCHCENSUS=0 both
panels, substrate env both legs incl CAP trio unset,
need-screened selection disclosed, attach compare
.md/.json + panel.json.gz pair. Panel instrument,
bars judge. If screen-gate NO-GO: no paired panel
(no paired seeds exist — panel on unselected pool
would price a different question); screen-pool
organic wall reported instead, labeled organic.
Telemetry vs scale-wall baseline attempted verbatim
on treatment perseed glob if treatment runs, else
on screen control glob; recorder refusal recorded,
baseline NOT rolled without adjudication.

## Reporting

Screen incidence/selection + screen-pool organic
wall (labeled organic) vs paired need-screened wall
(labeled screened, NOT organic rates): national/
sat(full+lesser)/wins/wave4/wave5/median/lost/
people+causes/starvation, launches/never/contacts/
asks, gate open/blocked, sense-read of ask voices
(truthful veteran count/sign/trick, robotic tells),
village assessment (who thrived/died why),
reachability verdict, metric review §14,
convergence state, findings lines for coordinator
(tracker/sim-findings NOT edited).
