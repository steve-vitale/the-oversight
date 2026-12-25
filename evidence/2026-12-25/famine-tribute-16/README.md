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
- **TW**: agent/w8-famine-tribute at 03fb1907f6 (the amendment 93ed019b73
  plus a ledger-only docs commit), whose src/ equals the merge ac099d853e (ae55464812 merged into the branch
  tip 046b743c01). Over the base it adds tributeWeek.js (the week's tribute
  card, the master's answer by who it is, the demand by a reason), the
  tribute row and counter line in havenLife.js, the morning weight of a
  master's answer in systemFeed.js, and the meal-sickness fold in game.js
  villageEats.
- **The fold is a gameplay-neutral change to words**: the same spoiled
  stores eaten by several people at one day's meals are told as one line
  (at most three names, the rest counted), and the cook's blame as one line
  per cook. Who sickens, how badly and for how long, and every roll in the
  meal, are unchanged; only the said lines differ.
- Both roots run the SAME bot file (this branch's
  scripts/policies/playloop.js) and the SAME observer, so only the game
  differs. The bot answers the tribute card from its text alone (pay if the
  card says Haven keeps five nights or more after paying, else pay part,
  else the other answer, else refuse); on base no such card exists and it
  pays the old "Pay tribute to" row as before. capable-answers never answers
  a link's tribute in either root (it has no such code); in TW its weeks
  are settled with no answer.

## Runs

- Seeds 81201-81216 (16), each in both arms, with the bots playloop and
  capable-answers: 64 runs.
- 120 days, SIM_LANDING=varied, ARM=none. The observer is hprobe10.js,
  hprobe9 (as committed for the bearer-meal replays) plus one read-only
  block: each payTribute call (day, kcal, link) and, once a day, each link
  with Haven as subordinate (master, tribute a week, arrears, trust) and the
  master's settled answer (tributeWeek lastSettle, TW only).
- hprobe10 is shown to change nothing before any of the 16 is counted:
  one seed per bot (81201 is not used for it; the check runs on 79801, a
  spent seed) in the TW root under hprobe9 and hprobe10, compared byte for
  byte with hprobe10's tw field removed.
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
  - TW at 03fb1907f6 (src equal to 93ed019b73 and ac099d853e): 14,220 tree
    files, zero undeclared differences (13,783 matched after the line-end
    conversion). The two extra files are the probes; playloop.js equals
    the commit's.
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
