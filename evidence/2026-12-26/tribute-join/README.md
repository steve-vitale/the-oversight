# Famine tribute joined with lead/next 5566e632aa (w8, 2026-12-26)

The famine-tribute branch merged with the lead's tip 5566e632aa (merges 183-195).

## Conflicts and how each was settled

- src/js/game.js: kept the meal fold's closing brace, then lead/next's Iron Stomach `giftTaught` line.
- src/js/havenLife.js, the counter-offer card: it keeps both sides. The terms come first, then lead/next's "waits for an answer" line (`heardWaits`), then the branch's line on what a week of the terms leaves Haven (`havenTakeWords`).
- src/js/systemFeed.js missWeight: both kept. Tribute lines get +5. Lead/next's stopped-work line gets +4 and its worn-out-ground line +3.
- scripts/policies/playloop.js: both function blocks kept: leavesNights/debtComfort from the branch, petitionNights/appFed from lead/next. The exports are the union of the two lists.
- docs: OPEN-QUESTIONS and SURVIVAL-LEVERS are a union of both sides. The census and ONTOLOGY were regenerated, and ONTOLOGY now lists tributeWeek.
- scripts/mutants.json: lead/next's file, with the branch's 41 tribute mutants added back at the end. Two of lead/next's mutants no longer matched one place in the joined code, and both were retargeted:
  - pairs-hint-said: `if (line) this.say(line);` now occurs twice, because the meal fold added a second copy. The find text now includes the `pairStirringLine` line, so it matches one place.
  - hierarchy-short-tribute-free: its old line, `link.arrears += short;`, is gone. linkTick now hands the short week to `tributeWeekSettle`. The mutant now passes 0 for the shortfall there.
- scripts/test-hierarchy.js scene 4 (unpaid week accrues arrears) was changed on purpose, for a design change, in this commit. Lead/next's test now loads the real game. There the test village held 5,000 kcal for 10 people, so it was a starving master, and the branch's rule has it take the week off Haven's shelf rather than write it down as owed. Scene 4 now prepares a fed master and a fed Haven, checks that is what it got, and keeps both of its assertions as they were. A new scene 4b checks the starving master: it takes exactly the week, owes nothing more, and still costs trust.

## Checks on the joined tree

- test-tribute-week 109/0, test-capable-answers-week 5/0, test-titan-debt-words 9/0, test-playloop-new-cards 21/0.
- test-hierarchy 46/0, test-hidden-pairs 18/0, test-silence-answer 99/0, test-missed-lines 15/0, test-network-end 42/0, test-trust-screen 21/0, test-mutation-catalog 15/0.
- 43 mutants killed: the 41 tribute mutants and the 2 retargeted ones.
- Screen scenes k-tribute-week and k-tribute-crowded (screen-truth-check, trusted touch) pass 39/0 at 390x736 and 39/0 at 390x844. The card at 736 and the crowded morning at 844 are kept here.
- The crowded morning at 844 still has the contest toast standing over "Said overnight". This was already logged in evidence/2026-12-25/famine-tribute-16. The check that the master's answer is offered at first light passes.

## The contest banner no longer covers the morning (the lead's ask, 2026-12-26)

The crowded morning at 844 had the CONTEST INCOMING banner over "Said overnight". The contest is announced in the night, so the banner came up over whatever screen was showing then.

What happens now (src/js/drama.js, contestAnnounce, announceTry):
- **Size.** The card is fixed at 320 wide. Placed at left 50%, it used to shrink to half the screen and wrap taller. Its height is measured once from a hidden copy.
- **It docks** (announcePlace). The banner's own place is tried first (40% down, at 0.7 scale), then higher or lower on the screen, then a smaller banner (0.5). It comes up in the first place with no reading text under it.
- **It waits when no place is clear** (announceLater). It looks again every half second. After 10 minutes it is dropped, because the morning's own lines have already said the contest is coming.
- **Up, it steps aside** (announceGuard). A MutationObserver plus a check every frame removes it the moment reading text comes under it. That covers a tap, the night's list opening, a screen sliding in, or anything else removing it.
  - Up 1.5 seconds or more, it counts as seen (lastAnnounce.stood).
  - Pushed off sooner, it waits for a clear place again.
  - Text under it at its very first check means it was placed over words, and announceMisplaced counts it.

What the scenes check (scripts/screen-truth/k-tribute-week.js, both scenes, 4 new checks):
- **No banner over the morning's words.** covered() lists any banner with words whose rect overlaps a visible line. It runs three times: at first light, with the night's list open, and with the master's answer in view.
- **It never came up over words** (announceMisplaced is 0).
- **It was not lost.** It stood over no words for 1.5 seconds, or it still waits for a place.

Failing control: the merge's own drama.js (the old banner) against the final scene.
- 390x844: 43 passed, 6 failed.
- 390x736: 41 passed, 8 failed.
- The failures are the covered checks and the stood check.

Fixed:
- 49/0 at 390x736 and 49/0 at 390x844, each run twice.
- Mutants killed (checked by the k-tribute-crowded screen at 844):
  - contest-banner-covers-reading: placed blind.
  - contest-banner-guard-off: no stepping aside.
- Two earlier attempts failed on the way:
  - Wait-only: the field screen has words in the banner's place too, so the banner would never come up on a phone.
  - Measuring from the first spawn: on a fresh page it was placed over words before its size was known.

The screenshots crowded-answered-844.png and week-card-736.png are from the fixed run.

### Nothing outlives the banner (the lead's phone check, 2026-12-26)

The observer, the frame loop and the scroll listener run only while a banner is up.
- **stop() ends all three.** It disconnects the MutationObserver, sets `mo` to null (the frame loop exits on its next frame) and removes the scroll listener. It is called on every way the banner goes: pushed off by text, removed by anything else, its own end, or at 6 s at the latest.
- **_announceGuards counts the frame loops still running.** It goes up when a loop starts and down when the loop sees the observer gone and exits.
- **The half-second wait poll is one timer at a time.** It ends when the banner is placed, at announceWaitMs, or when a newer announcement replaces it.

Two scene checks, in both scenes:
1. With no banner on screen, _announceGuards is 0.
2. A PREPARED probe: an announcement with announcePlace stubbed to null (no clear place anywhere) and the wait cut to 1.5 s. It must be waiting at once. After 4 s there is no banner, no poll and no guard.

Results:
- 53/0 at 390x736 and 390x844, each run twice in the first round; the probe was then made deterministic and the scenes rerun once per height, 53/0.
- k-tribute-crowded at 844 then passed 4 of 4 more runs.
- New mutants killed:
  - contest-banner-guard-leaks: stop() without `mo = null`, so the loop runs on.
  - contest-banner-waits-forever: the wait has no cap.
- The first try of waits-forever survived, because the probe found a clear place. That is why the probe now stubs the placement.
- One mutation run reported a baseline failure (the unmutated k-tribute-crowded at 844 failed once). Its output was not kept. Rerun, the baseline passed and the mutant was killed. It has failed 1 of about 13 runs at this version; the cause is not known.

### The one baseline failure, chased (the lead's request, 2026-12-27)

**Cause: two timing races in the scene. The banner behaved as designed, and nothing was covered.**

**Loops before the fix: no repeat.**
- 25 of 25 runs of k-tribute-crowded at 844 passed, run beside quick.
- 6 of 6 passed under 4x CPU throttling.
- An instrumented copy logged every spawn and push-off: a spawn at t=0, pushed off at 132 ms, re-placed at 836 ms, pushed off again at 1567 ms. At the scene's banner read (t=2076) it was waiting, and the next re-place was due about 190 ms later. The instrumentation never entered the commit.

**Race (a): the stood-or-waits read.**
- A banner pushed off by a screen change docks again 700 ms later.
- If the read falls in the first frames after a re-place, the banner is up but has not yet stood. It is also no longer waiting, so `stood || waits` is false.
- That matches a single failure with no misplacement or covered-text failure beside it.

**Race (b): the guard count.**
- The frame loop leaves `_announceGuards` on the frame after its banner goes.
- A snapshot taken the instant the banner disappears can read 1.

**Fix (the scene's waits only; no assertion changed).**
- Before the banner read: while a banner is up and has not stood, wait up to 3.5 s.
- Before the probe's first snapshot: once the banner is gone, wait up to 1 s for the frame loops to end.
- A real leak keeps the count at 1 past that wait, so contest-banner-guard-leaks is still caught.

Results after the fix:
- 20 of 20 runs of k-tribute-crowded at 844 passed.
- Both scenes at 390x736 and 390x844: 53 passed, 0 failed.
- All 4 banner mutants were killed against the changed scene: covers-reading, guard-off, guard-leaks and waits-forever.
- No failure turned up to screenshot. Outputs and screenshots are on D:/owtmp/w8/flake2.

Quick on 539b3bbd6d (`check.js --quick --jobs 1`): 798 passed, 5 failed in 3805 s.
- Four are the known stale proofs: measurement-comparison, measurement-proof-update, measurement-workflow and phone-frame-proof.
- The fifth was real. test-mutation-catalog rejected the 4 banner mutants because their area, "screen", does not exist in mutation-standard.json.
- They are now in "contests", whose name pattern matches their ids. Run alone, test-mutation-catalog passes 15 of 15.

### Join with lead/next 1afec8f6cb (2026-12-27)

Merge 2a59193598 resolved these conflicts:
- game.js: the meal fold, then lead/next's guts loop.
- mutants.json: lead/next's catalog, plus 45 of ours and the two retargets.
- The census and ONTOLOGY, regenerated.

After the join the game announces "The Iron Pantry" where it had announced "Sweet Tooth". The scene had named the contest, so its stood-or-waits check now reads the announced name from the banner itself (`ann.waits === ann.last.name`, or the banner stood). Both scenes pass 53/0 at 390x736 and 390x844.

Quick on 2a59193598: 806 passed, 10 failed.
- Four are the known stale proofs: measurement-comparison, measurement-proof-update, measurement-workflow and phone-frame-proof.
- Four fail the same way on plain lead/next 1afec8f6cb, each run there alone: defer-chore (one step south), garden-cultivation (a known farmer sows an authored crop), survival-gift-causes (stash armfuls) and combat-social-duty-dawn.
- test-mutation-catalog fails on lead/next's own work-food-water-half-day mutant. Its find text is not in villager-objectives.js on lead/next either.
- test-synergy-stall ran past the 120 s limit. Run alone, it passes.
