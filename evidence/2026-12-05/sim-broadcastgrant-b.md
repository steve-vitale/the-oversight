# sim-broadcastgrant-b — evidence (broadcast/arena grant pool staging)

**Verdict: GO** (frozen prereg bars A–F,
`sim-broadcastgrant-b-prereg.md` 99f79500f). Census verdict:
broadcast/arena grants DO stage in honest play — they are not
unreachable decoration and no staging condition is dead. The
blank was a voice-gate/pool mismatch: broadcast gifts are
curios by canon (wacky, never dinner) and arena weapons are
tier-1 mundane by design, so the tier>1-weapon grant-voice
gate silenced every broadcast/arena recipient. Build
(314061891, [needs-eyes]): grant eligibility widens for
broadcast/arena sources to any known item def, arena tails
grounded, contest/fan/kill gate unchanged, default ON,
`BROADCASTGRANT=0` exact old gate. Corpus: 11 staged
broadcast/arena grants, all 11 voiced, paired trajectories
byte-identical except the 11 lines.

Band 124401–124408 fresh per prereg grep (zero hits across
all `evidence/*/sim-*-prereg.md`; hidden_files checked),
competent verbatim, 120d death-aware win-truncated horizon
(§10), substrate pinned both legs per prereg,
CORPSEGEAR/GRANTVOICE/GEARVOICE unset both legs, FLEESTAY=0
both legs; sole leg variable before BROADCASTGRANT=0 / after
unset. Validity clean: seed sets exact 8+8, env labels exact
all 16 files, anchor 314061891 all files, 0 instrument
errors. Confirm rule not triggered (staged 11 ≥ 8, delta
11 ≥ 4). Disclosure: the before leg's first driver process
was SIGTERM-killed after 4/8 seeds (124405 in flight, no
file written); remaining seeds re-run in chunks on the same
anchor/env — no seed re-run, no file overwritten. Master
moved during the run (Loop A capfirst, 3 commits, none
touching villager-build/contests/alienPlayers/items/
reward-economy); branch rebased onto master before close,
proof re-run post-rebase.

## Census (bar A completeness)

Full table in the prereg. Every grant source classified with
code path: contest prize (contests.js `_cxItemPrize`),
fan care package / club boon / sadistic medkit / spoiled
curio (alienPlayers.js, all apGrantItem 'fan'), villager
kill loot (game.js `villagerKillLoot`), broadcast villager
gift (contests.js `_showVillagerEnd`, fans outcome + 35% +
apWackyGift(broadcastRewardTier(pid))), broadcast scholar
prize (contests.js `_showEnd`, apGrantItem 'broadcast'),
arena weapon (contests.js contestChoose `d.grantWeapon` —
only hunting_spear/stone_knife choices exist), plus the
unhooked narrated paths (scholar monster loot to corpse,
trader purchase, alien armor salvage). Pool math: tier1
gift pool 0% old-gate-eligible; tier2 ≈18%, tier3 ≈11%
voiced per gift; tier earned at 3/6 wins or 40/70 favor
(canon, CONTESTS.md). Existing corpora: grantvoice ledger
broadcast 10/8 seeds voiced 0 (one tier2 medfoam staged);
narrowflip/corpseflip corpora carry no grant ledger.
This corpus staged broadcast 7 (wrong_bandage ×3,
fusion_pellet, gravity_hook tier2, witness_coat tier3 ×2 —
tier3 broadcast staging proven in honest play) and arena 4
(hunting_spear ×4), on 6/8 seeds. Broadcast scholar prize
staged 0 again (all 7 broadcast grants villager-path) —
fixture-proven, residual below.

## Frozen bars — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| A mechanism | staged BA ≥4 on ≥3/8; delta ≥4 on ≥3/8; unvoiced cap-explained | staged **11** (broadcast 7, arena 4) on **6/8** seeds; before BA lines **0**, after **11**, delta **11** on 6/8; unvoiced unexplained **0** (every staged grant voiced, cadence never bit) | pass |
| B truthful | lines join ledger; no tier/stat/effect; arena no alien claims; fixture gates | 11/11 join exact (day/speaker/item/source-opener), all-source grant lines join too; no tier word; arena lines grounded; proof: unknown def silent, contest/fan/kill scope pins silent, BROADCASTGRANT=0 exact old gate + no store writes, GRANTVOICE/GEARVOICE=0 silence widened | pass |
| C voice-only | paired identity byte-identical; sayDiff = grant delta | deaths/standing/peakWave/maxWave/scaleRank/villageLost/gameDays/won/endReason/pinDaily/takeLines/grantLedger identical all 8; sayDiff = delta every seed (1/0/3/0/3/1/1/2); gearLines identical after instrument correction (below) | pass |
| D cadence | grant ≤2/seed-day both legs | max 1 BA line any seed-day; no day over cap either leg | pass |
| E panel | communityLost delta = 0 | 0 → 0, delta **0**; every observed panel metric delta 0 (wins 1=1, national 0=0, village deaths/run 81.25=81.25); panel `review_required` on not-observed rows only, `broadcastgrant-b-panel.md` attached | pass |
| F sense-read | named person reacting; arena grounded | pass, weaknesses below | pass |

Instrument correction (disclosed, bar C): the driver GEAR_RE
gift marker "handed me the" also captures the arena opener
"They handed me the", so raw gearLines differ by exactly the
4 widened arena lines. The analyzer compares gearLines with
BA-opener lines filtered both legs (identical); every other
identity field is byte-identical as frozen, and sayDiff
accounts for the lines exactly. This is a capture-regex
overlap, not a trajectory difference — the same class as
grantvoice's suspect-regex notes. Analyzer
`scripts/analyze-broadcastgrant-b.js` verdict GO-pending-F,
bars A–E all true, notes empty; `--selftest` pass. Grant
suspects 2 after-leg, both benign gearvoice gift lines
("Ursula handed me the Hardlight knife like it was
nothing"). Telemetry vs scale-wall baseline:
**recorder-refusal as expected** (anchorCommit rows), exit
2, baseline never re-seeded. Proof post-corpus:
`test-broadcastgrant-b.js` 51/51, inherited
`test-grantvoice-b.js` 62/62, `test-gearvoice-b.js` 64/64
(also pre-corpus; re-run post-rebase at close).

## Wall numbers (both legs identical — voice-only)

| | national | table | wins | wave4 | wave5 | median surv | lost | max standing |
|---|---|---|---|---|---|---|---|---|
| before (BROADCASTGRANT=0) | 0/8 | — | 8/8 | 8/8 | 5/8 | 92d | 0/8 | 545 |
| after (default on) | 0/8 | — | 8/8 | 8/8 | 5/8 | 92d | 0/8 | 545 |

Scale wall unmoved, as a voice arm must leave it: every
village regional, none national, yet 8/8 lesser-seat wins
~d90–98 and wave5 unlocked 5/8; standing 175–545 with two
villages pinned at 199 (124401/408, wave4). Deaths pooled
650 (81.25/run) — the village still bleeds heavily on the
way to winning.

## Sense-test (§4) — verbatim corpus lines

All 11 BA lines read whole.

- 124403 Arturo, three grants: d23 arena "They handed me
  the Hunting spear. It feels like it was made for a hand.
  Mine, apparently." d44 broadcast "They sent me the Wrong
  bandage. Feel that? It's warm. Nothing we make is warm
  like that." d47, second Wrong bandage: "I've never held
  anything like this. I don't want to put it down." —
  rotation working; a man marveling twice at the same
  absurd gift reads as a person, not a loop.
- 124405 Hazel: d46 "They sent me the Fusion pellet. I
  don't know what it wants from me yet. Things like this
  always want something." d51 Gravity hook, fear again
  ("It scares me a little…") — consistent temperament
  across grants. Zoey d71 Witness Coat wonder.
- 124407 Willie d79 "They sent me the Witness Coat. Look
  at it. Whatever it does, it hums like it already knows."
  — tier3 armor arriving by broadcast, recipient reacting:
  the exact moment the grantvoice residual said never
  staged.
- Arena four: Alemitu "No tricks in it. I like that. I can
  work with honest." Ji gratitude "Thank you. Whoever's
  listening — thank you. I won't waste it." Tomas "I
  didn't expect this. Nobody expects this. I'll make it
  count for all of us." — grounded, no alien properties
  claimed for a mundane spear.

Judgment: reads as people reacting to televised gifts and
to being handed a spear before a fight. Weaknesses: (a)
broadcast scholar prize still never staged in corpus
(0/16 seeds across grantvoice + this band; villager path
carries the pool) — fixture-proven only; (b) wonder tail
"warm" on a Wrong bandage is the shared alien idiom
(grantvoice weakness a, unchanged); (c) gratitude arena
tail thanks an unseen listener for a spear the System
handed over in person — readable as televised gratitude,
slightly off. None break truthfulness; F passes.

## Village assessment

These villages win ugly: 8/8 lesser-seat wins, 650 deaths,
standing up to 545 yet never national — the scale wall is
exactly where narrowflip left it. Gear rain continues
(ledger 222 grants: contest 90, fan 71, kill 50, broadcast
7, arena 4) and now every televised gift and arena weapon
has a named person reacting to it, including a tier3
Witness Coat arriving by broadcast twice. Who thrived:
124407 (standing 545, wave5) and 124403 (405, wave5, three
BA grants to Arturo alone); the 199-pinned pair (124401/
408) still won at wave4. Blank filled: broadcast/arena
recipient voice. Blanks documented, not chased: broadcast
scholar-prize staging (a), shared wonder idiom (b).

## Metric review (§14)

Metrics held. The primary (widened BA lines, truthful,
voice-only) measured exactly the blank; the staged pool
(11) cleared the confirm trigger so no confirm spend. One
instrument lesson: capture regexes shared across voice
families (GEAR_RE gift marker vs arena opener) contaminate
identity fields — future voice arms should namespace
openers or filter at capture. Convergence: converged for
this blank — broadcast/arena recipients speak at supply;
remaining items are staging rarity (scholar prize) and
idiom variety, not another tuning round on this band.

Convergence line: broadcast/arena grant voice converged
(GO, default ON stands). No push/bump/merge by worker —
coordinator merges --ff-only; [needs-eyes] on the build
commit for the player-visible voice.
