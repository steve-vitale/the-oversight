# Court-mail mechanism census + COURT_ANSWER pilot — EVIDENCE (arm sim-courtmail-a)

Run: fleshout-20261205T0215Z (Loop A, back-to-back round 2). Axis: scale-onramp.
Base 141e07d31; prereg eb1c4b543; instruments 867fa1dd9.
Fresh band 150421-150428, 150d, competent verbatim + COMPETENT_TALK=1,
PARTYSTART=1, TIERSTRIKE=1; COUNTER_ANSWER/RAISER_SEAT/ANSWERMAIL_DRIVE
unset both legs; COURT_ANSWER unset census / =1 pilot. No src/js change,
no default flip, no gate/price touched. VM restart killed census after
2 seeds; remaining seeds resumed per-seed (files verified, no overwrite).

## Verdict vs prereg (metric binding §14)
- **DIAG-GO: MET exactly.** Court staged 4/8 (bar >=4), answers 0 on all
  staged, single mechanism policy-pick-absence on 4/4 (0 exiled/refused/
  dissolved/unknown blockers), 0 instrument errors.
- **PILOT-GO: MET.** Answered 4/4 census-staged seeds (bar >=3);
  deaths/100 village-days 52.85 -> 53.27 (**+0.42**, bar <=+2.0);
  starvation/100d 0.083 -> 0.083 (**+0.000**, bar <=+0.15; pooled
  starvation 1 vs 1, same seed 150422 both legs).
- Reported, not barred: national-ever 0/8 -> **4/8**, national at end
  0/8 -> 3/8, table/wins 0/8 both legs, wave5 7/8 both, median survival
  150d both (8/8 survived both legs).

## Mechanism (who stages, who answers, why 0)
Staging is engine-daily and healthy: hierarchyDaily -> _checkNational
(hierarchy.js:2562; gates networkLive+30d, not refused/exiled, polity
qualifies) -> stageNationalBeat (:2684) narrates the court with priced
answers + REFUSE. Answering is a player verb only: nationalLive is set
solely in answerNationalChoice (:2735/:3063), whose callers are app.js
DOM buttons (:17018, rendered :17663), debug scenarios, and variant
policies. Competent verbatim had zero pendingNational references — its
daily() answered counters only (COUNTER_ANSWER-gated, OFF). The engine
answerer _answermailDriveDaily (:3999, default OFF) explicitly never
answers national beats. So in sims the court is mail with no reader:
not a gate, trust, seasoning, or tribute bar — a missing policy pick,
exactly the counter shape one rung up. Player-choice canon (Steve
2026-10-26) keeps this policy-side; COURT_ANSWER mirrors COUNTER_ANSWER.

Nov 14 distinction: answercourt composed onto scaleclimb (active
courtship, no talk pin), national 13/16 vs 0/16, NO-GO on starvation
cost 6 vs 3. This pilot is competent-verbatim+talk substrate, where
links arrive by villager raise: same answer map, different village.
Cost did not repeat here (pantry at staging 24,751-45,639 kcal; the
5,000 feast is 11-20% of pantry; starvation identical). The Nov 14
Steve-call (accept cost vs shape lever) remains his; this arm flips
nothing and adds one current-substrate data point: cost ~0 on 8 seeds.

## Per-seed
| Seed | Census staged | Pending | Pilot answer | National held | Deaths C->P | Starv C->P | Wave |
|---|---|---|---|---|---|---|---|
| 150421 | — (max seasoned 2) | 0 | — | — | 48->48 | 0->0 | 5 |
| 150422 | — (max seasoned 1) | 0 | — | — | 86->86 | 1->1 | 5 |
| 150423 | lead d78 | 74d | feast d79 | d79-end (73d) | 95->98 | 0->0 | 5 |
| 150424 | lead d63 | 88d | feast d64 | d64-end (88d) | 65->67 | 0->0 | 5 |
| 150425 | — (2 links, seasoned 2) | 0 | — | — | 82->82 | 0->0 | 4 |
| 150426 | lead d65 | 86d | feast d66 | d66-140, dissolved | 67->85 | 0->0 | 5 |
| 150427 | — (max seasoned 2) | 0 | — | — | 87->87 | 0->0 | 5 |
| 150428 | lead d106 | 45d | feast d107 | d107-end (45d) | 110->91 | 0->0 | 5 |

Non-staged seeds are seasoning-short, not counter-stalled: 0 counters
on the whole band (34 proposes, 0 counter returns), max seasoned 1-2 of
the needed 3. Unstaged villages still hit ladder stage 3 (all 8,
61-91 counted pts) — the two "nationals" diverge again. Lever isolation:
4 unstaged seeds byte-identical death counts both legs (48/86/82/87).
150426 is the cost seed (+18 deaths, realm dissolved d140 aloud) and
150428 the gain seed (-19); pooled delta is noise-shaped, guardrail
passes with margin. Deed gate: scale leg false 8/8 census, true 3/8
pilot at end, but deed ok still 0/8 (waves leg false on the three held
nationals after divergence) — national alone does not open the table.

## Wall numbers
Census: national/table/wins **0/8**, regional 8/8, polities 4/8, court
staged 4/8 pending 45-88d answers 0, wave4 8/8 wave5 7/8, median 150d,
deaths 640/1,211 village-days. Pilot: national-ever 4/8, end 3/8,
table/wins 0/8, deaths 644/1,209. Death causes pooled census->pilot:
villager combat 245->253, expedition 199->207, combat 149->137,
starvation 1->1.

## Village assessment
Four villages built realms and ignored their own court: 150424's
speakers rode in d63 and waited 88 days while the village held 6 links
and standing 422. Answered, three held national to the horizon and
150426 held 75 days before the realm came apart aloud d140 and never
re-climbed. The other four never seasoned a third subordinate — links
formed (no counter stall this band) but trust/age never ripened three
at once. Who thrived: everyone survived; the wall here is not death,
it is unanswered mail plus slow seasoning. Missing capability: a
reader for the court (now gated in policy), then seasoning throughput.

## Sense-test
Staging is voiced and specific (150423 d78: "Speakers from Ashford,
Stonebridge, Emberhold ride in for the first court — and every one of
them is measuring you. FEAST them from a shared granary (5,000 kcal,
no strings), HOST the court at Haven's fire..."). Then total silence:
census say capture holds exactly the 3 staging lines per staged seed
and nothing court-related for the 45-88 pending days — no reminder, no
impatience, no villager mention (no convo topic exists). Robotic by
omission; player-visible blank. Dissolution IS voiced (150426 pilot
d140: "The realm came apart — no polity answers to Haven now...").
Instrument gap: say regex missed the feast-answer line (no granary/
feast term); calls record proves answers. UI blank found code-reading:
app.js renders Binding swear/serve/walk buttons for every non-led
shape, incl. conquest/covenant/trade whose engine branches reject
swear/serve — those courts are mis-buttoned for a human player.

## Panel / proof
Balanced panel (§15, competent, same 8 seeds/150d/flags, COURT_ANSWER
declared intervention flag): courtmail-panel-{before,after}.json.gz +
courtmail-panel-compare.{md,json}. Decision **review_required** (8 paired):
national scale access 0 -> 0.5 (delta +0.5, interval 0.125-0.75); village
deaths/100d +0.41 regression_watch, interval -4.47 to +4.78 spans zero;
table win/sitting 0 -> 0; invitations 8/8 both, sittings 0/8 both.
Panel agrees with driver verdict; bars remain judge.
Proof scripts/test-courtmail-a.js 14/14 BEFORE corpus and re-green
after (flags, verdict fixtures, gate off/on shape map x5, unknown-shape
refusal, live miniature staged->pending OFF / feast->national ON,
overwrite refusal). Corpus evidence/2026-12-05/perseed-courtmail-a/
(16 files, 0 instrument errors), summary courtmail-summary.json.

## Metric review
Bars held and were the right shape: DIAG-GO single-mechanism clause did
real work (blockers counted, none fired); pilot guardrails caught the
right cost channel (starvation) and it read zero. Two notes for next
prereg: (1) deaths/100d pooled hides ±18-seed swings — report per-seed
delta alongside (done here); (2) pendingDays snapshot reads 0 on pilot
because the answer lands in the same daily the snapshot follows —
answer-day minus stage-day is the honest pending measure (1d here).

## Next blank
COURT_ANSWER is justified as a gated pilot lever on current substrate;
flipping it default-on (or pairing with COUNTER_ANSWER, still HELD) is
the coordinator/Steve decision, now with Nov 14 cost not repeating on
8 talk-substrate seeds — a 12-16 seed confirm is the honest next spend
before any flip. Behind it: seasoning throughput (4/8 never ripen a
third subordinate), realm dissolution/re-climb (150426), court-silence
voice, mis-buttoned non-led courts in app.js.

## Convergence
Converging: court mechanism pinned + pilot GO. Scale-onramp NOT
converged (national 4/8 armed, table/wins still 0).
