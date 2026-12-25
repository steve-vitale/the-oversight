# Famine tribute: the 16 on 81201-81216 (registered 2026-12-25, before any run)

Registered by w8 before any of these seeds was run, on the lead's order
("Bot: answers from the card alone. Count tribute in lost runs before and
after. Phone scene, a control per answer, mutants, 16, then 64, terms
first."). The seeds 81201-81216 have not been run by any lane (checked in
evidence/, docs/ and scripts/ lists); they are not goal or holdout seeds.

## Arms

AMENDED before any run (the lead, 2026-12-25: "take it: merge the hash in,
quick on that tip, then the neutrality check, then the 16 with before =
ae55464812"). The first registration named base f6a0b46cdd and TW
0524739a98; neither was run.

- **base**: ae55464812 (lead/next, the confirmed base, with bearer-meal and
  cistern-water in it).
- **TW**: agent/w8-famine-tribute at 4804ce9084 (AMENDED again before any
  counted run, 2026-12-25; the earlier TW 03fb1907f6 ran 13 of its runs,
  which were never read and are discarded, see Seeds). Over the base it
  adds:
  - tributeWeek.js: the week's tribute card, the master's answer by who it
    is, the demand by a reason;
  - the tribute row and counter line in havenLife.js;
  - the morning weight of a master's answer in systemFeed.js;
  - the meal-sickness fold in game.js villageEats;
  - **the week fix (4759415384)**: each week is settled from what was paid
    and answered for that week (paidByWeek, weekAnswers). On base a week
    Haven left unpaid is forgiven whenever the next week is paid on its
    first day, because the settle runs that night and reads only the
    newest payment; and an answer is overwritten by the next week's;
  - **arrears stay until paid (a8152ccd16)**: a payment covers the current
    week first and the rest goes to the old debt; a full week no longer
    wipes the debt; the card says what is owed both ways, in food, and
    offers "Pay the week and the old debt";
  - the titan refusal names the debt and its direction (a43db48e89; words
    only).
  The two fixes are separate commits so either can stand alone; both are
  in the TW arm. Base keeps both faults, named here: **base forgives an
  unpaid week when the next is paid on its first day, and wipes all
  arrears on every full week.**
- **The fold is a gameplay-neutral change to words**: the same spoiled
  stores eaten by several people at one day's meals are told as one line
  (at most three names, the rest counted), and the cook's blame as one line
  per cook. Who sickens, how badly and for how long, and every roll in the
  meal, are unchanged; only the said lines differ.
- Both roots run the SAME bot file (this branch's
  scripts/policies/playloop.js at 4804ce9084) and the SAME observer, so only the
  game differs. The bot answers the tribute card from its text alone (pay if
  the card says Haven keeps five nights or more after paying, else pay part,
  else the other answer, else refuse). It clears an old debt with the
  week (the card's "paydebt", 6e8cacf270) once the header has read ten
  nights or more for five days running with nobody at Haven at 40 hunger,
  and only if what is left still reads ten nights. On base no such card or
  answer exists: it pays the old "Pay tribute to" row as before, and the
  debt rule does nothing (tested: no throw). capable-answers never answers a
  link's tribute in either root (it has no such code); in TW its weeks are
  settled with no answer.
- **Likely to change, named before the run**: once debts persist, these
  four things that need arrears 0 will bite more often in TW than on base:
  1. the valued-subordinate ending (kingdomEndingEligible: trust 70,
     arrears 0, 21 days);
  2. the polity good-standing bar (succession trust 50, arrears 0, 14 days);
  3. the allied refusal to come against a titan (any arrears either way;
     the refusal also costs trust -8);
  4. the levy refusal in the call's readiness count.
  Reported: how often a debt alone kept each gate shut (link-days on which
  every other condition held and arrears were above 0), how long debts
  lasted, and how titan calls came out (allies before and after each call,
  links refusing for a debt, titans slain).
- **The trust a debt costs at titan calls** (the lead): a refusal costs
  trust -8 (unchanged), so a lasting debt can cost -8 at every call.
  Reported: the calls refused for a debt alone (arrears above 0, trust 25
  or more and opinion not under -10 at the call, and trust down 8 or more
  after), the total trust lost that way, and any alliance that was no
  longer active after a call. If one debt drains an alliance over several
  calls, the number goes to the lead, who decides; the -8 is not changed.
- **The bot's "paydebt", reported apart from the game change**: how often
  it fired (plTributeWeek_paydebt), and the share of the debt written down
  in the TW arm (the masters' settled arrears) that payments took off the
  old debt (each payment's arrears before minus after). **The base arm has
  no such answer**: its card does not exist and its payments never touch a
  debt, so the rule cannot fire there.

## Runs

- Seeds 81201-81216 (16), each in both arms, with the bots playloop and
  capable-answers: 64 runs. **These seeds are reused** (the lead: "you may
  reuse them. Say so in the terms"): 13 TW runs at 03fb1907f6 were run on
  them and stopped when the ledger check found the week fault. None was
  read or summarised, and all are discarded before the counted runs.
- 120 days, SIM_LANDING=varied, ARM=none. The observer is hprobe10.js,
  hprobe9 (as committed for the bearer-meal replays) plus one read-only
  block: each payTribute call (day, kcal, link) and, once a day, each link
  with Haven as subordinate (master, tribute a week, arrears, trust, the
  link's age, succession trust) and the master's settled answer
  (tributeWeek lastSettle, TW only); each link Haven leads (what they owe
  Haven); each titan call (the allied links' debts and trust at the call,
  the muster's allies before and after); and the titans' state at the end.
  The last four were added (v2) before any counted run, so the neutrality
  check below is run again on v2.
- hprobe10 is shown to change nothing before any of the 16 is counted:
  in the TW root, under hprobe9 and hprobe10, compared byte for byte with
  hprobe10's tw field removed. **Result (probe v2, TW at 0cc6969fd4):
  identical in all three cases.** The cases were:
  - spent seed 79801 with playloop: no link, 219 Haven-led link-days;
  - spent seed 79801 with capable-answers: no link, 317 Haven-led link-days;
  - spent seed 79803 prepared (lcheck/prep.js: Haven bows to a neighbour on
    day 8, the pantry is emptied on day 30) with playloop. Here the ledger
    and debt wrappers fire: 12 payments, 98 link-days, 19 settled weeks,
    and the card answered pay 10, part 2, time 6, refuse 1.
  No titan call happened in any of the three, so that wrapper is shown
  neutral only by construction: it reads before and after the call and
  writes nothing.
- **Ledger check with a link and a famine** (the lead: neutrality had
  passed on a seed whose tribute ledger stayed empty). Prepared, on spent
  seed 79803, the TW root at 85d638a1cc (the same game source as the
  tip), 89 days, 5 hungry days.
  - The probe's 7 payments match the game's own record (link.history)
    week by week, in every week the history still holds. One day-14
    payment fell out of the 40-note cap; its week settles paid.
  - The master's 11 answers agree: paid x6, a hungry master took 2,500 /
    2,500 / 5,000 / 5,000, and a deferral of 5,000 on day 79.
  - The probe's daily arrears match all 5 of the game's owed notes, and
    both end at 5,000.
  - The bot's paydebt did not fire (the debt only arose on day 79).
- **Quick** (`node scripts/check.js --quick --jobs 1`) on 0cc6969fd4: 668
  passed, 5 failed.
  - The three measurement tests and test-phone-frame-proof are the known
    stale proofs, which this lane does not refresh.
  - test-mutation-catalog failed because the two bot mutants were in the
    "food" area. 4804ce9084 moves them to "instruments"; the catalog then
    passes 10/10 and both mutants are still killed.
- **Roots (the lead's ask: prove them before any run).** D: was too slow
  for two fresh archives, so one tree (D:/owtmp/w8/tw16/roots/old-f6a0, a
  full git archive of f6a0b46cdd) is patched from commit to commit by
  tools/patch.sh: every added or changed file under src/, scripts/,
  index.html and sw.js is written from the target commit, and every deleted
  one is removed (no renames; a rename is a delete and an add). Before each
  arm's runs, tools/verify.py compares every file under src/ and scripts/,
  plus index.html and sw.js, with `git ls-tree -r` of the arm's commit by
  git blob hash (raw, or after the checkout's core.autocrlf=true CRLF to LF
  conversion), and lists files that are missing, extra or different. The
  only allowed exceptions are the declared overlays: scripts/hprobe9.js
  and scripts/hprobe10.js (extra; the observer) and
  scripts/policies/playloop.js (this branch's bot, the same file in both
  arms). The arms run one after the other, never at once: TW first (the
  neutrality check, then its 32 runs), then base. Each verify result is
  kept in the results.
  - (Superseded) TW at 03fb1907f6: 14,220 tree files, zero undeclared
    differences. Its 13 runs are discarded unread.
  - TW at 0cc6969fd4: 14,221 tree files, zero undeclared differences
    (13,780 matched after the line-end conversion); the two extra files
    are the probes. The tree was then patched to 4804ce9084 (one file,
    scripts/mutants.json) and verified again before the runs: 14,221 tree files, zero undeclared differences (13,780 matched after the line-end conversion), the probes the only extras.
  - Base: patched from 4804ce9084 to ae55464812 after the TW runs, with
    this branch's scripts/policies/playloop.js written back over it
    (declared), and verified before its runs.
- Raw output goes to D:/owtmp/w8/tw16. Only the summary is committed. A file
  is counted only after its .part is renamed.

## What is reported (per bot, paired by seed, TW minus base)

Gate, as the bearer-meal 64 (95% bootstrap intervals on the paired
difference):

1. **Lost Havens.** Harm if the interval lies wholly above 0.
2. **Resident-days.** Harm if the interval lies wholly below 0.

With 16 seeds this is a screen, not a verdict; the 64 follows on a base the
lead names (its arms are frozen only after asking the lead).

Counted in full, not gates:

3. **Tribute in lost runs, before and after**: of the lost Havens, how many
   had a link tribute paid (payTribute, kcal) in their last ten days, and
   how much; how many had a master take food off the shelf (TW: lastSettle
   took) in their last ten days; and the same counts for runs that were not
   lost.
4. Runs with any Haven-subordinate link, link-weeks, the master's answers
   by kind (served, took, deferred, short, grain back), and the bot's card
   answers (plTributeWeek_*), plCounterWalk.
5. Human deaths, hungry resident-days, wins.

Zero links in a bot's runs means the 16 says nothing about tribute for that
bot; it is reported as such, not as "no effect".

## Before this branch: the bearer-meal 64's lost runs

All 22 lost-run replays of the bearer-meal 64 (both arms, both bots; raw in
D:/owtmp/w8/m8/out) were read for tribute. No lost Haven paid an envoy
(rivals.js tribute; one run, base capable-answers 79843, was asked and
refused). Link tribute (hierarchy.js payTribute) was not recorded by
hprobe9, so whether a lost Haven paid a master in its last ten days is
unknown. hprobe10 records it for the 16.

## Seen on the way (logged for a later screens batch)

contest-toast-over-overnight.png (k-tribute-crowded, 390x736): the
"Contest incoming" banner (drama.js contestAnnounce) lay over the
overnight list. It sits on drama's pointer-events:none overlay, so it never
takes a tap; it leaves by itself after 2.2 s plus 0.4 s per integration
level. While it is up it can hide the words of the middle of the screen,
a button's label included, but not block the button.

## Results (read once, 2026-12-25)

Both arms complete: 32 + 32 runs. Base tree verified at ae55464812 with zero
undeclared differences (playloop.js and probes declared). summary.json.gz
holds the summary (sum.js) and per-run rows. Raw output is in
D:/owtmp/w8/tw16/out.

Harm guards (paired TW minus base, 95% bootstrap):

| bot | lost Havens | resident-days | deaths | wins |
|---|---|---|---|---|
| playloop | -0.063 [-0.188, 0] | +21.9 [-85, +139] | 46 vs 44 | 11 vs 11 |
| capable-answers | +0.063 [0, +0.188] | -25.1 [-75.2, 0] | 25 vs 26 | 3 vs 3 |

No interval lies wholly on the bad side. The whole capable signal is one
pair, seed 81202:
- Haven serves village_0 from day 6 at 5,000 kcal a week, and
  capable-answers never answers the week's card.
- In TW the master took 5,000 at each of 11 week-ends (days 15-85), with
  72 link-days under 3 nights, and Haven scattered by shortage on day 91.
- In base the same link went unpaid, arrears grew to 77,500, and Haven
  lived to day 121.

Which rule took (a starving master or a hard temper) was not recorded.

- **Gates shut by debt alone (link-days):** TW playloop kingdom 40 and
  standing 45 (one run); base capable standing 35 (one run); none elsewhere.
- **Debt spells:**
  - TW playloop: 26 spells, median 2 days, max 6;
  - base capable: 3 spells, median 12, max 94.
- **Titan calls:** none in any run. The 16 cannot speak to refusals, trust
  lost or alliances ended.
- **The bot's paydebt:** never fired (share 0).
- **Links:**
  - playloop: link-days 391 vs 274, link-plus-famine runs 3 vs 2;
  - capable: one linked run in each arm, the same seed.
