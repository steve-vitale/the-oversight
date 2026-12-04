# sim-gearaccess-b — PREREG (frozen before any judged sim)

**Arm:** sim-gearaccess-b · **Loop B run:**
fleshout-loop-b-20261204T2130Z, axis winnability-chain ·
**Branch/worktree:** `sim-gearaccess-b`
(`~/workspace/worktrees/sim-realarmor2-b`, tree reuse
coordinator-approved; heartbeat succeeded once at start) ·
**Type:** Stage-1 CENSUS (16 fresh seeds) of the alien/tier>1 gear
funnel, then — only if the census finds a blank with supply — a
Stage-2 paired 16-seed pilot of ONE env-gated lever (`GEARACCESS=1`)
fixing the found break. Next blank #1 from the 2030Z tracker review /
sim-tierrejudge-b §5/§7/§8: TIERSTRIKE is default ON and geared
parties kill (7/7 kills one seed, 112915), but any-tier>1 fought rows
came from only 5 seeds before / 7 after of 16 — "ordinary villages
gain nothing until alien gear reaches them." This arm asks why it
doesn't reach them. REALARMOR (NO-GO, sim-realarmor2-b) stays unset.
**Base at freeze:** `456119acb`. This prereg is committed first,
before instruments or any judged sim.

Canon: docs/CANON.md read first; docs/MONSTER-WAVES.md covers waves
(no loot section); loot law is Steve 2026-10-05/06 as recorded in
code (`rollAlienLoot`/`alienLootGrant` comments, game.js): monsters
drop alien loot rarely, tier scaled to strength; monster tiers and
loot tiers 1–4 are separate; tier 4 earned through hardest
challenges at low rates, never a quota. **No loot faucet is proposed
or implemented in this arm** — supply rates are read, not raised.

## §0. Code root-cause read (before sims; verify, don't trust)

The chain drop → take → hold → equip → launch → strike, in code:

- **Drop/grant destinations.** `alienLootGrant(itemId, toCorpse)`
  (game.js) puts the entry on `toCorpse.items` if given an object
  with `.items`, else in `state.scholar.inventory`. Callers:
  scholar kill loot → monster corpse (tbKillRewards, loot-as-action);
  contest prize `_cxItemPrize` (contests.js) → winner: villager
  winner's `person.items` (duck-typed through the corpse parameter),
  player winner → scholar; villager show gift → `person.items`;
  trader alien ware (betrayal.js) → scholar. `villagerKillLoot`
  (game.js) bypasses the grant: drop id string pushed straight into
  the killer's `person.items`. `apGrantItem` (alienPlayers.js: care
  packages, club boons, player show prize) → scholar inventory
  always. Capstone gift → scholar inventory or villager `person.items`.
- **Pools (weapon share).** `rollAlienLoot` pool = alien-origin +
  route membership (reward-economy.json extraItems=prize,
  killItems=kill) at exact lootTier. Tier>1 *weapons* (def.weapon
  and tier||lootTier >1 — 11 ids: hardlight_knife, phase_sling,
  phase_blade, starfall_bow, harvest_scythe, trailblazer_machete,
  starfall_lance, searcaster, apex_bow, worldbreaker_maul,
  godslayer_spear) are a minority of every pool: prize t2 2/6,
  t3 3/19, t4 5/15; kill t2 2/12, t3 3/23, t4 2/15. Kill chance
  0.08–0.15 by monster; contest prize chance 0.6–0.95 at
  tier min(3, wave) (t4 only extreme+apex 25%).
- **Take.** Corpse loot is scholar-only (`corpseTakeItem`/
  `lootCorpse`, corpses.js; competent policy `lootCorpses` strips
  corpses to the scholar). Villager kill loot needs no take (killer's
  pack directly).
- **Hold/equip (villagers).** `villagerGearDay` (villager-build.js,
  daily): every at-home non-scholar villager auto-equips best of own
  items, fetches own-stash upgrades, spare weapons/armor move to
  whoever gains most, armory (deposited weapons) goes biggest-gain
  first. `equipScore` weapon = bonus×10; every tier>1 weapon's bonus
  (35–120) beats every ordinary weapon (≤35), so a held tier>1
  weapon equips when autoEquip runs. `villagerGearUp` re-equips at
  departure/fight. **The scholar is excluded from villagerGearDay**
  (`rid === this.villagerId` skipped) and scholar spares never enter
  the spares pool; the only scholar→village weapon path is manual
  deposit (`donateWeapon`, storage.js — deposit is consent), which
  the competent policy never calls. Scholar equips best own weapon
  (policy gearUp); a second tier>1 weapon sits spare in the scholar
  pack, invisible to expedition parties (field fights are villager
  parties; the scholar does not lead them).
- **Launch/strike.** TIERSTRIKE reads equipped melee/ranged
  tier||lootTier (fieldFights.js); a tier>1 weapon in pack/stash/
  scholar-pack/armory strikes at ×1.

Candidate blanks (census decides): **B-SCHOLAR-SPARE** (tier>1
weapons accumulate spare with the scholar, never shared);
**B-UNEQUIPPED** (villager holds tier>1 but fights tier-1 — stash/
away/slot competition); **B-HOLDER-IDLE** (equipped holders never
launch/join while others do); **B-CORPSE-LEFT** (tier>1 left on
corpses); **B-SUPPLY** (grants genuinely rare everywhere — by
design, DIAG verdict, no lever invented).

## §1. Design (frozen)

- **Band:** 112961–112976 (16 seeds × 150d death-aware —
  reachability, waves 4–5, MEASUREMENT §10; same horizon as
  tierrejudge/realarmor2). **Freshness verified 2026-12-04 by this
  worker:** `git grep -w -E '11296[1-9]|11297[0-6]'` over tracked
  `evidence/**/*.md`, `scripts/*.js`, `docs/*.md` — no hits. No shift.
- **Policy:** competent verbatim (`scripts/policies/competent.js`).
- **Substrate env (BOTH stages/legs):** `VETREENGAGE=1 PARTYSIZE4=1
  FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1
  PARTYSTART=1 TIERSTRIKE=1`. `REALARMOR` unset (NO-GO arm closed).
  Guards/carriers unset as prior arms (driver loud-stops).
- **Stage 1 census leg:** `MODE=before`, `GEARACCESS` unset.
  Instruments copy-not-edit from `scripts/realarmor2-field-driver-b.js`
  → `scripts/gearaccess-field-driver-b.js` (+ analyzer, panel
  builder, proof; gearaccess naming). Added recorders are pure
  reads (no RNG, no game-state writes): wraps on `alienLootGrant`,
  `villagerKillLoot`, `apGrantItem`, `maybeGrantCapstoneItem`,
  `corpseTakeItem` (tier>1/alien items only), a daily holder
  snapshot (scholar inventory+equipped, roster person
  items+stashed+equipped, armory weapons, corpse items — tier>1
  weapons + alien/tier>1 items), and end-of-run holder census.
  Existing v4encounters/w4dmgFights/allStarts recorders unchanged.
- **Stage 2 pilot leg (only if §2 blank found):** `MODE=after`,
  same 16 seeds/order/substrate + `GEARACCESS=1`, one process.
  16 not 8: the pool is gear-conditional/one-village-deep
  (2026-12-04 finding). Lever shape follows the found blank (§3),
  ONE small env-gated change, perception-gated (only people/items
  actually present; no roster magic, no new system, no loot-rate
  change). GO = lever lands env-gated OFF by default (default flip
  is a later confirm/Steve call, not this arm). NO-GO/INSUFFICIENT =
  document; lever stays off or is removed if it never fires; no
  re-scoring (§14).

## §2. Census verdict bars (frozen)

Definitions: **tier>1 weapon** = def.weapon && (def.tier ||
def.lootTier || 1) > 1. **Grant** = a recorded acquisition event
(alienLootGrant / villagerKillLoot / apGrantItem / capstone) of a
tier>1 weapon, by source (kill-corpse, villager-kill, contest,
broadcast/show, trade, care/club, capstone, other) and destination
(corpse, scholar, named villager). **Any-tier fought row** =
expedition-origin wave-4+ row, rounds ≥1, any gearTier multiplier
>1 (lead/ally/ally2/ally3); **any-tier seeds** = distinct seeds
with ≥1 such row. **Tier strikes** = `(tier x` lines in fought
rich-row logs.

- **Supply floor:** ≥8 tier>1 weapon grants across the band AND on
  ≥5 seeds. Below floor with no blank below → **DIAG: supply-rare
  by design**, funnel numbers reported, no lever.
- **B-SCHOLAR-SPARE:** on ≥3 seeds, daily snapshots show the scholar
  holding a tier>1 weapon NOT in scholar equipped slots (spare in
  pack) for ≥7 snapshot-days, while that seed's any-tier fought
  rows = 0 or the spare never reaches a villager/armory by run end.
- **B-UNEQUIPPED:** ≥3 fought rows (≥2 seeds) where a fighter holds
  a tier>1 weapon in items/stashed at fight entry but equipped tier
  = 1 for that fighter; or ≥3 seeds ending with a living villager
  holding tier>1 unequipped in stash.
- **B-HOLDER-IDLE:** ≥3 seeds where a living villager is equipped
  tier>1 for ≥14 snapshot-days, never appears as lead/ally in any
  expedition fight (any wave), while the seed launches ≥3
  expedition fights without them.
- **B-CORPSE-LEFT:** ≥3 tier>1 weapons granted to corpses and never
  taken (still on a corpse at run end or corpse buried/rotted with
  it), across ≥2 seeds.
- Blank found = supply floor met AND ≥1 B-* bar met. If multiple,
  lever targets the blank with the largest count of stranded
  tier>1 weapons (tie → order above). If supply floor met but no
  B-* bar met → DIAG: gear reaches fighters when granted; the
  concentration is supply/trajectory, documented, no lever.

## §3. Lever shapes by blank (frozen menu; exactly one built)

- B-SCHOLAR-SPARE → scholar deposits spare tier>1 weapons (not
  equipped; keeps equipped best) to the communal armory during the
  daily gear pass when at haven — existing deposit-is-consent verb;
  villagerGearDay armory distribution then moves it biggest-gain
  first. Narrated (no silent actions).
- B-UNEQUIPPED → departure gear-up fetches own stashed tier>1
  weapon / re-equips best held weapon before launch.
- B-HOLDER-IDLE → launch party preference for an equipped tier>1
  holder actually present/perceived (companion scoring nudge only).
- B-CORPSE-LEFT → a present villager/scholar takes tier>1 corpse
  loot after the fight (loot-as-action preserved: deliberate take,
  narrated).

## §4. Pilot bars (frozen BEFORE census sims; judged only if Stage 2 runs)

- **PRIMARY:** any-tier seeds after ≥ before + 3 (spread, not one
  village) AND wave-4+ expedition kills after ≥ before.
- **G-DEATHS:** villager+person pooled deaths/100d delta ≤ +2.0.
- **G-LEAD:** lead deaths (vDie, fought expedition wave-4+) after
  ≤ before + 1.
- **G-COMMUNITY:** balanced panel (§15, gearaccess panel builder +
  `balance-panel.js compare`, compare .md attached) communityLost
  observed 16/16 pairs, status ≠ regression_signal (and ≠
  not_observed). No panel → PENDING-PANEL, never GO.
- **W0 validity:** 0 instrument errors both legs; tierstrike on all
  fought rows + files; partystart on all files; allyFromStart all
  fought rows; corpus flags match leg (GEARACCESS unset before,
  =1 after); gear recorders present both legs.
- **INSUFFICIENT:** lever fires <3 times across after leg (no
  mechanism contact) → INSUFFICIENT-DATA, not NO-GO.
- Verdict GO only if PRIMARY + all guardrails + W0 pass. Kill
  taxonomy (§14a) + metric review (§14) mandatory either way.

## §5. Reporting (frozen)

Every stage: funnel (grants by source/destination, taken/left,
holder named, equipped-in-fight vs pack), any-tier rows+seeds, tier
strikes, kills by seed (spread), wall numbers (national/table/wins,
wave-4/5 reach, median survival), deaths by cause (villager+person),
village assessment (who thrived/died why; sense-testing: do
villagers act like people around gear — want/share/refuse/boast —
or is it robotic/canned), telemetry vs scale-wall baseline
(reported as-is, baseline never rolled), convergence line.
Proof: `scripts/test-gearaccess-b.js` (census instrument selftest +
lever staged proof with encounter gear: geared scholar WITH party,
never fresh solo) green before judged sims; analyzer `--selftest`
green. Determinism spot-check: prefix re-run byte-identical modulo
anchor fields. Evidence: this prereg + `sim-gearaccess-b.md` +
`gearaccess-b-*` corpora/analyses/panel under evidence/2026-12-04/.
No push/bump/live-verify/merge by worker — coordinator merges
--ff-only, "merged locally, pending ship".
