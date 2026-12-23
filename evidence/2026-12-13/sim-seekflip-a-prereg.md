# Capped-stack flip re-price — PREREG (arm sim-seekflip-a, FROZEN)

Run fleshout-20261213T0215Z Loop A, axis scale-onramp,
flip re-price FIRST blank from sim-seekdecay-a.
Base a78f6cd12. Canon read: docs/CANON.md,
docs/MONSTER-WAVES.md (wave 4 Mirror Draft, wave 5
Producers, readiness veterans bar: 2 living wave-4+
killers for wave 5), docs/TABLE.md + docs/SCALE.md
(named in seekdecay/signflip preregs' area),
docs/MEASUREMENT.md §§9-12,14-15,
evidence/2026-12-13/sim-seekdecay-a.md + prereg,
evidence/2026-12-12/sim-signflip-a.md + prereg,
sim-signweight-a.md. No canon doc covers a wave-4
sign hunt or its default flip by name; shape is the
seekdecay evidence's named successor. Territory:
src/js/win-plan.js + src/js/villager-agency.js only
(plus own scripts/evidence). competent.js and
villager-objectives.js NOT touched (Loop B live:
sickconfirm/courtwarm; journey-scale also live).
No monster stat, deed, win-price, or gate change.

## Why (signweight GO, signflip NO-GO, seekdecay GO)

Signweight pooled 16: directed trios convert (18
contacts / 5 directed launches) but 248109 (8
contacts) lost the village, control sat. Signflip
pilot 8 vs shipped defaults reproduced it: 251103
treatment contacts 5, village lost, control won;
people 58 > ceil(50x1.10), median 90 < 97-5.
Seekdecay pooled 16 vs uncapped stack: contacts
14 <= 49 (cut 71%), wall identical (national/wins
16=16, full 3=3, wave5 10=10, lost 0=0), but people
92 vs 86 and starvation 6 vs 2 — cap GO priced the
cap against the uncapped stack, NOT the flip against
shipped defaults. Question: is the whole capped
stack (SEEKCONTACT+VETASK+SIGNWEIGHT+SEEKDECAY)
safe to flip to shipped default, judged against
shipped defaults on a fresh band, wall+people
primary, conversion-cost tail priced verbatim?

## Legs (sole delta = the capped stack)

Control = shipped defaults: SEEKCONTACT, VETASK,
SIGNWEIGHT, SEEKDECAY all ABSENT. Treatment = all
four =1 (the flip candidate). Equiv leg = all four
=0 (identity check vs control, whole-file equal
modulo leg/flags). Both legs: shipped stack defaults
ON unset (W5SEEK DEEDPARTY MEETSUPPLY SIGNSCHOLAR
FIRSTCONTACT HOLDERBYPASS ASKVOICE INITSTAMP;
CAPVOICE/CAPVOICETRUTH unset shipped ON). Other
opt-ins pinned =0 both legs exactly as seekdecay
prereg: SIGNLAUNCH COMPWIDE HOLDERSUCC RANGERSTAMP
FRAGILESWEEP WINDOWRESTRAINT VETSEEK VETTRICK
VETREENGAGE SOLESHORT CAPSPEND FRAGILEFLOOR
CHARTERCOURT TRADEPEER. VETPAIR absent both.
Harness substrate = seekdecay driver family
(COMPETENT_TALK/PARTYSTART/TIERSTRIKE/
COUNTER_ANSWER=1, COURT_ANSWER=1 COURT_SHAPE=host,
DOORCHOICE/DOORPERSON=1, SITVERB/DOORVOICE/DOORREACT
default-ON unset), competent policy, encounter
gear/party as staged by the harness (never a fresh
un-geared scholar alone). Driver
seekflip-driver-20261213.js (seekdecay clone, legs
re-pointed, say cap 2000 kept), analyzer
seekflip-analyze-20261213.js.

## Design (frozen)

Coordinator-suggested band 257101-257116 REJECTED:
whole-token rg over evidence/ scripts/ docs/
*.md+*.js+*.json found 257107 in
evidence/2026-11-28/sitpolicy-panel-before/cases/
957baba4...json (a value, seed field 113602 — not a
seed use, but collision per instruction = fresh
band). 258101-258116 also rejected: 258114 in four
evidence/2026-11-17 panel case jsons (seed 6).
Multi-band whole-token scan 259-264101-116 found
259112, 260103, 262106, 262109, 264115 and ZERO
hits for 261101-261116 and 263101-263116. Frozen
band: 261101-261116, whole-token verified free
across evidence/ scripts/ docs/ *.md+*.js+*.json
including preregs/screens/extensions/forbidden
lists in those trees. Paired identical seeds,
competent, 150d death-aware win-truncated horizon
(signflip/seekdecay median sit ~d90-93;
reachability question; never fixed 200). Pilot 8
(261101-108) both legs first + equiv =0 on
261101-102 (must reproduce control exactly,
whole-file modulo leg/flags). Extend pooled 16
(261109-116) ONLY if pilot gate passes (below).
Proof scripts/test-sim-seekflip-a.js green pre+post
corpus: driver flags exact, treatment gate stamp +
once-per-launch voice, decayed leg/pick weight
nothing and draw nothing extra, absent/all-=0/
layering/browser exact shipped defaults (pre-flip
code), analyzer bars on synthetic rows incl.
heavy-contact-lost pattern and people breach.
Fixtures: geared+armored trio on sign ground
(encounter gear/party a wave-4 trio carries).

## Decision rule (frozen)

GO on ALL bars below earns the in-arm default flip:
make the four-flag stack shipped default in
win-plan.js + villager-agency.js (each flag default
ON unless =0, layered as today: VETASK base,
SEEKCONTACT on VETASK, SIGNWEIGHT on
SEEKCONTACT+VETASK, SEEKDECAY on all three;
browser-safe typeof guards, browser = default ON
like W5SEEK/DEEDPARTY), [needs-eyes] in commit
messages, proof updated to flip semantics:
default-on (absent + browser) == flags-on behavior
and all-=0 == old shipped defaults on staged
fixtures, plus post-flip seed identity (driver
control-absent on 261101-102 == treatment corpus,
equiv all-=0 == control corpus, whole-file modulo
leg/flags/anchor). NO-GO on any bar: zero src
change, stack stays opt-in, successor named. No
flip on a partial pass, no re-scoring (§14).

## Bars (frozen, §14 binding; judged pooled 16 if extended, else pilot)

GATE: errors 0 both legs, classifier residual 0
both, equal n, recorded flags exact per leg,
control all va/seek/signWeight/seekDecay stats 0
(any control stack activity = INVALID), equiv =0
exact.
MECHANISM: treatment launches >= 3 AND directed
>= 2 AND directed + blind == launches AND contacts
>= ceil(launches/2) AND contacts >= control + 3
AND signWeightPicks >= 1 AND seekDecayStamps >= 1.
(Conversion + cap must both repeat vs shipped;
launches < 3 pooled = supply too thin to flip on
= NO-GO, named as such.)
PRIMARY (wall+people, pooled): wins treatment >=
control - 1 AND national >= control - 1 AND
fullEver >= control - 1 AND wave5 >= control - 1
AND people deaths treatment <= ceil(control x
1.10). (Flip confirm, not new-lever GO: one-seed
noise does not veto, but wall and people may not
regress beyond that; seekdecay people rise is
priced here, not waved at.)
GUARDRAILS (slack stated exact): lost <= control
+ 1; sat >= control - 1; median gameDays >=
control - 5; people deaths treatment <=
ceil(control x 1.10) (§14c roster rule; people
deaths, never monster deaths as lives).
CONVERSION-COST (judged, carried VERBATIM from
signflip prereg): NO seed where treatment village
lost AND control same seed not lost AND treatment
contacts >= 4 (the 248109 pattern). One such seed
= NO-GO for flip even if pooled guardrails pass —
that is the exact failure this arm prices.
Reported-not-judged: contacts per directed launch,
people deaths on contact seeds (contacts >= 1) both
legs same seeds, decay stamps/voices/legs+picks
skipped/unstamped contacts, gateW4 split,
defer5Days, vets2ever, maxLivingVetsSum,
starvation, wave4, wave5-faced, lesser, terminal
classes, deed-met (vets2ever / wave5-unlocked).
GO = all above (flip earns in-arm, per decision
rule). Any miss = NO-GO, no re-scoring, binding
term + §14a kill class named.

Pilot gate (fail = killed-at-pilot, no extension):
gate fail, OR catastrophic: wins or national down
>= 2, lost up >= 2, people total up > 25%, median
down > 10, OR heavy-contact-lost pattern in pilot
(conversion-cost term above, verbatim). Otherwise
extend pooled 16 even if pilot primary/mechanism
unmet (launch supply is rare: signflip 2 directed /
8 villages, seekdecay 11 directed / 16).

## Reporting

Wall numbers both legs: national/sat/full-ever
(+lesser)/wins/wave4+wave5-unlocked+faced/median
survival/lost/people deaths + causes (not monster
deaths as lives)/launches/contacts/directed/
deed-met, terminal classes, deferral days, va +
seek + signWeight + seekDecay stats, gate contact
split, conversion-cost table per contact seed.
§15 balanced panel before/after attached
(competent, pilot 8 seeds 261101-108, 150d,
SEEKCONTACT+VETASK+SIGNWEIGHT+SEEKDECAY declared
interventions, substrate env both legs, before leg
first; if panel cannot complete, deviation named
with attempt record, panel is instrument not
judge). Telemetry vs scale-wall baseline attempted
verbatim (metrics national,table,wins,exiled);
recorder-corpus refusal recorded verbatim, baseline
NOT rolled. Village assessment (who thrived/died/
why), sense-test quotes (directed + weight + decay
voices read like people, truthful sign/trick;
flag robotic/static), metric review (§14),
convergence state, findings for coordinator
(tracker/sim-findings NOT edited by worker).
