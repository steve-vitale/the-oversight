# sim-linktalk-b — evidence (COMPETENT_TALK+RAISER_SEAT conversion arm)

**Verdict: GO (pooled 16 paired, residual 0)** — prereg
`sim-linktalk-b-prereg.md` §5 (+§8 coverage-denominator
amendment). **The held-conversation surface converts raises
into links, completely.** Treatment (`COMPETENT_TALK=1` +
`RAISER_SEAT=1`, risk-aware policy, exact secondlink substrate
otherwise): second link **16/16** (rate 16/16 first-formed),
national **15/16**, max active links 6, post-first raises
staged 59 / accepted **51** / refused 0 / expired 8, propose
attempts 51 (judged 50, gate-refused 1, declined 0, counters
0). Control (flags unset, exact predecessor conditions):
second link **0/16**, national **0/16**, max links 1,
post-first raises staged 161 / accepted **0** / expired 159,
propose attempts 0 — the secondlink wall reproduced on a
fresh band. Pilot 183101–183108 was already 8/8 vs 0/8
(extension rule met); confirm 183109–183116 replicated 8/8 vs
0/8. The answer channel was the whole blank: seat the raiser
in a held conversation and the ask is spoken, offered, picked,
and judged — 51 of 59 post-first asks accepted, and the first
link itself also arrives by raise-accept (treatment first
link d7–30, mostly d7–13 via propose, vs control d18–44 via
the ladder gift alone). No game-code change is needed for
conversion; the open question is now whether the competent
policy should hold conversations by default (a policy-default
call), and what national 15/16 does to the table/full-seat
chain downstream. Corpus anchor `93eaf128a` (base `60f7b555e`
+ prereg `2a48d4f1b` + instruments `93eaf128a`); pilot commit
`a8c4bb379`.

## Frozen bars (pooled 16) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| GO primary | treatment second-link ≥4/16 and > control | **16/16 vs 0/16** | **pass** |
| INSUFFICIENT | treatment first-formed <4 | **16/16** (control 16/16) | not hit |
| COMPLETENESS | 16/16 classified both legs, residual 0 | treatment second-link-formed 16; control raise-staged-unanswered 15 + candidates-never-proposed 1; residual 0 | **pass** |
| COVERAGE | rows ≥ gameDays−2 (§8), contiguous, 0 errors, formation event per formed link | all 32 files contiguous census, 0 instrument errors | pass |
| GUARDRAILS | wins/national/wave5 ≥ control−1, median ≥ −5d, lost ≤ +1 | wins 15 vs 14, national 15 vs 0, wave5 12 vs 10, median 89.5 vs 92.5 (−3), lost 1 vs 2 | pass |
| SENSE | dialogue quoted, refusal ≤2/seed-day | below; refusals pooled 0 | pass |
| Validity | seed sets, arm/policy, censusEnv '1' both, talk/raiser labels, capture, substrate, 0 errors, allFights | clean, sysSays == sysSayCalls every file | pass |

Coverage as originally written (rows ≥ harness `days`−2)
failed once at pilot (control 183102: 95 rows vs 98 harness
days; census contiguous game days 1–95, tail is contest/
epilogue days with no game-day tick). §8 amendment before
confirm changed the denominator to `gameDays` + contiguity;
primary/GO/seeds/taxonomy unchanged, pilot corpora retained.
Reported here, not hidden.

Proof `scripts/test-linktalk-b.js` **74/74** pre- and
post-corpus (synthetic taxonomy all 7 classes + broken
controls missing/empty census → residual, pre-first seating
excluded; flag gates exact; staged encounter-gear fixture
geared scholar + party: snapshot RNG 0 draws + state unchanged
modulo empty lore, gate replica == `bondLinkRaiseCand` per
villager, proof of effect — staged raise answered inside a
held conversation through the real verbs: `talkOpen` sees the
pending raise, `convoOffer` records `link:accept` offered once
spoken, `convoTurn link:accept` → `acceptLinkRaise` ok →
`proposeLink` formed-link, postActiveLinks 2, first link in
pre-state; broken control no-wrapper-no-event). Analyzer
`--selftest` **14/14**. Inherited secondlink proof **73/73**
post-corpus.

## Funnel (post-first, pooled)

Treatment: sittings 3,834, seated-with-pending-raise 89,
held turns 12,789, offers recorded 394, offers with
`link:accept` 113, `link:accept` turns 51, `link:decline`
turns 0. Every accepted raise became a proposal; 50 judged,
1 gate-refused (183102), 0 declined, 0 counters staged —
opinion at propose time is never in the counter/decline band
on this surface, so the counter wall that killed raiserseat-a
in November does not bind here (counter-answer default ON
also stands behind it). Control funnel is the negative image:
sittings (talkRound opens) 993, seated-with-pending-raise 51,
held turns **0**, offers with `link:accept` 34 recorded at
open — the answer was on the menu 34 times and the bearer
walked out every time, because talkRound takes zero turns.
That is the mechanism in one line: **the menu was never the
problem; nobody stayed in the room.**

Raise supply shrinks under treatment (staged post-first 59 vs
161) because candidates get linked instead of re-asked;
expiry collapses 159 → 8. Court beats (pendingNational rows
post-first) 15 treatment vs 0 control — national actually
stages. The one treatment seed short of national, 183111
(second link d64, max links 4, regional at end, won d89):
conversion still worked, seasoning/regional timing ran out —
a pacing tail, not an answer-channel failure. Control's one
non-raise seed, 183109 (candidates-never-proposed, staged 0
post-first): supply/drive blank on that seed alone.

## Wall numbers (pooled 16, risk-aware policy)

| | Control | Treatment |
|---|---|---|
| National | **0/16** | **15/16** |
| Table | — (sitting not observed) | — (sitting not observed) |
| Wins | 14/16 | 15/16 |
| Wave-4 / wave-5 | 16/16 / 10/16 | 16/16 / 12/16 |
| Median survival | 92.5d | 89.5d |
| Villages lost | 2/16 | 1/16 |
| Max standing | 775 | 782 |
| Max active links | 1 | 6 |
| Deaths pooled | 1,491 | 1,439 |

Same lesser-road wins, now mostly at national scale instead of
regional. Median survival 3d shorter under treatment (wins
arrive earlier; guardrail −5d held) — not a mortality signal:
deaths/run down, lost down.

## Sense-testing — dialogue

Raise lines remain coherent, named, how-true, and now they get
answered: `"I've heard good things about Thornfield. We should
link with them — we'd be stronger together."` (11 stagings
treatment), `"I've heard good things about Emberhold…"` (9),
Stonebridge (8) — 76 staged treatment, 18 distinct lines;
control 211 staged, 20 distinct, top line 29×. Repetition is
still the voice blank secondlink named, but under treatment
an ask is answered within days instead of repeated for a
season, so the robotic-in-aggregate read mostly dissolves on
the raise channel. The held conversations themselves are the
new robotic surface: 14,385 convoTurns treatment, top choices
`recap` 2,215 + `silence` 2,145 + `menu:more` 1,650 = 42% of
all turns — the policy picker falls through to live[0] and
pages menus far more than a person would. That is policy
choice-picking, not engine dialogue (243 distinct choice ids
do fire; `teach` 482, `link:accept` 36+51 post/pre-first), but
a transcript read would feel like a scholar who mostly recaps
and sits silent. Refusals pooled 0 (bar ≤2/seed-day met).
First-link moment under treatment is a negotiation someone
chose (villager asks, scholar answers, proposal judged) —
the voiceless System-gift read from secondlink is gone on
this surface; control keeps it (every first link `formLink`
alone, d18–44).

## Village assessment

These villages were already winning the lesser road; what
they lacked was a second fire. Control villages bleed the
same way secondlink's did (1,491 deaths: expedition 788,
villager combat 461, combat 144) and cap at one gifted link.
Treatment villages hold 2,884 held conversations (12,735 deep
turns) and turn talk into a polity: links 3–6 per village,
national 15/16, deaths down to 1,439 (expedition 648,
villager combat 457, combat 227 — more combat deaths, fewer
expedition deaths, consistent with a bigger, more confident
village fighting rather than ranging). Who thrived: 183114
(6 links, national, won d88), 183101 (6 links, second link
d10, won d90). Who still bled: 183103 treatment reached
national and still lost the village d75 — scale is not
safety. Blank filled: raise-answer conversion — the channel
works end-to-end when conversations are held; no game-side
raise surfacing is needed for a player/policy who sits down.
Blank documented: (1) the competent/risk-aware default still
holds no conversations, so every default-policy sim (and the
scale wall as usually reported) measures a scholar who never
sits down — flipping `COMPETENT_TALK`/`RAISER_SEAT` defaults
is a policy-default decision with corpus-wide consequences,
not a silent instrument change; (2) held-conversation turn
picking is recap/silence-heavy (policy picker); (3) table/
full-seat downstream of national 15/16 is unmeasured by this
instrument (sitting not observed).

Next lever: policy-default arm — `COMPETENT_TALK=1` +
`RAISER_SEAT=1` as the competent base (fresh band, paired
vs current default), primary = national + wins + guardrails
corpus-wide, with table/full-seat observation added so the
chain past national is measured, not assumed. Do not tune
standing/ladder/scale thresholds on this evidence; the wall
was never thresholds.

## Panel + telemetry

Balanced panel (§15) pooled attached (`linktalk-b-panel.md`):
decision `review_required` (unobserved metrics + win-rate
change_watch 0.875 → 0.9375, which prompts investigation,
never auto-judgment); national scale access 0 → 0.9375,
village deaths/run 93.19 → 89.94, community loss 0.125 →
0.0625, survival30/60 flat 1. Panel is evidence, prereg bars
are the judge. Telemetry vs scale-wall baseline:
**recorder-refusal as expected**, verbatim: "telemetry-check:
refusing recorder-corpus input: all 8 --current rows carry
top-level anchorCommit, so they are sweep recorder rows, not
runs." Baseline not re-seeded.

## Metric review (§14)

Second-link rate measured exactly the blank Steve cares about
— and understated it: the same surface that forms the second
link forms the first earlier, links 3–6, and reaches national
15/16, so the primary metric saturated (16/16) while the
wall numbers carried the real information. For the next arm
the primary should move downstream (national → table/full
seat) or to the policy-default guardrails. The one metric
that proved wrong was coverage's denominator (harness days
vs game days, §8) — caught at pilot, amended before confirm,
original failure reported above. Funnel counts earned their
keep on the control leg (34 offers, 0 held turns names the
mechanism precisely). Convergence: **converged for the
conversion question** — held conversation + raiser seating
converts raises at 51/59 accepted post-first, second link
16/16, national 15/16. Next blanks: (1) policy-default flip
arm with table observation; (2) conversation turn-picker
variety (recap/silence 30% of turns); (3) raise-line
repetition pool (18–20 distinct lines) — lower priority now
that asks get answered.

## Findings (appended to sim-findings.md)

- [open] 2026-12-11 — scale / link formation — raise-answer
  conversion GO (sim-linktalk-b): pooled 16 paired risk-aware,
  residual 0; treatment COMPETENT_TALK+RAISER_SEAT second
  link 16/16, national 15/16, max links 6, post-first raises
  staged 59/accepted 51/expired 8; control flags-off second
  0/16, national 0/16, staged 161/accepted 0/expired 159,
  offers with link:accept 34 but held turns 0. Answer channel
  was the whole second-link blank; no game-side raise
  surfacing needed for a surface that sits down. Next:
  policy-default flip arm + table/full-seat observation.
- [open] 2026-12-11 — conversation policy — held-conversation
  turn picking is recap/silence-heavy: recap 2215 + silence
  2145 + menu:more 1650 of 14385 convoTurns treatment pooled
  (sim-linktalk-b sense-read); picker falls through to
  live[0]. Dialogue engine fine, policy choice variety is the
  blank.

## Files

Prereg `sim-linktalk-b-prereg.md` (+§8 amendment); corpora
`perseed-linktalk-b-{before,after}/` +
`perseed-linktalk-b-confirm-{before,after}/` (32 files);
analyses `linktalk-b-{pilot,pooled}-analysis.json`; panel
`linktalk-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/linktalk-field-driver-b.js`,
`scripts/analyze-linktalk-b.js`,
`scripts/build-linktalk-b-panels.js`, proof
`scripts/test-linktalk-b.js` 74/74. Zero `src/js` changes,
zero `scripts/policies/*`/`sim-harness.js`/`competent.js`/
`table.js`/`hierarchy.js` changes. No push/bump/live-verify —
coordinator merges --ff-only, merged locally pending ship.
