# COURT_ANSWER confirm — EVIDENCE (arm sim-courtconfirm-a)

Correction, 2026-12-24 (w5): the deaths here count slain monsters. People only, counted again from the archived runs (git 718d04022c, `evidence/2026-12-05/perseed-courtconfirm-a`): 8.99 to 9.40 per 100 days, +0.41, inside the +2.0 bar, so this guardrail would have passed.

Run: fleshout-20261205T0415Z (Loop A). Axis: scale-onramp.
Base 41a728df1 (COUNTER_ANSWER default-ON flip included; worktree
ff-merged to master tip before prereg); prereg bff7fb47a;
instruments 13ac52965. Fresh band 150601-150616, 16 seeds x 150d
death-aware, paired legs COURT_ANSWER=0 explicit vs =1, both legs
COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1 COUNTER_ANSWER=1 pinned;
RAISER_SEAT/ANSWERMAIL_DRIVE unset. No src/js change, no gate/price
touched, NO default flip (flip rule did not fire — see verdict).
Pilot gate §9: first 8 seeds staged 6/8 census (sniff >=2 met in
first 3), remaining 8 run; judged on full 16.

## Verdict vs prereg (metric binding §14 — miss = NO-GO, no re-score)
- **GATE: PASS.** Court staged 12/16 census (bar >=6), census
  answers 0 on all staged, 0 instrument errors, 32/32 corpus files.
- **PRIMARY: PASS.** Armed answered 12/12 census-staged seeds
  (100%, bar >=75%), all feast next day; national-ever 0/16 ->
  **12/16**, all 12 held national rank to horizon/end.
- **GUARDRAIL deaths: FAIL.** Deaths/100 village-days 73.74 ->
  76.84 (**+3.11**, bar <=+2.0; pooled deaths 1,575/2,136d ->
  1,659/2,159d).
- **GUARDRAIL starvation: PASS.** Starvation/100d 0.094 -> 0.185
  (**+0.092**, bar <=+0.15; pooled 2 -> 4).
- **GUARDRAIL panel: PASS.** Community loss 0.375 -> 0.3125,
  no_material_signal, no regression_signal on that row (16 paired).
- **FLIP-GO: NO — NO-GO.** Frozen flip rule requires gate +
  primary + ALL guardrails; deaths guardrail missed, so
  COURT_ANSWER stays default OFF. No flip commit. Kill
  classification §14a: not CONCEPT-DEAD (mechanism + primary are
  overwhelming: 12/12 answered, national 0->12) and not
  SUBSTRATE-MISSING; the flip-at-this-cost proposition failed its
  fair, pre-registered guardrail — closest label is a cost-bar
  NO-GO returning to Steve/coordinator as a design call (accept
  ~+3 deaths/100d for national access, or shape the answer:
  host/cold instead of feast, pantry-gated feast, answer only
  above a roster/pantry floor). This arm does not re-judge the bar.

Nov 14 comparison: starvation cost there (6 vs 3 pooled, NO-GO)
did NOT repeat at bar size here (+0.092/100d, passes; courtmail
pilot +0.000). The cost that showed up at confirm size is total
deaths, concentrated in combat channels (villager combat
499->522, combat 314->351, expedition 575->585; starvation only
2->4 of the +84 raw delta). Whether national itself (tribute
routing, realm obligations, changed activity) or RNG divergence
after the feast drives it is not separated by this design — the
4 unstaged seeds are byte-identical death counts both legs
(93/90/38/81), so the delta lives entirely on answered seeds,
per-seed +20/+20/+17/+16/+9/+7/+5/+2/0/-1/-3/-15. Pantry at
staging 6,905-114,318 kcal (feast 5,000 = 4-72% of pantry; the
thin-pantry seed 150604, 6,905, actually lost fewer armed).

## Per-seed
| Seed | Census staged | Pending | Armed answer | National held | Deaths C->A | Starv C->A | End C->A | Wave |
|---|---|---|---|---|---|---|---|---|
| 150601 | lead d62 | 89d | feast d63 | d63-end | 104->124 | 0->1 | surv->surv | 5 |
| 150602 | — | 0 | — | — | 93->93 | 1->1 | lost d137 both | 4 |
| 150603 | lead d63 | 88d | feast d64 | d64-end | 132->117 | 0->0 | surv->surv | 5 |
| 150604 | lead d63 | 18d | feast d64 | d64-lost d83 | 85->82 | 0->0 | lost d80->d83 | 4 |
| 150605 | — | 0 | — | — | 90->90 | 0->0 | lost d91 both | 4 |
| 150606 | lead d58 | 92d | feast d59 | d59-end | 163->168 | 0->1 | surv->surv | 5 |
| 150607 | lead d63 | 75d | feast d64 | d64-lost d133 | 95->115 | 0->0 | lost d143->d133 | 5 |
| 150608 | lead d68 | 82d | feast d70 | d70-end | 101->110 | 0->1 | surv->surv | 5 |
| 150609 | lead d68 | 51d | feast d69 | d69-end | 81->98 | 0->0 | lost d118->surv | 5 |
| 150610 | lead d58 | 92d | feast d59 | d59-end | 87->103 | 0->0 | surv->surv | 5 |
| 150611 | lead d92 | 57d | feast d93 | d93-end | 153->160 | 0->0 | surv->surv | 5 |
| 150612 | lead d66 | 85d | feast d67 | d67-end | 84->91 | 0->0 | surv->surv | 5 |
| 150613 | — | 0 | — | — | 38->38 | 0->0 | lost d58 both | 4 |
| 150614 | — (survived, seasoning-short) | 0 | — | — | 81->81 | 0->0 | surv->surv | 5 |
| 150615 | lead d79, exile-killed d113, re-staged d123 | 63d | feast d80 | d80-end | 94->93 | 0->0 | surv->surv | 5 |
| 150616 | lead d104 | 47d | feast d105 | d105-end | 94->96 | 0->0 | surv->surv | 5 |

All staged courts were lead shape (12/12; conquest/belong/
covenant/trade shapes unexercised on this substrate — the shape
map beyond feast remains proof-only). COUNTER_ANSWER=1 substrate
stages far more courts than courtmail's counter-off pilot
(12/16 vs 4/8) — counter answers 4 census / 3 armed, proposes
54/59; seasoning throughput is no longer the first wall when
counters get answered. Unstaged: 3 villages died before a polity
could form (150602/605/613, lost d58-137) and 150614 survived
seasoning-short.

## Wall numbers
Census: national/table/wins **0/16**, regional 16/16, polities
12/16, court staged 12/16 pending 839 seed-days answers 0,
wave4 16/16 wave5 12/16, median survival 150d, survived 10/16,
deaths 1,575/2,136 village-days.
Armed: national-ever **12/16**, national at end 12/16,
table/wins **0/16** (tableWaiting 0, tableDone 0 both legs),
wave4 16/16 wave5 12/16, median 150d, survived 11/16,
deaths 1,659/2,159. National alone still does not open the
table on this horizon — deed/table legs remain the next wall.

## Village assessment
Twelve villages built realms and ignored their own court for
47-92 days each; answered, every one became national the next
day and held it — including 150609, which died unanswered at
d118 census-side and survived to horizon armed, and 150604/
150607, which died national anyway. Who died: mostly fighters
(expedition/villager-combat/combat = 1,388 of 1,575 census
deaths; starvation 2) — this band is far bloodier than
courtmail's (all survived, 640 deaths/8 seeds): 6/16 villages
lost census-side, median still 150d because survivors run the
full horizon. Missing capability is no longer the court reader
alone — it is whatever keeps a national village's fighters
alive, and the deed/table legs behind national. The death
guardrail miss says answering is not free on current substrate;
the primary says not answering costs the entire national rung.

## Sense-test
Staging voiced and specific (150601 d62: "Speakers from
Emberhold, Thornfield, Stonebridge ride in for the first court
— and every one of them is measuring you. FEAST them from a
shared granary (5,000 kcal, no strings)..."), answer voiced
(d63: "The shared granary opens: 5,000 kcal for every fire of
the realm, no strings... remember who fed them first. (Trust
+10 with each.)" — say-regex gap from courtmail closed).
Court-silence voice gap CONFIRMED again: census staged seeds
carry 3-6 court lines total across 47-92 pending days, all at
staging (plus 150615's exile death line d113: "The First Court
never sits — Haven's voice walks the road in exile..." —
dissolution/exile IS voiced; waiting is not). No reminder, no
impatience, no villager mention while speakers wait a season.
Player-visible blank, unchanged. 150615 also proves re-staging
after exile-kill works (d79 -> exile d113 -> re-stage d123).

## Panel / proof / telemetry
Balanced panel (§15, competent, same 16 seeds/150d/flags,
COURT_ANSWER declared intervention flag 0->1):
courtconfirm-panel-{before,after}.json.gz +
courtconfirm-panel-compare.{md,json}. Decision
**review_required** (16 paired): national scale access 0 -> 0.75
(delta +0.75, interval 0.5-0.9375); community loss 0.375 ->
0.3125 no_material_signal (guardrail row passes); village deaths
per run 98.44 -> 103.69 (+5.25, interval 0.5625-9.75)
**regression_signal** — panel corroborates the deaths guardrail
miss independently; village deaths/100d +2.73 regression_watch;
table win/sitting 0 -> 0, invitations 16/16 both, sittings 0/16.
Panel is instrument, bars are judge; both point the same way.
(First panel attempt was killed by a VM restart at 10/17 cases;
rerun complete, cases cache deleted, summaries only committed.)
Proof scripts/test-courtconfirm-a.js 20/20 BEFORE corpus and
re-green after (flags both legs, verdict fixtures per bar
clause incl. each guardrail failing alone, gate off/on shape
map, live miniature, overwrite refusal). Corpus
evidence/2026-12-05/perseed-courtconfirm-a/ (32 files, 0
instrument errors), summary courtconfirm-summary.json.
Telemetry: attempted vs scale-wall baseline — REFUSED
(recorder-corpus input, exit 2: anchorCommit rows are sweep
recorder rows, not runs); baseline NOT rolled, per prereg.

## Metric review
Bars were the right shape and the guardrail did real work: a
12/12 primary would have flipped on pilot evidence; at confirm
size the death cost is real enough to miss a fair bar. Notes:
(1) deaths/100d pooled still hides ±20-seed swings — per-seed
deltas reported above; a future re-prereg could bar on
answered-seed paired delta or survival instead, but that is a
next-run metric, not a re-score of this one. (2) Prereg gloss
said panel guardrail "(village deaths metric)"; the frozen bar
text is community loss — judged on the community-loss row,
gloss corrected here. (3) Starvation rate bar (+0.15) passed
with pooled 2->4; at this exposure one death ≈ +0.023/100d,
so the bar is ~6 deaths wide — reasonable, not noise-tight.
(4) gameDays exposure runs 150-152 on survived seeds (day
counter past horizon); rates use it consistently both legs.

## Next blank
Steve/coordinator call, now with confirm-size numbers both
ways: national 0->12/16 vs deaths +3.11/100d (starvation
+0.092). Options: accept and flip; shape the answer (host/
cold, pantry/roster floor) and re-confirm; or hold OFF and
attack fighter survival first. Behind it: table/deed legs
(national 12/16, table 0/16), court-silence voice, non-lead
court shapes unexercised + mis-buttoned in app.js (courtmail).

## Convergence
Converging: court mechanism + answer confirmed at 16 seeds;
flip NO-GO on deaths guardrail. Scale-onramp NOT converged
(table/wins 0/16 both legs).
