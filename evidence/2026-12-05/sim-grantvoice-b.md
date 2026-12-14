# sim-grantvoice-b — evidence (grant-moment voice + corpse-take shape rotation)

**Verdict: GO** (frozen prereg bars A–F, `sim-grantvoice-b-prereg.md`
9dd8216b4 after adoption rebase; originally a47ed049a). The moment
alien gear is granted, the recipient now speaks — contest prize,
fan package, villager kill loot in corpus; broadcast/arena hooked
and fixture-proven — item named, source opener truthful, register
tail by temperament, no tier/stat/effect claim. Corpse-take shapes
widened 3 → 6 with per-taker rotation; all six shapes fired in
corpus, zero consecutive-day same-taker repeats. Default ON stands,
[needs-eyes], `GRANTVOICE=0` opt-out. Voice-only proven: paired
trajectories byte-identical.

Adoption-finish (Loop B 1530Z): the 1330Z worker was cancelled
mid-corpus leaving an untracked before leg of 7/8 seeds (123208
missing; env labels exact, 0 instrument errors, anchor dc5f016b1).
That partial corpus was discarded (moved out of tree), the branch
rebased clean onto current master `fbff8bcfa` (prereg base was
c187f3e18; master had moved 10 commits — doorchoice/retend
default-OFF policy arms + journey r319 conversation fix), and
**both legs re-run paired on the single rebased base** (build
9bb6751ac), same frozen band 123201–123208, bars unchanged. The
re-run before leg reproduced the cancelled leg's seven seeds
exactly (same days/wins/standing/sayCount), so the substrate shift
did not move this band; disclosed regardless. Band fresh per
prereg grep; competent verbatim, 120d death-aware win-truncated
horizon (§10, flipconfirm precedent), substrate pinned both legs
per prereg, `CORPSEGEAR=1` both legs, FLEESTAY unset OFF,
GEARVOICE/SITVERB/COURT_ANSWER default ON unset; sole leg variable
before `GRANTVOICE=0` / after unset. Validity clean: seed sets
exact 8+8, env labels exact all 16 files (before corpsegear `1` /
grantvoice `0`, after `1` / null, fleestay/gearvoice null both),
anchor 9bb6751ac all files, 0 instrument errors.

## Frozen bars — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| A fires | after ≥8 lines on ≥4/8 seeds; before 0; pool ≥4/8 seeds | **34 lines, 8/8 seeds** (4/3/6/3/7/3/3/5 per seed); before **0**; tier>1 weapon grant pool staged 8/8 seeds, 34 grants — every one voiced, 0 suppressed/unvoiced | pass |
| B truthful | every line joins ledger same seed/day/speaker/item (multiset); no tier/stats; fixture knowledge gate | 34/34 join exact, opener↔ledger source mismatches 0 (contest 15, fan 10, kill 9; broadcast/arena 0 corpus, fixture-proven); no tier word/stat in any line; fixture unknown-def/tier-1/non-weapon silent | pass |
| C voice-only | paired identity fields + gear/take lists byte-identical; sayDiff = grant lines per seed | deaths/standing/peakWave/maxWave/scaleRank/villageLost/gameDays/won/endReason/pinDaily/gearLines/takeLines identical all 8; sayDiff = lines every seed (4/3/6/3/7/3/3/5); proof main-stream draws identical, opt-out writes no grant store | pass |
| D cadence + rotation | grant ≤2/seed-day; corpse-take repeat-shape consecutive-day same-taker = 0 both legs; fixture rotation | max grant lines any seed-day = **1** (cadence never bit); repeat violations **0** both legs over 22 take lines; fixture same-taker exclusion, 6 distinct shapes, dead named in all | pass |
| E panel | balanced-panel communityLost delta = 0 exactly | 0.25 → 0.25, delta **0**; every observed panel metric delta 0 (wins 0.75=0.75, national 0=0, village deaths/run 102.25=102.25); panel `review_required` on not-observed rows only, `grantvoice-b-panel.md` attached | pass |
| F sense-read | recipients read as people; grief register; no system narration/effect claims | pass, weaknesses named below | pass |

Analyzer `scripts/analyze-grantvoice-b.js` verdict GO-pending-F,
bars A–E all true, notes empty; `--selftest` pass. Grant suspects
31 after-leg, all benign on read: 28 Dead Phone lines ("unsent"
trips the suspect regex), 2 spare-gift gearvoice lines, 1 flashback
header — no missed grant line. Telemetry vs scale-wall baseline:
**recorder-refusal as expected** (anchorCommit rows), exit 2,
baseline never re-seeded. Proof post-corpus: `test-grantvoice-b.js`
62/62, inherited `test-gearvoice-b.js` 64/64,
`test-corpsegear-b.js` 46/46 (also 62/62 + analyzer selftest
pre-corpus post-rebase).

## Wall numbers (both legs identical — voice-only)

| | national | table | wins | wave4 | wave5 | median surv | lost | max standing |
|---|---|---|---|---|---|---|---|---|
| before (GRANTVOICE=0) | 0/8 | — | 6/8 | 8/8 | 3/8 | 90d | 2/8 | 585 |
| after (default on) | 0/8 | — | 6/8 | 8/8 | 3/8 | 90d | 2/8 | 585 |

Scale wall unmoved, as a voice arm must leave it: every village
regional, none national; standing at the 199 pin on 2/8 seeds
(123204/206, plus 195 on 123202), the three wave-5 villages
(123203/205/208) standing 375–585 yet still regional. Wins are
lesser-seat wins ~d90; the two losses (123201 d70, 123207 d68)
died at wave 4 with standing 125/100. Death causes (either leg; identical):
expedition 430, villager combat 248, combat 64 — the village
bleeds on expeditions, not at home; starvation 9, sickness 11.

## Sense-test (§4) — verbatim corpus lines

Grant lines, 34 read whole. Registers: wonder 18, fear 8,
gratitude 8; 26 distinct speakers.

- 123201 d10 Brian (kill): "I took the Hardlight knife off the
  body. I don't know what it wants from me yet. Things like this
  always want something." d31 Dmitri: "I took the Starfall bow
  off the body. Look at it. Whatever it does, it hums like it
  already knows." — fear and wonder at the same act, neither
  claiming to know what the thing does.
- 123202 d39 James (contest): "I won the Godslayer Spear. It
  scares me a little. I'll carry it anyway — but it scares me."
  123203 d72 Finn, same weapon: "My hands won't steady. What if
  I'm the wrong person to be holding this?"
- 123206 Mariana, three grants, gratitude rotating: d67 "I won
  the Phase blade. I didn't expect this. Nobody expects this.
  I'll make it count for all of us." d79 "I won the Starfall
  lance. Me. They picked me. I'll earn having it." d85 "The
  package held the Hardlight knife. Thank you. Whoever's
  listening — thank you. I won't waste it."
- 123208 Catalina, three grants, wonder rotating: d59 kill
  Starfall bow "hums like it already knows", d82 fan Starfall
  bow "It's warm. Nothing we make is warm like that.", d87 fan
  Starfall bow "hums" again — rotation excludes only the last
  shape, so a third grant can return to the first tail; reads as
  a person with a fixed way of marveling, not a loop.

Corpse takes, 22 read whole, all six shapes fired (hate-holding 5,
forgive-me 4, listening-for-them 4, should-have-stayed 3,
taken-not-inherited 3, hands-shook 3), dead named in every line:

- 123203 d76 Meera: "Finn's Godslayer Spear is in my hands now,
  and I keep listening for them to ask for it back." d77 Meera
  again, next day, different shape: "I lifted the Hardlight
  knife from beside Finn. My hands shook doing it. They still
  do, holding it." — the exact consecutive-day repeat the
  flipconfirm weakness named, now rotating in the wild.
- 123207 chain: d56 Jesse takes Elias's knife ("Forgive me"),
  d61 Yuki takes Jesse's ("It should have stayed with them"),
  d62 Elif lifts the Harvest Scythe from beside Thabo ("My hands
  shook") — the weapon passing hand to hand, each taker grieving
  in their own words.
- 123201 d35 Sari: "Off Brian's hands, the Hardlight knife. I
  hate that I'm the one holding it." — Brian, who spoke fear at
  receiving that knife d10, dead by d35, his fear now Sari's
  burden. The grant voice and the take voice bookend a life.

Judgment: reads as people receiving alien gear — wonder, fear,
gratitude in the recipient's own voice, source always truthful,
nothing claimed about what the weapon does ("Whatever it does"
is the honest center of the wonder register; "warm"/"hums" are
senses, not effects). Weaknesses, audible: (a) wonder skews
18/34 and its warm tail repeats 8× across speakers — the village
marvels in one shared idiom more than 26 people should; (b)
hash-mixed temperaments can flip register between grants (Hayden
wonder d63 → fear d72) — readable as mood, but a known person's
register should probably hold; (c) gratitude's "They picked me"
after a contest win (Mariana d79, Colin d28) slightly misframes
a thing won as a thing bestowed; (d) broadcast and arena openers
never fired in corpus (broadcast ledger grants 10, all
non-tier-weapon; arena tier-1 gated) — fixture-proven only, the
same pool-empty honesty as gearvoice gift/spare. None of these
break truthfulness or the grief register; F passes with the
weaknesses on record for a future variety arm.

## Village assessment

These villages are rich in alien gear and poor in scale. Tier>1
weapons rain in — 34 voiced grants plus 176 further ledger grants
of lesser things — and the gear visibly circulates: 22 corpse
takes, weapons passing from dead hands to living ones within
days, nobody's best weapon staying buried. Who thrived: the
wave-5 villages (123203/205/208) converted gear into standing
375–585 and sat by ~d90; who died: 123201/207 never got past
wave 4 and were lost d68–70 despite receiving grants early —
gear alone did not save them, expedition deaths (430 pooled) are
the bleed. What was missing before this arm was not capability
but witness: the System announced prizes and packages and the
recipient stood mute. Now the village hears its own people react
— and hears them again, grieving, when the weapon changes hands
the hard way. Blank filled: grant-moment voice + corpse-take
rotation. Blanks documented, not chased: register idiom sharing
(a), temperament register stability (b), broadcast grant pool
never staging a tier>1 weapon (d).

## Metric review (§14)

Metrics held. The primary (grant lines on real grants, truthful)
measured exactly the blank; the ledger join made B unfakeable and
the pool staged on 8/8 seeds so the insufficient-data cap never
threatened. One observation for the next voice arm: bar A's ≥8
lines was cleared 4× over because every tier>1 grant voiced
(34/34, cadence never bit at max 1/day) — the binding constraint
on grant voice in the wild is grant supply, not cadence; a future
bar should price register/source coverage (broadcast staged 0)
rather than raw count. Convergence: converged for this blank —
grant voice fires truthfully at supply; remaining weaknesses are
variety polish, not another tuning round on this band.

Convergence line: grant-moment voice converged (GO, default ON
stands); corpse-take rotation converged. No push/bump/merge by
worker — coordinator merges --ff-only; [needs-eyes] on the build
commit for the player-visible voice.
