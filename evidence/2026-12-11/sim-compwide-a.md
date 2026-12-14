# Sign + launch + widened companion — EVIDENCE (arm sim-compwide-a)

Run fleshout-20261211T2315Z Loop A, axis scale-onramp.
Base abb19e3e5, prereg 006b07f0c frozen before build/
corpus, build 075431e98 [needs-eyes]. Fresh paired band
190101-190116 preregistered; pilot 190101-190108 x 120d
death-aware win-truncated run, extension rule NOT met,
judged pilot 8 scaled per prereg (confirm half not run).
Substrate exactly signlaunch's with SIGNLAUNCH=1 BOTH legs
(SIGNSCHOLAR=1 MEETSUPPLY=1 W5SEEK=1 DEEDPARTY=0,
DOORCHOICE=1 DOORPERSON=1, defaults asserted), control
COMPWIDE=0, armed COMPWIDE=1 — only delta. Proof
scripts/test-sim-compwide-a.js 6/6 pre- and post-corpus;
signlaunch proof regression 8/8. One pre-corpus instrument
fix after prereg commit: analyzer COMPWIDE_RE case
([Ww]alk) — caught by proof, before any corpus seed ran.
Telemetry vs scale-wall baseline attempted — REFUSED
recorder-corpus exit 2 (known); baseline NOT rolled.
Heartbeat post-corpus timed out at 30s (registry jam,
known; earlier heartbeats OK).

## Verdict vs frozen bars (§14 binding, pilot 8 scaled): NO-GO
- EXTENSION NOT MET: errors 0, control sat 8/8, eligible
  5/8, faced 9>=9-1, sat 8=8, lost 0<=0+1, no-companion
  blocks 0<=0 — BUT armed compWideLaunches 0 (bar >=1).
  Confirm half not run; pilot judged. No re-scoring.
- GATE PASS (pilot): corpus 16/16, errors 0, control sat
  8/8, eligible 5/8.
- PRIMARY deed-met FAIL: armed 3/8 = control 3/8
  (scaled bar +1).
- MECHANISM FAIL: compwide launches on deed-unmet seeds
  0 (bar >=1 pilot / >=2 pooled) and no-companion blocks
  0 armed vs 0 control (bar: reduced). The lever never
  had an occasion: signlaunch itself launched 2x on 2
  seeds with ZERO blocks of any kind in control — every
  signlaunch try in this pilot found an old-eligible
  companion. Contrast signlaunch pooled 16: 8 blocks,
  all no-companion. Block incidence is band-lumpy, and
  this pilot drew none.
- VOICE PASS (vacuous in corpus): compwide lines 0=0,
  signLaunchVoices 2 = launches 2 both legs, self-third
  0. Ask voice exists only in proof fixture (below).
- IDENTITY PASS: control compWide stats 0; trajectories
  identical on all 8 seeds (seat/days/deaths/faced equal,
  panel deltas all 0); proof =0/unset exact old incl.
  planted widened-only broken control, inert without
  SIGNLAUNCH, trust<10/unarmed excluded, non-widened
  preferred.
- GUARDRAILS PASS: faced 9>=9-1, wins 8>=8-1, lost
  0<=0+1, starvation 0<=0, median 92>=92-5.
- Enablement per prereg: NO-GO -> COMPWIDE stays opt-in
  =1 only, default OFF, landed with evidence. Unset/=0
  exact old. SIGNLAUNCH default untouched.
- PANEL §15: review_required (8 paired competent, 120d,
  COMPWIDE declared intervention; compare attached
  compwide-panel-compare.md). Every paired delta exactly
  0 (table win/entry/sitting 1.0, national 1.0, deaths
  73.75/run both); review_required is the unobserved
  luck metrics, not a regression. Panel = instrument,
  bars = judge; corroborates lever inert on this band.

## Wall numbers (pilot 8 paired, identical both legs)
National 8/8, regional 8/8, lesser-ever 8/8, full-ever
2/8, sat 8/8 (6 lesser + 2 full), wins 8/8, wave4 8/8,
wave5-unlocked 5/8, faced pooled 9, deed-met 3/8,
median gameDays 92, lost 0/8, vp deaths 31, starvation
0, total deaths 590. Death causes identical: expedition
214, villager combat 234, combat 112, monster 8, the
wild 5, wound 3, sickness/dehydration/ambush/contest/
stranger 2 each, rest 1 each. Eligible 5/8 (3 seeds
never unlock wave 5: 190101, 190106, 190107). Sign
supply: signs noted 19, scholar signs 5; meetDirected
4 on 2 seeds, directed-on-deed-unmet 3 on 2 seeds;
signLaunch 2 launches/2 seeds, blocks 0, no-companion
0; compWide 0. Holder-days (w5seek) 99, party-stage 43.

## Mechanism read
The widening is built and proven in fixture (widened-only
companion — non-ranger, trust 12, present, armed — walks
under COMPWIDE=1, stays under =0/unset), but the pilot
band gave it nothing to widen: no signlaunch try ever
reached the companion gate and failed it. The seeds that
did not convert lacked earlier links, not companions:
190102 held a w5seek plan 22 party-days with zero signs
noted and faced 0; 190103 unlocked wave 5 only d90, sat
d90, holder-days 0; 3/8 never unlocked. Kill class:
killed-at-pilot, mechanism UNTESTED in corpus — not
concept-dead (fixture fires, signlaunch-era blocks were
real), and not evidence for the triple either. The
binding constraint on this band was sign supply / unlock
timing upstream of the companion gate.

## Sense-test
No compwide ask line fired in corpus; the only ask voice
is the proof fixture: Peyton finds Francisco at Haven.
"Fresh Producer sign, deed still short. Walk it with me
— we meet one together, or we come home and say so."
Francisco agrees: "Together, then." — a person asking a
present neighbour, no profile/trust claim, truthful by
construction. Corpus signlaunch lines read people-like
and truthful in shape: 190105 d76 Trond: "Irma, with me.
Ji met The Editor east of here today. The ledger wants
two different Producers faced and we have faced only one
kind so far — we walk that sign now, while it is fresh."
190104 d89 Elif to Addison: "You met The Timeslot south
of Haven, yesterday... the deed is still short — we have
faced only one kind so far. We go and meet one." then
d91 empty return, d92 directed again — a village working
sign ground, not a script. No spam (2 signlaunch lines
pilot, cooldown-bounded).

## Village assessment
190104: unlock d80, signs 9, signlaunch d89 (Elif +
Addison on Addison's own Timeslot sign), directed again
d92, faced 3, sat lesser d97 — deed met by contact,
companion never scarce. 190102: unlock d74, holder waits
22 party-days, signs noted 0, faced 0, sat lesser d96 —
the blank was a sign to walk, not a person to walk with.
Blank filled: widened-companion fallback inside
signlaunch, gated + voiced + proven. Blank documented:
on this band the companion gate never binds; sign supply
and unlock timing bind first.

## Residuals / next blanks
1. Triple still untested in corpus: needs a band/substrate
   where signlaunch no-companion blocks actually occur
   (signlaunch band: 8 pooled; this pilot: 0). A successor
   should screen block incidence first or pre-register
   pooled-16 unconditional with the cost named.
2. Sign supply on holder seeds: 190102 22 party-days, 0
   signs — sign noting, not companion eligibility, bound
   that village.
3. Unlock timing: 3/8 never unlock wave 5, 190103 unlocks
   the day it sits — deed window anatomy unchanged.

## Metric review (§14)
Primary + mechanism bars held as frozen and the pilot
gate did its job (killed an invisible effect before
confirm spend, per §9). The extension rule's
compWide>=1 sniff is the right shape but makes the
verdict hostage to block incidence in 8 seeds: with
control blocks 0, mechanism could not pass at any effect
size. Next run: pre-register either (a) a block-incidence
screen (run pilot, extend only if control no-companion
blocks >=2, else re-band) or (b) pooled 16 unconditional
accepting the spend — and say which before corpus.
Convergence: killed-at-pilot — lever built/proven, corpus
occasion zero, deed-met flat; choke on this band is sign
supply + unlock timing. Not converged.

## Findings lines for coordinator (append to sim-findings.md)
- [open] 2026-12-11 — scale-onramp — sign+launch+widened-companion (COMPWIDE) pilot NO-GO: compwide 0 launches because control signlaunch blocks were 0/8 seeds (every try found an old-eligible companion), deed-met 3=3, trajectories identical; triple untested in corpus, fixture-proven (sim-compwide-a).
- [open] 2026-12-11 — win-plan — signlaunch no-companion block incidence is band-lumpy (8 pooled on 188101-116, 0 on pilot 190101-108); companion-gate arms need a block-incidence screen or unconditional pooled-16 in prereg (sim-compwide-a).
