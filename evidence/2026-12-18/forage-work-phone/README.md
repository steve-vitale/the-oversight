# Work the ground on a phone (S14, 2026-12-18)

The Lead asked for a phone pass of "Work the ground" and its stay message,
at 390x736 and 390x844, using trusted touch.

The pass found two real defects. Both are fixed in this commit:

1. **The card spilled into the next one.** The work card's promise
   ("Best patch first, 3 unfamiliar, a tree; time for about 7 patches, or
   until it is picked clean. Ground to avoid is left alone") ran to three
   lines inside a one-line, 52px card. It overlapped the next choice.
   - It now reads "Time for about 7 patches, best first".
   - The patch rows above it already name what each patch holds.
2. **The stay had no account of itself.** After the stay, the place line
   showed the last patch's own lines and a level-up line ("A shot in the
   dark — you take what's green: 3× unknown berries…"). The line was cut at
   four lines, so it never said what the stay had done.
   - The stay now returns one account: how many patches, until when, the
     three biggest takes, a word on unknowns, and why it ended (the safe
     green is worked, the pack is full, nothing more comes up, or
     something cut it short).
   - The play loop shows a choice's returned `line` as the place line
     (`act()` in playloop.js).
   - The per-patch lines stay in the log, and the account is also said,
     so history keeps it.

## Receipts (final code)

Seed 4242. The 390x736 pass took work:1; the 390x844 pass took work:2.

| | 390x736 | 390x844 |
|---|---|---|
| stages | 6 | 6 |
| page errors | 0 | 0 |
| failure | none | none |
| every touch trusted | yes | yes |
| page scroll at any stage | none | none |
| card | "Work the ground until midday" / "Time for about 7 patches, best first", 52px | "Work the ground until dusk" / "Time for about 14 patches, best first", 52px |
| the account | "You work 8 patches until midday. Into the bag: 37 unknown nuts, 21 unknown shoots, 20 unknown berries and more. Sort the unknowns at camp." | "You work 8 patches. Into the bag: 37 unknown nuts, 21 unknown shoots, 20 unknown berries and more. Sort the unknowns at camp. The safe green here is worked." |
| account fits its 4-line box | 69px of 69 | 92px of 92 |

On both heights the stay took day part 0 to 1: 136 ticks and 500 kcal, and
83 handfuls of unknowns went into the pack.

The 844 stay asked for "until dusk" but ended when the safe green ran out.
That is why its account has no "until".

The first pass, before the fix, is also kept in summary.json.gz under
`first`:
- card height 52px with three lines of promise;
- the line's scrollHeight 161 against a clientHeight of 92.

The loaded-file hashes in the receipts match the committed files:
- fieldChoices.js `7a2ab3b3…`
- playloop.js `c8cfe75c…`

## The recipe and the prepared scene

The recipe is in summary.json.gz as `recipeSource`. It is built on the
standing recipe, evidence/2026-12-16/phone-frame-playloop/replay-r1.js, and
reuses its server, its trusted touch and its frame checks.

**Prepared scene** (Game API, labelled):
- a new village, with the map marked known;
- the first dawn plan whose first stop offers work:N. The stop is probed
  by reading fieldChoices with the bearer set on it, then put back;
- monsters on that stop cleared;
- saved, then entered by Continue.

After that the pass uses taps only. "More here" was opened by a tap to
reach the work card.

Screenshots were inspected. They stay on D: as raw output (stages 03 and
04 at both heights).

## Proof
- `node scripts/godpath/test-forage-work.js`: 25 passed on seeds 9101, 7
  and 42. New: the account, its "until", the pack full, the work cut
  short, the account said once and last, and the promise at most 40
  characters.
- `node scripts/mutation.js --only forage-work`: 11 killed. New:
  - forage-work-no-account
  - forage-work-account-not-said
  - forage-work-account-full-unsaid
  - forage-work-promise-long

## Not covered
- The play loop's `act()` showing the returned line is a DOM path. Node
  does not load it, so no mutant covers it. This phone pass is its proof.
- The standing phone-frame proof (test-phone-frame-proof.js) is not
  refreshed, by rule. It is already stale on this branch.
- This does not cover physical iOS or Android devices.
