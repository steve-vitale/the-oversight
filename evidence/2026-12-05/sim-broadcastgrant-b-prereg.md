# sim-broadcastgrant-b — prereg (broadcast/arena grant pool staging)

Loop B run fleshout-loop-b-20261205T1830Z, axis winnability-chain,
arm 2. Arm 1 (sim-narrowflip-b) merged a68dadb9c: pooled NO-GO,
FLEESTAY default OFF, opt-in settled. This arm takes the 1630Z
next blank #1, the grantvoice residual: broadcast/arena grant
voice was fixture-only (sim-grantvoice-b GO, GRANTVOICE default
ON; 34 lines 8/8 seeds contest/fan/kill, broadcast ledger grants
10 all non-tier-weapon, arena tier-1 gated). Question: do
broadcast/arena grants stage under competent play, and does the
recipient ever react?

Canon read first: docs/CANON.md, docs/CONTESTS.md (prizes —
every lane; fan gifts wacky, never dinner; 3/6 wins or 40/70
favor open tier2/3 gifts), docs/FANS.md, docs/MEASUREMENT.md
§§9–12, 14–15.

## Census (code + existing corpora, before any sims)

Every path that hands a villager/scholar an item as a grant
(System/fan/show/kill), classified by voice hook + gate. The
voice gate today (`_gearVoice('grant')`, villager-build.js):
known def, `def.weapon`, tier>1, speaker known, ≤2 grant
lines/day, GRANTVOICE=0 / GEARVOICE=0 opt out before state
writes, dedicated hash stream (no main-RNG draws).

| Source | Code path | Pool / gate | Corpus staging |
|---|---|---|---|
| contest prize | contests.js `_cxItemPrize` → alienLootGrant voice=contest | rollAlienLoot tier=max(min(3,wave),broadcastRewardTier), rewardSource pool | grantvoice ledger 75, voiced 15 |
| fan care package | alienPlayers.js `apCarePackage` → apGrantItem 'fan' | apWackyGift(broadcastRewardTier('player')); favor≥12, 1/4d | ledger fan 50 total, voiced 10 |
| fan club boon curio | alienPlayers.js `apClubBoon` → apGrantItem 'fan' | apWackyGift(1) fixed | in fan 50, never tier>1 weapon |
| fan sadistic medkit | alienPlayers.js apPersonaPackage → apGrantItem('medfoam_canister','fan') | tier2 non-weapon | in fan 50, gate-silent |
| fan spoiled curio | alienPlayers.js apPersonaPackage → apGrantItem 'fan' | apWackyGift(1) fixed | in fan 50, never tier>1 weapon |
| villager kill loot | game.js `villagerKillLoot` → _gearVoice kill | rollAlienLoot(mdef) | ledger 75, voiced 9 |
| broadcast villager gift | contests.js `_showVillagerEnd` → alienLootGrant voice=broadcast | outcome fans (score≥7), 35% giftChance, apWackyGift(broadcastRewardTier(pid)) | ledger broadcast 10/8 seeds, voiced 0 |
| broadcast scholar prize | contests.js `_showEnd` → apGrantItem 'broadcast' | player show won, 35% (or prize flag), apWackyGift(broadcastRewardTier('player')) | 0 of the 10 (all villager speakers) |
| arena weapon | contests.js contestChoose `d.grantWeapon` → _gearVoice arena | choices grant only hunting_spear / stone_knife (3 choices, no tier field = tier1 mundane) | not in grantvoice ledger (no wrapper); gate-silent by construction |
| scholar monster loot | game.js tbEnd → alienLootGrant(drop, corpse), no voice | loot-as-action; take voices later (corpse-take/gearvoice) | narrated ALIEN LOOT line |
| trader alien purchase | betrayal.js → alienLootGrant, no voice | bought, narrated at counter | — |
| alien armor salvage | alienPlayers.js → apGrantItem(dropId), no voice | armor pool, narrated strip line | — |

Broadcast pool math (items.json + reward-economy.json,
apWackyGift: alien-origin or extraItems, tier ≤ gift tier, no
kcal, not food; starterGiftChance tier2 0.45 / tier3 0.30):
gift tier1 pool = shard_spear (t1 weapon), wrong_bandage,
audience_token, spare_battery (+fusion_pellet until taken) —
0% voice-eligible. Tier2 hot pool 6 (hardlight_knife,
phase_sling weapons) → P(voiced|gift) ≈ 0.55×2/6 ≈ 18%.
Tier3 hot pool 19 (phase_blade, starfall_bow, harvest_scythe
weapons) → ≈ 0.70×3/19 ≈ 11%. broadcastRewardTier: tier2 at
3 personal contest wins or 40 shared favor, tier3 at 6/70 —
earned, canon (CONTESTS.md), not a dead condition: the
grantvoice corpus staged one tier2 broadcast gift (medfoam
canister, 123207 d39) and nine tier1-pool gifts. Broadcast
grants DO occur (~1.25/seed); the recipient reaction is what
never stages, because the pool is curios by canon ("wacky,
never dinner", low-tier curios preserved) and the voice gate
only admits tier>1 weapons. The sysSay announcement exists
("A viewer sends X a gift: Y. It belongs to them.") — the
named person stands mute. Arena is the same blank harder:
grantWeapon choices are tier1 mundane by design (Steve
2026-10-08, yours to keep), so the arena opener can never
fire in honest play; the do.note announces, the scholar never
reacts.

Verdict on staging: not unreachable decoration, not a dead
condition — a voice-gate/pool mismatch. Fixing staging (tier
floor, weapon-weighted pool) would invent gear rain against
canon. The smallest honest fix is voice-only: widen grant
voice eligibility for broadcast/arena sources to any known
item def (curio, tier1 weapon, tier>1 weapon alike), recipient
speaks with the existing truthful openers; arena tails are
grounded (mundane spear/knife — no hums/warm/alien claims),
broadcast tails reuse the alien-gift registers. Contest/fan/
kill eligibility unchanged (tier>1 weapon only — scope pin).
Default ON following grantvoice precedent; `BROADCASTGRANT=0`
restores the exact old gate (before leg), GRANTVOICE=0 and
GEARVOICE=0 still silence everything. No RNG draws added
(dedicated hash stream), no behavior change.

## Design

- Band 124401–124408 (8 seeds pilot). Freshness: grepped
  `12440[1-8]|12441[0-6]` across all
  `evidence/*/sim-*-prereg.md` — zero hits; no
  forbidden/contaminated band list names it (hidden_files
  checked: convergence-tracker, sim-findings). Confirm rule
  frozen below extends to 124409–124416 only on trigger.
- Paired identical seeds, competent verbatim, 120d
  death-aware win-truncated horizon (§10; grantvoice/
  narrowflip precedent — wins ~d90, losses d68–70, broadcast
  gifts staged d23–86 in grantvoice corpus).
- Legs: before BROADCASTGRANT=0 (exact old gate), after
  BROADCASTGRANT unset (default on). Sole leg variable.
  CORPSEGEAR/GRANTVOICE/GEARVOICE unset both legs (default
  ON), FLEESTAY=0 both legs (default OFF settled this run).
  Substrate both legs (narrowflip pin): TIERSTRIKE=1
  GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0 PARTYSTART=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 VETREENGAGE=1
  PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1; unset REALARMOR,
  COURT_ANSWER, COUNTER_ANSWER, SITVERB, STAYVOICE,
  CHAMPRESTRAINT, HYPOFLOOR, PINQUAD, ALLYSLOT3, DMGPIN,
  FLEEGUARD, FLEEREPAIR3, DOORFLEE2, FIELDCAPDMG,
  RAGEFREE, FREESTRIKE, CHAMPRESTRAINT.
- Instruments: scripts/broadcastgrant-field-driver-b.js
  (grantvoice driver adapted; ledger wrappers incl. arena
  grantWeapon via contestChoose), analyze-broadcastgrant-b.js,
  build-broadcastgrant-b-panels.js, test-broadcastgrant-b.js.
  Balanced panel §15 compare .md attached; telemetry vs
  scale-wall baseline (recorder-refusal expected, reported
  as-is, baseline never re-seeded).

## Frozen bars (metric binding §14 — miss = NO-GO)

Primary metric: widened broadcast/arena recipient lines
(after-leg BA lines − before-leg BA lines, paired identical
ledger), truthful and voice-only.

- A mechanism: staged broadcast+arena ledger grants ≥4 on
  ≥3/8 seeds (pool stages in honest play); widened lines
  delta ≥4 total on ≥3/8 seeds; every staged BA grant in
  the after leg is voiced OR cap-explained (≥2 grant lines
  already that seed-day). Confirm trigger: staged BA grants
  <8 OR delta 1–3 → run 124409–124416 both legs, judge
  pooled 16 with delta ≥8 on ≥6/16 seeds, staged ≥8.
  Staged <4 pooled = INSUFFICIENT-DATA cap, never GO.
- B truthfulness: every BA line joins the ledger multiset
  (seed/day/speaker/item, opener↔source); 0 lines claim
  tier/stats/effect; arena lines carry no alien-property
  words (hum/warm/alien/glow); fixture: unknown def silent,
  contest/fan/kill tier1 + non-weapon still silent (scope),
  BROADCASTGRANT=0 exact old gate, GRANTVOICE=0/GEARVOICE=0
  silence widened lines, cadence cap holds in fixture.
- C voice-only identity: paired deaths/standing/peakWave/
  maxWave/scaleRank/villageLost/gameDays/won/endReason/
  pinDaily/gearLines/takeLines/grantLedger byte-identical;
  sayDiff per seed = grant-line delta per seed exactly.
- D cadence: grant lines ≤2 per seed-day, both legs.
- E panel: balanced-panel communityLost delta = 0 exactly.
- F sense-read: broadcast lines read as a named person
  reacting to a televised gift; arena lines as the scholar
  taking up a mundane weapon before a fight; no system
  narration, no effect claims, registers coherent.

Wall numbers both legs (national/table/wins, wave4/5,
median survival, lost, max standing) reported regardless.
Convergence state reported. Out-of-scope findings appended
to sim-findings.md; steve-call where a design ruling is
needed (e.g. whether arena weapons should ever be alien).
