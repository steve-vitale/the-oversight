# sim-acceptfloor-b — evidence (consequential-accept floor on combo)

**Verdict: pilot NO-GO, killed-at-pilot — confirm NOT run,
all three levers stay opt-in (`TURNPICK=1`, `ENDFILLER=1`,
`ACCEPTFLOOR=1`), no default flip.** Prereg
`sim-acceptfloor-b-prereg.md`. The floor did exactly its
mechanical job: consequential accepts **118** pilot-pooled
(commit 72, betrayal:accept 35, promise 11; ratio
118/(118+270) = **30.4%**) vs control **0**, rarefied
distinct **237.24 vs 192**, entropy **+0.245 bits**, filler
share 13.7% vs 11.7% (+2.1pp, inside ≤20%/+3pp). **The
single missed bar is a guardrail: post-first raise accepted
21 vs 27 (−6; bar ≥ control−3).** Metric binding (§14):
pilot extension required guardrails to hold — they did not,
so confirm seeds 200109–200116 were not spent and no
enablement flip was applied. Paired pilot 8, risk-aware,
120d, band 200101–200108, residual 0, validity clean, 0
instrument errors. Corpus anchor build `96a3011fb` (base
`0dd36645c` + prereg `43a3ddcc1` + build). Heartbeat
attempts stalled under load three times (registry lock
>120s, then two 30s timeouts); noted, not blocking.
Kill taxonomy (§14a): **CONCEPT-DEAD as designed** — prereg
named this shape in advance (accepts restore but guardrails
breach = bravery/commitment bought with conversion). Not
METRIC-BROKEN: the raise guardrail is the conversion channel
talkflip proved, and the drop has a mechanism (below). Not
SUBSTRATE-MISSING: accept menus reached the picker 118+
times.

## Frozen bars (pilot 8; pooled bars unjudged — confirm unrun)

| Bar | Rule | Result | Pass |
|---|---|---|---|
| PILOT EXTENSION | share ≤20% and ≤ control +3pp, accepts ≥20, ratio ≥10%, guardrails hold, validity clean | share **13.7%** (747/5,440) vs **11.7%** (613/5,249), +2.1pp; accepts **118**; ratio **30.4%**; validity clean; **guardrails breach (raise −6)** | **fail → killed-at-pilot** |
| Share (pooled form) | ≤20% and ≤ control +3pp | 13.7% vs 11.7% | pass (pilot) |
| Rarefied distinct | ≥ control-rarefied −5 | **237.24 vs 192** (m=5,249; raw 241 vs 192) | pass (pilot) |
| Accepts | ≥50 pooled, ratio ≥10%, each kind >0 | pilot 118 (72/35/11), ratio 30.4% | pass (pilot shape) |
| Entropy | ≥ control −0.05 | 5.2237 vs 4.9791 (+0.245) | pass (pilot) |
| GUARDRAILS | national/second/wins ≥ control−1, lost ≤ +1, median ≥ −5d, raise accepted ≥ control−3, deaths ≤ +10% | national 7 vs 8 (−1 edge), second 8=8, wins 8=8, lost 0=0, median 93.5 vs 91, **raise accepted 21 vs 27 (−6)**, deaths 693 vs 689 (+0.6%) | **fail (raise)** |
| INSUFFICIENT | treatment convoTurns ≥1,000 pilot | 5,440 | not hit |
| COMPLETENESS/COVERAGE/VALIDITY | residual 0, census contiguous, env labels exact (`1/1/0` vs `1/1/1`), capture complete, 0 errors | all clean | pass |
| SENSE | sittings quoted incl. accept taken + declined, refusal ≤2/seed-day | below; refusals 0 | pass |

Proof `scripts/test-acceptfloor-b.js` **1033/1033** pre- and
post-corpus (gate semantics; per-kind promotion fractions
over 300 salts: commit 93/300=0.310, promise ~1/3,
betrayal 75/300=0.250 — both outcomes, neither 100%;
`=0` zero accepts on identical menus; TURNPICK=0 floor
inert; ans/link:accept/teach/ask/comfort never displaced;
trade_yes never promoted; seen accept not re-taken; no RNG;
staged encounter-gear fixture geared scholar + party: raiser
sitting `link:accept,teach,dlg:more,ans:q_theory:a_aliens`
then ends, second proposal fired; staged-menu sittings take
`dlg:commit` and `secret:promise`). Analyzer `--selftest`
**37/37** (rarefied known values + broken controls).
Inherited `test-combofill-b.js` **47/47**,
`test-turnpick-b.js` **44/44**, `test-endfiller-b.js`
**57/57**, all unchanged (no default flip to adjust for).

## Turn census (pilot 8)

Control top: party_role 722 (13.8%), party_rolepick:scout
664 (12.6%), menu:more 605 (11.5%), dlg:react 444,
dlg:more 368, dlg:cant 242; accepts 0/0/0, betrayal:decline
126, recap+silence 8. Treatment top: menu:more 740
(13.6%), party_role 631, rolepick:scout 576, dlg:react
418, dlg:more 328, teach 225, dlg:cant 181; **commit 72,
betrayal:accept 35, secret:promise 11**, betrayal:decline
88, recap+silence 7. Turns 5,249 → 5,440 (+3.6%: accepting
opens follow-on beats — favor requirements, details — the
conversation continues instead of deflecting shut);
sittings ~flat (2,309 → 2,280); endfiller ends 1,164 →
1,112. Rarefied distinct settles the combofill question:
per-turn variety rose sharply (237 vs 192 at equal volume,
entropy +0.245) — the raw-distinct bar was indeed
volume-confounded, and the accept floor adds real kinds,
not just volume. Remaining monotony unchanged:
party_role+rolepick:scout ~21% both legs, menu:more ~12–14%.
trade_yes/hawker_yes 0 both legs (excluded by prereg;
blank stands).

## Why raise acceptance fell (mechanism)

Raise funnel post-first: staged 29 → 26, accepted 27 → 21,
expired 2 → 5; seated-raise sittings 41 → 32,
offer-with-accept sittings 59 → 44. The floor never
displaces `link:accept` itself (proof-pinned, score 100 >
trigger ceiling 60) — the cost is upstream: 72 commits mint
tracked obligations the policy then works (`keepPromises`
diverts days), 35 betrayal accepts take the scholar along
on plot invitations, and both eat the sitting slots and
days in which raisers get seated before their raise
expires. Per-seed: 200103 is the wound (accepted 4 → 1,
national → regional, maxLinks 6 → 2, still won lesser);
200102 accepted 5 → 2 (expired 0 → 1, still national, full
seat); 200104 accepted 3 → 4 against the trend. n=8, but
the direction has a named mechanism and the bar was frozen
— NO-GO stands without a confirm spend to argue noise.

## Wall numbers (pilot 8, risk-aware)

| | Control (`1/1/0`) | Treatment (`1/1/1`) |
|---|---|---|
| National | 8/8 | 7/8 |
| Second link | 8/8 | 8/8 |
| Table offered / sat (full/lesser) | 8/8 / 8/8 (0/8) | 8/8 / 8/8 (2/6) |
| Wins | 8/8 | 8/8 |
| Wave-4 / wave-5 | 8/8 / 5/8 | 8/8 / 7/8 |
| Median survival | 91d | 93.5d |
| Villages lost | 0/8 | 0/8 |
| Max standing / links | 685 / 6 | 651 / 5 |
| Raises post-first staged/accepted/expired | 29/27/2 | 26/21/5 |
| Deaths pooled (per run) | 689 (86.1) | 693 (86.6) |

Death causes shift, total flat: expedition 347 → 305,
villager combat 223 → 249, monster 11 → 18, the wild 7 →
16 — going along on invitations and working obligations
moves deaths toward combat, as designed danger should;
total +0.6% is inside the guardrail. Wins/national/table
do not collapse — conversion depth (links per village,
raise throughput) is what thins.

## Sense-testing

Seed 200103 treatment accept sittings, verbatim:
`dlg:commit` (commit and done — the short real exchange
canon wants), `dlg:commit,dlg:favor_requirements` (commit,
then hear the terms), `betrayal:accept,teach,dlg:react`
(goes along, still teaches), `link:accept,betrayal:accept,
teach,agency:ask_field,dlg:more` (raise answered first,
then the invitation taken — ordering people-like).
Declines still happen in the same seed: `betrayal:decline,
teach,dlg:react,dlg:more`, `betrayal:decline,dlg:react,
dlg:more,party_role,party_rolepick:scout`. Same seed
control: 0 accept sittings, 17 decline sittings
(`betrayal:decline,teach,menu:more,menu:more,dlg:more,
ans:q_fun:a_people,confront:…`). The scholar now reads as
a person with a sometimes-yes; the cost is not in the
talk, it is in the calendar the yeses create. Refusals
pooled 0.

## Village assessment

All 16 pilot villages win and sit; treatment villages sit
full more often (2 vs 0) and face wave-5 more (7 vs 5) but
form thinner polities (maxLinks, raise throughput down;
200103 regional). Who thrived: 200102/200108 treatment full
seats where control sat lesser. Who paid: 200103's raisers
expired unanswered while the scholar kept other promises.
Blank filled mechanically (accepts, rarefied variety) but
NOT enabled: the raise guardrail blocks the flip, exactly
as the distinct bar blocked combofill. Blank sharpened:
accepts must be rationed against the conversion calendar —
a successor could exclude promotion in sittings where a
raise is pending for that villager (holdConversation knows;
picker would need the flag in `seen`), and/or lower the
commit fraction (commit is 72 of 118 accepts and the
obligation-minting kind; betrayal/promise are cheaper).
That is a new prereg on a fresh band, not a re-score.

## Panel + telemetry

Balanced panel (§15) pilot attached
(`acceptfloor-b-panel.md`): decision `review_required`
(screen only, 8 paired); national 1 → 0.875
(regression_watch, the 200103 thinning), table sitting
1=1, village deaths/run 86.125 → 86.625
(regression_watch), community loss 0=0. Panel is evidence,
prereg bars are judge. Telemetry vs scale-wall baseline:
**recorder-refusal as expected**, verbatim:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs." Baseline not re-seeded,
not rolled.

## Metric review (§14)

Rarefied distinct + accept floor measured the right blank:
variety per turn and sometimes-yes both restored, filler
win retained. The raise-accepted guardrail also measured
something real — not picker mechanics but calendar
competition between obligations and conversion — and it is
the reason this is NO-GO rather than a flip. One metric
note for the successor: raise accepted at n=8 pilot is a
small-count guardrail (−6 on a base of 27); the successor
prereg should either keep it and design the rationing to
protect it (pending-raise exclusion), or move the guardrail
judgment to pooled with pilot extension on accepts+share
only — stated before corpus, either way. Convergence:
**killed-at-pilot** (concept as designed; successor is a
rationed-accept arm under its own prereg/band).

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-12 — conversation policy — acceptfloor
  pilot NO-GO killed-at-pilot (sim-acceptfloor-b): accepts
  118 (commit 72/betrayal 35/promise 11, ratio 30.4%) vs 0
  control, rarefied distinct 237.24 vs 192, entropy +0.245,
  filler 13.7% vs 11.7%; sole miss raise accepted 21 vs 27
  (−6, bar ≥−3) — obligations/invitations eat raiser
  sittings (seated 41→32, expired 2→5); national 7/8 vs
  8/8, wins 8=8, deaths +0.6%. All three levers stay
  opt-in, confirm 200109-116 unrun. Successor: rationed
  accept (pending-raise sitting exclusion and/or lower
  commit fraction) under fresh prereg/band; trade_yes/
  hawker_yes still 0 both legs (price-aware picker blank).

## Files

Prereg `sim-acceptfloor-b-prereg.md`; corpora
`perseed-acceptfloor-b-{before,after}/` (16 files, pilot
only — confirm unrun by frozen rule);
`acceptfloor-b-pilot-analysis.json`; panel
`acceptfloor-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/acceptfloor-field-driver-b.js`,
`scripts/analyze-acceptfloor-b.js`,
`scripts/build-acceptfloor-b-panels.js`, proof
`scripts/test-acceptfloor-b.js` 1033/1033. `competent.js`
ACCEPTFLOOR opt-in only; zero `src/js`; no default flip.
