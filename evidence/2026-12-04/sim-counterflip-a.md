# Counter-answer enriched flip re-judge — EVIDENCE (arm sim-counterflip-a)

Run: fleshout-20261205T0215Z (Loop A), back-to-back round 2.
Axis: scale-onramp. Base master 141e07d31; prereg 33fda3595
(frozen before sims); instruments 241bce268. Corpus:
evidence/2026-12-04/perseed-counterflip-a/ (32 cells: 16 seeds x
talkonly/paired, 150d, competent verbatim + talk, TIERSTRIKE=1 +
PARTYSTART=1 pinned both legs, RAISER_SEAT unset, talkonly
COUNTER_ANSWER=0 explicit / paired =1). Summary:
counterflip-summary-counterflip.json. Panel:
counterflip-panel-{before,after}.json.gz +
counterflip-panel-compare.{md,json}. Instrument errors 0,
reconcileBad [].

Pilot (§9): 8 seeds (3 known-stall + 150501-150505) both legs
first; sniff PASS — talk-only counters staged on 4 seeds
including 3/3 known-stall (bar >=2 incl >=1 known) — then the
remaining 8 fresh seeds. A VM restart killed pilot shards
mid-run; missing cells re-run from verified file list, no cell
duplicated (driver overwrite refusal), corpus anchor uniform.

## Verdict: FLIP-GO — every frozen bar passes; COUNTER_ANSWER default flipped ON

Judged ONLY against the frozen prereg (§14). No re-scoring.

| Bar | Frozen threshold | Result | Pass |
|-----|------------------|--------|------|
| GATE counters talk-only | >=3 seeds incl >=2 known-stall | 5 seeds (150261/150270/150274 known 3/3 + fresh 150505/150513) | YES |
| P1 pending-counter days | paired down >=80% (<=0.20x talk) | 715 -> 6 (-99.2%) | YES |
| P2 second links | paired >= talk-only | 16/16 vs 12/16 | YES |
| G-starv rate | paired <= talk + 0.15/100d | 0.086 = 0.086 (2 vs 2 deaths, 2,338 village-days both) | YES |
| G-deaths rate | paired <= talk + 2.0/100d | 68.05 vs 68.73 (allowance 70.73; paired LOWER) | YES |
| G-panel community loss | no regression_signal | 0.1875 -> 0.1875, no_material_signal; no regression_signal anywhere in panel | YES |

Per the pre-registered flip rule, counterAnswerOn() in
scripts/policies/competent.js now defaults ON
(process.env.COUNTER_ANSWER !== '0'); COUNTER_ANSWER=0 is the
explicit opt-out, =1 also on. Proof test-counterflip-a.js
14/14 before corpus, after corpus, and after the flip (ok 12
asserts unset-default matches shipped source, 0 always off,
1 always on — observable staged-counter clear-vs-stall in
ok 13). COMPETENT_TALK untouched (separate flag, still
default off, set on both legs here). No src/js change.
Commit carries [needs-eyes].

This closes the pairconfirm2 HELD honestly: that arm failed a
starvation COUNT clause by one death (6 vs allowance 5); the
rate-form clause proposed between runs (counterrejudge prereg)
was frozen here before any sim, and on this band starvation is
flat (2 vs 2, same seeds 150506/150509 both legs — the answer
habit starved nobody). Counterrejudge's vacuity and
stallprobe's DIAG-GO are both explained by the same fact:
counters stage on ~5/16 enriched seeds (2/13 fresh here,
4/13 fresh in pairconfirm2, 0/16 counterrejudge, 0/5 stallprobe
fresh) — rare enough to vanish from a blind band, common
enough to stall a third of villages that meet one early.

## What answering bought (plain words)

Five villages were named a price in their first week
(d6/d6/d6/d7/d16, scores in the 39-52 counter band). Talk-only,
that price sat on the table for the whole season: 715
pending-counter days, 91 blocked re-knocks, four of the five
ending with a single link and no second link at all (150270
got its second via ladder, viaRaise 0). Paired, somebody went
back the next morning every time: 6 answers, 4 sweetens formed
(1,500 kcal each, 6,000 total; re-judgments 72/76/51/52 — the
51/52 pair still formed at Haven's terms, the gift talks even
when the score stays in the counter band), 2 walk-aways
(150270 twice, thin pantry, then accepted later at higher
scores). Every stall cleared (uncleared []), second links
12->16 of 16, via-raise second links 30->48, link total
54->72, polities 9->14. The eleven seeds where no counter
staged are identical across legs, as they should be: the flag
is a guard at a door nobody knocked on. Deaths fell slightly
(1,607 -> 1,591; villager 1,509 -> 1,485) — clearing stalls
did not cost lives on this band, and 150505 even gained wave 5
(talk-only stuck wave 4, standing 150, 1 link; paired wave 5,
standing 796, 6 links).

## Wall numbers (both legs, 16 seeds, 150d)

| metric | talk-only | paired |
|---|---|---|
| national / table-sittings / wins | 0/16, 0/16, 0/16 | 0/16, 0/16, 0/16 |
| table invitations (panel raw) | 16/16 | 16/16 |
| wave-4 / wave-5 unlocks | 16/16, 14/16 | 16/16, 15/16 |
| median survival / survivors | 150d, 13/16 | 150d, 13/16 |
| scale ranks | regional 16/16 | regional 16/16 |
| polityEver | 9/16 | 14/16 |
| second links / via-raise / link total | 12/16, 30, 54 | 16/16, 48, 72 |
| deaths/100d (total / villager) | 68.73 / 64.54 | 68.05 / 63.52 |
| starvation/100d | 0.086 (2) | 0.086 (2) |
| pending-counter days / blocked | 715 / 91 | 6 / 0 |

The wall above the counter stands exactly where stallprobe
left it: every village regional, every village invited to the
table, none national, none seated, none won. Answering
counters buys links and polities (9->14), not scale rank.
Regional->national conversion remains the binding blank.

## Per-seed table

| seed | leg | days/end | wave | standing | links | 2nd (viaRaise) | maxPend | fresh/blocked | answers | deaths (vill, starv) |
|---|---|---|---|---|---|---|---|---|---|---|
| 150261* | paired | 150 surv | 5 | 425 | 5 | YES (4) | 1 | 1/0 | 1 sweeten-formed | 109 (101, 0) |
| 150261* | talkonly | 150 surv | 5 | 500 | 1 | no | 143 | 1/24 | 0 | 123 (119, 0) |
| 150270* | paired | 150 surv | 5 | 531 | 4 | YES (2) | 1 | 2/0 | 2 walk | 63 (59, 0) |
| 150270* | talkonly | 150 surv | 5 | 395 | 2 | YES (0) | 137 | 1/5 | 0 | 57 (55, 0) |
| 150274* | paired | 150 surv | 5 | 500 | 3 | YES (2) | 1 | 1/0 | 1 sweeten-formed | 101 (98, 0) |
| 150274* | talkonly | 150 surv | 5 | 575 | 1 | no | 145 | 1/14 | 0 | 128 (124, 0) |
| 150501 | both | 150 surv | 5 | 446 | 5 | YES (4) | 0 | 0/0 | 0 | 81 (73, 0) |
| 150502 | both | 150 surv | 5 | 721 | 5 | YES (3) | 0 | 0/0 | 0 | 104 (101, 0) |
| 150503 | both | 150 surv | 5 | 431 | 5 | YES (4) | 0 | 0/0 | 0 | 129 (126, 0) |
| 150504 | both | 150 surv | 5 | 610 | 3 | YES (2) | 0 | 0/0 | 0 | 94 (86, 0) |
| 150505 | paired | 150 surv | 5 | 796 | 6 | YES (5) | 1 | 1/0 | 1 sweeten-formed | 82 (75, 0) |
| 150505 | talkonly | 150 surv | 4 | 150 | 1 | no | 145 | 1/32 | 0 | 68 (68, 0) |
| 150506 | both | 150 surv | 5 | 602 | 5 | YES (3) | 0 | 0/0 | 0 | 164 (155, 1) |
| 150507 | both | 150 surv | 4 | 199 | 4 | YES (2) | 0 | 0/0 | 0 | 107 (101, 0) |
| 150508 | both | 142 lost | 5 | 472 | 4 | YES (3) | 0 | 0/0 | 0 | 97 (88, 0) |
| 150509 | both | 150 surv | 5 | 477 | 5 | YES (3) | 0 | 0/0 | 0 | 92 (87, 1) |
| 150510 | both | 115 lost | 5 | 502 | 3 | YES (1) | 0 | 0/0 | 0 | 96 (86, 0) |
| 150511 | both | 131 lost | 5 | 555 | 5 | YES (3) | 0 | 0/0 | 0 | 77 (69, 0) |
| 150512 | both | 150 surv | 5 | 427 | 4 | YES (2) | 0 | 0/0 | 0 | 92 (80, 0) |
| 150513 | paired | 150 surv | 5 | 822 | 6 | YES (5) | 1 | 1/0 | 1 sweeten-formed | 103 (100, 0) |
| 150513 | talkonly | 150 surv | 5 | 600 | 1 | no | 145 | 1/16 | 0 | 98 (91, 0) |

* known-stall deliberate reuse. All regional; propose judgments
paired 59 accept / 6 counter / 0 decline (65), talk-only
41/5/0 (46) — decline band never fired either leg (picker
property, carried). Talk: paired 7,048 talks / 20,903 deep
turns; talk-only 7,055 / 20,896; linkPicks 66 vs 137 (the
stall manufactures futile asks, same signature as pairconfirm2).

## Sense-test (SENSE-TESTING LAW)

Staging, 150505 talk-only d6: "⛓️ Stonebridge doesn't say no.
They say: 'They won't bow to Haven. But they'll TAKE Haven —
5,000 kcal/week, them primary. That's the offer.' The table
is set — accept their terms, sweeten the offer, or walk
away." A neighbour naming a price and a hierarchy — people,
not a refusal. Talk-only, that offer then sits unanswered
145 days through 32 blocked re-knocks and NO villager ever
mentions it again: the unanswered-counter silence blank is
unchanged and is now the main voice debt on this path — the
flip makes the competent scholar answer, but a player who
doesn't answer still hears nothing about the open table for a
season. Paired d7: "You send Stonebridge 1,500 kcal of
Haven's food — no strings, just weight behind your words. The
gift talks. Stonebridge reconsiders — at YOUR terms, Haven
primary as you asked." And the walk, 150270 d17+d25: "You
walk away from Thornfield's table. They'll remember you came
— and what you wouldn't pay." Both exits read like a person
deciding; sweetenvoice's lines carry the exchange end to end.
Capture fix verified live: counterSays holds only staging +
answer lines on counter seeds (2-4 lines), zero galactic
"THE TABLE IS SET" false captures in 32 cells (stallprobe
finding fixed by dropping the bare 'table is set' term —
staging also carries won't-bow/they'll-TAKE). One noise line
remains: "frost sweetens them" (Jerusalem Artichoke, 150502
both legs) via the bare 'sweeten' term — harmless, noted.
Early talk still template-repetitive ("Why should I listen to
you? (Trust too low.)" verbatim across villagers d1-2) —
known pool wart, not this arm's blank. No robotic behavior
beyond template repetition; refusals still never happen
(0 declines in 111 propose judgments).

## Village assessment

Who thrived: the answered villages — 150513 (standing 822,
6 links paired vs 600/1 talk-only) and 150505 (796/6/wave-5
vs 150/1/wave-4) are different villages once the table is
answered. Who stalled: talk-only, the same five spent the
season regional with one link apiece, asking and being told
yes-then-no 91 times. Who died: 13/16 survived both legs;
150508/150510/150511 lost (d142/d115/d131) identically both
legs — no counter ever staged there, the answer habit is
irrelevant to their deaths. Deaths are combat-shaped
(villager combat 574-590, expedition 474-485, combat 328
both legs); starvation is 2 deaths in 2,338 village-days.
Missing capability is not food, survival, links, or polities
anymore — 14/16 polities paired and still 0 national. The
blank that matters is whatever converts polity+standing+
links into the national rung.

Blanks filled: COUNTER_ANSWER default (the flip itself);
galactic table-is-set capture noise. Blanks documented:
unanswered counter silent in-world for a season; decline band
never fires; regional->national conversion.

## Balanced panel (§15)

16 seeds, 150d, competent; before COUNTER_ANSWER=0, after =1,
intervention declared; COMPETENT_TALK/PARTYSTART/TIERSTRIKE=1
both. Compare counterflip-panel-compare.md: decision
review_required, 16 paired cases. Community loss 0.1875 ->
0.1875 no_material_signal (G-panel PASS). NO regression_signal
on any metric. Stallprobe's living-NPC watch did not
reproduce as a signal: mean sampled living NPCs 7.728 ->
7.547 (delta -0.181, interval -0.577 to 0.074,
no_material_signal). Village deaths/run 100.44 -> 99.44,
national/table/win 0->0, invitations 16/16 both, sittings
0/16 both. Regression watches: first-bearer day-30/60,
player deaths/run 6.125 -> 6.625 — investigation notes, not
bars; corpus villager deaths fell. Panel is instrument, not
judge (§15), except the pre-registered community-loss clause,
which passes.
Telemetry check vs scale-wall baseline: tool refuses
recorder-corpus input (anchorCommit rows) — same shape as
prior arms; baseline NOT rolled, no LOUD lines exist.

## Proof and landing

- Prereg 33fda3595; instruments 241bce268; proof
  scripts/test-counterflip-a.js 14/14 BEFORE corpus, 14/14
  AFTER corpus, 14/14 after flip (default ON printed).
- Corpus 32/32 cells, anchor 241bce268 throughout (driver
  HEAD at run time), 0 instrument errors, reconcile bad 0.
- Flip: scripts/policies/competent.js only, [needs-eyes].
  Prior arms' proofs whose talkonly leg merely unsets
  COUNTER_ANSWER (stallprobe/counterrejudge/pairconfirm2
  drivers) will now read default-ON on that leg — expected
  flip breakage, none on the green list; future drivers must
  pin =0 explicit like this arm's.
- Heartbeat lock-refused twice (>120s registry lock), retried
  successfully between; noted, not blocking.
- No push/bump/merge from this arm; coordinator owns landing.

## Metric review

Metrics held — every bar was judgeable and none was close
except by design (P2 +4, P1 -99%, guardrails flat-to-better).
The rate-form starvation clause did its job: it neither
blocked on one diverged seed (pairconfirm2) nor waved through
real harm (starvation was literally identical). Two proposals
for NEXT runs, not this one: (1) second-links is saturated
(16/16 paired) — future diplomacy bars belong on the
polity->national layer; (2) the deaths guardrail here counted
total deaths including monsters (holderlaunch-b finding,
2026-12-05) — on this non-combat lever it was harmless
(paired lower anyway), but future preregs should use
villager/person deaths + community loss.

## Next blanks, in order

1. Regional->national conversion: 14/16 polities, 16/16
   regional + table-invited, 0 national. The counter wall is
   closed and flipped; this is the wall now.
2. Unanswered-counter voice: a pending counter should nag
   in-world (villager mention / reminder line) instead of
   145 silent days — matters more now that answering is the
   competent default and not answering is the player's choice.
3. Picker that can say no (0 declines in 111 judgments);
   ladder/counter bypass — carried design questions.

## Convergence

**FLIP-GO — converged as a landing.** COUNTER_ANSWER default
ON, opt-out =0. Scale-onramp axis itself remains open at the
regional->national rung (wall numbers above).
