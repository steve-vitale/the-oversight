# sim-cabinet-b — prereg (cabinet-pool scale; opt-in CABINETPOOL)

Run fleshout-loop-b-20261219T0430Z, axis winnability-chain,
blank 1 from 0330Z. Predecessor sim-meddepart-b: MEDSUPPLY+
MEDDEPART conversion GO (searches 3/3, 100% fates) but doses
0 — every searched ruin cabinet-empty. Committed BEFORE any
sim of this arm. Canon read: docs/CANON.md, docs/DISEASES.md,
docs/MEASUREMENT.md §§9-12,14-15, sim-meddepart-b evidence+
prereg. Disease taxonomy unchanged; no cure mapping invented
('bad belly'/'food poisoning (raw)' still unmapped).

## Audit (code, before prereg — how cabinets are generated)

1. HOME BOARD (game.js genMap, ~11486): exactly ONE ruin per
   seed, guaranteed, Manhattan d<=ruinMaxDist of Haven (4,4),
   on forest_floor. Loot: 3-5 common items (scaled by landing
   lootMult), then ONE cabinet roll: R()<0.08 adds ONE rare
   bottle, uniform from regionScavenge() rare pool. Default
   region rare pool = med_antibiotics + med_antiparasitic,
   3 doses each (regions.json[0]; other regions swap kinds,
   doses 3-6). So per village: P(any medicine)=8%,
   E[bottles]=0.08, E[doses]=0.24. The roll is per-TILE,
   not per-building — a whole ruin node gets one 8% throw.
2. BEYOND BOARD (game.js beyondTile, ~12193): deterministic
   per (worldSeed,x,y). Non-district tiles 10% 'building';
   city districts (Chebyshev>12, ~12% of 8x8 cells) 70%
   building / 15% cache. Building loot: 3-5 common + same
   single 8% rare roll. Cache: 1-2 common, NO rare roll
   (stash, not a house — by design, untouched here).
   Villagers cannot use this pool today: npc node movement
   clamps 0..8, medSupplyNotice only fires where a villager
   stands, candidate range is npcMaxDist from Haven. Beyond
   cabinets are scholar-only supply. (Documented blank,
   not this arm: villager beyond-board reach.)
3. SEARCH (villager-objectives.js medSupplySearchAt): takes
   ALL medicine entries in tile loot, leaves cans/gear;
   deposit to pharmacy on return; medic-duty channel 2
   consumes cure-kind doses (antibiotics/antiparasitic/
   antimalarial). Scholar ruin search (game.js ~28421) takes
   loot one item per action from the same finite pool — the
   scholar can strip a cabinet before any villager errand.
4. Canon shape: medicine "rare and SPECIFIC", "a medicine
   cabinet survives here and there" (game.js SCAVENGED
   comment, disease rework Steve 2026-10-09); DISEASES.md
   cure tiers put specific ruin medicine above occupation
   medicine. The 8% is per dwelling in spirit — a cabinet
   surviving in a given house — but code applies it once
   per ruin TILE, and the tile's own voices speak of houses
   plural ("The houses fed someone", "Searched every
   cupboard"). Structural mismatch, not a rate error:
   one throw for a cluster of dwellings.

## Lever (ONE, opt-in, no flip in-arm)

CABINETPOOL=1 (independent worldgen flag; MEDSUPPLY/
MEDDEPART remain opt-in required context for the field
legs, not code prerequisites — cabinets exist whoever
searches). Absent/=0 = exact current behavior, proof-pinned.

Per-building cabinet rolls: a ruin/building tile is a
cluster of 8 dwellings. The existing roll is dwelling #1,
byte-identical (same R() draw, same position in genMap /
beyondTile streams). CABINETPOOL adds 7 further rolls at
the SAME 8% per dwelling, each hit appending one rare
bottle (uniform rare pool) to tile loot. Extra rolls draw
from an INDEPENDENT deterministic stream hashed from
(worldSeed, x, y, salt) — genMap's R stream and beyondTile's
per-tile R stream are untouched, so flag ON vs OFF maps are
identical tile-for-tile except appended medicine loot, and
the paired-seed comparison is exact (no worldgen RNG shift;
trajectories diverge only through found/used medicine and
its voices). Cache tiles excluded (no rare by design).
No rate change, no dose change, no new kinds, no
gate/price/readyDemand change, no perception change:
villagers still act only on personally known sites.

Pool math (analytic, §14b): per ruin P(any)=1-0.92^8=48.7%
(was 8%), E[bottles]=0.64, E[doses]=1.92 at 3-dose bottles
(was 0.24). Across 8 seeds: E[bottles]=5.12 (control 0.64).
At meddepart's 3 searches: E[doses found]=5.76. Medicine
stays specific and finite — a searched ruin is done; most
villages still find at most one bottle, ~half find none.

Why not the alternatives: raising the single-roll rate
(8%->~49%) gives same P(any) but caps every hit at one
bottle and rewrites the canon per-dwelling number instead
of fixing the per-tile structural error; extra ruin tiles
change map/perception/search behaviour (bigger build,
trajectory perturbation, placement fairness) for the same
pool. Per-building rolls are the smallest honest lever.

## Substrate + method (frozen)

Paired shaped fragile 8, SAME seeds as meddepart (declared
reuse; pairing exact per above — shaped != organic, no
organic claim): 253107, 253109, 253124, 253172, 253175,
253187, 253192, 253193; FRAGILEFLOOR=3 + HEALHANDS=1 +
MEDSUPPLY=1 + MEDDEPART=1 BOTH legs, competent, 150d
death-aware horizon (same as meddepart: villages resolve
~26-95d, cap 150). Control CABINETPOOL absent vs treatment
CABINETPOOL=1, fresh both legs on current master. Driver
cloned from meddepart-field-driver-b under own names
(cabinet-b), declared changes: env/labels, CABINETPOOL
allowlist + leg gates, home-ruin cabinet census snapshot
at setup (bottles/doses/kinds in ruin loot — instrument
read, never villager knowledge). Pilot = paired 8.
Extension: none in-arm — the shaped band is exactly these
8; a confirm needs a fresh fragile band selected for it
(next arm), not unshaped seeds mixed in. §14 binds.

## Frozen bars (§14 binding, no re-score, no flip in-arm)

1. PRIMARY pool+deposit (both halves):
   a. CENSUS: treatment home-ruin bottles pooled >=4 across
      8 seeds AND strictly greater than control pooled
      (pool actually scaled on this substrate; E 5.12 vs
      0.64).
   b. DEPOSIT: treatment doses deposited >=3 pooled on
      >=1 seed (at least one bottle searched, carried home,
      deposited — downstream moves, not just worldgen) AND
      treatment searches >=2 pooled (conversion substrate
      still fires; meddepart got 3).
   Doses found/deposited per searched ruin and medicine
   cures reported alongside; cures NOT primary (kind-match
   against the sick mix is a second lottery this arm does
   not control).
2. GUARDRAILS (treatment vs control): sickness deaths
   <= C+2; people deaths <= C+3; searcher deaths == 0
   (any = FAIL, loud); wins/national/table-sat each
   >= C-1; lost <= C+1. Wave4/5 unlock+faced, full seat,
   median survival reported both legs.
3. HONESTY clean: every depart/search knownDay <= day;
   deposit doses == found taken; no site searched twice;
   doses found per seed <= census doses that seed (no
   medicine from nowhere; scholar stripping only lowers
   found); deferral voices truthful (meddepart audit kept).
4. VALIDITY: 8/8 both legs, labels exact (both legs
   MEDSUPPLY=1 MEDDEPART=1; control CABINETPOOL absent,
   treatment =1), competent, 0 instrument errors; proof
   green incl. absent/=0 identity + flag-ON counted doses;
   analyzer selftest green.

GO = primary + guardrails + honesty + validity all pass.
Classification frozen: census pass + deposit fail =
NO-GO SUBSTRATE-MISSING (downstream search/deposit on this
band — pool scaled, errand did not convert it; not concept
dead). Census fail = NO-GO PRIMARY (pool lever too thin on
this band; metric review must say whether 8 dwellings is
the wrong scale before any re-run). Guardrail breach =
NO-GO GUARDRAIL regardless. Panel §15 treatment vs control
attached (instrument, not judge; intervention flags
MEDSUPPLY,MEDDEPART,CABINETPOOL declared). Telemetry vs
scale-wall baseline attempted; refusal quoted verbatim if
refused, baseline not rolled. Convergence: converging
(shaped only) if GO, else parked/killed-at-pilot per §14a.
