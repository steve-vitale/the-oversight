# sim-tradecontact-b — evidence (contact-verified re-judge of TRADEGIVEUP)

Loop B arm, run fleshout-loop-b-20261212T1530Z, finished by
adoption worker fleshout-loop-b-20261212T1830Z (1530Z worker
cancelled incomplete; its detached screening loop kept running
in seed order and was allowed to finish the frozen pool rather
than be killed mid-block — screening therefore ran entirely on
the prereg base substrate, one consistent code state).
Prereg `sim-tradecontact-b-prereg.md` FROZEN, bars/selection
bound exactly. Canon read first (`docs/CANON.md`); no canon doc
covers trade pricing/give-up (predecessors stated).
win-plan.js / villager-agency.js / competent.js untouched.
**Zero src change** — judge-only arm, as preregged.

## Verdict: NO-GO — SUBSTRATE-INSUFFICIENT (pool exhausted, 4/128 selected < 8 pilot)

Screening per prereg §2 exactly: control leg only
(TRADEGIVEUP UNSET; substrate TRADEPRICE=1 + TRADESTAGE=1 +
TRADECOOL=2, env -i discipline, risk-aware, 120d death-aware
win-truncated), blocks of 8 consecutive pool seeds
242101–242228. A seed selected iff control max explicit
declines per person+verb ≥6.

**Pool exhausted at 242228 with 4 selections — pilot of 8
never formed.** Per frozen §2/§5: NO-GO
SUBSTRATE-INSUFFICIENT, census reported, **no treatment or
equiv spend, pool NOT extended, TRADEGIVEUP/TRADECOOL/
TRADESTAGE stay opt-in, no flip** (§6). §14 binds; not
re-scored against a lower contact bar. Convergence:
**killed-at-pilot** (screening stage; pilot never staged).
Taxonomy (§14a): SUBSTRATE-INSUFFICIENT — contact incidence
too low to judge; explicitly not CONCEPT-DEAD (the mechanism
was never given its trial; where contact existed the spam
was exactly as designed against, see Sense).

| Frozen item | Bar | Result | |
|---|---|---|---|
| Pilot selections from pool 242101–242228 | 8 | **4** (242102, 242126, 242153, 242191) | **MISS — pool exhausted** |
| Contact incidence | census | 4/128 = 3.1% | |
| Treatment / equiv legs | only if 8 selected | not run | frozen rule |
| Density / gap / firing / retention | §5 | unjudged (no pilot) | |
| Panel (§15) | attached | N/A — no paired legs exist; building a before=after panel would be fake | stated honestly |
| Telemetry | attempted | recorder refusal verbatim below; baseline NOT rolled | |

Selected seeds (control max declines/person+verb, terms,
accepted/successful, hawker offered turns, hawker declines):
242102 (7, 13, 2/2, 42, 7), 242126 (10, 21, 4/4, 40, 10),
242153 (13, 24, 3/3, 39, 13), 242191 (12, 12, 0/0, 25, 12).
Near misses at 3–5 declines: 242132 (4), 242147 (5),
242157 (5), 242215 (4) — even a ≥4 bar would have yielded
only 7/128, still short of an 8-seed pilot; a ≥3 bar the
same 8 only by including every near miss. The frozen ≥6 bar
was not the binding problem; incidence was.

## Contact census (128 screened control villages)

- Max declines/person+verb distribution: 0 in 102 seeds,
  1–2 in 18, 3–5 in 4, ≥6 in 4.
- Hawker offered at all in 15/128 seeds; trade terms laid
  out in 60/128; accepted deals in 46/128.
- Totals: terms 673 (hawker 78), accepted 171, successful
  171, hawker declines 68, trade declines 17. Decline spam
  is a hawker phenomenon: 42 of 68 hawker declines sit in
  the 4 selected seeds; the other 124 villages produced 26
  hawker declines between them, never ≥6 to one person.
- Screening files: `perseed-tradecontact-b-screen/` (128) +
  `tradecontact-b-screen.json` (per-seed census). Selected
  seeds' screening files would have been the control leg;
  non-selected are census only, never judged (prereg §2).

## Wall (shaped substrate — NO organic-convergence claim)

Screening census, 128 shaped risk-aware control villages
(no treatment leg exists): **national 96/128, table offered
127, sat 119 (full 30, lesser 89), wins 119/128, wave-4
126/128, wave-5 91/128, median survival 91d, lost 9,
people deaths 858 (6.7/run), monster deaths 11757**.
Selected 4 only: national 3/4, table offered 4 sat 4 (all
lesser), wins 4/4, wave-4 4/4, wave-5 2/4, median 90d,
lost 0, people deaths 24. Contact villages are not sick
villages — all four won; the spam is a conversation-cadence
defect riding on otherwise thriving shaped villages.
Ordinary-play convergence is not measured here and national
did not move (no game change landed).

Telemetry vs scale-wall baseline attempted on screening
recorder corpus; refusal verbatim: "telemetry-check:
refusing recorder-corpus input: all 9 --current rows carry
top-level anchorCommit, so they are sweep recorder rows, not
runs. Recorder corpora are compared with sweep-compare
tables, never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline to reseed
a baseline from these files." Baseline NOT rolled.

## Village assessment + sense

The four contact villages each had one seller the scholar
kept refusing and who kept coming back on cooldown cadence:
242102 catalina_reyes hawker_no d44,47,50,53,55,58,61 (7
declines, then the village won d90); 242126 ruby_callaghan
d54–86, 10 declines with a single yes d72 that did not stop
the re-pitching; 242153 katarina_novak 13 declines d12–96;
242191 greta_hansen 12 declines d57–89 with zero accepted
deals all run. Cadence is metronomic — every 2–3 days,
exactly TRADECOOL=2 spacing, same person, same verb, no
escalation, no giving up, no memory of the last no. That
reads robotic, not human: a person declined a dozen times
stops asking, changes the offer, or takes offence. This is
precisely the blank TRADEGIVEUP was built to fill (3 declines
→ 30d voiced rest, "I'll stop bringing it up for a while."),
and the census proves the phenomenon is real but rare:
~3% of shaped villages, always hawker, always one seller.
In the other 97% the mechanism would simply never fire —
which is itself the safety property for an eventual flip.
Recorder captures choice/terms contexts, not transcript
lines; give-up voice proven in fixture (tradegiveup 66/66),
not observed here because treatment never ran — stated
honestly. Blank filled: none (judge-only arm, no src
change). Blank documented: contact incidence is now measured
at 4/128, so any successor knows the price of a wild trial.

## Metric review (§14)

Contact-verified selection did its job twice over: it refused
the vacuous pass tradegiveup's blind band risked, and it
priced the phenomenon. The prereg's pool sizing was the
error (§14b pool sizing): 128 seeds assumed ≥8 selections,
i.e. ≥6.25% incidence, from traderetain's 1-spam-seed-in-8
anecdote; measured incidence is 3.1%, half the assumption,
so the pool was ~2× too small for its own design (a
~256-seed pool would be needed for 8 selections in
expectation, ~384 for comfort, plus 8 more for confirm).
Density+gap+firing+retention bars remain untested in the
wild — no verdict on them. Successor options, in order:
(a) park the staging+cooldown+give-up stack opt-in — six
pilot-stage kills across the trade stack now
(tradestage/tradecool/tradecool2/traderetain/tradegiveup/
tradecontact), mechanism proven in fixture, phenomenon
measured rare (3%) and harmless to wins where it occurs;
(b) if Steve wants the wild verdict anyway, a fresh prereg
with a ~384-seed screening pool (screening is control-only
and cheap per seed but 128 seeds took ~2h wall under load)
or a staged hawker fixture band, which proves cadence in
the handler's real conversation loop rather than incidence.
Recommendation: (a) park; spend loop throughput on the
winnability chain, where this census shows trade cadence is
not a binding blocker (selected villages won 4/4).
Convergence: **killed-at-pilot**.

## Findings lines for coordinator

- [open] 2026-12-12 — conversation/trade — TRADEGIVEUP
  contact-verified re-judge: screening pool 242101–242228
  exhausted with 4/128 selected (max declines ≥6:
  242102/242126/242153/242191), pilot of 8 never formed:
  NO-GO SUBSTRATE-INSUFFICIENT per frozen prereg, no
  treatment spend, gates stay opt-in, zero src change
  (sim-tradecontact-b).
- [open] 2026-12-12 — conversation/trade — decline-spam
  incidence measured: 3.1% of shaped villages (4/128),
  always hawker, always one seller re-pitching every 2–3d
  through 7–13 declines; hawker offered in only 15/128
  seeds; contact villages won 4/4 — cadence defect, not a
  winnability blocker (sim-tradecontact-b census).
- [open] 2026-12-12 — conversation/trade — trade stack
  park recommendation: six pilot-stage kills
  (tradestage/tradecool/tradecool2/traderetain/tradegiveup/
  tradecontact), mechanism fixture-proven, wild trial would
  need ~384-seed screening pool; park opt-in unless Steve
  orders the spend (sim-tradecontact-b metric review).

## Proofs

- `scripts/test-tradecontact-b.js` 14/14 and analyzer
  `--selftest` 56/56, re-run green on the rebased branch
  (master f7c7c515a, then 478048188, then 492fff792 as
  siblings landed) by the adoption worker.
- Inherited re-run green post-rebase: test-tradegiveup-b
  66/66, test-tradecool2-b 66/66, test-tradecool-b 46/46,
  test-tradestage-b 38/38, test-tradeprice-b 59/59. All
  gates confirm OPT-IN spelling; no flip.
- Corpus: `perseed-tradecontact-b-screen/` 128 control
  files + `tradecontact-b-screen.json`; no treatment/equiv
  corpora (frozen rule). Screening ran on prereg base
  71875b7c6 substrate; branch rebased onto master (f7c7c515a →
  492fff792 as windowdeliver/dawnask landed) after
  screening completed (adoption-finish; coordinator
  merge ff-only pending).
- Safe-commit index clobber struck twice (staged-deleted
  lies on both screening commits); repaired via
  `git ls-tree -r HEAD -- <paths> | git update-index --add
  --index-info`, verified status + diff HEAD empty.
