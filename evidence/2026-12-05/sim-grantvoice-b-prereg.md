# sim-grantvoice-b — prereg (grant-moment voice + corpse-take shape rotation)

Arm sim-grantvoice-b, Loop B run fleshout-loop-b-20261205T1330Z, axis
winnability-chain, arm 2. Base master `c187f3e18` (sim-flipconfirm-b
landed, flip reverted: CORPSEGEAR/FLEESTAY defaults OFF). Written and
committed BEFORE any fixture or corpus run (MEASUREMENT §§9–15).

## Blanks (both open 2026-12-05)

(1) GRANT-MOMENT VOICE (gearvoice next blank): `_gearVoice` covers
take/gift/deposit/spare/corpse/corpse-take, but the moment alien gear
is GRANTED — contest prize, broadcast/show gift, fan package,
villager kill loot — the recipient says nothing; only System/fan
narration speaks. Gearaccess census (via gearvoice prereg): 123
tier>1 weapon grants on 15/16 seeds, scholar 69 / villager 51 /
corpse 3 — the pool stages. (2) CORPSE-TAKE SHAPE ROTATION
(corpsegear + flipconfirm weakness): 3 hash-picked shapes, no
rotation memory — 121615 Luis identical shape consecutive days;
flipconfirm 123102 three identical-shape takes off Juan on
consecutive days. Reads robotic at the grief moment.

Canon: docs/CANON.md ("No silent actions"; "If you don't know, it
doesn't show"; monster tiers ≠ loot tiers — lines name the weapon,
never a tier number/stat/effect; alien loot name is System narration
visible immediately, mechanical effect hidden until first use —
game.js alienLootGrant comment, so grant lines may name the thing
but must not claim what it does). No canon doc covers gear social
life — stated plainly; extends landed gearvoice shapes, invents no
canon.

## Code census (before prereg, this worker)

Every gear-grant site, grepped grant/award/prize/loot paths:
- `alienLootGrant(itemId, toCorpse)` (game.js) — shared chokepoint:
  contest prize `_cxItemPrize` (contests.js, player or villager
  person), show-villager fan gift `_showVillagerEnd` (person),
  monster-kill loot `tbKillRewards` (monster corpse — NOT a person
  recipient; already narrated "ALIEN LOOT … search it", scholar has
  not taken it: NO grant voice, documented), trader purchase
  (betrayal.js, scholar, bought not granted, already narrated: NO
  grant voice, documented). Recipient identity is NOT recoverable
  inside alienLootGrant for the scholar case (null) vs trader, so
  voice is opt-in per call site via a third `opts.voice` argument —
  only true grant sites pass it.
- `villagerKillLoot(vid, mdef)` (game.js; callers patrol kill,
  wild kill, expedition agency kill, lingerer sortie) — killer's
  pack, silent in itself (caller adds "Took X off the body" loot
  note). Voice inside, speaker = killer.
- `apGrantItem(itemId)` (alienPlayers.js, scholar only): fan care
  package, club-boon curio, Bibi curio, persona package, show prize
  `_showEnd` — true grants, voice via opt-in second argument;
  alien-armor salvage strip (already narrated, taken not granted):
  no voice argument, documented.
- Contest arena `grantWeapon` choice (contests.js): hunting_spear /
  stone_knife, tier-1 — hooked through the same voice call, gate
  silences it today; complete if a tier>1 arena weapon ever lands.
- GUNRATE/KILLBUNDLE fusion-cell bundles: ammo, not a weapon, gate
  silences; not hooked, documented. System ability grants: not
  gear, out of scope (abilities lane), documented.
Scope: tier>1 WEAPONS only, the gearvoice family gate
(`def.weapon && tier>1`). Armor/curio/food grants keep their
existing System/fan narration; widening the family gate is a
separate blank, not silently widened here.

## Build (frozen shape)

(1) New `_gearVoice('grant', {itemId, speakerId, source})` kind in
src/js/villager-build.js. Recipient speaks (villager or scholar —
scholar counts as a villager, Steve 2026-11-10), item named, source
opener truthful per site (contest "I won the X" / broadcast "They
sent me the X" / kill "I took the X off the body" / fan "The package
held the X" / arena "They handed me the X"), then a register tail —
wonder / fear / gratitude — chosen by the recipient's
`personality.temperament` (cautious/anxious/withdrawn/prickly →
fear; warm/gentle/earnest → gratitude; bold/intense/restless/
mischievous → wonder; else hash-mixed), 3 tails per register.
Perception/knowledge gate: speaker is the actual recipient at the
grant moment; unknown def or tier≤1 or non-weapon = no line; no
tier numbers, stats, or effect claims. Cadence: own counter
≤2 grant lines/day village-wide, NOT shared with the take/gift/
deposit event cap (a grant line must not suppress an armory line in
the after leg — paired identity bar C). Rotation: per-speaker last
grant shape excluded. Dedicated mulberry32 stream hashed
day|kind|item|speaker|source — never main Math.random.
Default ON, [needs-eyes]; `GRANTVOICE=0` opt-out (separate env,
decided here: the paired leg must silence grant voice WITHOUT
silencing corpse-take voice, which rotation part (2) needs audible
both legs; `GEARVOICE=0` also silences grant via the family gate).
Opt-out returns before any state write — no grant lines, no grant
store writes, trajectories byte-identical to the paired leg except
grant lines.
(2) Corpse-take shapes 3 → 6 (grief register kept, dead always
named, existing marker phrases retained so inherited TAKE_RE/GEAR_RE
capture unchanged), per-taker last-shape memory
(`_gearVoiceShapes`) excluded from the pick. Always-on under
GEARVOICE (it is a voice-variety fix, not a lever); dedicated RNG,
no main-stream draws.

## Corpus design (frozen)

- Fresh band 123201–123208 (8 seeds paired, competent verbatim,
  ~120d death-aware win-truncated horizon §10 — flipconfirm
  precedent; games end ~d90 by win/loss under SITVERB+COURT_ANSWER
  defaults). Freshness grepped 2026-12-05 by this worker: each
  literal 123201…123208 = 0 hits over `evidence/*/sim-*-prereg.md`
  (23 preregs), convergence tracker, sim-findings, and perseed dirs
  (prefix 1232's single hit is a 1322Z timestamp, not a seed).
  123109–123116 reserved unrun by flipconfirm — NOT used.
- Substrate pinned both legs as gearvoice/corpsegear preregs:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 PARTYSTART=1 TIERSTRIKE=1
  GEARACCESS=1 HOLDERLAUNCH=1`, plus `CORPSEGEAR=1` BOTH legs (so
  corpse takes stage for the rotation bar), `FLEESTAY` unset OFF
  both legs (flip reverted), GEARVOICE/SITVERB/COURT_ANSWER unset
  (default ON). Sole leg variable: before `GRANTVOICE=0`, after
  unset (default on). Driver refuses leg/flag mismatch loudly.
- Instruments: driver `scripts/grantvoice-field-driver-b.js`
  (clone of corpsegear driver: say capture incl. grant marker +
  gear/take lines + suspects; grant LEDGER by wrapping
  alienLootGrant/villagerKillLoot/apGrantItem at voice-hooked sites
  only — pure recorder, both legs, day/speaker/item/source;
  daily pin+gear snapshot pure reads) + analyzer
  `scripts/analyze-grantvoice-b.js` (+ `--selftest`) + panel
  builder clone. Proof `scripts/test-grantvoice-b.js` staged
  encounter-realistic fixture (geared scholar + party, grant sites
  fired directly, corpse takes staged). Inherited
  test-gearvoice-b.js + test-corpsegear-b.js green (env pins only
  if needed, disclosed, never weakened).
- Balanced panel (§15) built from per-seed JSONs, compare .md
  attached; panel is instrument, bars are judge. Telemetry check
  vs scale-wall baseline run and reported (recorder-refusal
  expected, never re-seeded). Wall numbers (national/table/wins,
  wave4/5, median survival, villages lost) reported both legs.

## Frozen bars (primary: grant lines on real grants, truthful)

- **A (fires):** after-leg grant lines ≥8 total AND on ≥4/8 seeds;
  before-leg grant lines = 0. INSUFFICIENT-DATA (frozen): if the
  grant pool stages on <4/8 seeds (ledger tier>1 weapon grants on
  <4 seeds, either leg — legs are paired-identical), verdict caps
  at INSUFFICIENT-DATA, band NOT extended, no seed shopping;
  fixture verdict reported separately. Pool staged + lines below
  bar = NO-GO, not insufficient.
- **B (100% truthful):** every after-leg grant line matches a
  ledger entry same seed, same day, same speaker name, same item
  name (multiset consumption — no line without a grant, no grant
  double-voiced); no tier word/stats in any line. Fixture:
  unknown-def / tier-1 / non-weapon grants silent (knowledge gate).
- **C (voice-only identity):** paired per-seed byte-identical JSON
  for deaths, standing, peakWave, maxWave, scaleRank, villageLost,
  gameDays, won, endReason, pinDaily; gearLines and takeLines
  lists identical both legs; sayCount difference per seed exactly
  equals that seed's grant line count. Proof: main-stream
  Math.random draws identical with grant voice firing vs opt-out;
  opt-out leg writes no grant store.
- **D (cadence + rotation):** grant lines ≤2 per seed-day;
  corpse-take repeat-shape consecutive-day same-taker = 0 in BOTH
  legs (shape = template signature with speaker/weapon/dead
  stripped; consecutive calendar days, same speaker name); fixture
  rotation exclusion (same taker, forced repeats never re-pick last
  shape; ≥5 shapes in pool, dead named in all).
- **E (panel no regression):** balanced-panel communityLost
  delta = 0 exactly (voice-only expectation); panel attached.
- **F (sense-read):** verbatim grant + corpse-take lines judged as
  people receiving alien gear / taking a dead comrade's weapon —
  wonder/fear/gratitude, grief, no system narration, no effect
  claims a recipient couldn't know. Judgment bar: failure = NO-GO
  even if A–E pass.

GO = A+B+C+D+E+F all pass → default ON stands, [needs-eyes] build.
Any bar fail = NO-GO, classified §14a; fix within arm only for a
wiring/cadence/instrument defect re-judged on the same band with
bars unchanged, disclosed. Metric binding §14: miss = NO-GO, no
re-score. Metric review + convergence line in evidence regardless.
No push/bump/merge by worker — coordinator merges.
