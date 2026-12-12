# sim-tradegiveup-b — evidence (give-up escalation after 3 declines)

Loop B arm 1, run fleshout-loop-b-20261212T1430Z, axis
winnability-chain. Prereg `sim-tradegiveup-b-prereg.md`
committed `49d37ead1` BEFORE corpus; build+instruments
`31e489fa3` [needs-eyes]. Base `92505bc2f`. Only src file:
`src/js/conversation.js` — opt-in `TRADEGIVEUP=1` (house
typeof guard, browser default OFF): counted declines per
person+verb (explicit no / failed yes; unanswered terms and
empty pitch not counted), 3rd consecutive decline rests the
verb 30 days voiced ("I'll stop bringing it up for a while."
/ "I won't keep asking."), success clears, expiry resets,
choosing-subject deliberate ask kept. No canon doc covers
trade pricing/give-up; conversation canon governed.
win-plan.js / villager-agency.js / competent.js untouched.
Band 238101–238116 verified unused before corpus (zero hits
except this run's own claim; Loop A on 236/237).

## Verdict: NO-GO, killed-at-pilot — SUBSTRATE-INSUFFICIENT (no contact: zero declines, zero hawker on the band)

Pilot 8 paired seeds 238101–238108, risk-aware, 120d
death-aware win-truncated, substrate `TRADEPRICE=1` +
`TRADESTAGE=1` + `TRADECOOL=2` BOTH legs, sole variable
TRADEGIVEUP unset vs `=1`. Confirm 238109–238116 NOT run:
pilot extension missed on the frozen contact rule.
**TRADEGIVEUP, TRADECOOL, TRADESTAGE all stay opt-in, no
flip** (frozen rule). Convergence: **killed-at-pilot**.
Taxonomy (§14a): **SUBSTRATE-INSUFFICIENT** — the phenomenon
(decline spam) never staged on this band, so the mechanism
never fired; this is not CONCEPT-DEAD. The contact rule did
exactly its job: without it, identical legs would have
scored a cheap pass on density/gap/retention. §14 binds,
confirm unspent, never re-scored.

| Frozen bar (pilot extension) | Bar | Control | Treatment | |
|---|---|---|---|---|
| Control accepted / successful (pool) | ≥4 / ≥4 | 9 / 9 | — | pass |
| **Contact: control max declines/person+verb** | **≥6** | **0** | — | **MISS** |
| Decline density /30d | ≤3 | 0 | 0 (never fired) | pass* |
| Give-up gap violations | = 0 | 0 | 0 (0 triggers) | pass* |
| Accepted deals | ≥ control−1, ≥ceil(.6c) | 9 | 9 | pass* |
| Successful deals | ≥ control−1, ≥ceil(.6c) | 9 | 9 | pass* |
| Terms laid out (absolute floor) | ≥15 | 19 | 19 | pass |
| Within-window repeat terms (gap <2d) | = 0 | 0/19 | 0/19 | pass |
| Filler share (recap+silence+menu:more) | ≤ control +1pp | 15.11% | 15.11% (0.00pp) | pass |
| Initiation offered trade / hawker | census | 128 / 0 | 128 / 0 | |
| Initiation taken trade / hawker | census | 19 / 0 | 19 / 0 | |
| Yes / no by kind | census | trade 9/0, hawker 0/0 | trade 9/0, hawker 0/0 | |
| Knowledge levels / kcal / wares | secondary | 16 / 600 / 0 | 16 / 600 / 0 | |
| Lifetime max declines (secondary) | census | 0 | 0 | |
| Guardrails | prereg §5 | — | all hold (people 56=56) | pass |
| Validity / residual / coverage | clean / 0 | clean | clean | pass |

*Passes marked * are vacuous: treatment is byte-identical
in behavior to control on this band because no decline ever
occurred (give-up triggers 0). They are not evidence the
mechanism retains deals or caps density in the wild — the
proof suite (§Proofs) is the only firing evidence this arm
produced. Secondary ratios all 1.0 for the same reason.

Why no contact: hawker never staged at all (offered 0/8
seeds both legs; predecessor treatment leg offered hawker
129 turns with 38 terms / 36 declines on its band — hawker
presence is band-lottery, not substrate). Trade staged
thinly and cleanly: 19 terms, 9 yes, 0 no; the other 10
terms went unanswered and spaced by cooldown. Four of
eight seeds staged no trade terms at all. The decline-spam
phenomenon this arm exists to fix is real (traderetain
22 declines) but rare per band: it needs a hawker-spam seed
in the pilot window, and this band drew none.

Guardrail decomposition: national 8=8, second-link 8=8,
wins 8=8, lost 0=0, median 92=92, raise accepted 26=26,
people deaths 56 ≤ max(56×1.10, 61) — all hold (identical
legs). Monster deaths 711=711 (census only).

## Wall (shaped substrate — NO organic-convergence claim)

Pilot 8, both legs identical: **national 8/8, table offered
8, sat 8 (full 1, lesser 7), wins 8/8, wave-4 8/8, wave-5
3/8, median 92d, lost 0, people deaths 56, monster deaths
711, second-link 8/8, raise accepted 26**. Shaped risk-aware
villages; ordinary play convergence is not measured here
and national did not move.

Panel (§15, attached `tradegiveup-b-panel.md`): 8 paired
cases, every paired delta 0, `no_material_signal` on all
observed metrics; compare status `review_required` is the
8-case screen label. Telemetry vs scale-wall baseline
attempted; recorder refusal verbatim: "telemetry-check:
refusing recorder-corpus input: all 8 --current rows carry
top-level anchorCommit, so they are sweep recorder rows, not
runs. Recorder corpora are compared with sweep-compare
tables, never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape
recorder-vs-recorder compare, or --update-baseline to reseed
a baseline from these files." Baseline NOT rolled.

## Village assessment + sense

Villages thrived on the shaped substrate both legs (8/8
wins, national 8/8, median 92d, no village lost, people
deaths 56 pooled). Trade transacted where it staged:
238102 owen_smith 12 terms d27–61 with yeses d27/46/52/61
(knowledge, mostly trust-priced), 238107 ivy_wang 4 terms
with 3 yeses d19–33, single yeses 238104 d37 and 238106
d91; four seeds never traded. The blank filled: the
give-up mechanism exists, is voiced, and is proven in the
fixture (66/66) — a seller declined three times now stops
pitching for a month instead of metronoming. The blank
documented: on an ordinary fresh band the mechanism may
never fire — hawker staging itself is the lottery (0
offered here vs 129 predecessor), so decline-spam arms
cannot rely on a blind 8-seed pilot for contact.

Sense (recorder captures choice/terms contexts, not convo
transcript lines; handler dialogue proven in fixture):
cadence here reads human where trade staged — owen_smith
terms d53,55,57,59,61 unanswered at cooldown spacing then
a d61 yes (persistence rewarded, exactly why unanswered
terms are not counted as declines); no decline was ever
voiced because none occurred. The robotic pattern from
traderetain (same ware, same price, 22 declines) simply did
not occur on this band. Refusal spam within bar
(senseRefusal pass both legs). Note for a successor: the
voiced give-up line passes through the no-repeat run
ledger — a second give-up by anyone within ~48 spoken lines
could dry-fallback the trigger line (fixture had to clear
the ledger to hear repeats); the rest itself still applies.

## Metric review (§14)

Density+gap+contact discriminated correctly in the only
way available: contact refused a vacuous pass. That is the
metric working, not failing. The design error was pool
sizing (§14b): prereg sized the deal pool from predecessor
treatment (accepted 5) but treated decline contact as
near-certain from the same leg (max declines 22) — one
spam seed in eight carried that number, so contact is a
per-seed lottery with maybe ~1-in-8 to 3-in-8 incidence,
and an 8-seed pilot can draw zero. A successor should
either (a) pre-screen bands for hawker presence using
existing corpora / a cheap contact probe before freezing
the band (contact-verified band selection, declared in
prereg, seeds still fresh for the verdict legs), or
(b) stage the phenomenon directly (hawker-present fixture
band) and judge density/gap there, with deal retention on
the organic band as secondary. Retention allowance
(control−1 pilot) was never tested — no verdict on it.
Convergence: **killed-at-pilot**. Next arm options:
(a) contact-verified re-run of TRADEGIVEUP as built (new
prereg, fresh band screened for hawker staging);
(b) park the staging+cooldown+give-up stack — five pilot
kills across tradestage/tradecool/tradecool2/traderetain/
tradegiveup now, gates stay opt-in, mechanism code remains
available opt-in either way.

## Findings lines for coordinator

- [open] 2026-12-12 — conversation/trade — TRADEGIVEUP
  built opt-in (3 declines → 30d voiced rest, success/expiry
  reset, proof 66/66) but pilot band 238101–238108 staged
  zero hawker and zero declines: killed-at-pilot NO-GO
  SUBSTRATE-INSUFFICIENT on frozen contact rule (control max
  declines 0 < 6), legs identical, equiv 8/8, gates stay
  opt-in (sim-tradegiveup-b).
- [open] 2026-12-12 — conversation/trade — hawker staging
  is band-lottery: offered 0 turns/8 seeds (tradegiveup
  pilot) vs 129 turns/38 terms (traderetain treatment);
  decline-spam arms need contact-verified band selection or
  a staged hawker fixture, declared in prereg
  (sim-tradegiveup-b metric review).
- [open] 2026-12-12 — conversation/trade — voiced give-up
  trigger line passes through no-repeat run ledger; a
  second give-up within ~48 spoken lines may dry-fallback
  the line (rest still applies) — consider diegetic-act
  exemption if give-up ever flips on (sim-tradegiveup-b
  sense).

## Proofs

- `scripts/test-tradegiveup-b.js` 66/66 (gate spellings,
  stale-record identity, 3-decline voiced rest, expiry
  reset, success clears, failed-yes counts, unanswered/
  empty do not count, isolation, choosing-subject kept,
  save/load, no RNG, encounter-gear party fixture).
- Analyzer `--selftest` 54/54 (incl. density, gap,
  no-contact, terms-floor, retention-allowance broken
  controls).
- Inherited: `test-tradecool2-b.js` 66/66,
  `test-tradecool-b.js` 46/46, `test-tradestage-b.js` 38/38,
  `test-tradeprice-b.js` 59/59 — all green pre-corpus.
- Equiv leg TRADEGIVEUP=0 vs unset deep-equal 8/8 pilot
  seeds (`tradegiveup-b-equiv.json`).
- Corpus: `perseed-tradegiveup-b-{before,after,equiv}/`
  pilot 8+8+8; confirm band 238109–238116 unspent.
  (Runtime restart interrupted the before leg after 7/8
  seeds; missing seed 238108 re-run alone, files verified
  valid, no seed duplicated.)
- Panel: `tradegiveup-b-panel{.md,.json,-before.json.gz,
  -after.json.gz}` (8 paired, all deltas 0,
  review_required screen label).
- Heartbeat: registry lock held >120s at arm start
  (skipped); retry at closeout succeeded.
