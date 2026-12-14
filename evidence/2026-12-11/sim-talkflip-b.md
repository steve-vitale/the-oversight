# sim-talkflip-b — evidence (policy-default flip arm)

**Verdict: GO (pooled 16 paired, residual 0) — flip stays
default-ON.** Prereg `sim-talkflip-b-prereg.md` §5, enablement
rule §1. `talkOn()` / `raiserSeatOn()` in
`scripts/policies/competent.js` now read
`process.env.X !== '0'` (unset ON, `=1` ON, explicit `=0` exact
old), following `counterAnswerOn`/`sitVerbOn`. Treatment (flags
UNSET — the new default, risk-aware, exact linktalk substrate
otherwise, fresh band 187101–187116): national **14/16**,
second link **16/16**, max active links 5, post-first raises
staged 50 / accepted **47** / refused 0 / expired 2, table
offered 16/16, sat 15/16 (**full 4**, lesser 11), wins 15/16.
Control (`COMPETENT_TALK=0 RAISER_SEAT=0` — exact old behavior):
national **0/16**, second link **0/16**, max links 1, post-first
raises staged 191 / accepted **0** / expired 188, table offered
16/16, sat 16/16 (full **0**, lesser 16), wins 16/16 — the
linktalk wall reproduced under the explicit opt-out, and every
control win is a lesser-seat win. Pilot 187101–187108 was
national 8/8 vs 0/8 (extension rule met); confirm 187109–187116
replicated national 6/8 vs 0/8, second link 8/8 vs 0/8. The
default-policy scholar now sits down: default sims measure a
village that can form a polity and sometimes take the full
seat, instead of one capped at a single gifted link. Corpus
anchor `817618a80` (base `eaa0ef3fd` + prereg `0bc6b19a2` +
flip/instruments `817618a80`); pilot commit `2eadbba3e`.

## Frozen bars (pooled 16) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| GO primary | treatment national ≥12/16 and ≥ control+8 | **14/16 vs 0/16** | **pass** |
| GO second-link | treatment ≥12/16 | **16/16** (control 0/16) | **pass** |
| INSUFFICIENT | treatment first-formed <4 | **16/16** (control 16/16) | not hit |
| COMPLETENESS | 16/16 classified both legs, residual 0, table class every seed | treatment second-link-formed 16; control raise-staged-unanswered 16; residual 0; table classes all 32 | **pass** |
| COVERAGE | rows ≥ gameDays−2, contiguous, 0 errors, formation event per formed link | all 32 files contiguous census, 0 instrument errors | pass |
| GUARDRAILS | wins ≥ control−1, median ≥ −5d, lost ≤ +1 | wins 15 vs 16 (−1), median 91 vs 90 (+1), lost 1 vs 0 (+1) | pass (both at the edge) |
| SENSE | dialogue quoted, refusal ≤2/seed-day | below; refusals pooled 0 | pass |
| Validity | seed sets, arm/policy, censusEnv '1', control '0'/'0', treatment null/null, capture, substrate, 0 errors, allFights, table fields | clean, sysSays == sysSayCalls every file | pass |

Pilot extension rule met as frozen (national 8/8 ≥4 and ≥
control+3, pilot guardrails hold: wins 7 vs 8, median 94.5 vs
95.5, lost 1 vs 0). No bar was amended; no re-scoring.

Proof `scripts/test-talkflip-b.js` **92/92** pre- and
post-corpus (gate semantics unset/=1/yes ON, =0 OFF both gates;
control identity: `COMPETENT_TALK=0` deepTalk strict no-op,
raiser bonus +35 under default and absent at `=0`; staged
encounter-gear fixture geared scholar + party: snapshot purity
RNG 0 draws + state unchanged modulo empty lore incl. table
reads, proof of effect under DEFAULT flags — deepTalk held a
sitting unset, staged raise answered in held conversation
through real verbs, `link:accept` offered once spoken,
accept → propose formed-link, postActiveLinks 2, first link in
pre-state; broken controls no-wrapper-no-event and =0-no-turns;
table-classifier synthetics never-offered / offered-not-sat /
sat-lesser / sat-full / sat-unknown-kind / missing-census).
Analyzer `--selftest` **20/20**. Inherited `test-linktalk-b.js`
**74/74** post-flip; audited `test-talkturn-a.js` **11/11**,
`test-raiserseat-a.js` **17/17**, `test-blitz-simpolicy.js`
**37/37**.

## Flip audit (prereg §2)

Assertions encoding the old default-OFF updated, nothing else:
`test-talkturn-a` (gate unset/`''` → ON; flag-off leg pins
`=0` after the historical driver deletes the env),
`test-raiserseat-a` (gate unset → ON; base/off legs pin `=0`),
`test-linktalk-b` (unset → ON ×2, `RAISER_SEAT=yes` → ON),
`test-blitz-simpolicy` (gate-off leg pins `=0`),
`test-sim-retendflip-a` (raiser unset → ON),
`test-stallprobe-a` / `test-pairconfirm2-a` /
`test-counterflip-a` / `test-counterrejudge-a` (driver deletes
`RAISER_SEAT`, assertion now reads default-ON). Historical
drivers that delete the env were NOT rewritten — consequence,
stated plainly: **any driver/test leg that merely deletes
`COMPETENT_TALK`/`RAISER_SEAT` now runs talk-ON / raiser-seated;
an off leg must pin `=0` explicitly** (same expected flip
breakage counterflip documented for `COUNTER_ANSWER`). Corpus-
wide: every default-policy sim from this commit measures the
sitting scholar; comparisons against pre-flip corpora are
cross-default and must say so.

## Funnel + table chain (post-first, pooled)

Treatment: sittings 4,016, seated-with-pending-raise 67, held
turns 13,343 post-first (14,355 convoTurns all-run; 2,903 held
conversations), offers with `link:accept` 102, `link:accept`
turns 47, declines 0. Every accepted raise became a proposal;
46 judged, 1 gate-refused, 1 declined, 2 counters staged.
Control is the negative image again: sittings (talkRound
opens) 1,046, seated-with-pending-raise 63, held turns **0**,
offers with `link:accept` 47 — the answer was on the menu 47
times and nobody stayed in the room. Court beats
(pendingNational rows post-first) 14 treatment vs 0 control.

Table observation (new this arm, both legs): offered 16/16
both legs — the lesser offer arrives regardless. What differs
is the seat taken: treatment sat 15/16 with **full 4/16**
(187107, 187111, 187113, 187114), lesser 11/16, one
offered-not-sat (187101, village lost d81 while waiting);
control sat 16/16, **full 0/16**, lesser 16/16. So past
national the chain is real but not automatic: national 14/16
converts to full seat 4/16 on this horizon — the full-seat
bars (deed gate + ladder peak + capstone) are the next wall,
now measurable by default instead of invisible. The two
treatment seeds short of national (187109 regional, second
link d16; 187112 regional, second link d69 — conversion late)
both still sat lesser and won; seasoning/regional timing, not
the answer channel.

## Wall numbers (pooled 16, risk-aware policy)

| | Control (=0) | Treatment (default) |
|---|---|---|
| National | **0/16** | **14/16** |
| Table offered | 16/16 | 16/16 |
| Table sat (full/lesser) | 16/16 (0/16) | 15/16 (**4**/11) |
| Wins | 16/16 | 15/16 |
| Wave-4 / wave-5 | 16/16 / 4/16 | 16/16 / 12/16 |
| Median survival | 90d | 91d |
| Villages lost | 0/16 | 1/16 |
| Max standing | 510 | 797 |
| Max active links | 1 | 5 |
| Deaths pooled | 1,660 | 1,559 |

Guardrails pass but at their edges (wins −1, lost +1, both
the same seed 187101): the default trades one lesser-road
certainty for national scale and full seats. Median survival
is a day longer and deaths/run lower under treatment, so this
reads as variance on one village, not a mortality cost — but
it is named, not smoothed over.

## Sense-testing — dialogue

Raise lines stay coherent, named, how-true, and get answered:
`"The word on Emberhold is good, and it keeps being good. We
should link with them — we'd be stronger together."` (5
stagings treatment), `"I've heard good things about
Thornfield…"` (4), `"They speak well of The Red Table wherever
I've asked…"` — 66 staged treatment, 30 distinct lines;
control 252 staged, 100 distinct, asks repeated for a season
unanswered. The held conversations remain the robotic surface
(turnpick blank, next run — not fixed here): recap 2,256 +
silence 2,200 + `menu:more` 1,439 = 5,895 of 14,355
convoTurns treatment (**41.1%**), then `party_role` 1,082.
The policy picker falls through to live[0] and pages menus far
more than a person would; the dialogue engine itself fires
hundreds of distinct choice ids. A transcript read would feel
like a scholar who mostly recaps and sits silent between the
moments that matter — and those moments (a villager asks, the
scholar answers, the proposal is judged) now happen by
default. Refusals pooled 0 (bar ≤2/seed-day met).

## Village assessment

Control villages win the lesser road every time and never
become a polity: one gifted link, 191 asks staged post-first,
188 expired, full seat never. They bleed more doing it (1,660
deaths: expedition 912, villager combat 489, combat 156).
Treatment villages hold 2,903 held conversations and turn talk
into scale: links 3–5 per village, first link d6–16 (mostly
d7, by raise-accept), second d10–16 on 14/16, national 14/16,
wave-5 faced 12/16 vs 4/16, deaths down to 1,559 (expedition
807, villager combat 432, combat 198 — more combat, less
ranging, a bigger village fighting rather than wandering).
Who thrived: 187107/187113/187114 (full seat, standing
797/731/727), 187105/187108/187116 (5 links). Who bled:
187101 reached national (second link d10, 3 links) and still
lost the village d81 with the table waiting — scale is not
safety, and it is the whole guardrail cost. Blank filled:
the policy default — held conversation + raiser seating is
now what "competent" means, `=0` is the documented opt-out.
Blanks documented: (1) full-seat conversion past national
(14 national → 4 full) is the next chain link, now observed;
(2) turn-picker recap/silence share 41.1% (next run);
(3) wins/lost guardrail edge on one seed — watch on the next
default-policy band, do not tune on n=1.

Next lever: turnpick (conversation choice variety) and/or
full-seat conversion diagnosis on the default substrate —
both now measurable without opt-in flags. Do not tune
standing/ladder/scale thresholds on this evidence.

## Panel + telemetry

Balanced panel (§15) pooled attached (`talkflip-b-panel.md`):
decision `review_required` (unobserved metrics + win/table/
community-loss watches from the one lost seed, which prompt
investigation, never auto-judgment); national scale access
0 → 0.875, table sitting 1 → 0.9375, village deaths/run
103.75 → 97.44, community loss 0 → 0.0625, survival30/60 flat
1. Panel is evidence, prereg bars are the judge. Telemetry vs
scale-wall baseline: **recorder-refusal as expected**,
verbatim: "telemetry-check: refusing recorder-corpus input:
all 8 --current rows carry top-level anchorCommit, so they
are sweep recorder rows, not runs." Baseline not re-seeded.

## Metric review (§14)

National-under-default measured exactly the blank Steve cares
about — whether ordinary default-policy villages converge —
and the table instrument added the downstream truth linktalk
could not see: offered is universal, full is earned (4/16),
and the control's perfect win rate is entirely lesser-seat.
The one metric to watch next run is wins: at 15 vs 16 it is
inside the guardrail but the direction is the cost side of
scale, and a future arm should pre-register wins/full-seat
jointly rather than wins alone. No metric proved wrong; no
amendment was needed. Convergence: **converged for the
policy-default question** — the new default reproduces the
linktalk treatment on a fresh band (national 14/16, second
16/16) with guardrails held, flip stays ON. Next blanks:
(1) turn-picker variety; (2) full-seat conversion past
national; (3) raise-line repetition pool — lower priority now
that asks get answered by default.

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-11 — scale / policy default — talkflip GO
  (sim-talkflip-b): COMPETENT_TALK+RAISER_SEAT default ON
  (`!== '0'`, =0 exact old); pooled 16 paired risk-aware fresh
  band 187101–187116, residual 0; treatment unset national
  14/16, second 16/16, table sat 15/16 (full 4), wins 15/16;
  control =0 national 0/16, second 0/16, sat 16/16 (full 0),
  wins 16/16. Default sims now measure a sitting scholar;
  legs that delete the env run talk-ON unless they pin =0.
  Next: turnpick + full-seat conversion (14 national → 4 full).
- [open] 2026-12-11 — conversation policy — recap/silence/
  menu:more 5,895/14,355 convoTurns (41.1%) under the new
  default (sim-talkflip-b sense-read); picker variety is the
  next blank, unchanged by the flip.

## Files

Prereg `sim-talkflip-b-prereg.md`; corpora
`perseed-talkflip-b-{before,after}/` +
`perseed-talkflip-b-confirm-{before,after}/` (32 files);
analyses `talkflip-b-{pilot,pooled}-analysis.json`; panel
`talkflip-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/talkflip-field-driver-b.js`,
`scripts/analyze-talkflip-b.js`,
`scripts/build-talkflip-b-panels.js`, proof
`scripts/test-talkflip-b.js` 92/92. Policy flip
`scripts/policies/competent.js` only; audited assertion
updates in 9 test files (§2); zero `src/js` changes, zero
win-plan/table/hierarchy changes. Heartbeat attempt timed out
60s (registry lock contention); noted, not blocking. No
push/bump/live-verify — coordinator merges --ff-only, merged
locally pending ship. No [needs-eyes]: policy default, no
phone surface changed.
