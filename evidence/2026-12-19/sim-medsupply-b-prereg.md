# sim-medsupply-b — prereg (medicine supply; opt-in MEDSUPPLY)

Run fleshout-loop-b-20261219T0230Z, axis winnability-chain,
blank 2 from sim-medbehind-b (SUBSTRATE-MISSING: zero medicine
doses in stash/pack/pantry across 8 shaped fragile seeds, 293
sick person-days, 268 medicine-addressable; duty cures 77
ability / 0 medicine). Committed BEFORE any sim of this arm.
Canon read: docs/CANON.md, docs/DISEASES.md (incl. 2026-11-11
regional ruin medicines), sim-medbehind-b evidence+prereg,
docs/MEASUREMENT.md §§9-12,14-15. Steve ruling 2026-11-08:
roster medics CAN cure by healing ability OR proper medicine
found. Administration gaps (ease kinds, pack invisible,
non-duty tender) are NOT built here — supply first.

## Audit (code, before prereg — how supply works today)

- Medicine sources: ONLY ruin/building loot. Home board has
  exactly one guaranteed ruin (Manhattan d<=ruinMaxDist, mostly
  3, of Haven 4,4) with 3-5 common loot ids and an 8% chance
  of ONE rare medicine item appended last (game.js map gen).
  Beyond-board buildings (10% of beyond tiles, unreachable by
  villager node movement, which clamps to 0..8) likewise 8%.
  Regional rare kinds: antibiotics/antiparasitic (3 doses
  each) in na_eastern_woodlands (the substrate region);
  antimalarial/ors/cold_remedy/bandage only in other regions.
- Who searches: ONLY the scholar (doAction forage on a
  ruin/building/cache tile shifts ONE loot id FIFO — medicine,
  appended last, comes out last). No villager code path
  touches ruin loot: villager FORAGE targets a random
  direction/distance, returns abstract kcal; EXPLORE/expedition
  finds are abstract kcal/news; know.places are flavor strings
  with no coordinates. There is NO known-ruin perception store
  for villagers today (mapmem remembers corpses only;
  monsterSightings remembers fought tiles only).
- Deposit: scholar-only donateMedicine -> stash pharmacy
  (deposit-is-consent; entry keeps medType/doses). Duty
  channel 2 (medicDutyCureAttempt) reads ONLY stash pharmacy
  cure kinds (antibiotics/antiparasitic/antimalarial),
  consumes 1 dose, voiced. Competent scholar never brought a
  dose home in medbehind (0 doses anywhere, 8 seeds).
- Pool sizing (§14b): one ruin/seed, 8% cabinet => expected
  0.64 cabinets across the 8-seed pilot; P(>=1 cabinet) ~49%.
  A doses bar above one bottle (3 doses) would be a
  foregone-conclusion kill. Bars below are pool-sized and the
  no-cabinet outcome has a frozen classification (below), not
  a re-score.
- Disease taxonomy (blank 3, audit only): villagerDiseaseId
  maps only wound fever/gut rot/tick fever/radiation
  sickness. 'bad belly' and 'food poisoning (raw)' are
  meal-vector sick records (game.js village meal sickness);
  DISEASES.md canon does NOT name them or assign a cure
  mapping (mundane pool lists gutrot via raw food/risky water
  and Fever via bad food/water, but no explicit mapping for
  these two record names). No mapping built this arm;
  documented finding only.

## Lever (ONE, opt-in, no flip in-arm)

MEDSUPPLY=1 in src/js/villager-objectives.js (+ one dispatch
string in game.js return-purpose list, inert when the purpose
never occurs). Absent/=0: exact old behavior — no perception
writes, no candidate, no RNG, no stats, no voice (proof-pinned
identity). Perception is built, not assumed:

1. Notice: a villager standing on a ruin/building tile (walker
   step, the mapmemNoticeNode moment) records that site in
   their own memory v.medSupplyKnown[vid] = [{x,y,day}]
   (flag-on only). No roster/fog/global read ever routes a
   searcher: candidate reads only the searcher's own memory.
2. Candidate (dawn scorer, objPick lottery): MEDSUPPLY when
   ALL hold, as perceived at Haven: (a) a sick villager other
   than the searcher is in the hall (v.sick, at Haven);
   (b) pharmacy cure-kind doses (antibiotics/antiparasitic/
   antimalarial in stash medicine, read as-is, no stashState
   creation) == 0 — ease-only stock does not block, duty
   cannot use it; (c) searcher not sick, not medic-duty
   holder (duty stays), range maxD >= site distance, site in
   searcher's own known list and not in the hall searched
   report (v.medSupplySearched, written only by a returner
   reporting back); (d) no other MEDSUPPLY trip already
   ready/out (hall talk — departure is voiced at Haven).
   Weight by character: heal goal or medic-eligible 4.5,
   feed/protect goal 3.5, else 2.5. Danger/heal/companion
   departure gates unchanged (companion ask applies; solo
   only for 'alone' goal, as other errands).
3. Search (arrival step at the site): take medicine entries
   (scavengeItem medType) out of tile.loot — searching the
   cupboards for medicine specifically; cans/gear left.
   Record event row (day, searcher, site, loot medicine
   doses present before search, taken kinds/doses). Mark
   objective returning with carried medicine. Empty site:
   honest empty-handed return, site enters hall searched
   report on return so nobody re-searches a known-empty
   ruin. Loot only ever decreases, so searched-empty is
   permanent truth for medicine.
4. Deposit (return effect): carried medicine pushed to stash
   pharmacy as {itemId,name,medType,doses,units:1,kg} +
   stashLog('give', name, 1, searcher) — deposit-is-consent,
   the searcher chose the errand and the deposit. Voiced
   truthfully (found+deposited vs searched+empty). Existing
   duty channel then administers; no administration change.
5. Stats only when flag on: v.medSupplyStats {notices,
   picks, departs, searches, emptySearches, bottlesFound,
   dosesFound, deposits, dosesDeposited, byKind, events[]}.
   Acquisition events recorded directly, not snapshots.

Voice: departure names sick hall + empty pharmacy + known
ruin; return names what was found/deposited or honestly
empty. No skill claims. [needs-eyes] on commit (new voice).

## Substrate + method (frozen)

Paired shaped fragile 8 (sickconfirm seeds 253107, 253109,
253124, 253172, 253175, 253187, 253192, 253193;
FRAGILEFLOOR=3 + HEALHANDS=1 both legs, competent, 150d
death-aware). Declared shaped reuse of medbehind substrate,
NOT a fresh band, no organic claim. Control MEDSUPPLY absent
vs treatment MEDSUPPLY=1, fresh both legs on current master.
Driver cloned from medbehind-field-driver-b (medLines 'ors'
substring fixed with word boundaries; medSupplyStats/events
recorded; medDaily census kept both legs). Pilot = paired 8.
Extension: none in-arm; GO earns a fresh-screen confirm next
run (band-freshness grep then). §14 binds: miss = NO-GO.

## Frozen bars (§14 binding, no re-score)

1. Primary supply: (a) completed search trips (searches)
   >= 3 pooled on >= 2/8 seeds; AND (b) doses deposited to
   pharmacy >= 3 pooled (one cabinet bottle); AND
   (c) conditional administration: medicine administrations
   (duty cures via medicine, treatment) >= 1, OR no eligible
   window existed after deposit (no duty holder + matching
   cure-kind sick patient on any day from deposit to end,
   judged from medDaily + deposit day in events — frozen
   conditional, not a re-score).
2. Honesty/perception audit: every search event's searcher
   had the site in own known list before departure (events
   carry knownDay <= depart day), deposit doses == found
   doses, empty searches deposited nothing, no site searched
   twice village-wide. Any violation = NO-GO validity.
3. Guardrails (treatment vs control): national >= C-1; table
   sat >= C-1; wins >= C-1; lost <= C+1; median survival
   >= C-7d; people deaths <= max(C*1.10, C+6); sickness
   deaths <= C+2; subsistence <= C+3; searcher deaths on
   MEDSUPPLY trips <= 1 (recorded; >1 = death mill, NO-GO).
   Wave4/wave5 unlock, wave5 faced, full seat reported.
4. Validity: 8/8 both legs, labels exact, competent, 0
   instrument errors; proof green incl. off-identity;
   analyzer selftest green; sense-read verbatim lines
   truthful, no spam (<=1 trip village-wide at a time, site
   searched once).

GO = all pass. NO-GO classification frozen: trips bar met but
doses = 0 with every searched site's loot holding zero
medicine => NO-GO SUBSTRATE-MISSING (cabinet pool), mechanism
proof-pinned, next blank = cabinet rarity / beyond-board
buildings / trade — not CONCEPT-DEAD. Trips bar missed =>
NO-GO mechanism/contact (perception or candidate never
fires), classify from funnel. Guardrail breach => NO-GO
guardrail regardless of supply.

Panel §15 treatment vs control attached (instrument, not
judge; intervention flag MEDSUPPLY declared). Telemetry vs
scale-wall baseline attempted; refusal quoted verbatim if
refused, baseline not rolled. Convergence: parked unless GO
(then converging, shaped only).
