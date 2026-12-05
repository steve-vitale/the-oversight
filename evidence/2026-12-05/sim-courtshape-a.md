# Shaped court answer (HOST) — EVIDENCE (arm sim-courtshape-a)

Run: fleshout-20261205T0615Z (Loop A), adoption-finish
fleshout-20261205T0715Z. Axis: scale-onramp. Base 9475f98e0;
prereg 6b48036ea; instruments 20da7b860; flip 359a94ddf
([needs-eyes], separate commit, this run). Fresh band
150701-150716, 16 seeds x 150d death-aware, three paired legs
census (COURT_ANSWER=0 explicit, COURT_SHAPE unset) / feast
(COURT_ANSWER=1, COURT_SHAPE unset pre-flip) / shaped
(COURT_ANSWER=1, COURT_SHAPE=host), all legs
COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1 COUNTER_ANSWER=1
pinned; RAISER_SEAT/ANSWERMAIL_DRIVE unset. No src/js change, no
win price / deed gate / seasoning bar touched. Pilot gate §9:
first 8 seeds staged 7/8 census, shaped answered 7/7 staged —
extend met; judged on full 16.

Adoption-finish note: the 0615Z worker was cancelled mid
panel-after. Inherited corpus verified before any new spend:
48/48 perseed files (16x3), 0 instrument errors, re-running the
analyzer reproduced courtshape-summary.json byte-identical
(sha256 c98c65d1... before panel verdict was folded in), proof
scripts/test-courtshape-a.js 26/26 green pre-spend. Panel-before
was complete (17/17 jobs); panel-after held 13/17 cached cases
(missing observe-1 seeds 150713-150716). The panel tool's case
cache is identity-keyed, so panel-after was RESUMED with the
identical spec recovered from panel-before's panel.json.gz
(competent, seeds 150701-150716, 150d, substrate flags above,
COURT_ANSWER=1 COURT_SHAPE=host): 13 cached jobs reused, 4 run,
16 cases saved. No partial evidence deleted; cases/ caches are
not committed (MEASUREMENT §15), panel summaries are.

## Verdict vs prereg (metric binding §14 — miss = NO-GO, no re-score)
- **GATE: PASS.** Court staged 14/16 census (bar >=6; all lead
  shape, d59-84), census answers 0 on all staged, 0 instrument
  errors all legs, 48/48 corpus files.
- **PRIMARY: PASS.** Shaped answered 14/14 census-staged seeds
  (100%, bar >=75%), all host next day (15 host answers total —
  150714 dissolved and re-staged, answered twice); national-ever
  census/feast/shaped **0/14/14 of 16** (shaped >= feast-2 with
  margin 0), national at end 14/16 both answering legs.
- **GUARDRAIL deaths: PASS.** Deaths/100 village-days census
  64.10 (1,523/2,376d) -> shaped 61.43 (1,470/2,393d),
  **-2.67** (bar <=+2.0, the bar feast failed at +3.11 in
  courtconfirm).
- **GUARDRAIL starvation: PASS.** Starvation/100d 0.084 ->
  0.042 (**-0.042**, bar <=+0.15; pooled 2 -> 1).
- **GUARDRAIL panel: PASS.** Community loss 0.25 -> 0.125,
  no_material_signal, no regression_signal on that row
  (16 paired).
- **FLIP-GO: YES — FLIPPED.** Gate + primary + all guardrails
  pass at 16, so the frozen flip rule fired: policy default in
  scripts/policies/competent.js is now COURT_ANSWER default ON
  (`courtAnswerOn() !== '0'`, =0 opt-out mirroring
  counterAnswerOn) with HOST as default lead answer
  (COURT_SHAPE unset/other -> host; COURT_SHAPE=feast restores
  feast). Separate commit 359a94ddf [needs-eyes]. Census legs
  everywhere must now pin COURT_ANSWER=0 explicitly; predecessor
  courtmail/courtconfirm drivers+proofs and this arm's feast leg
  were pinned explicit feast/opt-out in the same flip commit so
  their corpora stay reproducible (corpus feast legs ran
  shape-unset pre-flip, which was feast then; explicit
  COURT_SHAPE=feast reproduces them now). Proof re-green
  post-flip incl. opt-out/default fixtures: courtshape 26/26,
  courtconfirm 20/20, courtmail 14/14.

### Honest caveat — feast did NOT replicate its courtconfirm cost
The feast leg on this fresh band also passed the deaths bar
easily: 61.98/100d (1,480/2,388d), **-2.12 vs census**,
starvation +0.000 — nothing like courtconfirm's +3.11. Shaped
vs feast head-to-head is only -0.55/100d (10 fewer deaths on
slightly more exposure), well inside per-seed swing (paired
deltas vs census range -25..+13 shaped, -26..+14 feast; the two
unstaged seeds are identical across all three legs, 69 and 108
deaths, so all movement lives on answered seeds). Read plainly:
this band does NOT prove host is cheaper than feast, and it
weakens the courtconfirm reading that answering itself costs
~+3 deaths/100d — that cost did not replicate on a second band
for either shape. What the two bands together support is:
answering reliably converts staged courts to national
(12/12, 14/14) and held national (12/12, 14/14 at end), with a
death cost that is band-variable (feast +3.11 then -2.12;
host -2.67 on its only band) rather than a stable shape price.
The flip follows the pre-registered rule — bars were frozen
before this band ran and all passed; re-litigating the rule
after seeing feast also pass would be exactly the §14 drift
the rule exists to prevent. Steve/coordinator can overrule the
default shape (feast is one env flag away, and a one-line
default change) with eyes open: host's certain price is a
loaned speaker for 7 days and +6 trust instead of -5,000 kcal
and +10; its death-price advantage over feast is unproven.

## Per-seed
| Seed | Census staged | Pending | Feast | Shaped | Deaths C/F/S | Starv C/F/S | End C/F/S | Wave C/F/S |
|---|---|---|---|---|---|---|---|---|
| 150701 | lead d84 | 67d | feast d85 | host d85 | 69/83/76 | 0/0/0 | surv/surv/surv | 5/5/5 |
| 150702 | lead d75 | 67d | feast d76 | host d76 | 93/70/69 | 0/0/0 | lost/surv/surv | 5/5/5 |
| 150703 | — | 0 | — | — | 69/69/69 | 0/0/0 | surv/surv/surv | 5/5/5 |
| 150704 | lead d59 | 92d | feast d60 | host d60 | 113/87/88 | 0/0/0 | surv/lost/lost | 5/5/5 |
| 150705 | lead d70 | 78d | feast d71 | host d71 | 108/93/91 | 0/0/0 | lost/surv/surv | 5/5/5 |
| 150706 | lead d63 | 88d | feast d64 | host d64 | 83/89/87 | 0/0/0 | surv/surv/surv | 5/5/5 |
| 150707 | lead d84 | 67d | feast d85 | host d85 | 114/110/106 | 0/0/0 | surv/surv/lost | 5/5/5 |
| 150708 | lead d74 | 50d | feast d75 | host d75 | 83/87/87 | 0/0/0 | lost/surv/surv | 5/5/5 |
| 150709 | — | 0 | — | — | 108/108/108 | 0/0/0 | surv/surv/surv | 5/5/5 |
| 150710 | lead d65 | 87d | feast d66 | host d66 | 93/106/89 | 0/0/0 | surv/surv/surv | 5/5/4 |
| 150711 | lead d74 | 76d | feast d75 | host d75 | 101/111/99 | 0/0/1 | surv/lost/surv | 5/5/5 |
| 150712 | lead d84 | 63d | feast d85 | host d85 | 63/52/50 | 1/1/1 | lost/surv/surv | 5/5/5 |
| 150713 | lead d72 | 78d | feast d73 | host d73 | 112/106/102 | 1/0/0 | surv/surv/surv | 5/5/5 |
| 150714 | lead d78, exile-killed d101, re-staged d110 | 63d | feast d79 | host d79 + host d138 (realm dissolved d136, re-staged d137) | 172/164/185 | 0/0/0 | surv/surv/surv | 5/5/5 |
| 150715 | lead d69 | 81d | feast d70 | host d70 | 57/55/70 | 0/0/0 | surv/surv/surv | 4/4/4 |
| 150716 | lead d77 | 74d | feast d78 | host d78 | 85/90/94 | 0/0/0 | surv/surv/surv | 5/5/5 |

All staged courts lead shape again (14/14; conquest/belong/
covenant/trade answer map remains proof-only, unexercised in
sims). Unstaged 150703/150709 survived regional with no polity
ever — seasoning/primacy shortfall, not death. Pantry at
staging (census snapshot) 999-60,387 kcal; the thin-pantry seed
150704 (999) feasted with "2,889 kcal, all it holds" and still
went national, then died national on both answering legs while
surviving census-side — the single seed where answering looks
fatal, against 150702/705/708/712 which died census-side and
survived answered. Counter answers 3/3/3, proposes 65/64/64
across legs — substrate identical until the court answer.

## Wall numbers
Census: national/table/wins **0/16**, regional 16/16, polities
14/16, court staged 14/16 pending 1,031 seed-days answers 0,
wave4 16/16 wave5 15/16, median survival 151d, survived 12/16,
deaths 1,523/2,376 village-days, villager combat deaths
(§14c) 1,362.
Feast: national-ever **14/16**, national at end 14/16,
table/wins **0/16** (tableWaiting 0, tableDone 0), wave4 16/16
wave5 14/16, median 151d, survived 14/16, deaths 1,480/2,388,
villager combat 1,350, national-days 1,057.
Shaped: national-ever **14/16**, national at end 14/16,
table/wins **0/16**, wave4 16/16 wave5 15/16, median 151d,
survived 14/16, deaths 1,470/2,393, villager combat 1,339,
national-days 1,066. Death causes shaped vs census:
expedition 516 vs 518, villager combat 498 vs 506, combat 325
vs 338, the wild 49 vs 47, monster 26 vs 41, starvation 1 vs 2
— no channel blows out; the delta is spread thin, consistent
with RNG divergence after the answer rather than a shape
mechanism. National alone still does not open the table on
this horizon — deed/table legs remain the next wall, now with
the court reader default-on so future bands measure past it.

## Village assessment
Fourteen villages built realms and ignored their own court for
50-92 days each (1,031 pending seed-days census-side); answered
either way, every one became national the next day and 14/14
held it to horizon/end — including 150714 shaped-side, whose
realm dissolved aloud at d136, re-staged d137, and was
re-answered host d138 with no speaker available ("word and
promises instead", trust +3), still ending national. Who died:
fighters, overwhelmingly (villager combat 1,362 of 1,523 census
deaths; starvation 2). This band is bloodier than courtmail's
but less lethal than courtconfirm's (survived 12/16 census vs
10/16 there). The blank filled: the competent policy now
answers its court by default, shaped host, so the scale
on-ramp's court step is no longer a policy-pick absence in
every future sim. Blanks remaining: table/deed legs behind
national (0/16 table on ~1,060 national-days per answering
leg), court-silence voice while pending (below), non-lead
court shapes unexercised, and whether host-vs-feast death
pricing is real (unproven, above).

## Sense-test
Staging voiced and specific (150701 d84: "Speakers from
Ashford, Emberhold, The Red Table ride in for the first court
— and every one of them is measuring you. FEAST them from a
shared granary (5,000 kcal, no strings), HOST the court at
Haven's fire (your speaker's time), or write the law in COLD
ink..."). HOST answer voiced with the loaned speaker NAMED and
their return voiced 7 days later on every shaped seed (150705
d71: "The court sits at Haven's fire for seven days — Theo
holds the room, hears every grievance, pours every cup. Still
ours; membership needs no presence. (Trust +6 with each.)";
d78: "Theo walks back in — days in the first court, served.").
No-speaker fallback voiced (150714 d138, above); dissolution
voiced (d136: "The realm came apart — no polity answers to
Haven now... The climb starts over."); exile-kill voiced
census-side (150714 d101). Grieving-fire trust deferral is
voiced in the answer line where it applies. Repetition flag:
staging/host/return lines are template-identical across seeds
(names/villages/trust vary) — acceptable for a System beat,
but there is no per-village voice in the speakers themselves.
Court-silence voice gap CONFIRMED a third time: census staged
seeds carry exactly 3 court lines, all on staging day, across
50-92 pending days — no reminder, no impatience, no villager
mention while speakers wait a season. Player-visible blank,
unchanged; now that the policy answers by default, sims will
stop surfacing it — a human player who ignores the court
still hears nothing. Findings-worthy, not fixed here (no
src/js in this arm's scope).

## Panel / proof / telemetry
Balanced panel (§15, competent, same 16 seeds/150d/substrate
flags, COURT_ANSWER + COURT_SHAPE declared intervention flags
0/unset -> 1/host): courtshape-panel-{before,after}.json.gz +
courtshape-panel-compare.{md,json}. Decision
**review_required** (16 paired, screen only): national scale
access 0 -> 0.875 (delta +0.875, interval 0.6875-1); community
loss 0.25 -> 0.125 no_material_signal (guardrail row passes);
village deaths per run 95.19 -> 91.88 (-3.31, interval
-8.875..2.0625) no_material_signal — panel corroborates the
deaths guardrail pass, opposite sign to courtconfirm's panel
regression_signal; village deaths/100d -2.60
no_material_signal; table win/entry/sitting 0 -> 0,
invitations 16/16 both, sittings 0/16. Accepted player ability
events 89.5 -> 73.1 descriptive (national villages fight
differently; not a judged row). Panel is instrument, bars are
judge; both point the same way this time.
Proof scripts/test-courtshape-a.js 26/26 BEFORE corpus
(inherited, re-verified adoption-finish), re-green after flip
with default-on/opt-out/feast-restore fixtures; predecessor
proofs courtconfirm 20/20 + courtmail 14/14 re-green post-flip
pinning. Corpus evidence/2026-12-05/perseed-courtshape-a/
(48 files, 0 instrument errors), summary
courtshape-summary.json (verdict folded with
PANEL_REGRESSION=0; flipGo true).
Telemetry: attempted vs scale-wall baseline — REFUSED
(recorder-corpus input, exit 2: all 48 rows carry anchorCommit,
sweep recorder rows not runs); baseline NOT rolled, per prereg.

## Metric review
Bars did their job across the two-band sequence: courtconfirm's
guardrail stopped a flip on pilot-plus-confirm feast evidence;
this arm's frozen rule then flipped on shaped evidence without
re-scoring when feast also passed. Notes: (1) The deaths
guardrail (+2.0/100d pooled) is band-noisy — feast read +3.11
then -2.12 on consecutive fresh bands with identical substrate
flags; a future cost claim either way needs pooled multi-band
or 64-seed holdout sizing (§15), not another 16. The flip
decision itself was rule-bound, not an estimate claim, so this
does not reopen it — but nobody should quote "-2.67" as host's
price. (2) Primary margin (shaped >= feast-2) was met at
exactly 14=14; with staging at 14/16 the margin bar is really
about answer conversion, which is saturated (14/14, 12/12) —
future court work should bar on table/deed reach past
national, where the wall now sits. (3) Starvation bar passed
with pooled 2->1; at this exposure one death ≈ 0.042/100d, bar
is ~3-4 deaths wide — fine. (4) gameDays exposure 150-153 on
survived seeds; rates use it consistently all legs. (5) Panel
community-loss row (0.25->0.125) and corpus survived
(12->14/16) agree in sign; panel village-deaths interval still
crosses zero — "no regression" is the claim, not "safer".

## Next blank
Table/deed legs behind national are now the binding scale
wall measurable by default substrate: national 14/16, ~1,066
national-days, table 0/16, wins 0/16. Behind it: court-silence
voice (human-facing), non-lead court shapes unexercised +
mis-buttoned in app.js (courtmail), host-vs-feast pricing if
Steve wants the default shape re-judged at holdout size.

## Convergence
Converging: court mechanism + shaped answer confirmed at 16
seeds, flip landed default-ON host. Scale-onramp NOT converged
(table/wins 0/16 all legs).
