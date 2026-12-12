# sim-organicstack-b — evidence (organic-substrate confirm of the default staffing stack)

**Verdict: KILLED-AT-PILOT / NO-GO under the frozen bars —
pilot extension failed on exactly one guardrail: deaths
pooled total 703 vs 623 (+12.8%, bar ≤ +10%). No confirm
spend, no code change (none was ever in scope).** Prereg
`sim-organicstack-b-prereg.md` (committed `c88472e11` before
corpus; instruments `938ea1ea7`; pilot corpus `b083f21d5`).
Pilot 8 paired seeds 218101–218108 (band fresh: whole-token
grep zero hits across sim/journey preregs, sim-findings,
tracker, lever-claims except this run's own claim),
risk-aware, 120d death-aware win-truncated, **ORGANIC
defaults-only substrate both legs** (`env -i`, driver env
allowlist, every substrate pin absent, labels `null`),
sole variable control `ROLEFIT=0 ROLEVACANCY=0` vs treatment
both UNSET (shipped default-ON spelling), residual 0,
validity clean.

The honest picture, plainly: the staffing mechanism fires
organically and hard (below), ordinary villages in this
pilot reached national/wins at 7–8 of 8 in BOTH legs, and
people deaths fell by nearly half under treatment — but the
frozen deaths-total guardrail counts monster deaths, which
rose because treatment villages fought and killed more
monsters, and §14 binds: a miss is a miss, never re-scored.
The pooled organic wall verdict therefore remains
**unresolved**, blocked by the metric definition, not by a
silent mechanism. Metric review (§14) proposes the revision
for the NEXT run.

## Pin audit summary (prereg §2, defines "organic")

Already default-ON in shipped code (unset ≡ stackflip pin):
`TIERSTRIKE`, `PARTYSTART`. Unset ≡ pin: `LEADSHIELD=0`.
Opt-in shaping, OFF organically: `GEARACCESS`,
`HOLDERLAUNCH`, `SENSEEXPED`, `SPEARGATE`, `BOWOPEN`,
`VETREENGAGE`, `PARTYSIZE4`, `FLEEREPAIR2`, `FIGHTALLY2`
(all `=== '1'`), `FLEESTAY=narrow` (incl. its
default-on-inside-narrow voice family). Recorder kept and
justified observation-only: `SECONDLINK_CENSUS=1` retention
+ capture cap 250,000 + funnel/fit/offered recorders (pure
reads, passthrough wrappers, no RNG, identical both legs).
Driver refused any env key outside the allowlist by name;
records assert `substrateEnv` all-`null` + `envKeys`
allowlist both legs (validity clean).

## Frozen bars (pilot 8) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Variety | distinct ≥3, max ≤60%, count ≥50 | 5, 34.0% (healer 196/576), 576 | pass |
| Healer | share ≥8% | **34.0% (196/576)**; control 0% (489/489 point) | pass |
| Medical conversion | ≥70% | **163/163 (100%)**; control 0/62 | pass |
| Fit-coherence | ≥70% | **96.5% (556/576, missing 0)**; control 69.7% | pass |
| Offered census | ≥90% both legs, overall + medical | **576/576 + 163/163 treatment; 489/489 + 62/62 control** | pass |
| Filler | ≤ control +3pp | 14.17% vs 13.93%, +0.24pp | pass |
| GUARDRAILS | lost ≤+1, median ≥−5d, raise ≥−3, second ≥−1, deaths ≤+10% both definitions, people deaths ≤+10%/+5 | lost 0 vs 1, median 90.5=90.5, raise accepted 26 vs 17, second 8=8, people deaths **34 vs 62 (−45%)** — but deaths total **703 vs 623 (+12.8%)**, per-run 87.875 vs 77.875 (same ratio) | **FAIL — deaths total** |
| PILOT EXTENSION | all above + validity | mechanism/filler/validity clean, guardrail breach | **not met → no confirm** |
| COMPLETENESS/COVERAGE/VALIDITY | residual 0, census contiguous, env labels exact (stack `0`/`null`, substrate all `null`, envKeys allowlist), offeredIds on every rolepick, capture complete, 0 instrument errors | clean | pass |
| SENSE | sittings quoted, refusal ≤2/seed-day | below; refusals 0 | pass |

No bar amended, no re-scoring, confirm seeds 218109–218116
NOT run. Proof `scripts/test-organicstack-b.js` **39/39**
pre- and post-corpus (driver guards spawned under minimal
env: pin refused, spelled `=1` treatment refused, split
stack refused, unknown key refused, labels all-null;
analyzer selftest **51/51** incl. GO / wall-unmoved NO-GO /
harm NO-GO / floor + mechanism insufficient; staged
encounter-gear fixture geared scholar + party: medical
member healer unset vs point `=0`, raise answered).
Heartbeat registry lock skipped once (>120s), retried OK.
Index clobber after every safe-commit; repaired via
`git ls-tree -r HEAD -- <paths> | git update-index --add
--index-info`, verified clean each time; commits correct.

## Staffing census (pilot, ORGANIC)

Treatment: healer 196 (34.0%), scout 156 (27.1%), carrier
110 (19.1%), talker 84 (14.6%), point 30 (5.2%); total 576.
Control: point 489 (100%). Per-person modal share treatment
**98.4% (567/576)** across 40 persons — roles stick to
people in ordinary villages too. Medical conversion
163/163; 33 healer picks went to non-medical persons
(fit/continuity, not conscription). Sittings 2,262 vs
2,158. Healer share organically (34.0%) is roughly double
the shaped stackflip figure (17.7%) — separate-substrate
context only, never merged: without shaped party/wave
substrate, seated medical persons are a larger share of a
smaller, more party-centric sitting pool (medical picks
163/576 = 28% vs shaped 115/1,118 = 10%).

## Wall numbers (pilot 8, risk-aware, ORGANIC defaults-only)

| | Control (`=0/=0`) | Treatment (unset) |
|---|---|---|
| National | 7/8 | 8/8 |
| Second link | 8/8 | 8/8 |
| Table offered / sat (full/lesser) | 8/8 / 7/8 (2/5) | 8/8 / 8/8 (0/8) |
| Wins | 7/8 | 8/8 |
| Wave-4 / wave-5 unlock / wave-5 faced | 8/8 / 3/8 / 2/8 | 8/8 / 3/8 / 1/8 |
| Composite C (national+wins+full+wave5faced) | 18 | 17 |
| Median survival | 90.5d | 90.5d |
| Villages lost | 1/8 | 0/8 |
| Max standing / links | 647 / 4 | 517 / 5 |
| Raise accepted post-first | 17 | 26 |
| Deaths total (per run) | 623 (77.875) | 703 (87.875) |
| People deaths (per run) | 62 (7.75) | 34 (4.25) |
| Monster deaths | 561 | 669 |
| Player-flagged deaths | 32 | 13 |

Pilot only — the composite (17 vs 18) is NOT the pooled
judge and is reported as pilot context, not a wall verdict:
national/wins/sat/lost moved treatment's way, full seats
(0 vs 2) and wave-5 faced (1 vs 2) moved control's way.
Ordinary defaults-only villages reaching national 7–8/8 and
wins 7–8/8 at pilot scale is itself the convergence-relevant
readout: on this band, ordinary villages are NOT stalling
short of national — but 8 seeds, one band, lesser seats
dominating (full 0–2/8), so no convergence claim beyond
naming it. Shaped stackflip numbers (national 14=14, wins
16 vs 14 pooled 16) are separate-substrate context only.

## Sense-testing

Paired same seed/person/day, identical offered menu:
218102 d19, er nurse `maya_singh` — control staffed
**point**, treatment **healer** (menu `goon,
party_rolepick:point, party_rolepick:healer,
party_rolepick:carrier, party_rolepick:talker,
party_rolepick:scout, leave`). 218104 d15, pharmacist
`gen_xbhpn02` — control point, treatment healer. 218108
d18, dentist `gen_9gcq3m5` — control point, treatment
healer. 218107 d70, paramedic `gen_j0faoth` — control
point, treatment healer, late in the run. Staffing reads
as judgement in ordinary villages exactly as shaped:
medical people hold healer (163/163), modal 98.4% says
promises stick, non-medical healer picks are the minority.
Control counterpoint unchanged: every sitting people-like
until the role pick, which is a point rubber stamp
(489/489). Refusals pilot 0.

## Village assessment

All eight treatment villages won and sat (lesser seats);
control lost one (218106, village-lost d83, regional,
18 villager deaths — the same seed under treatment won
d90 with 4 people deaths and 128 monster deaths, the
single largest contributor to the deaths-total breach).
Who thrived: medical party members hold healer every
seating; raise acceptance rose (26 vs 17); player-flagged
deaths fell 32→13. Who bled: people deaths 34 vs 62,
causes mostly the wild/monster/ambush both legs, fewer of
each under treatment except sickness (3 vs 0). Blank
filled: pin audit + mechanism fires organically at full
strength — the shaped-only-mechanism worry is dead. Blank
remaining: pooled organic wall verdict, blocked by the
deaths-total metric definition (below); full-seat scarcity
organically (0/8 treatment pilot) is the wall component to
watch in any re-run.

## Panel + telemetry

Balanced panel (§15) pilot attached
(`organicstack-b-panel.md`): decision `review_required`
(screen only); table win rate 0.875→1, national
0.875→1, village deaths/run 77.875→87.875
(`regression_signal` — the same monster-death-dominated
total; panel `villageDeaths` inherits that definition),
community loss 0.125→0. Panel is evidence, prereg bars are
judge. Telemetry vs scale-wall baseline:
**recorder-refusal as expected**, verbatim: "telemetry-check:
refusing recorder-corpus input: all 8 --current rows carry
top-level anchorCommit, so they are sweep recorder rows, not
runs. Recorder corpora are compared with sweep-compare
tables, never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape recorder-vs-recorder
compare, or --update-baseline to reseed a baseline from
these files." Baseline not rolled/re-seeded; no LOUD lines
beyond the refusal.

## Metric review (§14)

The deaths-total guardrail measured the wrong thing
organically: 561→669 of the +80 delta is monster deaths —
treatment villages fought more (e.g. 218106: 251 vs 181
fights), killed more monsters, lost nobody, and won —
while every lives definition improved (people 62→34,
player-flagged 32→13). The predecessor definitions (pooled
total + per-run) were carried from stackflip, where deaths
were exactly equal and the flaw was invisible; the people-
deaths guardrail added in this prereg (§14c) is the honest
lives bar and it passed by a wide margin. Classification
(§14a): **METRIC-BROKEN** kill — mechanism staged and
firing, wall pilot mixed, guardrail definition counts
success (monster kills) as harm. Not CONCEPT-DEAD, not
SUBSTRATE-MISSING (offered 100%, medical cell 163).
Proposed revision FOR THE NEXT RUN (never this one):
deaths guardrail binds people deaths (villager+person)
≤ +10%/+5 and player-flagged reported; monster deaths
reported as activity, never a guardrail; panel
`villageDeaths` definition flagged for the same reason.
Re-run on a fresh band with that prereg to get the pooled
organic wall verdict (composite + full-seat watch).
Convergence: **killed-at-pilot** for the organic confirm;
mechanism convergence organically is established, wall
convergence at pooled scale is not yet judged.

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-12 — conversation policy / organic confirm
  — sim-organicstack-b pilot (band 218101–218108, ORGANIC
  defaults-only, no substrate pins): staffing mechanism
  fires organically at full strength (healer 34.0%, medical
  conversion 163/163, coherence 96.5%, offered 100% both
  legs vs control 489/489 point; national 8 vs 7, wins 8 vs
  7, lost 0 vs 1, people deaths 34 vs 62) but pilot
  extension FAILED the frozen deaths-total guardrail
  (703 vs 623, +12.8% > +10%; delta is monster deaths
  669 vs 561) — killed-at-pilot, METRIC-BROKEN, no confirm,
  no code change. Next run: fresh band, deaths guardrail on
  people deaths only, pooled wall composite + full-seat
  watch (treatment full 0/8 pilot).
- [open] 2026-12-12 — measurement / deaths definition —
  panel `villageDeaths` and predecessor deaths-total
  guardrails count monster deaths (561–669 of 623–703
  pilot); a village that fights and wins more reads as a
  deaths regression. People deaths (villager+person) is the
  lives definition; monster deaths are activity.

## Files

Prereg `sim-organicstack-b-prereg.md`; pilot corpora
`perseed-organicstack-b-{before,after}/` (16 files);
`organicstack-b-pilot-analysis.json`; panel
`organicstack-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/organicstack-field-driver-b.js`,
`scripts/analyze-organicstack-b.js`,
`scripts/build-organicstack-b-panels.js`, proof
`scripts/test-organicstack-b.js` 39/39, analyzer selftest
51/51. Zero game/policy code change. Commits: prereg
`c88472e11`, instruments `938ea1ea7`, pilot corpus
`b083f21d5`. No push/bump/live-verify/merge — coordinator
lands.
