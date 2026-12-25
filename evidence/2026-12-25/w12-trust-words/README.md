# Trust in words on screen, part (a): the screens that printed a number (w12, 2026-12-25)

**Why.** "(70/100, steady)" on a person card. A trust number breaks "Growth
is felt" and "If you don't know, it doesn't show". The coordinator asked for
every player-facing screen that prints a trust number, replaced with words
wherever a word already exists.

**Replaced here, with the words already in the code:**

| Where | Was | Now |
|---|---|---|
| Person card header with Reading People (game.js trustTone) | `Friendly. (70/100, steady)` | `Friendly. (near Loyal, steady)` from the band names (new trustLean: near X / barely X / firmly X). Still finer than the band alone, which the skill is for. |
| Realm link row (app.js) | `trust 62` | `trust firm` (hierarchy.js trustWord) |
| Realm choice buttons (app.js) | `trust −12`, `trust +8`, `trust +6`, `trust −5 if accepted, −3 if refused` | `trust falls`, `trust grows`, `trust grows a little`, `trust falls a little, accepted or not` (trustShiftWords' bands) |
| Party refusal (party.js) | `(Trust 14/20)` | `(They read firmly Distrustful toward you: they need to trust you more to join you.)`: where they stand and what is missing (new trustGapWords) |
| A village's commons offer (betrayal.js) | `(Trust 20+ needed. ...)` | `(They know your face: they need to trust you a little more to share the ground. ...)`, in betrayal.js's own village words |
| A village meal (betrayal.js) | `(Trust 9/15.)` | `(They are wary of you: they need to trust you a little more for full shares.)` |
| Realm lines (hierarchy.js) | `Trust with X: 62`, `trust: 47`, `trust 32, below the 40 ...` | `Trust with X runs firm`, `trust runs cooling`, `trust runs cooling, below what the realm stands on` |

**Not in this part.**
- About 150 log lines that print a change ("(Trust +N.)", "Trust -5.") are
  left as they are. Part (b) will turn them into words in one place, where a
  line goes to the screen, on its own branch.

**Proof.**
- `scripts/godpath/test-trust-words.js` passes 21/0 on seeds 7 and 42
  (green-list quick). It checks:
  - the band-word reads;
  - Reading People has no number and is finer than the band;
  - the gap words: a little more, more, much more, and enough;
  - the party refusal through the real inviteToParty path;
  - a source scan for each old form.
- Mutants killed: trust-read-number, trust-lean-flat, trust-gap-unsaid,
  party-trust-number.
- test-knowledge-effects passes 86/0. Its Reading People assertion is updated
  in the same commit: the design changed on purpose, from a number to words,
  and the assertion still requires a finer read than the band.
- Phone (`phone/`, scene `trustread`): prepared with Reading People read as
  known, at 390x736 and 390x844. The header reads "Friendly. (near Loyal)",
  and the page fits the viewport. Deep Read's mood word was not on in this
  scene.

**Ship set 1a83c54f23.** It has the same forms: its trustTone prints
`(N/100[, mood])`, seen as "Distrustful. (15/100, steady)" on a phone card;
plus the same app.js buttons, link row, party, betrayal and hierarchy lines.
