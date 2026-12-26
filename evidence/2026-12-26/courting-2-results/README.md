# Second courting 16 on 75301-75316: exposure cleared, not blocked (w10, 2026-12-26)

Terms: `evidence/2026-12-26/courting-2-terms/README.md` (33df161608,
committed before any run). A = d53a245ff0, B = agent/w10-understanding
775125ba0e. The same bot files in both roots (playloop e583c700c3, courter
71d48ec31a, capable 8c70d57904, competent 2c1dced9ac). Observer measure12p
c3bba48364. 120 days, varied landing. All 64 runs finished; none failed.
Aggregate: `summary.json.gz` (aggct2.py).

**Direction: every difference is B minus A.**

## Exposure, the stop rule

**15 of 16 B courter runs hold an understanding at the end (A: 3).** The bar
of 8 is cleared, so the guards are read.

| courter, 16 seeds | A | B |
|---|---|---|
| link ideas offered | 58 | 99 |
| equals offered on a link idea | 0 | 19 |
| equals taken | 0 | 15 |
| "not now" | 0 | 72 |
| bind | 56 | 10 (see below) |
| equals shut on regard (ideas) | 0 | 69 |
| feasts (understandings sealed), kcal | 9, 13,500 | 53, 79,500 |
| ties at the end: over / ally / ally+over / under / none | 50 / 1 / 2 / 2 / 7 | 14 / 24 / 7 / 0 / 10 |
| tribute from bound villages, kcal | 1,762,271 | 549,678 |
| food shared at a neighbour's fire | 3 (2,330 kcal) | 4 (2,920 kcal) |
| codex sittings | 269 | 290 |
| neighbours reaching regard 10 | 60 | 68 |
| median days from trust 10 to regard 10 | 25 | 21 |

B has more link ideas because "not now" leaves a village unlinked, and the
idea can come again after its 14-day cooldown. Most understandings in B came
from the feast at Haven's fire after "not now" (53 feasts); 15 came from
taking equals on the idea itself.

All 10 of B's binds were of villages Haven already had an understanding
with (checked from each bind's offer: allied, no equals on the card), so
none closed equals. A bind there makes the village bow to Haven while the
understanding holds ("ally+over" at the end, 7).

**Courting costs tribute.** Bound villages paid A's Haven 1.76 million kcal
over the 16 runs and B's 0.55 million. An understanding pays no tribute.
That 1.2 million kcal is a cost the courting player pays, not a defect: each
understanding is a village that will never send Haven food. The game says so
before the choice. The equals answer reads "A feast, 1,500 kcal. No one bows,
and no tribute.", beside bind's "They bow and pay Haven tribute.", and the
understanding row at Haven's fire says the same. Checked in
test-link-two-ways and the link-two-ways scene at 390x844 and 390x736;
mutants link-equals-no-tribute-said and understanding-row-no-tribute-said
were killed.

## The verdict by the standard rule

| | courter | capable |
|---|---|---|
| resident-days per seed, shared window (mean A / B) | 1810.9 / 1882.6 | 1294.8 / 1309.4 |
| difference, paired 95% t | **+72 [-148, +291]** | **+15 [-59, +88]** |
| lost Havens (A / B) | 0 / 0 | 0 / 0 |
| won (A / B) | 7 / 10 | 3 / 1 |

Neither bot is clearly worse on either measure, so B is not blocked. Both
lean the good side, so the extension (75317-75332) is not needed.

**Wins, investigated.**
- Courter: 7 to 10. Five seeds won in B only and two in A only.
- Capable: 3 to 1 (75301 and 75307 won in A only). Capable never courts and
  is never offered equals. Its link ideas and its bind answers on days 6
  and 10 are the same in both arms, yet by day 19 the next idea differs
  (75301: day 19 in A, day 112 in B). Its games differ in 15 of 16 seeds.
  Reported, not read as a verdict.
- **The capable cause, found later.** It was a wording leak. B's regard
  line on the link idea said "Share food at their fire". conversation.js
  convoNoteFlora matches the opener against FLORA_WORDS, and "food" is one
  of those words. So B noted a flora mention, the next teach turn skipped
  its 'teachbridge' convoPickCycle draw, and every later draw shifted. The
  first draw count differs on day 6 on 75301 (1374 against 1394) and on
  day 12 on 75307. The ladder's link reward is not the cause; it first
  differs on day 33 and 38, after the shift. The line now reads "Feed them
  at their fire, learn their ways, keep coming back." (9394c73e94).
  test-link-two-ways checks every raise tail is not taken as flora talk,
  with the old line as the failing control; mutant link-raise-flora-word
  was killed. After the fix, capable on 75301-75304 plays the same game as
  A to the last record. The only difference is the new `ways` field on each
  offered link, which A does not have. So capable's 3 to 1 above came from
  that leak, not from courting. Courter's numbers above were made with the
  leak too.

## Food for trust: when is it ever real?

Neighbours met while still wary are counted as those whose trust was first
seen at 10 later than the day after they first met Haven at their fire (or
never). That was 21 of 46 villages met in A, and 28 of 62 in B. So the
option is real for about two neighbours in five. The share was still made
only 3 and 4 times. The courter shares only when it stands at a wary
neighbour's fire, the card offers food (700 kcal in the pack) and Haven's
pantry holds a week. In the earlier logged replays, every neighbour the
bot visited was past trust 10 after its first sit-and-talk (+8 for a first
sitting, +4 for showing them something). Which of those three conditions
fails most for the wary ones is not recorded here.

## Regard by source (B; A in brackets), events and total

broadcast 554 / +1108 (572 / +1144), unattributed 226 / +1120
(160 / +450), codex 55 / +165 (51 / +153), visit 80 / +160 (26 / +52), fed
18 / +180 (17 / +170), gift 12 / +60 (3 / +15), people lost 139 / -633
(123 / -574).

The first courting 16 (74901-74916) stopped on its exposure rule. Its runs
stay unread.
