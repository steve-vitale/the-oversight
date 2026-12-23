# sim-medsupply-b — evidence (NO-GO PRIMARY; departure conversion binds)

Run fleshout-loop-b-20261219T0230Z, axis winnability-chain
blank 2 (medbehind SUBSTRATE-MISSING). Prereg committed before
any sim: sim-medsupply-b-prereg.md (136c359a7). Lever commit
83a24f8c5 [needs-eyes]. Canon: CANON.md, DISEASES.md,
MEASUREMENT.md §§9-12,14-15. Convergence state: parked
(NO-GO at pilot; no flip, MEDSUPPLY stays opt-in).

## Audit summary (how supply worked before this arm)

Medicine existed only as rare ruin/building loot: one home
ruin (d<=3 of Haven), 8% chance of ONE medicine bottle
appended last in its loot; beyond-board buildings likewise
8% but villager node movement clamps to the 9x9 board. Only
the scholar ever searched ruins (FIFO loot, medicine last);
no villager code touched ruin loot, and no known-ruin
perception store existed (mapmem = corpses, sightings =
fought tiles, know.places = coordinate-free flavor). Deposit
was scholar-only donateMedicine; duty channel 2 reads only
stash-pharmacy cure kinds. Taxonomy audit: 'bad belly' /
'food poisoning (raw)' are meal-vector sick records with no
villagerDiseaseId; DISEASES.md canon assigns them no cure
mapping, so none was built (documented finding below).

## Lever built (opt-in MEDSUPPLY=1, absent/=0 exact identity)

Personal site memory (villager standing on ruin/building
tile records it), dawn-lottery MEDSUPPLY candidate when sick
are in the hall + pharmacy cure-kind doses == 0 + site in
searcher's own memory + not duty/sick + in range + one trip
village-wide, character-weighted (heal/medic-eligible 4.5,
feed/protect 3.5, else 2.5); arrival search takes medicine
entries from tile loot (cans left), return deposits to stash
pharmacy (deposit-is-consent, stashLog give) and reports the
searched site to the hall (never re-searched); existing duty
channel administers. Departure danger/heal/companion gates
unchanged, per prereg. Stats/events recorded directly.

## Verdict vs frozen bars (§14 binding, no re-score)

**NO-GO PRIMARY.** Trips bar missed: searches 1 pooled on
1/8 seeds (bar >=3 on >=2). Doses bar missed: 0 deposited
(bar >=3). Conditional administration bar passes vacuously
(no deposit, no eligible window). Honesty audit clean,
guardrails pass, validity clean (8/8 both legs, labels
exact, 0 instrument errors, control medSupplyStats null =
identity in corpus). Frozen classification: trips bar missed
=> mechanism/contact NO-GO — NOT the no-cabinet
SUBSTRATE-MISSING class (that required trips bar met), and
not CONCEPT-DEAD: perception and candidate fire, proof
shows search+deposit+administration end-to-end, and the one
completed trip behaved exactly as designed. The binding
blank moved one step downstream: departure conversion.

## Supply funnel (treatment, pooled 8 seeds)

Notices 33 (7/8 seeds; 253193 zero notices), picks 18
(253107: 8, 253187: 8, 253109: 1, 253124: 1), departs 1,
searches 1, empty searches 1, bottles found 0, doses
found/deposited 0, by kind {}, medicine cures 0 (control
also 0), ability cures 56 vs control 77, searcher deaths 0.
Sick person-days 273 treatment / 293 control (names pooled
treatment: tick fever dominant, wound fever second, bad
belly + food poisoning (raw) still unmapped). The single
search (253109, day 9, Paisley, known since day 6) found
lootMedDoses 0 — that ruin held no cabinet. Pick->depart
conversion 1/18: MEDSUPPLY objective-days in daily snapshots
= 1 pooled (the departed trip); the other 17 picks were
converted before departure (departure danger ask/tighten/
defer converts non-FORAGE/WATER/TRAPS kinds to indoor chore,
companion refusal routes to the same conversion, duty block
likewise; corpus does not record which gate fired per pick —
that instrumentation is the next arm's first step, below).
Candidate presence also perturbs the dawn lottery on every
eligible morning (weight added even when not chosen), so
treatment trajectories diverge beyond the one trip: ability
cures 77->56 and sickness deaths 8->10 are perturbation-scale
moves inside frozen guardrail margins, not supply effects.

## Wall numbers (shaped fragile 8, paired; shaped != organic)

Control: national 6, table sat 6 (full 1, lesser 5), wins 6,
wave4 unlock 6, wave5 unlock 2, wave5 faced 1,
faced-or-won-early 6, median 90d, lost 2, people 46,
sickness 8, subsistence 9. (Matches medbehind census leg
exactly — substrate reproduced.)
Treatment: national 6, table sat 7 (full 0, lesser 7),
wins 7, wave4 unlock 7, wave5 unlock 0, wave5 faced 0,
faced-or-won-early 7, median 90d, lost 1, people 45,
sickness 10, subsistence 3. Guardrails all pass frozen
margins; wave5 unlock 2->0 and full 1->0 reported (not
bars), consistent with lottery perturbation, no supply
mechanism to credit or blame.

## Proof (scripts/test-medsupply-b.js, 43/43)

Staged average encounter (seed 11 full roster, sick villager
+ occupation-medic duty tender without healing ability +
ranging searcher): notice -> candidate -> search takes
antibiotics (3 doses, cans left) -> deposit to pharmacy
voiced -> existing duty channel cures wound fever, 1 dose
consumed. Controls: flag absent and =0 exact identity (no
notice write, no candidate, no search, loot untouched); no
known ruin -> no trip; memory personal (bystander no trip);
duty holder never searcher; pharmacy stocked -> no redundant
trip; ease-only stock does not block; nobody sick -> no
trip; empty ruin -> honest empty-handed return, searched
report, never re-searched. Old-code-fails: MEDSUPPLY absent
from HEAD~1 villager-objectives.js (grep count 0); proof
asserts lever functions exist. Analyzer selftest 5/5
(incl. synthetic GO and no-cabinet SUBSTRATE-MISSING).
Existing tests: test-medbehind-b 27/27; test-medicduty-a
10 PASS / 4 FAIL and test-villager-objectives-20261008
13/3 — both verified pre-existing (objectives test same
13/3 on HEAD~1 code; medicduty failures are roster-drift
assertions unrelated to this lever, flag absent).
node scripts/check.js --quick: timed out at 300s under load (exit 124) with 6 F marks in the partial progress line; which scripts failed was not printed before the timeout, so no green claim is made. The lever-touching proofs above are green; pre-existing failures verified as noted.

## Panel (§15, instrument not judge)

medsupply-b-panel.md/.json + before/after .json.gz attached;
compare with --intervention-flags MEDSUPPLY declared.
Decision review_required (exit 2): table/win +0.125
change_watch, national delta 0, village deaths -3.625,
community loss -0.125, most metrics not_observed
(pseudo-panel from field legs). Panel does not override
verdict.

## Telemetry

Attempted vs scale-wall baseline; recorder refusal verbatim,
baseline not rolled:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are sweep
recorder rows, not runs. Recorder corpora are compared with
sweep-compare tables, never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape recorder-vs-recorder
compare, or --update-baseline to reseed a baseline from these
files." (exit 2)

## Sense-read (verbatim)

The one completed trip, 253109:
"Paisley heads for the old ruin they know — fever in the
hall and the pharmacy bare. \"If there's medicine left out
there, I'll find it.\""
"🩹 Paisley is back from the ruin empty-handed. \"Searched
every cupboard. No medicine left in that place — don't send
anyone else.\""
Truthful both ways: she knew the ruin (stood there day 6),
fever was in the hall, pharmacy was bare, loot held no
medicine, and the searched report matches the voice. No
skill claim, no spam (one trip). The 17 un-departed picks
produced no voice — silent conversion is itself the sense
finding: a person who decided at dawn to fetch medicine and
then quietly does chores instead, with no line saying why,
does not read as a person. Next arm must voice or record
the block.

## Village assessment

Control reproduced medbehind exactly (6 won, 253175 +
253187 lost, sickness 8). Treatment: 253187 flipped to a
95d national win and 253107 sat lesser from regional —
lottery perturbation, not medicine (zero doses moved).
Who died: sickness deaths rose 8->10 (253187 3, 253193 3,
253175 4) while subsistence fell 9->3; no searcher died.
Missing capability, in order: (1) departure conversion —
picks die at the door gate silently (17/18); (2) cabinet
pool — even perfect conversion searches one ruin per seed
at 8% cabinet, so supply stays lottery-thin until
beyond-board buildings or trade enter; (3) administration
gaps from medbehind (ease/pack/non-duty) still moot.
Blank filled: perception + candidate + search + deposit
mechanism exists and is proof-pinned. Blank documented:
the door gate is where the errand dies.

## Metric review

Metrics held; no re-score. Notes: (1) picks were not a
frozen bar but proved the diagnostic that localized the
failure — next prereg should bar pick->depart conversion
directly and instrument the blocking gate per pick
(danger verdict / companion refusal / duty block / align
override) before changing any gate; (2) candidate-in-lottery
perturbation is a real cost of this shape (ability cures
-21 pooled) — a successor that routes the errand as a
committed drive instead of lottery weight would both
convert better and perturb less, but that is a new lever
shape needing its own prereg, not a tweak; (3) doses bar
>=3 remains pool-sized correctly; do not lower trips bar
to 1 to fit this run.

## Findings for coordinator (do not edit hidden_files here)

- [open] 2026-12-19 — medsupply — NO-GO PRIMARY: MEDSUPPLY
  perception+candidate fire (33 notices, 18 picks/4 seeds)
  but pick->depart conversion 1/18; 1 search, 0 doses.
  Departure gate (danger ask/tighten/defer -> chore,
  companion refusal, duty block) silently converts the
  errand; instrument blocking gate per pick next, then
  decide committed-drive shape vs gate exemption
  (sim-medsupply-b evidence).
- [open] 2026-12-19 — medic supply — cabinet pool ceiling:
  one home ruin/seed at 8% cabinet caps any ruin-search
  supply at ~0.64 bottles per 8 seeds; beyond-board
  buildings (villager node clamp 0..8) or trade are the
  supply-scale blanks behind departure conversion.
- [open] 2026-12-19 — disease taxonomy — 'bad belly' /
  'food poisoning (raw)' still unmapped (audit: meal-vector
  records, DISEASES.md canon assigns no cure mapping; no
  mapping invented this arm).
- [open] 2026-12-19 — instruments — medLines 'ors' substring
  fixed with word boundaries in medsupply driver clone;
  objective pick->depart block reason not recorded in corpus
  (needed to localize door-gate kills).
