# Counter-stall screen — EVIDENCE (arm sim-stallscreen-a)

Run: fleshout-20261128T1615Z (oversight-flesh-out-loop). Axis:
scale-onramp / winnability chain. SCREEN on the PARTYSTART
substrate: 24 fresh seeds under talk-only (COMPETENT_TALK=1,
COUNTER_ANSWER unset), 150d death-aware, competent policy
verbatim. This replaces the stopped sim-pairconfirm-a arm: its
enrichment seeds 150245/150247 no longer counter on current
master, so the screen asks whether a fresh counter still stages
often enough, on THIS substrate, to enrich a confirm with. No
default flipped — the screen measures only; the landing decision
stays a coordinator/Steve call.

## Pre-registration (committed before any judged computation)

Full text: `evidence/2026-11-28/sim-stallscreen-a-prereg.md`
(commit 525584759). In short: fresh band 150257–150280 (24
seeds), talk-only, 150d. GO = >= 2 seeds stage a fresh counter
(name the seeds). Exactly 1 = single-seed class, NOT a GO. 0/24 =
INSUFFICIENT-DATA — stop, no bigger blind screen, no silent band
extension. Also report the propose-judgment distribution
band-wide (accept >= 55 / counter 35–54 / decline < 35).

Band freshness: 150209–150216 NOT used (reserved for
tendexact-a's confirm); 150201–150208 NOT used (talkturn pilot
band; sibling sim-raisereprobe-a deliberately reuses it this run
as a substrate comparison); 150233–150248 NOT used
(talkturn-confirm-b); 150249–150256 NOT used (talkpair pilot).
Freshness search for 150257–150280 over all
`evidence/*/sim-*-prereg.md` and `evidence/*/sim-*.md`
(standalone-token grep — ZERO hits), all `perseed-*/` filenames
(ZERO), `hidden_files/` + `lever-claims/*.json` (12 hits, every
one dispositioned as a pantry-kcal number — `pantryFreshAfter`
150266/150282/150258/150279/150270, `"hcKept":150270`,
`"pantryKcal":150265 — not a seed naming; one further hit,
150286, is outside the band), and the live lever-claims
(this run's claim names this arm + the sibling's 150201–150208
reuse; loop B's live 1530Z claim names no 1502xx band). The
per-seed broad grep's only completed hit (150257) was a
digit-substring false positive inside float tails
(`1877.8150257272646`, `0.9044134191502573`).

## Verdict — GO: a new stall class exists on this substrate

Judged strictly against the prereg; no re-scoring.

- **3 of 24 seeds staged a fresh counter: 150261, 150270,
  150274.** GO (>= 2) — the confirm has fresh stall seeds to
  enrich with, ON the PARTYSTART substrate. The seeds are named
  below; they replace 150245/150247, which no longer counter.
- The three stalls are the exact counterconfirm-a stall class:
  3 fresh counters, 38 blocked re-knocks, 411 pending-counter
  days, all three stalled at end (max pending stretches 144d,
  135d, 132d).
- The seed rate is the same as the old band's, not lower: 3/24
  = 12.5% of seeds, vs 2/16 = 12.5% on talkturn-confirm-b
  (pre-PARTYSTART). What changed is WHICH seeds counter — the
  old enrichment seeds stopped, new ones took their place. The
  counter is not rarer on this substrate; the substrate moved
  the counter, it did not remove it.
- Propose judgments band-wide: **77 accept / 3 counter / 0
  decline / 0 unknown, of 80 proposeLink-caller judgments.**
  The counter band DOES fire on this substrate — 3/80
  judgments (3.75%) — where the talkpair pilot's band never
  fired it once (62/62 accepts, every judgment >= 55). The
  decline band (< 35) still never fired: no scored decline
  anywhere in the band.
- Propose outcomes reconcile exactly: 119 proposes = 77 formed
  + 41 counter (3 fresh + 38 blocked re-knocks) + 1
  declined-null. The single declined-null is NOT a scored
  decline — it is 150261 d30, a propose to Emberhold that found
  the link already formed (the ladder granted it that same day)
  and returned null. No `judgeLink` call stands behind it.

## Grounding verified in code before the judged screen (not assumed)

`COMPETENT_TALK=1` is a switchable env gate in
`scripts/policies/competent.js` (`talkOn()`, line 694);
`COUNTER_ANSWER=1` is a switchable env gate
(`counterAnswerOn()`, line 739); both default OFF.
`PARTYSTART` is ENABLED BY DEFAULT in
`src/js/villager-agency.js` (line 742 comment; `PARTYSTART=0`
opts out, line 760) — this screen runs on the default, the
substrate under test. `judgeLink` (`src/js/hierarchy.js`, line
591) scores the negotiation; the counter-offer band is 35–54
(base 38). `deepTalk` holds up to 2 sittings/day, up to 5 real
turns each; `answerPendingCounter` is never called on this leg
(COUNTER_ANSWER unset), so a staged counter stays pending and
its stall class is observable. The #2809 say-wrap fix was
deliberately NOT applied (capturing raise-ask lines is the
confirm's need, not the screen's); the say-wrap regex is the
talkpair one, unchanged. Screen proof re-run on current master
after the prereg commit: `scripts/test-stallscreen-a.js` 9/9
PASS.

## THE SCREEN, MEASURED — AND THE STALLS IT FOUND (plain words)

Twenty-four villages sit down to talk on the new ground — and
on three of them, the conversation hits the same wall the old
band found, in the same shape, wearing new names. On 150261
the very first ask, day 7, is met with a counter-price from
Emberhold, and nobody ever goes back to the table: the offer
sits for 144 days while eighteen villagers ask and are told
yes and then no, and the village's only friendship in 150 days
is the one the System grants it — with Emberhold itself, the
village that refused to bow. On 150274 the counter comes on
day 6 from Stonebridge and sits for 132 days while the village
dies at day 137 with one ladder-granted link and no second
friendship at all. On 150270 the counter comes on day 16 from
Thornfield, after one friendship already formed, and sits for
135 days while the village grows its second friendship only
through the System's grant, never through its own asks.

Everywhere else the picture is the talk effect, fourth band
running: by day 7–16 the first friendship is asked for and
granted by a villager's own voice on nineteen of the twenty-
four; twenty-two villages grow a second friendship, fifty-
eight of them through a villager's ask; twenty grow into
polities. The villages live long (median 150 days, twenty at
the horizon) and stand tall (standing up to 1,007). And the
seat itself — national, the table, the win — is still nowhere:
0/24 on this leg. The road past regional is paved and walked,
but nobody has walked it to the end, and this screen cannot
say whether the pair opens the next gate, because the pair was
not what was screened: this leg carries no counter answer, by
design, so the stalls it found are the raw material for the
confirm, not a verdict on the pair.

## Per-seed table

| seed | days | end | wave | standing | links | first link | second | stalled | maxPend | fresh/blocked | judge acc/ctr/dec | ansRaise acc/ref/exp | deaths (starv) |
|------|------|-----|------|----------|-------|------------|--------|---------|---------|---------------|-------------------|----------------------|----------------|
| 150257 | 150 | survived | 5 | 656 | 4 | village_0 d14 (raise) | YES viaRaise=3 | no | 0d | 0/0 | 4/0/0 | 4/0/2 | 67 (0) |
| 150258 | 150 | survived | 5 | 377 | 4 | village_2 d13 (raise) | YES viaRaise=3 | no | 0d | 0/0 | 4/0/0 | 4/0/7 | 85 (0) |
| 150259 | 149 | lost | 5 | 726 | 5 | village_2 d16 (raise) | YES viaRaise=3 | no | 0d | 0/0 | 4/0/0 | 4/0/4 | 103 (0) |
| 150260 | 110 | lost | 5 | 556 | 4 | village_0 d13 (raise) | YES viaRaise=3 | no | 0d | 0/0 | 4/0/0 | 4/0/2 | 100 (0) |
| 150261 | 150 | survived | 5 | 550 | 1 | village_0 d30 (ladder) | no | YES | 144d | 1/16 | 0/1/0 | 18/0/29 | 122 (0) |
| 150262 | 150 | survived | 5 | 406 | 5 | village_2 d13 (raise) | YES viaRaise=3 | no | 0d | 0/0 | 4/0/0 | 4/0/2 | 77 (0) |
| 150263 | 150 | survived | 5 | 1007 | 5 | village_0 d8 (raise) | YES viaRaise=3 | no | 0d | 0/0 | 4/0/0 | 4/0/11 | 186 (1) |
| 150264 | 150 | survived | 5 | 485 | 4 | village_0 d7 (raise) | YES viaRaise=3 | no | 0d | 0/0 | 4/0/0 | 4/0/4 | 77 (0) |
| 150265 | 150 | survived | 5 | 967 | 4 | village_1 d11 (raise) | YES viaRaise=3 | no | 0d | 0/0 | 4/0/0 | 4/0/3 | 181 (1) |
| 150266 | 150 | survived | 5 | 460 | 3 | village_1 d16 (raise) | YES viaRaise=2 | no | 0d | 0/0 | 3/0/0 | 3/0/3 | 114 (0) |
| 150267 | 136 | lost | 5 | 772 | 3 | village_2 d47 (ladder) | YES viaRaise=2 | no | 0d | 0/0 | 2/0/0 | 2/0/10 | 93 (0) |
| 150268 | 150 | survived | 5 | 551 | 4 | village_0 d14 (raise) | YES viaRaise=2 | no | 0d | 0/0 | 3/0/0 | 3/0/4 | 108 (0) |
| 150269 | 150 | survived | 5 | 667 | 7 | village_1 d14 (raise) | YES viaRaise=5 | no | 0d | 0/0 | 6/0/0 | 6/0/7 | 108 (0) |
| 150270 | 150 | survived | 5 | 595 | 2 | village_0 d7 (raise) | YES viaRaise=0 | YES | 135d | 1/9 | 1/1/0 | 11/0/25 | 83 (1) |
| 150271 | 150 | survived | 4 | 199 | 3 | village_2 d13 (raise) | YES viaRaise=2 | no | 0d | 0/0 | 3/0/0 | 3/0/2 | 111 (0) |
| 150272 | 150 | survived | 4 | 199 | 4 | village_3 d7 (raise) | YES viaRaise=2 | no | 0d | 0/0 | 3/0/0 | 3/0/2 | 113 (0) |
| 150273 | 150 | survived | 5 | 686 | 5 | village_0 d22 (ladder) | YES viaRaise=4 | no | 0d | 0/0 | 4/0/0 | 4/0/2 | 101 (0) |
| 150274 | 137 | lost | 5 | 685 | 1 | village_0 d30 (ladder) | no | YES | 132d | 1/13 | 0/1/0 | 14/0/22 | 130 (0) |
| 150275 | 150 | survived | 5 | 682 | 5 | village_1 d14 (raise) | YES viaRaise=3 | no | 0d | 0/0 | 4/0/0 | 4/0/3 | 95 (0) |
| 150276 | 150 | survived | 5 | 702 | 3 | village_0 d12 (raise) | YES viaRaise=2 | no | 0d | 0/0 | 3/0/0 | 3/0/19 | 126 (0) |
| 150277 | 150 | survived | 5 | 375 | 2 | village_1 d48 (raise) | YES viaRaise=0 | no | 0d | 0/0 | 1/0/0 | 1/0/3 | 67 (0) |
| 150278 | 150 | survived | 5 | 635 | 7 | village_2 d23 (ladder) | YES viaRaise=6 | no | 0d | 0/0 | 6/0/0 | 6/0/11 | 145 (0) |
| 150279 | 150 | survived | 5 | 680 | 4 | village_1 d24 (raise) | YES viaRaise=2 | no | 0d | 0/0 | 3/0/0 | 3/0/1 | 95 (0) |
| 150280 | 150 | survived | 5 | 706 | 4 | village_2 d35 (raise) | YES viaRaise=2 | no | 0d | 0/0 | 3/0/0 | 3/0/1 | 83 (0) |

Band: 22/24 second links (58 via raise), 92 links total, 334
stagings (119 accepted / 0 refused / 211 expired / 4
pending-at-end — staged raises with no decision event by end
of run); first-link source 19 raise / 5 ladder. Talk:
10,653 talks, 34,027 turns, 119 link picks, 26 bond picks,
251 talks with a raiser while a raise was pending, 7,011 held
sittings, 31,389 deep turns. Refusals: 0 scored declines on
the whole band — every proposeLink judgment landed >= 35, and
77 of 80 landed >= 55.

## The three stalled seeds (the new stall class)

**150261 — the counter takes the first ask and the village
never grows.** First propose d7 (Emberhold) returns 'counter',
score 51 ("Hilda speaks for Haven — earned, not appointed.",
"Haven is the stronger — they know it."). 16 blocked
re-knocks follow (d13–d146, across Emberhold, Stonebridge, The
Hungry Road, The Red Table, Thornfield, The Bloodied); the
counter sits pending 144 snapshot-days, d7 to the final
snapshot. Eighteen raises answered yes, zero formed via raise.
The seed's only link is the ladder's grant (Emberhold d30) —
the countering village itself, granted the same day the
accepted raise's propose found it already linked and returned
null (the band's single declined-null). The village survives
to 150 at standing 550, wave 5, with one link and a 144-day-
old unanswered negotiation on the table. This is the 150247
shape exactly (counter on the first ask, no second link ever),
now observed on the PARTYSTART substrate.

**150270 — the counter sits while the village grows around
it.** First link formed via raise d7 (Emberhold, score 56);
the next proposal (Thornfield, d16) counters at score 52, and
the counter sits pending 135 snapshot-days through 9 blocked
re-knocks (d24–d92). Eleven raises answered yes, one formed
via raise (the first); the village's second link (village_1)
came from the ladder, not from any villager — the raise path
was dead from day 16. The seed still survives to 150 at
standing 595 with 2 links, so the stall here costs growth,
not the village. This is the 150245 shape exactly (counter
after the first link, growth via ladder only), now observed on
the PARTYSTART substrate.

**150274 — the counter takes the first ask and the village
dies with it.** First propose d6 (Stonebridge) returns
'counter', score 39 ("Casey speaks for Haven — earned, not
appointed.", "Haven is the stronger — they know it."). 13
blocked re-knocks follow (d19–d134, across Emberhold,
Stonebridge, Thornfield, The Red Table, The Hungry Road); the
counter sits pending 132 snapshot-days, d6 to the village's
death at d137. Fourteen raises answered yes, zero formed via
raise. The seed's only link is the ladder's grant (village_0
d30). The village dies at day 137 at standing 685, wave 5,
with one link and a 131-day-old unanswered negotiation on the
table. The lowest counter score of the three (39, near the
band's base 38) — and the only stalled seed that dies.

Together the three stalls are 3 fresh counters, 38 blocked
re-knocks, 411 pending-counter days. The counter scores —
51, 52, 39 — sit inside the 35–54 band, two of them at its top
edge, one point and three points below the 55 accept line. On
this substrate the counter is a near-miss, not a refusal: the
villages almost accept, and the negotiation is what stops
them, not the relationship.

## Wall numbers (this screen)

Wins 0/24, national 0/24, table 0/24, wave-4 unlocks 24/24,
wave-5 unlocks 22/24, median survival 150d (20 seeds at the
150d horizon), seasoned links max 5, polities on 20/24 seeds.
The wall did not move at the national/table/win layer — same
shape as the pilot, the confirm, and the pair, on a fourth
band, now on the PARTYSTART substrate.

## Deaths (diagnostic, not judged — single leg, no cost bar)

Deaths per 100 village-days: 72.76 (2,570 / 3,532). Starvation:
3. Cause mix: expedition 1,015, villager combat 785, combat
521, monster 72, the wild 63, a stranger 21, alien 18, a wound
that wouldn't close 14, contest 13, thirst 9, the arena 7,
sickness 5, dehydration 5, the night 3, starvation 3, ambush 3,
betrayal 2, Gavel 2, wound_fever 1, named monsters (The Loud
Beast, Big Ugly, The Eater, Dustboar) 1 each, the expedition 1,
Ad Break 1, Extended Warranty 1, lockjaw 1. No exotic killer;
the same expedition + combat shape as the earlier bands. The
four lost villages died at 149, 110, 136, 137 days — three of
the four at wave 5, all regional, all with their links intact
except 150274 (1 link) and 150261 (1 link, survived).

## Village assessment (plain words)

Picture twenty-four villages where the scholar sits down every
day — and on twenty-one of them the sitting works the way the
earlier bands said it would: the first friendship within two
weeks, a second soon after, a handful by season's end, the
village standing taller and living longer, starving almost
never (3 starvation deaths in 2,570). On three of them the
conversation runs into the second wall, and the shape of the
wall is worth naming plainly: it is not a refusal. Nobody says
no. The villages almost say yes — scores of 51 and 52, one
point from acceptance — and then they name a price instead,
and the price sits on the table for four months while the
village keeps asking and being told yes and then no. The
villages that stall do not starve or collapse; they grow
around the stuck negotiation on the System's grants, or they
die with it still sitting there. The road past regional is
paved now, but the seat itself is still unreached, and the
next step is the confirm this screen was built to enable:
take these three villages, with their counters still sitting
open, and see whether answering them closes the wall.

## Sense-test

- The counter stage line IS captured on all three stalled
  seeds (3/3 — the talkpair say-wrap carried over works when
  a counter exists to capture). 150261, day 7: "⛓️ Emberhold
  doesn't say no. They say: \"They won't bow to Haven. But
  they'll TAKE Haven — 5,000 kcal/week, them primary. That's
  the offer.\" The table is set — accept their terms, sweeten
  the offer, or walk away." 150270 d16 and 150274 d6 read
  identically with Thornfield / Stonebridge in the village
  slot. The line reads like people: a refusal that is not a
  refusal, a price named in the open, and a table left set.
  The line repeats verbatim per counter (only the village
  changes) — the same template repetition as the formation
  line, now audible on the counter's side too.
- The formation line still repeats verbatim per link (33
  captured, same sentence, same tribute, same trust 30 — only
  the carrier's name and the village change). 150263, day 8:
  "⛓️ Wolfgang brings it home: Emberhold bows to Haven — one
  organization, us primary. Tribute: 4,000 kcal/week. The
  relationship starts at trust 30. Everything from here is
  earned." And the ladder's grants narrate identically to
  raise-formed links, so a reader of the transcript cannot
  tell which links came from a villager's ask and which from
  the System's grant — the analyzer knows (viaRaise split),
  the words do not.
- The raise-ask line was NOT captured either (0 raise lines in
  the corpus). The #2809 say-wrap fix was deliberately not
  applied here — capturing raise-ask lines is the confirm's
  need, not the screen's — so the instrument gap the talkpair
  pilot flagged (say-wrap 200-line cap, bare-'counter' term
  flooding) stands unmeasured on this band. The asks happened
  (77 accepted raises) — the instrument just didn't keep
  their words.
- No robotic villager behavior was flagged by this arm's corpus
  beyond the template repetition above. The refusals never
  happening (0 scored declines in 80 judgments) is a picker
  fact, not a behavior verdict: `link:decline` sits second in
  the menu and the fallback pick takes the first, so the
  scholar on this band is constitutionally incapable of saying
  no to a link ask — and now also incapable of declining a
  counter's terms, since the talk-only leg never answers one.

## Metric review (for the NEXT run, §14 — no in-run re-scoring)

1. The screen verdict is GO under the header as written, and
   the header did its job: the >= 2 bar separated cleanly
   (3, not a borderline 2), and the 0/1 branches were never
   needed. No bar needs lowering or raising. The next run's
   prereg should carry the new stall seeds (150261/150270/
   150274, deliberate reuse) as the enrichment, plus fresh
   seeds — the pairconfirm-a redesign, with the substrate
   updated.
2. The counter band fires at the top of its range (51, 52 of
   35–54). If the confirm's sweeten re-judgment lands just
   above 55 on these seeds, the counter closes by a hair; if
   the re-judgment scores the same way the propose did, it
   holds. The confirm should record the sweeten re-judgment
   scores explicitly — they are the number the landing turns
   on, and this screen's instrument already records them
   (0 sweeten re-judgments here, by design: talk-only never
   answers).
3. Instrument notes, disclosed, none affecting the verdict:
   (a) the per-seed `ms` timing in the driver log is
   meaningless under the harness frozen clock (negative and
   wild values) — a log-line field only, never in the JSON
   (talkturn-confirm-b's note, carried); (b) the talk recorder
   caps `talkEvents`/`turnEvents` at 200 per seed and the
   say-wrap caps `linkSays` at 200 per seed (pilot's note,
   carried — headline counters are uncapped and exact); (c)
   the analyzer's `wallOf` `survivors` field counts endReason
   'survived' OR 'horizon' (talkpair fix, carried — reads 20
   here, correct); (d) pending-counter days count snapshot
   days, and one snapshot day is missing on 150261 (d15 has
   no counterDays entry — the daily wrapper fires on day
   change, and one change produced no snapshot): 150261 reads
   144 pending snapshot-days over a d7–d151 span. The stall
   is four months either way; the count is a snapshot count,
   not a calendar count, and is reported as such.
4. No balanced panel (§15): a screen is a single-leg
   measurement with no before/after, so §15 does not apply.
   Stated in the prereg, not skipped silently.
5. The ladder bypasses the counter guard (confirm-b metric
   review #5, carried a third time): a pending counter blocks
   `proposeLink` but the ladder's `_ladderRewardLink` →
   `_formLink` grants links directly — that is why 150261 got
   its only link, 150270 its second link, and 150274 its only
   link while stalled, and why 150277's second link also came
   from the ladder with no counter at all. Whether the ladder
   should also wait on an open counter is still a design
   question, not a defect claim — recorded here so nobody
   mistakes "stalled" for "no links at all."

## Telemetry deviation check (body step 10)

`node scripts/telemetry-check.js --baseline
~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/telemetry-baselines/scale-wall.json
--current 'evidence/2026-11-28/perseed-stallscreen-a/*.json'
--metrics national,table,wins,exiled` REFUSED the corpus — all
24 per-seed rows carry top-level anchorCommit, so they are sweep
recorder rows, not runs, and the tool compares recorder corpora
with sweep-compare tables, never against a run baseline. Not
forced with --allow-recorder-corpus and the scale-wall baseline
was NOT re-seeded from this corpus (that would corrupt a run
baseline with recorder rows). Same outcome as talkturn-confirm-b,
counterconfirm-a, and talkpair-a. No balanced panel exists for
a single-leg screen (§15 N/A); no LOUD lines exist to report.

## Next blanks, in order

1. **Counter-enriched confirm of the pair, on this substrate
   (the landing shape).** Known-stall seeds 150261 + 150270 +
   150274 (deliberate reuse — the exact stall class, counters
   d7/d16/d6, 411 pending-counter days between them) plus
   fresh seeds, paired vs talk-only, with the #2809 say-wrap
   fix so the raise asks are captured. This is the confirm the
   pairconfirm-a redesign owes. Until it runs, the
   default-flip decision stays open and the pair is not
   converged as a landing-shape measurement on this substrate.
2. **Seat the raiser (the 150206 fix, NAMED not built).** The
   pilot's named fix still stands: `talkScore` prefers
   strangers/least-talked-to, so a trusted raiser can still be
   passed over. Sibling arm sim-raiserseat-a built it this run
   (landed on master as 27455d629) — this arm does not touch
   it, and this screen did not test it.
3. **A picker that can say no.** 0 scored declines in 80
   judgments this band (0 in 62 proposes on the talkpair band,
   0 in 69 on the confirm band) is a property of the fallback
   pick, not of considered decisions. If the design wants
   refusals to be possible from the scholar's side, the choice
   picker needs a score-based accept/decline — a design
   question.
4. **The rumor template.** The raise asks were not captured on
   this band (see sense-test), but the earlier bands show 10
   distinct lines, all rumor. Whether raises should sometimes
   cite a visit or a telling — and whether the line pool needs
   widening now that raises get answered — is a voice note for
   a later pass.
5. **The ladder/counter bypass.** See metric review (5): should
   a ladder grant wait on an open counter? Design question.

## Findings for the coordinator

- **SCREEN GO — NEW STALL CLASS ON THE PARTYSTART
  SUBSTRATE.** 3/24 seeds staged a fresh counter (150261 d7
  Emberhold score 51, 150270 d16 Thornfield score 52, 150274
  d6 Stonebridge score 39; 38 blocked re-knocks, 411
  pending-counter days, all stalled at end). The confirm now
  has fresh stall seeds to enrich with. (This arm.)
- **THE COUNTER IS NOT RARER — IT MOVED.** Seed rate 3/24 =
  12.5%, identical to the old 2/16 = 12.5%. The old enrichment
  seeds 150245/150247 stopped countering; new seeds took their
  place. Per-judgment the counter band fires 3/80 (3.75%);
  the decline band never fired (0/80). (This arm.)
- **THE COUNTER IS A NEAR-MISS, NOT A REFUSAL.** Scores 51,
  52, 39 — two of three one to three points below the 55
  accept line. The villages almost accept; the negotiation is
  what stops them. (This arm.)
- **TALK EFFECT CONFIRMED A FOURTH TIME.** 22/24 second
  links (58 via raise) vs the confirm's 15/16, the pair's 8/8,
  the pilot's 7/8 — all against 0 on no-talk controls. First
  link via raise 19/24. Polities 20/24, wave-5 22/24. (This
  arm.)
- **WALL: POLITY/WAVE-5 MOVED, NATIONAL/TABLE/WINS STILL 0.**
  Wins 0/24, national 0/24, table 0/24; wave-5 22/24;
  polities 20/24; median survival 150. (This arm.)
- **THE LADDER BYPASSES THE COUNTER GUARD (mechanism,
  third sighting).** All three stalled seeds grew their
  link(s) only through the ladder while the counter sat. The
  stall costs the raise path, not all growth. Design question,
  not a defect claim. (This arm.)

## Proof and landing

- Prereg: `evidence/2026-11-28/sim-stallscreen-a-prereg.md`
  (commit 525584759).
- Instrument + driver + analyzer + proof:
  `scripts/stallscreen-driver-20261128.js`,
  `scripts/stallscreen-analyze-20261128.js`,
  `scripts/test-stallscreen-a.js` — proof 9/9 PASS
  (commit 8963ddada; re-run green after the prereg commit).
  Reuses `scripts/secondlink-instrument-20261110.js`,
  `scripts/secondlink-analyze-20261110.js`,
  `scripts/counterclose-instrument-20261110.js`, and the
  talkturn-confirm analyzer's `analyzeSeedTalkturnConfirm` +
  per-seed counting unchanged; adds the propose-judgment
  distribution and the frozen screen verdict.
- Corpus: `evidence/2026-11-28/perseed-stallscreen-a/`
  (24 files, talk-only), summary
  `evidence/2026-11-28/stallscreen-summary-stallscreen.json`.
  Corpus verified: 24 files, every cell parses, seed/mode
  match filename, days > 0, 0 instrument errors, anchor
  8963ddadafd5 throughout.
- Balanced panel (§15): NOT built — single-leg screen, no
  before/after. Stated in the prereg.
- Telemetry check: refused (recorder corpus), recorded above,
  baseline NOT re-seeded.
- Logs: `/tmp/stallscreen-run.log`,
  `/tmp/stallscreen-analyze.log` (worktree-external scratch —
  not committed).
- Zero src/js changed. Base at spawn aec3732de; master did not
  move during this run (no rebase needed). Commits to be merged
  locally by the coordinator; report 'committed in worktree,
  pending coordinator merge'.
- Infrastructure notes: the safe-commit index clobber struck on
  both commits in this run (files staged-as-deleted in the main
  index after correct private-index commits); repaired both
  times with `git ls-tree HEAD -- <paths> | git update-index
  --add --index-info`, verified `git status --short` clean (modulo
  the next commit's files) + `git diff HEAD` empty after each
  repair. The commits themselves were always correct. The
  worktree-heartbeat script once refused with "registry lock
  held > 120s" (sibling/coordinator holding the lock); retried
  later, heartbeat landed.
- The task brief's path for the stall-class source was wrong in
  one detail: `evidence/2026-11-28/sim-talkturn-confirm-b.md`
  does not exist — the file lives at
  `evidence/2026-11-10/sim-talkturn-confirm-b.md`. Read there.

## Convergence state

**GO — the screen found what it was built to find.** A new
stall class exists on the PARTYSTART substrate (3 fresh
counters on 24 fresh seeds), named and quotable, ready to
enrich the redesigned confirm. The counter half is now
measured on this substrate at the screen level; the pair as a
landing-shape measurement is NOT converged until the enriched
confirm runs.
