# Combined FIRSTCONTACT+FRAGILESWEEP enablement — EVIDENCE (arm sim-sweepcombo-a)

Run fleshout-20261212T0715Z Loop A, axis scale-onramp.
Base 098d6a7c0, prereg 94950c58f frozen before corpus,
instruments 89ecdf835. Fresh band 216101-216116,
paired control FIRSTCONTACT=0 FRAGILESWEEP=0 vs armed
FIRSTCONTACT=1 FRAGILESWEEP=1, substrate W5SEEK=1
MEETSUPPLY=1 SIGNSCHOLAR=1 DEEDPARTY=0 SIGNLAUNCH=0
HOLDERSUCC=0, INITSTAMP default ON, 120d death-aware
win-truncated, competent policy. Pilot 8 (216101-108)
both legs, 16/16 errors 0; pilot-kill rule fired, so
judged at pilot, pooled 16 NOT run. No src change;
neither flag flipped. Proof
scripts/test-sim-sweepcombo-a.js 10/10 pre- and
post-corpus; predecessors test-sim-firstcontact-a.js
10/10, test-sim-fragilesweep-a.js 9/9 pre+post.
Summary sweepcombo-pilot-summary.json;
perseed-sweepcombo-a/ (16 files). §15 panel attached
(sweepcombo-panel-{before,after}.json.gz, compare
md/json with --intervention-flags
FIRSTCONTACT,FRAGILESWEEP: review_required screen,
village deaths 88 -> 88.375/run regression_watch,
cross-checks analyzer exactly). Telemetry vs
scale-wall baseline attempted — REFUSED
recorder-corpus exit 2 (known); baseline NOT rolled.
Index clobber after both safe-commits, repaired per
AGENTS.md. Heartbeat at start ok, end timed out 30s
(registry jam, known; no locks touched).

## Verdict vs frozen bars (§14 binding, pilot 8):
## NO-GO, killed-at-pilot, primary/contact

Pilot kill rule fired on faced: armed faced pooled
10 <= control 13, so extension denied per prereg.
GATE pass (errors 0, residual 0). MECHANISM pass
(sweeps 4 armed / 0 control; withheld 12 armed /
0 control, counted). PRIMARY FAIL: faced pooled
13 -> 10 (bar control+3 at pooled; pilot read is
-3, wrong direction), deed-met-at-sit 5 -> 4
(bar >= control). DEATHS PASS both definitions:
village deaths/run 88.0 -> 88.375 (+0.375, bar +1.0;
pilot-kill bar +2.0 not approached), total deaths
704 -> 707 (+0.43%, bar +3%). GUARDRAILS pass:
wins 8 = 8, national 7 = 7, full-ever 2 = 2,
wave5-unlock 5 = 5, lost 0 = 0, starvation 2 -> 1
(bar <= control+2), person deaths 55 -> 44,
median gameDays 92 = 92. VOICE pass (sweep voices
4 = sweeps 4 = lines 4, control 0; withheld voices
5 = captured 5, control 0). Kill class (§14a): not
concept-dead for sweep contact (predecessor bands
showed gain), not substrate-missing (sweeps and
withholding both fired) — this band's control
already converted contact without sweeps (faced 13,
deed 5/8), and armed perturbation lost contact on
the converting seeds. Enablement NO-GO: combo does
NOT earn default-ON recommendation; FIRSTCONTACT
and FRAGILESWEEP both stay opt-in. No flip attempted
in this arm per prereg (flip would need its own
default-equivalence arm anyway).

## What moved, per seed

3/8 seeds never unlock wave 5 (216103/104/105),
identical legs — unlock remains first gate.
216107 is the whole primary loss: control unlock
d74, faced 2, deed met, full seat, deaths 108.
Armed: pantry thin (3-6 days), sweep withheld
10 days, then sweeps d83 + d89 faced none, deed
unmet, sat lesser, deaths 112. The restraint held
the pair home through the window where control's
ordinary ranging met Producers, and the late
sweeps found nobody. Withholding is not neutral:
it changes who is where (and voice/RNG draws), so
a withheld-then-late sweep can be worse than
either sweeping early or never sweeping.
216106 opposite shape: sweep d49, faced 4 -> 2
but deed retained, full-ever gained (lesser ->
full), deaths 84 -> 78, person 13 -> 6 — sweep
perturbed toward a cheaper, fuller endgame while
faced count fell (extra faces beyond deed are
noise the primary counts).
216102: sweep d76, faced 2 -> 3, deed retained,
sit 90 -> 104 (+14d), deaths 77 -> 82, person
10 -> 7, starvation 1 -> 0 — contact bought with
time, seat unchanged (lesser, regional both legs;
the only non-national village).
216101: withheld 2d at pantry 5, identical
outcome (faced 3, deed, full, deaths 105) —
restraint bound and cost nothing.
216108: blocks 9 (no-companion 2), no sweep,
identical (faced 2, deed, 20 no-contact days,
ranging 12 — gate never opened despite ranging
days, same shape as firstcontact 203105).
No-contact days 43 -> 49 armed (timing 1 -> 5,
supply 16 -> 18, ranging 15 -> 13, perception
11 -> 13): sweeps barely dented ranging here
because control ranging was already converting.

## Wall numbers (pilot 8, judged n)

Control -> armed: national 7 -> 7/8, sat 8 -> 8,
full-ever 2 -> 2/8, wins 8 -> 8/8, wave5-unlocked
5 -> 5/8, faced pooled 13 -> 10, deed-met at sit
5 -> 4/8, median gameDays 92 -> 92, lost 0 -> 0,
starvation 2 -> 1, total deaths 704 -> 707,
village deaths/run 88.0 -> 88.375, person deaths
55 -> 44, sweeps 0 -> 4, withheld 0 -> 12,
no-contact days 43 -> 49. Organic-vs-shaped, plain:
these are ordinary unshaped villages under the
competent policy on the stated substrate flags
(not a shaped confirm band); in this band ordinary
villages all sit and win, 7/8 reach national, and
the full seat is gated first by wave-5 unlock
(3/8 never), then deed/contact — and on this band
contact was already happening without sweeps, so
the combo had nothing to add and perturbation to
lose. That does not move the convergence picture:
full seat 2/8 either way.

## Sense-test

4 sweep lines name holder + companion + direction,
truthful faced-none, claim no sign: 216102 d76
Ruth: "Zoe, with me. No fresh Producer sign to
walk, and we have faced none of them yet — we
sweep far west and listen. Meeting one counts,
even if we run." 216107 d89 Bernardo to Gilberto,
same template family, truthful. 5 withheld lines
name true pantry days (5, 5, 3, 3, 6) and claim
no sign: 216101 d71 Bessie "No blind sweep today.
The pantry holds about 5 days..." and Ottilie
same day "Hold the sweep... About 5 days of food
in the pantry is too thin..." — two holders
voicing same restraint same day reads choral
(same minor note as fragilesweep; each is a
stamped holder that day). Coherent, in-world,
decision legible. [needs-eyes] voice unchanged
from predecessors; no new voice in this arm.

## Village assessment

216107 armed is the blank: a village with a thin
pantry (3 days) whose holders kept saying no —
sensibly, by the restraint's logic — until the
stores allowed two late sweeps that met nobody,
while its control twin simply ranged and met two
Producers and took the full seat. The restraint
priced the pantry correctly and the calendar
wrong: it has no term for "contact window closing"
(days to sit, unlock age). 216106 thrived armed
(full seat, 7 fewer person deaths); 216102 paid
14 days for a third face it did not need for the
deed. Who died: person deaths fell overall
(55 -> 44) even as total deaths ticked up —
the combo's deaths price, the thing that killed
firstflip, did not appear here; contact did the
killing instead. Blank documented, not filled:
sweep/withhold decision lacks a contact-likelihood
/ window-closing term — sweep only when ordinary
ranging is demonstrably not converting, and do
not withhold into a closing window.

## Metric review (§14)

Bars held and bit on primary. Deaths bars (the
predecessor killer) passed comfortably — restraint
plus this band's shape kept price at +0.375/run —
but faced pooled is a noisy primary: 216106 lost
2 faces while gaining full seat and saving 7
person deaths; 216107 lost 2 faces and the deed.
Faced+3 pooled may be unreachable on bands where
control already faces 13/8 seeds (ceiling: deed
needs 2/seed, control deed 5/5 uw5 seeds here).
That is a NEXT-run metric question (deed-met or
faced-on-deed-unmet-seeds as primary), not a
re-score: pilot-kill on faced <= control was
frozen and fired honestly. Convergence: NOT
converged on enablement — combo stays opt-in;
converging only on deaths pricing (restraint
keeps price inside bar where it binds). Successor
options for coordinator: (a) window-aware
restraint (withhold only if sit not near / unlock
young) as new lever shape; (b) sweep only after
ranging-days threshold proves non-conversion
(firstflip blank, still open); (c) re-prereg
enablement on a band screened for control
non-conversion. Any needs fresh prereg + band.

## Findings lines for coordinator

- [open] 2026-12-12 — win-plan — combined FIRSTCONTACT+FRAGILESWEEP enablement NO-GO killed-at-pilot (sim-sweepcombo-a, band 216101-108): faced 13->10, deed 5->4, sweeps 4, withheld 12, deaths +0.375/run and +0.43% total (both pass), wins/national/full/wave5 flat, lost 0, starvation 2->1. Both flags stay opt-in, no flip.
- [open] 2026-12-12 — win-plan — withholding is not neutral (216107): 10 withheld days on thin pantry, then late sweeps faced none, deed+full lost vs control converting unaided. Restraint lacks contact-window term; successor shape: window-aware restraint or ranging-threshold sweep gate, fresh prereg.
- [open] 2026-12-12 — win-plan — faced-pooled ceiling: control faced 13 deed 5/5 uw5 seeds leaves +3 primary near-unreachable; 216106 faced 4->2 while gaining full seat. Next enablement prereg should consider deed-met / faced-on-deed-unmet primary.
