# A take from Haven's stores: what it leaves, and who sees it

w9, 2026-12-24. Check 2 of the bedtime-bank drain (evidence/2026-12-24/bedtime-bank), the coordinator's call. It is an agent decision, recorded in docs/OPEN-QUESTIONS.md as ours, not Steve's. Branch agent/w9-pantry-take, from agent/w9-bots 3110cddd43.

## The fault

A deep_reserves bearer could take 10,000 kcal from Haven in one night:

- The classic pack sheet showed only the selection's kg and kcal.
- The only notice was a silent trust -2 when the 7-day average reached 3,000 kcal a day. A single 10,000 kcal night is about 1,430 a day over the week.
- When that notice did fire, the only visible line came on a 30% roll.

## What changed

**One count of days.** The coordinator chose the evening header's rule. `pantryDaysEstimate` is factored into `pantryNightsFor(pk)`:

- Stores divided by Haven's draw on them: eating minus what its people bring in, over 7 days. Roster x 2000 before any history.
- 999 when Haven's people cover what it eats.
- Its results are unchanged; a test compares it with the old code on four histories.

A take is priced in the same whole nights:

- "Haven has food for 7 nights; this leaves 5."
- "...; this takes less than a night of Haven's food" when the floor does not move.
- "Haven's people bring in what it eats." when they cover it, with no number.

`havenDaysAfter(kcal)` gives the number, for w5's gift words and w10's Feed it buttons.

**The day's share.**

- Two days' food for the bearer (2 x `fullLine`) plus the stores' plenty (`feedHeadroomKcal`, the Feed it headroom). How the two days were chosen is below.
- What the bearer spends from the stores through Feed it counts toward the day's takes, recorded once in `feedIt`. Feed it keeps its own gate, the plenty line, and is not judged there. Residents' own feeding is not counted.
- It is read at the day's first take, before the stores move, and kept in `village.takeDay`, so save and Continue keep it.
- An old save without the record opens a new day.

**The classic pack sheet.**

- Beside Pack it, the sheet always says what Haven has.
- With food chosen, it says what the take leaves.
- A take past the share is marked "More than your share for today" before Pack it is pressed. Feed it keeps "More than the stores can spare" for its own, narrower limit (the coordinator's ruling).
- The fair-share line no longer adds its own days count ("holds ~2 days" beside "1 night" was two answers on one sheet).

**Who sees it.** Past the allowance, for the first time that day:

- **Who reacts.** The person at Haven with the most nerve (`theftNerve`: temperament, hunger, grievance, trust) among those within sight says a line by temperament. There are 14 pools in tracks.json `feed.take.lines`; the day picks within a pool.
- **Deterministic.** The same situation always gives the same line, and the judgment draws no random number.
- **Trust.** Trust -2, the old notice's size, now said aloud. No new penalty.
- **When nobody reacts.** Nobody near: nobody reacts and trust stays. Light Fingers is not seen. A take from afar (the remote stores) is seen by nobody: the bearer's hall position is stale outside the hall, and an earlier draft found five "witnesses" for a take from a creek tile. A confrontation that already spoke that day (theftConfrontation's single-take bar) is not repeated: one voice.
- **Removed.** The 30% "Someone watches you load up / take food" lines and the silent -2 on the 7-day average are gone from both takes.
- **Kept.** The 7-day pattern still reaches the hoard ledger (bulk take) and the freeloader's clock.

**Point 3 (reserves on the bar) was not built.**

- The coordinator narrowed the job once it was clear only the classic view can take past plenty.
- The full meal already says "Past full — the bank takes it. (+N banked.)", and the classic food chip shows "(+N banked)".
- The play-loop meter still reads food as a share of the whole bank. A deep_reserves bearer at the fed line shows 20%, marked low. That is noted, not changed.

## How a player can reach a take past plenty

- **The play loop has no pantry take.** Its pack only gives (w10, agent/w10-pack-talk).
- **Feed it** is the one play-loop screen that spends the stores, and it refuses anything past the plenty line.
- **The night meal** is a share of at most 2,200 kcal.
- **So only the classic view's pack sheet can take past plenty** (reached from the play loop through ••• > Classic view). The bots also take directly, through `takeFromPantry` and `takeFromPantryBulk`.

## Checks the coordinator asked for

- **Spoiled food in the header.** The header counts every pantry unit, spoiled or not. On playloop, development seeds 76401 and 76402, 60 days each, sampled after each day, the pantry held no spoiled food on any of the 120 samples. The header and a spoil-excluding count never differed. Nothing was changed.
- **How often it fires in normal play.** See below.

Development seeds 76401-76406, 90 days, the playloop and capable bots, frozen tree 92eca0678d (one probe per run, sampled after each day). No run had a bank bearer.

| bot | share | days played | days with a take | days past the share | seen, trust -2 | Light Fingers | from afar | in the hall, nobody near |
|---|---|---|---|---|---|---|---|---|
| playloop | 1 day + plenty | 448 | 186 | 3 | 0 | not split | not split | 3 lumped |
| playloop | 2 days + plenty | 448 | 186 | 0 | 0 | 0 | 0 | 0 |
| capable | 1 day + plenty | 540 | 467 | 115 | 26 | not split | not split | 93 lumped |
| capable | 2 days + plenty | 540 | 467 | 8 | 1 | 4 | 3 | 0 |

**How the share was chosen.** With one day's food, capable crossed the share on 115 of 540 days, mostly ordinary top-ups just past it (capable 76404: takes of 2,425-4,485 kcal against 2,400). The coordinator set two days plus plenty on these development seeds, 76401-76406. Under it someone sees a take and trust drops once in 988 bot-days (capable 76405, day 22: Pavel, "That's a lot of supper."). It is a warning that rarely fires, not a scolding.

**Was "nobody near" honest?** The one-day count of 93 lumped three things: Light Fingers bearers (not seen, by design), takes from afar (whose stale hall position could also invent witnesses), and real empty-hall takes. The judgment now counts them apart and only a take made in the hall can be seen. Under the two-day share none of the 8 flagged days was an empty-hall take, and on the in-hall takes inspected 2-7 people were in sight.

**Left as it is.** theftConfrontation's own line pick still uses Math.random. It was out of scope and is noted here.

## Proof

- **scripts/test-pantry-take.js** (quick, 29 checks) runs a prepared scene on development seed 76106: the bearer in the hall, a pantry of dried meat, one villager beside them.
  - It drives the real takes and the real feedIt (with its gate prepared open).
  - It runs a real save and Continue in a fresh child process, and an old save stripped of the fields.
- **Mutants**, all killed: pantry-take-judged-by-average, pantry-take-reaction-rolled, pantry-take-reacts-unseen, pantry-take-allowance-no-plenty, pantry-take-seen-from-afar, pantry-take-nights-not-the-header, header-nights-rounded, nights-added-draw-ignored-when-covered, feed-it-take-not-counted, feed-it-take-counted-twice, feed-it-counts-residents.
- **Phone, by trusted touch** (touch-recipe.js, scripts/lib/phone-touch.js; trace in touch-trace.json.gz, 26 of 26). A new Columbus run in the classic view at 390x736 and 390x844, saved and Continued by touch; every press a trusted CDP touch, the sheet scrolled by touch swipes.
  - `shots/take-under-share-736.jpg`: seven strips of dried meat, what it leaves, no mark.
  - `shots/take-past-share-marked-{736,844}.jpg`: thirteen strips (5,200 kcal against a 4,800 share), marked red before Pack it.
  - `shots/take-second-take-marked-{736,844}.jpg`: after a first take of 3,600, a second of 1,600 that crosses the share is marked.
  - `shots/take-after-second-take-{736,844}.jpg`: after Pack it, the one who saw says so by who they are, trust -2; `takeJudge` {past 1, seen 1}.
  - Emulated phone, not a physical device.

## Screen (playloop and capable, development seeds 76301-76316, 14 goals, par 1)

Before arm: 5eb53e04bb (lead/next). After arm: 163b65f557.

**The before arm was restarted once.** Its first run started at about 09:20
and died with no rows; the log held only its header line. The cause is a
guess, not a finding: it was started from a plain subshell rather than with
nohup, and an earlier run started that way died the same way. It was
restarted at 10:14 with nohup, with the same commit, seeds, goals and
options. No partial output existed, so nothing was mixed or reused. The
after arm (started at 09:36 with nohup) ran unbroken.

### Results

Both arms played all 160 runs (playloop and capable; the none, fed, skills
and abilities arms, plus fightaverse and nofood for playloop), at goals-eval's own length,
varied landing.

- **Identical runs.** 149 of 160 runs were byte-identical between the arms.
  The 11 that differ: playloop none 76316, fed 76313 and 76316, fightaverse
  76316, nofood 76313; capable none 76316, fed 76313 and 76314, skills 76305
  and 76307, abilities 76307.
- **The 14 goal verdicts** are the same in both arms. The judged goals all
  read NO in both, with the same per-policy yes/no. The small differences in
  the judged numbers come from the 11 differing runs.

| | playloop before | playloop after | capable before | capable after |
|---|---|---|---|---|
| windowed resident-days, pairs better / worse / equal | | 0 / 1 / 15 | | 1 / 0 / 15 |
| pooled resident-days loss, windowed (unwindowed) | | 0.000 (-0.002) | | -0.000 (-0.000) |
| lost Havens | 0 | 0 | 1 | 1 |
| wins | 5 | 5 | 2 | 2 |
| human deaths | 65 | 63 | 26 | 25 |

No side effects shown: the two arms match on the 14 goals, on lost Havens and
on wins, and resident-days moved by at most one pair per policy. On these
seeds the two-day share is seldom crossed, so this screen says the change is
quiet. It does not measure the share's effect where it binds.

Raw runs are kept outside the repo, under D:/owtmp/w9/screen/{before,after}.
