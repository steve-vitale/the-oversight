# Talk+counter pairing — EVIDENCE (arm sim-talkpair-a)

Run: fleshout-20261128T1315Z (Loop A). Axis: scale-onramp /
winnability chain (sim-talkturn-confirm-b blank 1: the landing
shape). Judges the PAIRING on current master: COMPETENT_TALK=1 +
COUNTER_ANSWER=1 vs COMPETENT_TALK=1 alone, fresh 8-seed pilot
band 150249–150256, 150d death-aware. Policy flags only, zero
src/js. No default flipped — the landing is this report + a
recommendation, and the default-flip decision stays a
coordinator/Steve call.

## Pre-registration (committed before any judged computation)

Full text: `evidence/2026-11-28/sim-talkpair-a-prereg.md`
(commit 4c4338bb4). In short: competent policy verbatim, fresh
band 150249–150256 (8 seeds), 150d death-aware horizon, paired
leg `COMPETENT_TALK=1` + `COUNTER_ANSWER=1` vs talk-only leg
(`COMPETENT_TALK=1`, `COUNTER_ANSWER` unset) on identical seeds.
Primary (conjunction of four): (a) paired second links >= 7/8;
(b) zero paired seeds stalled at unanswered counters; (c) no
paired seed with a counter pending > 30 days; (d) paired second
links >= talk-only second links. Cost bar (revised per-day form,
three clauses): deaths/100 village-days paired <= talk-only +
10%, starvation paired <= talk-only + 2, median survival paired
>= 0.8x talk-only median. A GO primary with a failing cost bar
is HELD, not landed. Confirm on a fresh 12–16-seed band ONLY if
the pilot GO's.

Band freshness: 150209–150216 NOT used (reserved for
tendexact-a's confirm); 150201–150208 NOT used (talkturn pilot
band; sibling sim-raiserseat-a deliberately reuses it this run);
150233–150248 NOT used (talkturn-confirm-b); 150217–150232 NOT
used (counterconfirm-a). Freshness search for 150249–150256 over
all `evidence/*/sim-*-prereg.md` and `evidence/*/sim-*.md`, all
`perseed-*/` filenames, `hidden_files/*.md` + `lever-claims/*.json`,
and the 10 files naming a forbidden/contaminated band list —
ZERO hits; a broad `grep -rl` over all of `evidence/` returned
10 files, every hit dispositioned as a digit-substring false
positive inside longer numbers (pantry kcal 150255, float tails
3.09575215025452, 1701.1502549048514, 274.9685461502522,
1830.5593015025374, 804.2192150256471) — not a seed naming.

## Verdict — GO under the header, VACUOUS on the counter half

Judged strictly against the prereg; no re-scoring. Read the
whole verdict: the GO is real for what it measures and empty
for the thing the pairing exists to do.

- Primary (a): paired **8/8** second links (24 via raise) —
  PASSES.
- Primary (b): zero paired seeds stalled — PASSES, vacuously:
  no counter ever staged on the paired leg (0 fresh, 0 blocked,
  0 pending-counter days on all 8 seeds).
- Primary (c): no paired seed with a counter pending > 30 days
  — PASSES, vacuously: max pending stretch is 0 days on every
  paired seed.
- Primary (d): paired second links (8) >= talk-only (8) —
  PASSES, as an equality.
- Cost bar: **PASSES** — deaths/100d 79.19 vs 79.19, starvation
  5 vs 5, median 150 vs 150. The legs are identical, so the bar
  passes by identity.
- **The verdict is GO, and the GO is vacuous on the counter
  half.** The two legs are BYTE-IDENTICAL on every measured
  number: all 8 twin pairs match modulo mode/counterFlag/anchor
  (verified by direct JSON comparison). The counter flag fired
  ZERO times in 16 cells — 0 answer calls, 0 sweetens, 0 walks,
  0 kcal spent. The pairing was not measured; the talk effect
  was re-measured a third time and the counter lever never got
  its turn. What this pilot establishes: adding COUNTER_ANSWER
  to a talking village costs nothing and disturbs nothing when
  no counter appears. What it does NOT establish: that the pair
  closes the counter wall in the wild. The counter-closing
  power rests where it rested before this run — on
  counterconfirm-a's GO (16 seeds, 0 stalled, talk on both legs)
  and on this run's proof test, which demonstrates the mechanism
  on a staged counter (see "Proof and landing").
- **Recommendation (the landing): DO NOT flip the default on
  this pilot alone.** The flip's purpose is closing the counter
  wall; this band never showed the wall. The next step is NOT
  the pre-registered blind fresh 12–16 band — a fresh band
  would likely under-exercise the counter the same way (see
  metric review #2). The confirm must be counter-ENRICHED:
  the known-stall seeds 150245 and 150247 (deliberate reuse —
  the exact stall class, counter d17/d10) plus fresh seeds, so
  the counter half is actually exercised. That redesign is a
  next-run decision, recorded here, not a re-score of this
  pilot.

## Grounding verified in code before the judged pilot (not assumed)

`COMPETENT_TALK=1` is a switchable env gate in
`scripts/policies/competent.js` (`talkOn()`, line 694);
`COUNTER_ANSWER=1` is a switchable env gate (`counterAnswerOn()`,
line 712); both default OFF. `deepTalk` holds up to 2 sittings/day,
up to 5 real turns each; `answerPendingCounter` sweetens at pantry
>= 12,000 kcal, walks when thin, never accepts on the raise path,
called once daily at the top of `daily()` before any conversation
can re-knock. `RAISER_SEAT` is GONE from competent.js (grep: zero
hits) — the counterconfirm-a +35 signal was reverted out after
that confirm, so this run sets no RAISER_SEAT on either leg.
Pilot-legs reproduction on current master before any judged seed:
`scripts/test-talkturn-a.js` 11/11 PASS,
`scripts/test-talkturn-confirm-b.js` 11/11 PASS.

## THE PAIR, MEASURED — AND THE WALL THAT NEVER SHOWED (plain words)

Eight villages sit down to talk, with someone at the table ready
to answer a counter-price — and on all eight, nobody ever names
one. Every courtship that gets proposed is accepted outright:
62 proposals, 62 links formed, not one decline, not one
counter. By day 7–20 the first friendship is asked for and
granted by a villager's own voice on seven of the eight; by the
end every village holds three to five friendships, all eight have
grown into polities, seven have faced wave 5. The villages live
long (median 150 days, five at the horizon) and stand tall
(standing up to 935). The talk flag does exactly what the two
earlier bands said it does — this is the third band agreeing,
8/8 this time.

But the second half of the pairing never got to speak. The
counter is a rare bird: on the talkturn-confirm band it appeared
on 2 of 16 villages; here, on 0 of 8. The paired leg and the
talk-only leg are the same eight villages living the same eight
lives, day for day, death for death — the counter flag is a
guard at a door nobody knocked on. The villages that died, died
the same deaths on both legs (110, 120, 130 days; the same 63,
107, 65 dead). Nothing was lost by carrying the flag, and
nothing was proven by it either. The seat itself — national, the
table, the win — is still nowhere: 0/8 on both legs. The road
past regional is paved and walked, but nobody has walked it to
the end, and this run cannot say whether the pair opens the
next gate, because the gate never appeared on this band.

## Per-seed table

| seed | leg | days | end | wave | standing | links | first link | second | stalled | maxPend | ans acc/ref/exp | deepTurns | deaths (starv) |
|------|-----|------|-----|------|----------|-------|------------|--------|---------|---------|-----------------|-----------|----------------|
| 150249 | paired | 110 | lost | 4 | 199 | 4 | village_2 d10 (raise) | YES viaRaise=3 | no | 0d | 4/0/4 | 984 | 63 (1) |
| 150249 | talkonly | 110 | lost | 4 | 199 | 4 | village_2 d10 (raise) | YES viaRaise=3 | no | 0d | 4/0/4 | 984 | 63 (1) |
| 150250 | paired | 150 | survived | 5 | 555 | 5 | village_0 d20 (ladder) | YES viaRaise=4 | no | 0d | 4/0/10 | 1248 | 154 (1) |
| 150250 | talkonly | 150 | survived | 5 | 555 | 5 | village_0 d20 (ladder) | YES viaRaise=4 | no | 0d | 4/0/10 | 1248 | 154 (1) |
| 150251 | paired | 150 | survived | 5 | 577 | 5 | village_2 d16 (raise) | YES viaRaise=4 | no | 0d | 5/0/4 | 1367 | 137 (3) |
| 150251 | talkonly | 150 | survived | 5 | 577 | 5 | village_2 d16 (raise) | YES viaRaise=4 | no | 0d | 5/0/4 | 1367 | 137 (3) |
| 150252 | paired | 130 | lost | 5 | 671 | 4 | village_2 d7 (raise) | YES viaRaise=2 | no | 0d | 3/0/10 | 1136 | 65 (0) |
| 150252 | talkonly | 130 | lost | 5 | 671 | 4 | village_2 d7 (raise) | YES viaRaise=2 | no | 0d | 3/0/10 | 1136 | 65 (0) |
| 150253 | paired | 150 | survived | 5 | 637 | 3 | village_0 d17 (raise) | YES viaRaise=1 | no | 0d | 2/0/3 | 1399 | 92 (0) |
| 150253 | talkonly | 150 | survived | 5 | 637 | 3 | village_0 d17 (raise) | YES viaRaise=1 | no | 0d | 2/0/3 | 1399 | 92 (0) |
| 150254 | paired | 120 | lost | 5 | 541 | 4 | village_2 d12 (raise) | YES viaRaise=3 | no | 0d | 4/0/0 | 1013 | 107 (0) |
| 150254 | talkonly | 120 | lost | 5 | 541 | 4 | village_2 d12 (raise) | YES viaRaise=3 | no | 0d | 4/0/0 | 1013 | 107 (0) |
| 150255 | paired | 150 | survived | 5 | 652 | 5 | village_3 d11 (raise) | YES viaRaise=4 | no | 0d | 5/0/2 | 1400 | 111 (0) |
| 150255 | talkonly | 150 | survived | 5 | 652 | 5 | village_3 d11 (raise) | YES viaRaise=4 | no | 0d | 5/0/2 | 1400 | 111 (0) |
| 150256 | paired | 150 | survived | 5 | 935 | 5 | village_0 d13 (raise) | YES viaRaise=3 | no | 0d | 4/0/18 | 1395 | 150 (0) |
| 150256 | talkonly | 150 | survived | 5 | 935 | 5 | village_0 d13 (raise) | YES viaRaise=3 | no | 0d | 4/0/18 | 1395 | 150 (0) |

Band: paired 8/8 second links (24 via raise), 82 stagings (31
accepted / 0 refused / 51 expired / 0 pending-at-end); talk-only
identical on every number. Second raises alone: paired 68 staged,
24 accepted, 0 refused, 44 expired; talk-only identical. First-link
source: paired 7 raise / 1 ladder; talk-only identical. Talk:
paired 3,344 talks, 10,894 turns, 31 link picks, 4 bond picks, 59
talks with a raiser while a raise was pending, 2,202 held sittings,
9,942 deep turns; talk-only identical. Refusals: 0 on both legs —
every answered raise was accepted (31/31), the same picker property
the pilot and confirm flagged: `link:decline` is never reached as
the fallback pick. Propose outcomes across all 16 cells: 62 formed,
0 declined-null, 0 counter — every courtship that got proposed was
accepted outright (judgeLink >= 55 every time); the middle band
(35–54, the counter) and the decline band (< 35) never fired once.

## Wall numbers (this pilot)

Paired: wins 0/8, national 0/8, table 0/8, wave-4 unlocks 8/8,
wave-5 unlocks 7/8, median survival 150d (5 seeds at the 150d
horizon), seasoned links max 5, polities on 8/8 seeds. Talk-only:
identical on every number. The wall did not move at the
national/table/win layer on either leg — same shape as the
pilot and the confirm, on a third band.

## Deaths: what the cost bar actually measured

Deaths per 100 village-days: paired 79.19 (879 / 1,110) vs
talk-only 79.19 — identical by identity, inside the +10% cap by
construction. Starvation: paired 5 vs talk-only 5. Arm-only
starvation (diagnostic, not judged): 0. Median survival 150 vs
150. Cause mix, paired (= talk-only): villager combat 299,
expedition 283, combat 175, the wild 42, monster 26, wound 8,
contest 7, a stranger 6, thirst 5, starvation 5, ambush 3,
sickness 3, remainder small. No cause moved — nothing could move,
the legs are the same run twice. The 79.19/100d rate is higher
than the confirm band's 68.90 — the band's character (150250
alone: 154 deaths in 150 days), not a lever effect: the rate is
identical on both legs.

## Village assessment (plain words)

Picture eight villages where the scholar sits down every day and
the table is always set for an answer nobody asks for. By the
second week the first friendship is granted by a villager's own
voice; by the end every village holds a handful of friendships
and all eight have grown into something with a shape — a polity,
fires under one head, seasoned over weeks. Five villages live to
the full season; three die at 110, 120, 130 days, at wave 4 or 5,
with their friendships intact. The villages stand tall — one to
935 — and starve rarely (5 starvation deaths in 879). And on
none of the eight does the conversation ever hit the second wall:
no villager's ask is ever met with a counter-price, so the
readiness to answer one is never tested in the wild. The road
past regional is paved now, but the seat itself is still
unreached, and this run's evidence about the pair is a promise
kept in the proof test, not a road walked in the sims.

## Sense-test

- The answered raise still reads like people. 150252, day 7:
  "⛓️ Lamar brings it home: Thornfield bows to Haven — one
  organization, us primary. Tribute: 4,000 kcal/week. The
  relationship starts at trust 30. Everything from here is
  earned." A named villager carries the news; the System
  narrates the season it will take. The formation is followed by
  a real exchange, not a number: 150249, day 20: "You give
  Thornfield 1,491 kcal from Haven's bins — real food, honestly
  counted. Talia weeps, openly. 'The fire network. That's what
  it's FOR.' (Trust +4. They owe you — the ledger remembers.)"
- The formation line still repeats verbatim per link (12
  captured, same sentence, same tribute, same trust 30 — only
  the carrier's name and the village change). The gift line
  repeats verbatim too (Talia weeps, openly, on every gift).
- The counter stage line ("They won't bow to Haven. But they'll
  TAKE Haven — 5,000 kcal/week, them primary. That's the
  offer.") does NOT occur anywhere in this corpus, and neither
  does the sweeten line: no counter ever staged, so the
  counterconfirm say-wrap addition captured nothing it was
  added for. The counter's words are proven in code
  (`_stageCounter`'s say, src/js/hierarchy.js) and in the
  counterconfirm-a corpus — not on this band.
- The raise-ask line was NOT captured either (0 raise lines in
  the corpus, against 299 on the confirm band). Cause found:
  the say-wrap's 200-line cap fills by ~day 26 with early
  chatter, and the bare-'counter' regex addition made it worse —
  it matches the kitchen counter ("1 unprocessed haul onto the
  counter") and the combat counter-tactic ("💡 COUNTER LEARNED —
  two knobs on glass-still water: Go for the eyes") — 694
  non-negotiation "counter" lines across the corpus, 19–22
  combat-counter lines per seed in the first days, crowding out
  the raise asks that follow. The asks happened (31 link:accept
  picks, 31 accepted raises) — the instrument just didn't keep
  their words. See metric review #3 and the findings backlog.
- No robotic villager behavior was flagged by this arm's corpus
  beyond the template repetition above. The refusals never
  happening (0/31) is a picker fact, not a behavior verdict:
  `link:decline` sits second in the menu and the fallback pick
  takes the first, so the scholar on this band is
  constitutionally incapable of saying no to a link ask.

## Metric review (for the NEXT run, §14 — no in-run re-scoring)

1. The primary's counter clauses passed vacuously. Clauses (b)
   and (c) are only meaningful when a counter stages; on this
   band none did (0 fresh, 0 blocked, 0 pending days, 0 answer
   calls on 16 cells). The verdict is GO under the header as
   written — this run does NOT re-score it — but a GO whose
   counter half never fired must not be read as "the pair closes
   the counter wall." The next run's prereg should treat
   counter occurrence as a GATE, not a clause: if zero counters
   stage on the band, the pilot is INCONCLUSIVE on the pair
   (not GO), and the confirm must be counter-enriched. The
   pre-registered "confirm on a fresh 12–16 band ONLY if pilot
   GO" should be revised to "confirm on a counter-enriched band
   (known-stall seeds 150245/150247 deliberate reuse + fresh
   seeds)"; a blind fresh band would likely repeat this vacuity
   (P(0 counters on 8 fresh seeds) ≈ 0.27 at the confirm band's
   2/16 rate, higher if the rate is lower).
2. The counter is rarer than the confirm suggested. The
   confirm band staged 2 fresh counters on 16 armed seeds; this
   band staged 0 on 16 cells — and not even a decline (62/62
   proposes formed). Courtship judgments landed >= 55 every
   time on this band. Whether that is band luck or a property of
   villages that talk early (opinion/standing high by propose
   time) is an open question for the next scale arm — it bears
   on how often the counter wall can even bite.
3. Instrument notes, disclosed: (a) the per-seed `ms` timing in
   the driver log is meaningless under the harness frozen clock
   (negative and wild values) — a log-line field only, never in
   the JSON (confirm-b's note, carried); (b) the talk recorder
   caps `talkEvents`/`turnEvents` at 200 per seed and the
   say-wrap caps `linkSays` at 200 per seed (pilot's note,
   carried — headline counters are uncapped and exact); (c) the
   bare-'counter' say-wrap term floods the 200-line cap with
   kitchen-counter and combat-counter lines and crowds out the
   raise asks — the next instrument should match the negotiation
   counter specifically (e.g. /table is set|They won't bow|
   They'll TAKE|pending counter|counter-offer/i) instead of
   bare 'counter'; (d) the analyzer's `wallOf` `survivors`
   field is FIXED in this run's analyzer (counts endReason
   'survived' OR 'horizon' — the confirm-b metric review #4d
   bug, where the field read 0 while 8 armed / 5 control seeds
   reached the horizon; here it correctly reads 5/8 on both
   legs).
4. The cost bar passed by identity, not by measurement. With
   byte-identical legs, the three clauses compare a number to
   itself. The bar is not at fault — the band gave it nothing
   to judge. On a counter-enriched band the bar will have real
   work to do (a sweeten spends 1,500 kcal per counter; a walk
   costs opinion) and the margin should be watched, not assumed.
5. The ladder bypasses the counter guard (confirm-b metric
   review #5, carried): a pending counter blocks `proposeLink`
   but the ladder's `_ladderRewardLink` → `_formLink` grants
   links directly. It did not matter on this band (no counter
   ever pending), but the design question stands for the
   counter-enriched confirm: should a ladder grant wait on an
   open counter?

Built from this checkout with the harness live on both panels
(competent policy, the 8 pilot seeds 150249–150256, 150d;
before = COMPETENT_TALK=1 only, after = COMPETENT_TALK=1 +
COUNTER_ANSWER=1, declared as the intervention flag
(`--intervention-flags COUNTER_ANSWER`). Compare:
`evidence/2026-11-28/talkpair-panel-compare.md` — decision
**review_required**; panels:
`evidence/2026-11-28/talkpair-panel-before.json.gz` and
`talkpair-panel-after.json.gz` (8 paired cases each, 0 errors).
The compare header confirms the flags really differed (before
COUNTER_ANSWER null; after "1") — and every paired delta is
exactly 0 with a 0-to-0 interval on every metric: table win/entry/
sitting 0 → 0, national 0 → 0, village deaths per run 109.875 →
109.875, deaths per 100 calendar days 77.34 → 77.34, sampled
hungry NPCs 0.0715 → 0.0715, first bearer survives day 30 0.875 →
0.875. The panel independently confirms the corpus finding: the
counter flag changed nothing on this band because no counter
ever staged. Per §15 the panel is evidence, not the judge: it
does not override the pre-registered verdict (GO, vacuous on the
counter half). Table reach (raw, display only): invitations 8/8
→ 8/8, sittings 0/8 → 0/8. The `cases/` caches were built in
/tmp and NOT committed, per §15.

## Telemetry deviation check (body step 10)

`node scripts/telemetry-check.js --baseline
~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/telemetry-baselines/scale-wall.json
--current 'evidence/2026-11-28/perseed-talkpair-a/*.json'
--metrics national,table,wins,exiled` REFUSED the corpus — all
16 per-seed rows carry top-level anchorCommit, so they are sweep
recorder rows, not runs, and the tool compares recorder corpora
with sweep-compare tables, never against a run baseline. Not
forced with --allow-recorder-corpus and the scale-wall baseline
was NOT re-seeded from this corpus (that would corrupt a run
baseline with recorder rows). Same outcome as talkturn-confirm-b
and counterconfirm-a. The balanced-panel compare above is the §15
instrument for this arm; no LOUD lines exist to report.

## Next blanks, in order

1. **Counter-enriched confirm of the pair (the landing shape).**
   Known-stall seeds 150245 + 150247 (deliberate reuse — the
   exact stall class, counter d17/d10, 263 pending-counter days
   between them) plus fresh seeds, paired vs talk-only. This is
   the confirm the prereg's "fresh 12–16 band" should have been.
   Until it runs, the default-flip decision stays open and the
   pair is not converged as a landing-shape measurement.
2. **Seat the raiser (the 150206 fix, NAMED not built).** The
   pilot's named fix still stands: `talkScore` prefers
   strangers/least-talked-to, so a trusted raiser can still be
   passed over. Sibling arm sim-raiserseat-a is building it this
   run — this arm does not touch it.
3. **A picker that can say no.** 31/31 accepts this band
   (127/127 across pilot + confirm + pair) is a property of the
   fallback pick, not 127 considered decisions. If the design
   wants refusals to be possible from the scholar's side, the
   choice picker needs a score-based accept/decline — a design
   question.
4. **The rumor template.** The raise asks (where captured on
   earlier bands) are all rumor, 10 distinct lines. The `how`
   variants exist; the lore is all secondhand. Whether raises
   should sometimes cite a visit or a telling — and whether the
   line pool needs widening now that raises get answered — is a
   voice note for a later pass.
5. **The ladder/counter bypass.** See metric review (5): should
   a ladder grant wait on an open counter? Design question.

## Findings for the coordinator

- **PAIR PILOT GO — VACUOUS ON THE COUNTER HALF.** All four
  primary clauses pass + cost bar passes, but the counter flag
  fired 0 times in 16 cells: 0 counters staged, 0 answer calls,
  legs byte-identical on every measured number. The GO
  establishes that adding COUNTER_ANSWER costs nothing when no
  counter appears; it does NOT establish that the pair closes
  the counter wall. (This arm.)
- **DO NOT FLIP THE DEFAULT ON THIS PILOT ALONE.** The flip's
  purpose is closing the counter wall; this band never showed
  the wall. Next step is a counter-enriched confirm
  (known-stall seeds 150245/150247 deliberate reuse + fresh
  seeds), not a blind fresh band. (This arm.)
- **TALK EFFECT CONFIRMED A THIRD TIME.** Paired 8/8 second
  links (24 via raise) vs the confirm's 15/16 and the pilot's
  7/8 — all against 0 on no-talk controls. First link via raise
  7/8. Polities 8/8, wave-5 7/8. (This arm.)
- **WALL: POLITY/WAVE-5 MOVED, NATIONAL/TABLE/WINS STILL 0.**
  Paired wins 0/8, national 0/8, table 0/8; wave-5 7/8;
  polities 8/8; median survival 150. (This arm.)
- **THE COUNTER IS RARE, AND THIS BAND NEVER EVEN DECLINED.**
  62/62 proposes formed across 16 cells — 0 declines, 0
  counters. The middle band (35–54) and the decline band (< 35)
  never fired once. (This arm.)
- **SAY-WRAP 'COUNTER' TERM FLOODS THE CAP.** Bare 'counter'
  matches the kitchen counter and the combat counter-tactic
  (694 non-negotiation lines), crowding the 200-line cap so 0
  raise-ask lines were captured. Next instrument needs a
  negotiation-specific pattern. (This arm; finding appended to
  the backlog.)

## Proof and landing

- Prereg: `evidence/2026-11-28/sim-talkpair-a-prereg.md`
  (commit 4c4338bb4).
- Instrument + driver + analyzer + proof:
  `scripts/talkpair-driver-20261128.js`,
  `scripts/talkpair-analyze-20261128.js`,
  `scripts/test-talkpair-a.js` — proof 11/11 PASS
  (commit 5d8559a13). Reuses
  `scripts/secondlink-instrument-20261110.js`,
  `scripts/secondlink-analyze-20261110.js`,
  `scripts/counterclose-instrument-20261110.js`, and the
  talkturn-confirm analyzer's `analyzeSeedTalkturnConfirm` +
  per-seed counting unchanged; adds max-consecutive-pending-days
  and the counter-answer summary; fixes the `survivors` field.
- Pilot legs reproduction: `scripts/test-talkturn-a.js` re-run on
  current master 11/11 PASS, `scripts/test-talkturn-confirm-b.js`
  11/11 PASS before any judged seed.
- Corpus: `evidence/2026-11-28/perseed-talkpair-a/`
  (16 files: 8 paired + 8 talk-only), summary
  `evidence/2026-11-28/talkpair-summary-talkpair.json`.
- Balanced panel (§15): `evidence/2026-11-28/talkpair-panel-before.json.gz`,
  `talkpair-panel-after.json.gz`,
  `talkpair-panel-compare.md` +
  `talkpair-panel-compare.json` (decision review_required, every
  paired delta exactly 0; `cases/` caches NOT committed, per §15).
- Logs: `/tmp/talkpair-paired.log`, `/tmp/talkpair-talkonly.log`,
  `/tmp/talkpair-analyze.log` (worktree-external scratch — not
  committed).
- Zero src/js changed. Base at spawn f18990a8b; master did not
  move during this run (no rebase needed). Commits to be merged
  locally by the coordinator; report 'committed in worktree,
  pending coordinator merge'.
- Infrastructure notes: the safe-commit index clobber struck on
  both commits in this run (files staged-as-deleted in the main
  index after correct private-index commits); repaired both
  times with `git ls-tree HEAD -- <paths> | git update-index
  --add --index-info`, verified `git status --short` empty +
  `git diff HEAD` empty after each repair. The commits
  themselves were always correct.

## Convergence state

**GO (vacuous on the counter half) — the pairing is NOT
converged as a landing-shape measurement.** The talk half is
converged (three bands agree: pilot 7/8, confirm 15/16, pair
8/8 vs 0/0). The counter half is untested on this band (0
counters staged) and rests on counterconfirm-a's GO plus this
run's proof test. The confirm owed is counter-enriched, not a
blind fresh band; until it runs, no default flip.
