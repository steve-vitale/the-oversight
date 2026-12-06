# sim-secondlink-b — evidence (second-link supply/perception diag)

**Verdict: GO (diagnostic) — pooled 16 paired, residual 0**
(prereg `sim-secondlink-b-prereg.md` §5 + §8 pilot-repair
amendment). Every seed classified, census identity byte-exact
incl seq 16/16, and the second-link blank now has a mechanism:
**the first link is a gift, the second needs a conversation
nobody holds.** On the risk-aware surface the first link forms
14/16 (d21–54) — every one via the ladder stage-3 reward
(`_ladderRewardLink` → `_formLink`, once per stage), never via
`proposeLink`, never via a villager raise accepted. After it,
villagers stage **137 link raises across 14/14 seeds** for
perceived unlinked candidates — **0 accepted, 0 refused, 133
expired** — and the scholar/policy issues **0 direct proposals**
(`proposeLink`/`proposeCovenant`/`proposeTrade` attempts
post-first: 0; counters 0; court beats 0). Candidate supply is
not binding: scholar-known unlinked peaks 2–7/seed,
villager-known 2–5, peer-eligible (opinion ≥10) ≥1 on 9/14,
eligible raiser pairs present 6–56 post-first days/seed. The
binding conjunct is the **answer channel**: a raise can only be
accepted inside a held conversation, and this surface never
holds one (`COMPETENT_TALK` unset → `deepTalk` off;
`talkRound` opens and walks out with zero turns;
`RAISER_SEAT` off), so every raise expires unanswered in
>2 days. Pre-first is the same shape: 67 raises staged, 0
answered — 204 staged pooled, 0 answered ever. Max active
links 1, polity/national/diplomacy-standing 0 ever, exactly
the standscale wall, now with the cause named.

Pilot 176101–176108 first ran with a broken formation channel
(validity fail: ladder-reward formation unwrapped, coverage
96/99 on 176103); instrument repaired per prereg §8, pilot
corpora discarded and re-run on the same seeds — instrument
bars all pass → confirm 176109–176116 ran per frozen staging;
judged pooled. Substrate standscale §3 both legs, risk-aware
policy, capture ON both legs, 120d death-aware win-truncated,
sole variable `SECONDLINK_CENSUS=0` before vs `=1` after
(census computation + wrappers run both legs; retention is the
variable). Corpus anchor `8c0602891` (base `9e66f2074` +
prereg `f09fa58d8` + instruments `903bf9148` + repair).

## Frozen bars (pooled) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| INSUFFICIENT | first link formed <4 | **14/16** | not hit |
| COMPLETENESS | 16/16 classified, residual 0, counts sum 16 | **16/16, residual 0** | **pass** |
| IDENTITY | byte-identical incl seq minus mode/leg/censusEnv/secondlinkDaily/secondlinkEvents | **16/16** | **pass** |
| COVERAGE | census rows ≥ days−2, 0 census errors, formation event per formed link | rows = days (±1) all seeds, 0 errors, 14/14 formation events | pass |
| GUARDRAILS | wins/national/wave5 ≥ before−1, median ≥ −5d, lost ≤ +1 | exact zero-delta (below) | pass |
| SENSE | dialogue like people, refusal ≤2/seed-day | below; refusals pooled 0 | pass |
| Validity | seed sets, env labels, arm/policy, capture, substrate, 0 errors, allFights | clean, sysSays == sysSayCalls every file | pass |

Proof `scripts/test-secondlink-b.js` **73/73** pre- and
post-corpus (synthetic taxonomy all 8 classes + broken controls
missing/empty census → residual; staged encounter-gear fixture
geared scholar + party: snapshot RNG 0 draws + state unchanged
modulo empty lore, gate replica == `bondLinkRaiseCand` per
villager, proof of effect — raise staged → accepted →
`proposeLink` event fires with first link in pre-state,
unknown-village propose recorded gate-refused, formLink event
recorded; broken control no-wrapper-no-event). Analyzer
`--selftest` **16/16**. Inherited standscale proof **67/67**
post-corpus.

## Classification distribution (pooled 16)

**raise-staged-unanswered 14, no-first-link 2**, all other
classes 0 (second-link-formed 0, proposed-counter-unanswered
0, proposed-declined 0, gate-refused 0,
candidates-never-proposed 0, no-candidates-perceived 0,
residual-other 0). Binding conjunct =
raise-staged-unanswered (14/14 first-formed seeds).

Channel census post-first (pooled): raises staged **137**,
accepted **0**, bearer-refused **0**, expired **133** (rest
pending at end), propose attempts **0** (all three verbs),
judged 0, gate-refused 0, declined 0, shut-door 0, counters
staged/answered 0, court beats 0. Pre-first: raises staged 67,
expired 59, accepted 0; ladder grants 47 (stages 1–3),
`ladderRewardLink` ok 15 (14 link + 1 shelter fallback),
`formLink` formed 14 — every formation is the stage-3 reward.
No gate ever refuses because no proposal is ever issued; the
knowledge/already-linked/pending-counter/opinion gates are
never reached post-first.

Candidate supply post-first (per seed peaks): scholar-known
unlinked 2–7, villager-known unlinked 2–5, peer-eligible 0–3
(≥1 on 9/14), eligible raiser pairs peak 1–10, eligible-pair
days 6–56 of 18–79 post-first days. Gate decomposition
medians show lore pairs plentiful (median 6–21) with the
drive/cooldown funnel narrowing to eligible pairs on a
minority of days — but staging still fires 1–20×/seed
post-first, so supply and staging both clear; answering never
does. The two no-first-link seeds: 176105 — stage-3 reward at
d28 found **no scholar-known candidate** (supply 0/0 that day)
and fell back to a shelter; by d120 it knew 5 villages,
standing 780, wave 5, survived unwon at scale village — the
one-shot reward spent before perception arrived, and no other
channel ever formed a link in 92 further days. 176115 — lost
d30 before stage 3.

## Wall numbers (both legs identical, risk-aware policy)

National **0/16**, table — (sitting not observed by this
instrument; wins 12/16 lesser road), wins **12/16**, wave-4
15/16, wave-5 9/16, median survival **90.5d**, villages lost
**3/16**, max standing 780, max active links **1**, deaths
1,478 pooled. Same wall as standscale: lesser road won
~d90–104 at regional scale, national never approached —
because link count caps at the one gifted link.

## Sense-testing — dialogue

Raise lines are coherent, named, and how-true (rumor pool):
`"I've heard good things about Stonebridge. We should link
with them — we'd be stronger together."` (42 stagings),
`"Word is Stonebridge holds together. We should link with
them — we'd be stronger together."` (40),
`"I've heard good things about Thornfield. We should link
with them — we'd be stronger together."` (35). But 204
stagings draw only **19 distinct lines**, the top two are
82/204, and the tail is identical every time — and nobody
ever answers, escalates, or stops asking. A villager asking
the same unanswered question for the tenth time in the same
words, while the bearer walks out of every conversation, reads
robotic in aggregate even though each line reads like a
person. The first-link moment is also voiceless in this
capture: formation arrives as a System reward, not a
negotiation anyone chose. Refusals pooled 0 (bar ≤2/seed-day
met).

## Village assessment

These villages thrive on the lesser road and bleed doing it:
12/16 won, 3 lost, 1,478 deaths (~92/village) — expedition
753, villager combat 476, combat 138; starvation 7. Who
thrived: 176103 (standing peak 675, 20 post-first raises, won
d99), 176112 (470, won d104). Who bled for nothing: 176105
(standing 780, wave 5, 155 deaths, survived 120d unwon —
never linked, never regional, the reward spent on a shelter
before it knew anyone); 176106/176107 (lost d76/d72 holding
one link and 10/1 unanswered raises). Blank filled: why the
second link never forms — not supply, not perception, not
gates, not refusal: villagers perceive candidates and ask,
repeatedly, and the ask has no answer surface on this policy;
the scholar never proposes directly either. Blank documented:
whether a held-conversation surface (human player, or
`COMPETENT_TALK`+`RAISER_SEAT` policy) converts raises into
second links at a rate that matters, and whether the
one-shot stage-3 reward should wait for a perceived candidate
instead of spending on a shelter. Do not tune
standing/ladder/scale thresholds on this evidence.

Next lever (build shape, perception-first; NPC raises idea,
player proposes — Steve 2026-10-26): paired arm on a fresh
band, substrate vs substrate + `COMPETENT_TALK=1` +
`RAISER_SEAT=1` (counter-answer already default ON, which is
what killed raiserseat's first test), primary = second-link
formation / raise-accept rate post-first. If raises still
don't convert, the game-side lever is surfacing a staged
raise outside held conversation (village beat / bearer prompt
— player still decides and proposes) and/or an expiry longer
than the talk cadence. Separately: ladder-reward link should
not spend its one shot before any candidate is perceived
(176105 shape) — deferral is a design call for Steve.

## Panel + telemetry

Balanced panel (§15) pooled attached
(`secondlink-b-panel.md`): **zero delta on every observed
metric** (win rate 0.75=0.75, national 0=0, village deaths/run
92.375=92.375, community loss 0.1875=0.1875), decision
`review_required` on unobserved metrics only — named, as
prereg allowed. Telemetry vs scale-wall baseline:
**recorder-refusal as expected**, verbatim:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are sweep
recorder rows, not runs." Baseline not re-seeded.

## Metric review (§14)

Completeness + identity measured what they should: residual 0
and 16/16 byte-identity make the counts the game's, not the
instrument's — after the pilot repair, which is the metric
system working: the frozen validity bar caught an unwrapped
formation channel before confirm spend. The terminal taxonomy
named the binding conjunct cleanly (14/14 one class), but the
class name alone understates it: "raise-staged-unanswered"
could mean villagers ask rarely or the bearer refuses; the
channel counts (137 staged / 0 answered / 0 direct proposes)
+ supply peaks carried the real information, and the
first-link channel (gift, not negotiation) was outside the
original taxonomy entirely. For the next census: report
formation channel as co-primary with terminal class.
Convergence: **converged for the classification question** —
second-link supply and perception are sufficient; the answer
channel is binding. Next blanks: (1) raise-answer conversion
arm (talk surface on, fresh band); (2) ladder-reward one-shot
spend before perception (176105; steve-call on deferral);
(3) raise repetition/escalation voice (204 asks, 19 lines, no
memory of being ignored).

## Findings (coordinator appends to sim-findings.md)

- [open] 2026-12-06 — scale / link formation — second-link
  supply/perception classified (sim-secondlink-b): pooled 16
  risk-aware, residual 0, identity 16/16; first link 14/16
  all via ladder stage-3 reward `_formLink` (d21–54), never
  propose/raise-accept; post-first raises staged 137 across
  14/14, accepted 0, refused 0, expired 133, direct propose
  attempts 0, counters 0, court 0; candidate supply ample
  (scholar-known unlinked peak 2–7, peer-eligible ≥1 on 9/14).
  Binding conjunct = answer channel: raises only accept in
  held conversation, risk-aware surface holds none
  (COMPETENT_TALK unset, RAISER_SEAT off), expiry >2d. Next:
  paired COMPETENT_TALK+RAISER_SEAT conversion arm, fresh
  band; do not tune thresholds.
- [steve-call] 2026-12-06 — ladder reward / scale — stage-3
  link reward is one-shot and spends on a shelter if no
  scholar-known candidate exists that day (176105: reward d28
  supply 0, standing 780 + wave 5 + survived 120d unwon,
  scale village, no link ever). Defer-until-perceived vs
  spend-now is Steve's design call.
- [open] 2026-12-06 — bond voice — link raises repeat without
  memory: 204 staged pooled, 19 distinct lines, top-2
  Stonebridge lines 82/204, 0 answered, no escalation or
  giving-up (sim-secondlink-b sense-read).

## Files

Prereg `sim-secondlink-b-prereg.md` (+§8 amendment); corpora
`perseed-secondlink-b-{before,after}/` +
`perseed-secondlink-b-confirm-{before,after}/` (32 files);
analyses `secondlink-b-{pilot,pooled}-analysis.json`; panel
`secondlink-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/secondlink-field-driver-b.js`,
`scripts/analyze-secondlink-b.js`,
`scripts/build-secondlink-b-panels.js`, proof
`scripts/test-secondlink-b.js` 73/73. Zero `src/js` changes,
zero `scripts/policies/*`/`sim-harness.js`/`competent.js`/
`table.js`/`hierarchy.js` changes. No push/bump/live-verify —
coordinator merges --ff-only, merged locally pending ship.
