# w13 round 5: refused newcomers, and the busy-work audit on the merged tree (2026-12-22)

Steve, 2026-12-22: "let's not take this game too far off the course or turn
it into survival craft grinding boredom." On the fire: "don't let this get
tedious. We don't want this game to feel like a grind."

All runs use non-goal seeds only. No goal seed (5001-5016) or confirm seed
(50101-50164) was used, and at most 3 processes ran at once. Raw output stays
outside the repo; this folder holds the tools and `summary.json.gz`.

## 1. app:refuse: the game asked again, not just the bot (2e941d34e9)

w9 counted `app:refuse` at 2,661 of 5,082 answered asks (0.66 a day).

### Probe

`refuse-probe.js` records every request to join, every answer, and what the
world looked like at each answer. The world here means: the home's famine and
trouble, Haven's room, whether the pantry carries one more, and the number of
the person's own people at Haven. `refuse-sum.js` adds these up.

Settings: playloop, seeds 34001-34006, 150 days.

### Cause

`refuseApplication` dropped the request, but the person's resolve to leave
(`leaveResolve`) stayed past their threshold. Once the request was gone they
were no longer pending, so `applicantResolveTick` picked them again the next
day, with the same card.

The bot refuses while its pantry is under AFFORD_DAYS. But every request it
refused was a real new ask from the game, so a player who said no would be
asked again in the same way.

### Fix

- `refuseApplication` now remembers what was asked, for the person and for
  their village. `applicationAsks` builds that record from:
  - the reason they come;
  - the card's own reasons: their name, their trade, Haven's pantry and roof,
    their home's standing;
  - their home's famine and trouble;
  - how many of their own people are at Haven.
- `applicationHeld` keeps the daily tick from picking anyone whose ask is the
  same.
- Any of those changing lifts the hold. A different trade from the same
  village is a new question, so it is not held.
- Accepting is unchanged.

### Before and after

| playloop 34001-34006, 150 days | before (ea1cb57d6d) | after (2e941d34e9) |
|---|---|---|
| days | 644 | 660 |
| requests to join shown | 195 | 59 |
| refusals | 192 (0.30 a day) | 56 (0.085 a day) |
| refusals as a share of answered asks | 0.32 | 0.12 |
| most refusals of one person | 40 | 4 |
| returns after a no with nothing the probe tracks changed | 141 of 172 | 3 of 23 |
| wins | 1 | 2 |

The 3 returns left changed on a card line the probe does not log, such as
the home's standing or name. The win change is the usual divergence once a
press changes, not a balance claim.

### Proof

- `scripts/godpath/test-refusal-holds.js` passes 13/13 on seeds default, 7
  and 42, and is on the quick list. Its failing control (nothing remembered)
  re-asks the next day.
- Six mutants are killed:
  - `refusal-holds-tick`
  - `refusal-holds-person`
  - `refusal-holds-village`
  - `refusal-holds-lifts-famine`
  - `refusal-holds-lifts-ties`
  - `refusal-holds-lifts-card`
- validate-ontology: 174 systems. check-wired on membership.js: 0 unwired.
- quick: 584 passed, 4 failed. Three are the stale proofs
  (measurement-proof-update, measurement-workflow, phone-frame-proof). The
  fourth, test-playloop-sense ("the kit in a real fight"), fails on
  ea1cb57d6d too.
- No card changed, so there is no phone pass.
- goals-eval has not been run on this commit.

## 2. Busy-work audit on the merged tree (audit only)

`busy-probe.js` is round 3's probe with two additions:
- each day, the field choices the card shows;
- the number of asks still open each evening.

`r5cmp.js` compares the probe folders. Settings: playloop, seeds 34001-34009,
150 days, as in round 3.

The four folders:
- **r3:** round 3's integration tree;
- **r4:** my round-4 after (43b377446);
- **tip:** the merged tree ea1cb57d6d, all nine branches, without the fix above;
- **fix:** the tip plus the refusal fix (2e941d34e9).

### Headline

| | r3 | r4 | tip | fix |
|---|---|---|---|---|
| days | 902 | 1,111 | 971 | 979 |
| presses per day | 6.75 | 6.73 | 5.28 | 4.81 |
| presses that change nothing | 17.3% | 12.9% | 8.8% | 9.1% |
| repeat no-ops (same card, nothing changed) | 373 | 404 | 110 | 95 |
| same-day repeat no-ops | 241 | 324 | 77 | 66 |
| asks answered per evening | 1.88 | 1.97 | 1.24 | 1.02 |
| asks left open at the evening's end | 0.86 | 0.87 | 0.91 | 0.92 |
| asks shown per evening (about) | 2.75 | 2.84 | 2.15 | 1.93 |
| wins (9 runs) | 1 | 2 | 3 | 4 |

The day got shorter. Asks are sampled after the bot's evening, so "shown" is
the answered ones plus the ones left open.

The asks left open are mostly the same standing questions every evening:
- shelter: 290 of 672 evenings;
- aid quest: 243 of 672.

These are not new since round 3.

### Which branches made the day longer

These are presses per day, tip minus r4, in order of size.

**Longer:**
- **w10, whole-stay forage** (`fieldDo:work`): +0.120 (0.31 → 0.43). It is one
  press per stay, and 99% change state; the shorter `fieldDo:patch` fell
  0.05.
- **w11, the hearth stash** (`donateMaterial` stick, bark, vine, branch and
  fiber): about +0.10 together; 97% change state.
- **w8, raids** (the "Coming for Haven" threat ask, `havenAnswer:threat`): a
  new ask at +0.061. All 59 presses changed state: hunt 52, feed 7.
- **The bot's own choices:** talk +0.09, creep +0.065, ask +0.065.
- **w9, put-by:** +0.009. It shows once per lean season.

**Shorter:**
- `havenAnswer:app` -0.53. Then -0.19 more with the fix: 0.27 → 0.08.
- `fieldDo:ready` -0.40, from w6's bot no longer re-pressing.
- `havenPersonDo:confront` -0.29, from round 4.
- `donateMaterial:bone` -0.12, from w6.
- grain -0.13, amends -0.12, give -0.09, garden harvest -0.08.

The no-effect presses left are mostly the bot's
(`havenPersonDo:ask`: 357 of 939). It presses the held "Doing it each day"
choice and asks that are refused for trust. A player sees text or a reason
there, not a button.

### The new cards

The tip and fix runs together are 1,950 days and 1,350 evenings.

| Card | How often it shows | Pressed (bot) | Changes an outcome? |
|---|---|---|---|
| Wave call (w7) | 17 evenings in 678 (0.025 an evening) | 0 | Yes, by design: the wave comes now, the headliner pays x2, the audience grows; the price is on the row. Not measured: the bot has no rule for it. |
| Season's put-by (w9) | 9 times in 9 runs: once per lean season | 9, all "put food by" | Yes. It moves wood and water hands to drying food; w9's PL_PUTBY_NO arm shows it moves famine losses. |
| Glaze (w9) | 60-67 evenings in 672-678 (0.09-0.10) | 0 | Not measured here. A light lets garden magic grow in the cold (gardens-worth-it). |
| Fewer mouths (w12) | 1-3 asks in 9 runs; w12: 12 in 32, about one per famine | 1-3, all "feed" | Yes, by design: feed everyone at a shown cost, or send people away. The bot always feeds. |
| Merit claim (w12) | 0 in 18 runs; w12: 0 in 32 | 0 | Unknown: never reached in any panel. |
| Rival's envoy (w8) | 0 in 18 runs; w8: none in 8 | 0 | Unknown here. It needs a dominating rival ranked above Haven. |
| Blocked fire rows | 1.43 an evening (963 in 672): grain "Sent this week" 756, bins 121, arrears 115 | cannot be pressed | No. They are information rows. r3 showed 1.75 an evening; r4 2.30. |
| Whole-stay forage (w10) | 0.97 a field day | 409-420; length 2 chosen 87%, "known greens only" never | Yes: one press per stay, and 98-99% change state. |

On glaze: the round-3 finding (2-3 presses per light) was fixed by w9 ("one
glaze press"). It still shows on about a tenth of evenings while nobody
takes it.

On the rival's envoy: each demand is answered once and lasts `answerDays`,
so it does not repeat on its own card.

One card not on the lead's list is now the largest new ask: **w8's raid
threat**, at 0.061 a day. It is a real choice; every press changed state.

### What to cut or merge, ranked

This is an audit only; nothing here is fixed.

1. **Blocked fire rows: merge.** They are the most-shown thing that cannot
   be pressed, at 1.4 an evening. Most are one "Sent this week" grain row
   per linked village. Fold the sent ones into the link's own line, or one
   "Sent this week: A, B" line. Close bins and arrears into their open rows'
   reasons.

   The fire list also shows about a dozen open rows an evening (titan,
   grain per link, bow, ask-bow, covenant, trade, muster, understanding,
   feast, storage, buyout, aid). That is the bigger risk of the fire
   feeling tedious, and the owners should look at it together.
2. **Merit claim: merge or re-trigger.** No panel has ever reached it (0 in
   50 runs). Either it moves onto the person's row on the people sheet, where
   the task lead already shows, or its trigger is checked. As it stands it
   is content nobody sees.
3. **Glaze: merge.** It sits on a tenth of garden evenings and nobody takes
   it. Its one press could be a choice inside the garden's raise or build
   step, and the bot needs a rule before its value can be measured.
4. **Wave call: keep.** It is a real decision, rare, with its price shown.
   The bot needs a rule (w6) to measure it.
5. **Raid threat (w8): keep.** It is a real choice, about once every 16
   days.
6. **Put-by and fewer mouths: keep.** Each is once per season or famine, and
   both move famine outcomes.
7. **Rival's envoy: keep.** It is rare by design and does not repeat.
8. **Whole-stay forage: keep.** It is the one press per stay that replaced
   many.

## 3. Why the merit claim is never reached, and the fire's open rows (read-only)

`merit-probe.js` uses playloop, seeds 34001-34009, 150 days: 672 evenings in
all. After each evening it records two things:
- how many of the merit claim's conditions hold;
- the fire's rows, with how many evenings each row has stood without a press.

The summary is in `merit-fire.json.gz`. The fire rows are kept for every
10th day.

### The merit claim's conditions

These are in darkPulls.js `_darkStatusTick`, which runs at dawn from
`darkTick`. The ask then surfaces as havenAsks `merit`.

| Condition | Evenings it holds (of 672) |
|---|---|
| (a) a Haven task lead held by a resident | 73 (11%) |
| (b) a resident whose own goal is `lead` or `prove`, holding no lead | 101 (15%) |
| (a) and (b) together | 5 (0.7%), all in one run (34001) |
| (c) the coveter at least 1.15x as able at the task as the holder (`meritBy`) | 0. The best ratio seen was 0.71 |
| not already asked for that person and task; no claim pending | - |
| merit ask shown | 0 |

**Verdict: rare, by compounding conditions. Not a wiring fault.**

The tick runs: the same tick's fewer-mouths asks appear in this panel and in
w12's.

- **Leads are rare.** A task lead exists only after a leadership challenge
  is yielded or ignored (13 challenge-evenings in this panel), or after a
  status push.
- **Coveters are rare.** The `lead` goal is kept out of the seeded villagers'
  pool (game.js: "no 'lead' for seeds"), and `prove` is rare: 31
  resident-evenings in this panel. So a second ambitious person seldom stands
  beside a lead.
- **The holder out-works them.** When the two do meet, the holder works the
  domain every part, so the coveter trails at about 0.7x, against the 1.15x
  needed.

It is partly a bot question. The bot yields to 28 of 45 challenges (the r5
refusal panel), which makes leads more common than a player who stands
would. A standing player would see the claim even less.

### The fire on a mid-run evening

Days 40-80, 255 evenings:
- 15.1 rows an evening;
- 11.0 of them have stood 5 or more evenings without a press.

Rows per evening, the share blocked, and the share standing 5+ evenings
untouched:

| Row | Per evening | Blocked | Stood 5+ |
|---|---|---|---|
| Send grain (one per linked village) | 3.16 | 38% | 68% |
| Bow to X / Ask X to bow / Covenant / Trade league / Muster (one set per unlinked neighbour) | 1.07 each, 5.4 in all | 0 | 80-89% |
| An understanding with X | 0.84 | 0 | 72% |
| Host a feast | 1.00 | 0 | 65% |
| Build bigger bins | 1.00 | 20% | 91% |
| Buy out the feast bundle | 0.77 | 0 | 95% |
| Feuds (Set X against Y), all pairs | about 0.37 | 0 | 43-100% |
| Famine aid, arrears, forgive, repay, league pool | about 1.4 together | arrears 64%, pool 50% | 47-77% |
| Ask X for aid (food, medicine, hands) | 0.28 each | 0 | 0 (the row id changes each day) |
| Titan, wave call | under 0.1 each | 0 | 29-76% |

One evening as it stands: seed 34004, day 60, 21 rows. The number is the
evenings each row has stood without a press.

| Row | State | Evenings |
|---|---|---|
| Host a feast (3,600 kcal) | open | 6 |
| Build bigger bins | open | 18 |
| Send grain to Stonebridge | open | 24 |
| Send grain to Emberhold | open | 22 |
| Send grain to Thornfield | open | 13 |
| Call in Thornfield's old debt | blocked | 2 |
| Forgive Thornfield's old debt | open | 4 |
| Bow to / Ask to bow / Covenant / Trade league / Muster: Ashford | open | 40 each |
| An understanding with Ashford | open | 13 |
| Bow to / Ask to bow / Covenant / Trade league / Muster: The Hungry Road | open | 21 each |
| An understanding with The Hungry Road | open | 13 |
| Set Ashford against The Hungry Road | open | 21 |
| Buy out the feast bundle | open | 41 |

The bulk is the per-neighbour diplomacy set: six rows for each neighbour not
yet linked, standing 21-40 evenings. Then come the per-link grain rows. These
are what folding would touch; which to fold is Steve's call.
