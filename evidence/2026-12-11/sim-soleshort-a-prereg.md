# Sole-shortfall capstone delivery actor (SOLESHORT) — PREREG (arm sim-soleshort-a)

Run: fleshout-20261211T2115Z Loop A, axis scale-onramp.
Frozen BEFORE build and BEFORE any corpus sims. Base
a8b2fb407. Canon read: docs/CANON.md; no canon doc covers
ladder-capstone delivery specifically (docs/TABLE.md covers
the table generally, capstone not at all) — ground truth is
src/js/table.js + progression.js + evidence/2026-12-11/
sim-capdeliver-a{,-prereg}.md (predecessor NO-GO
killed-at-pilot; this arm is its named next arm).
MEASUREMENT.md §§9-15 read.

## Audit: what "sole remaining shortfall" is on this substrate
Full seat (table.js tableSeat): deedGateReady().ok AND
ladder peakStage >= 3 AND capstone delivered. deed ok
(progression.js): waves distinct-faced 5/5/4/3/2 AND
contests >= 3 AND crises >= 3 AND integration stage >= 2
AND foodDeeds (sentimentTaught) AND scale national/global.
Lesser seat needs only w1>=4/w2>=4/w3>=3, contests>=2,
crises>=2, regional+, stage>=2, foodDeeds, peak>=1 — no
w4/w5 bar at all. Control actor: sitVerbDeliverFirst
delivers only inside takeSeatVerb on a preview-ready dawn
(tablePreview: tableWaiting, seat != none, day >= 90 win
floor) with deed ok, then sits the same dawn. WAITFULL/
CAPFIRST OFF on this substrate, so a preview-ready lesser
dawn sits lesser that dawn, deed or no deed.
Therefore the window where a delivery actor differs from
control is exactly the lesser-offer floor-wait (seat lesser,
preview NOT ready — in practice day < 90): control never
delivers there at any deed state. CAPDELIVER delivered on
the FIRST such dawn holding a deliverable capstone and
drained wave-5 faced 2 vs 8 (mercy window + 2 veterans
gone for the whole wait, deeds unbanked).
SOLESHORT window (audited definition): seat lesser,
preview not ready, capstone undelivered and deliverable
(ready; tribute payable >= 2), ladder peak >= 3, and every
deed term except possibly scale already met — waves,
contests, crises, stageOk, foodDeeds all true. Remaining
shortfall is then only capstone (scale met: strict sole)
or capstone + scale (scale-remaining). Why this should
not drain faced: the wave deed (incl. w5 >= 2) is already
banked before delivery, so mercy/veteran costs cannot
un-bank it; faced pooled can only lose the extra distinct
facing control banks beyond the bar. Why it could convert
full: (1) scale-remaining — mercy protection (tableActive
from delivery) holds lives/roster while scale closes to
national before the day-90 floor, paperwork already done
at the sit dawn; (2) strict-sole — capstone locked in
while payable (payable window can close if veterans die
before day 90; CAPFIRST precedent) and mercy guards the
national scale/roster to the floor. Counter-risk, stated:
mercy may also suspend the ambient contact that closes
scale, and 2 veterans leaving may dip scale/ladder-live;
that is what the guardrails judge.
Window occurs (predecessor control daily census,
182101-108): B-window days on 3/8 seeds — 182101 d76-90
scale-remaining (regional, waves 18/9/6/3/2, sat lesser
d90, never national), 182103 d75 scale-remaining then
d76-89 strict-sole (sat full d90), 182107 d80-89
strict-sole (sat full d90). Not identical to control
(control delivered only d90 sit dawn, 2 seeds) and not
NO-OPPORTUNITY. Daily census is post-daily; verb reads at
dawn, so first delivery dawn may differ by a day.

## Build (policy-side only)
SOLESHORT=1 opt-in verb soleShortVerb in
scripts/policies/competent.js, called in daily() after
capDeliverVerb, before takeSeatVerb. Gate: env on, not
over, table not done, seat lesser, preview not ready
(tablePreview null or !ready), peak >= 3 (seat detail
ladderPeakStage), deed terms waves/contests/crises/
stageOk/foodDeeds all true (scale free, recorded),
capstone undelivered; deliver first deliverable road in
SITVERB_CAPSTONES order; one attempt per dawn, honest
refusal stands; ctx soleshortAttempts/Delivered/Day/
Failed/Err + soleshortScaleAtDelivery (strict vs
scale-remaining). SOLESHORT unset/=0: env check first,
zero Game reads, zero ctx writes — exact old behavior.
CAPDELIVER=0 both legs (asserted). No price/who-pays
change (scholar-split steve-call untouched). No buy-out.
Default flip ONLY if pooled GO bars pass; else opt-in.

## Substrate / seeds / horizon
Paired identical seeds, capdeliver substrate exactly:
DOORCHOICE=1 DOORPERSON=1, DOORVOICE/DOORREACT/CAPVOICE
default ON (unset, asserted), WAITFULL/CAPFIRST OFF
(unset, asserted), SITVERB default ON, CAPDELIVER=0 both
legs. Control SOLESHORT=0 vs armed SOLESHORT=1. Driver/
analyzer cloned from capdeliver (rowSeq-fixed lineage);
delivery before-snapshot extended with deed terms, peak,
preview-ready so in-window delivery is auditable.
Pilot 8 seeds 186101-186108; pre-registered extension
186109-186116 (pooled 16) only on pilot pass (below).
Band freshness: rg -lw '18610[1-9]|18611[0-6]' over
*.md/*.js/*.txt in evidence/scripts/docs = zero hits
(control token 182101 hits). Horizon 120d death-aware
win-truncated (offer/sit window as predecessor: sit
d90-98; dead/won stop). Policy competent only.

## Bars (binding, §14)
GATE: corpus complete both legs, instrument errors 0,
control sat >= 5/8 pilot (>= 10/16 pooled).
PRIMARY (pilot): full-ever armed >= control + 1.
MECHANISM (pilot): >= 2 armed deliveries IN WINDOW
(before-snapshot: seat lesser, preview not ready, peak
>= 3, waves/contests/crises/stageOk/foodDeeds true,
delivery day < sit day).
GUARDRAILS (binding, pilot and pooled): wave-5 faced
pooled armed >= control - 1 (the drain bar); sat armed
>= control; wins armed >= control; lost armed <=
control; starvation armed <= control + 2; veterans-at-
sit pooled armed >= control - 2*(armed tribute
deliveries) - 2 (raw veterans both legs reported;
predecessor metric review noted this floor is slack —
faced bar is the binding drain read).
VOICE: every armed delivery voiced by the game's own
delivery lines; silent/lying delivery = guardrail fail.
Primary/mechanism pass + any guardrail fail = NO-GO,
drain named. EXTENSION: confirm seeds only if pilot
primary + mechanism + all guardrails pass, errors 0.
POOLED GO (16): full-ever armed >= control + 2,
mechanism >= 4, all guardrails pooled -> flip SOLESHORT
default ON (=0 exact old). Pilot pass without pooled GO
-> opt-in stays, say so. No extension -> killed-at-pilot
or parked per §14a taxonomy, classified in evidence.

## Panel / telemetry / proof
§15 balanced panel compare attached (competent, pilot
seeds or pooled if extended, 120d, substrate env,
SOLESHORT declared intervention); panel blind to
full-vs-lesser — instrument only, bars judge. Telemetry
deviation attempted vs scale-wall baseline; refusal/LOUD
reported, baseline NOT rolled. Proof
scripts/test-sim-soleshort-a.js pre-corpus: identity off
(zero reads/writes, throwing fake Game), in-window
strict + scale-remaining delivered, broken controls
(waves unmet / peak < 3 / preview ready / payable-short
/ already-delivered / refusal stands -> no delivery).
Evidence carries metric-review section (§14).
Convergence: converging | converged | parked |
killed-at-pilot.
