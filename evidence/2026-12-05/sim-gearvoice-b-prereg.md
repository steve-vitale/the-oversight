# sim-gearvoice-b — prereg (gear social life, voice-first)

Arm sim-gearvoice-b, Loop B run fleshout-loop-b-20261205T0930Z, axis
winnability-chain, tracker blank #3. Base master `3e0be14d1`.
Written and committed BEFORE any fixture or corpus run
(MEASUREMENT §§9–12, 14–15).

## Blank

Gear-access census (evidence/2026-12-04/sim-gearaccess-b.md, read
from commit 2bf5bce29 — the 2026-12-04 evidence dir is pruned from
this tree): 123 tier>1 weapon grants on 15/16 seeds, destination
scholar 69 / villager 51 / corpse 3 — and gear has NO social life.
Nobody wants, asks for, refuses, or boasts about a tier>1 weapon;
grants land silently in packs, equip is automatic biggest-gain,
the armory deposit narrates only in the scholar's voice, and
tier>1 corpse loot is never taken (takes 0, pool ~3/16 seeds).
Steve: villagers act like people; no silent actions; perception-
and knowledge-gated.

Canon: docs/CANON.md ("No silent actions"; "If you don't know, it
doesn't show"). No canon doc covers gear social life — stated
plainly; this arm extends the landed voice shapes (sim-vetvoice-b,
sim-defervoice-b: default ON, opt-out env, dedicated RNG stream,
cadence, speaker rotation, paired byte-identity) and invents no
canon. Monster tiers ≠ loot tiers (CANON): lines name the weapon,
never a tier number or stat a villager couldn't know.

## Code census (before prereg, this worker)

All tier>1 weapon movement a villager could perceive at home runs
through `villagerGearDay()` (src/js/villager-build.js, daily):
(1) GEARACCESS scholar deposit of spare tier>1 to the armory —
scholar-voiced only; (2) spare gift villager→villager (step 2) —
silent, tele only; (3) armory take biggest-gain (step 3) — silent,
tele only; (4) tier>1 weapon left in the armory pile after the
pass — unnoticed; (5) tier>1 weapon on an unburied person corpse
at the haven node — unnoticed (wild corpses are not perceivable
from home and stay unscanned; rearm channels own corpse cells).
Grants themselves (contest/broadcast/kill prizes, contests.js /
game.js loot) are scattered across many sites and are OUT of scope
this arm — named next blank, not silently widened. Refusal lines
are NOT built: the gear pass equips biggest-gain automatically, so
a spoken refusal would be dishonest unless behavior changes, and
this arm is voice-only. Want/boast/notice only.

## Build (frozen shape)

`_gearVoice(kind, ctx)` in src/js/villager-build.js, called from
`villagerGearDay()` at the five points above. Triggers:
- `take`: a villager takes a tier>1 weapon from the armory —
  the receiver speaks (want satisfied / boast), weapon named;
  "carry" wording only if autoEquip actually equipped it.
- `gift`: a villager receives a spare tier>1 weapon from another
  villager — receiver speaks, giver and weapon named.
- `deposit`: scholar deposits a spare tier>1 weapon (GEARACCESS
  step) — a present living villager reacts (not scholar voice
  alone), weapon named.
- `spare`: a tier>1 weapon still sits in the armory pile after
  the pass — a present villager notices it waiting.
- `corpse`: a tier>1 weapon lies on an unburied person corpse at
  the haven node — a present villager notices, dead named.
Perception/knowledge gate: speakers are the gear pass's own
`people` list (living, non-scholar, at home, not away) or the
receiver/giver themselves; the weapon is named only from its item
def (in hand / on the communal pile / on a corpse at the haven
tile — seen, not roster knowledge); unknown def = no line.
Cadence: take/gift/deposit lines ≤2 per day total; spare/corpse
notices ≤1 per day total and ≤1 per 7 days per item (spare) or
corpse+item (corpse). Speaker rotation for deposit/spare/corpse
via own memory (`_gearVoiceSpeakers`, least-spoken, never previous
when others eligible — defervoice shape, separate store so
standing-voice picks are untouched). Phrasing: 3 shapes per
trigger, picked on a dedicated mulberry32 stream hashed from
day|kind|item|speaker — never main Math.random. Default ON
(player-visible, [needs-eyes]); `GEARVOICE=0` opt-out for the
paired leg. Voice-only: no gear, gate, price, or behavior change;
only writes are the voice cadence/rotation store in state.

## Corpus design (frozen)

- Fresh band 121501–121508 (8 seeds × 150d death-aware,
  reachability horizon §10), competent verbatim. Freshness:
  grepped 2026-12-05 by this worker — each literal 0 hits over
  `evidence/*/sim-*-prereg.md` (17 preregs in tree), convergence
  tracker, and sim-findings; 116/117/118/119xxx bands taken/
  reserved per coordinator and avoided; named = used.
- Substrate both legs pinned as vetvoice/defervoice
  (standing199-b after-leg; GEARACCESS+HOLDERLAUNCH ON both legs
  because the deposit/take triggers need the scholar-spare →
  armory → villager flow the census measured — without it the
  armory is empty and triggers starve): `VETREENGAGE=1
  PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1
  SPEARGATE=1 BOWOPEN=1 PARTYSTART=1 TIERSTRIKE=1 GEARACCESS=1
  HOLDERLAUNCH=1`. Sole leg variable: before `GEARVOICE=0`, after
  default (on). Paired identical seeds. Driver refuses leg/flag
  mismatch loudly (defervoice pattern); VETVOICE/DEFERVOICE unset
  both legs.
- Instruments: driver `scripts/gearvoice-field-driver-b.js`
  (copy-extend defervoice: say capture with a dedicated gearvoice
  marker regex covering every phrasing shape, proof-pinned;
  daily pin snapshot + gear snapshot pure reads: armory tier>1
  count, equipped tier>1 holders, haven-corpse tier>1 count) +
  analyzer `scripts/analyze-gearvoice-b.js` + panel builder clone
  (holderlaunch pattern). Proof `scripts/test-gearvoice-b.js`
  staged encounter-realistic fixture (geared party; armory pile,
  spare gift, scholar deposit, corpse at haven staged directly).
- Balanced panel (§15): panel compare built and attached
  (`gearvoice-b-panel.md`); bars below are the judge, panel is
  the village-level instrument check. Telemetry check vs
  scale-wall baseline run and reported (recorder-refusal
  expected, never re-seeded). Wall numbers (national/table/wins,
  wave4/5, median survival) reported both legs. Note: SITVERB
  landed mid-run armed wins 15/16 elsewhere, but competent
  default has no sit verb — legs reported honestly as run.

## Frozen bars

- **A (fires on real events):** fixture: each of the five
  triggers fires on its staged real event. Corpus after-leg:
  ≥8 gearvoice lines total across the band AND lines on ≥4/8
  seeds AND ≥2 distinct trigger kinds observed (kind classified
  by marker shape in analyzer). INSUFFICIENT-DATA (frozen): if
  after-leg lines <8 or seeds-with-lines <4, verdict caps at
  INSUFFICIENT-DATA — band NOT extended, no seed shopping;
  fixture verdict reported separately.
- **B (every line truthful):** every corpus line names a speaker
  and a real tier>1 weapon by its def name (analyzer checks the
  named weapon is in the tier>1 def set); no tier numbers, no
  stats, no wave titles. Fixture: receiver/giver/dead named
  correctly; "carry" wording only when actually equipped;
  unknown-def item produces no line (knowledge gate).
- **C (voice-only):** paired per-seed identical — deaths,
  standing, peakWave, maxWave, scaleRank, villageLost, gameDays,
  won, endReason, pinDaily, gearDaily byte-identical JSON;
  sayCount difference per seed exactly equals that seed's
  gearvoice line count. Proof: main-stream Math.random draws
  identical with voice firing vs not.
- **D (cadence / no spam / silence):** corpus: ≤2 take/gift/
  deposit lines per seed-day, ≤1 spare/corpse notice per
  seed-day, spare/corpse repeats of the same weapon ≥7 days
  apart per seed; before-leg 0 gearvoice lines. Fixture silent
  legs: GEARVOICE=0, tier-1 weapon events, no living speaker,
  inside cadence, corpse not at haven / buried, daily cap hit.
- **E (sense-read):** verbatim samples in evidence judged as
  people talking about the best gear in the village — want,
  pride, unease — not system narration; formulaic repetition
  named honestly if present. E is a judgment bar: failure =
  NO-GO even if A–D pass.

GO = A+B+C+D+E all pass → default ON stands, [needs-eyes] commit.
Any bar fail = NO-GO: fix within arm only if the failure is a
wiring/cadence defect with the same frozen bars re-judged on a
re-run of the same band; otherwise lever ships OFF (env-gated)
or not at all, classified per §14a. Metric review in evidence
regardless. Convergence line in evidence.
