# sim-corpsegear-b — prereg (corpse-gear taking behavior)

Arm sim-corpsegear-b, Loop B run fleshout-loop-b-20261205T1130Z, axis
winnability-chain, 0930Z next blank #2. Base master `6f8196c66`.
Written and committed BEFORE any fixture or corpus run
(MEASUREMENT §§9–12, 14–15).

## Blank

Gearvoice (evidence/2026-12-05/sim-gearvoice-b.md, GO, default ON):
villagers NOTICE tier>1 weapons on haven corpses (89 corpse lines /
8 seeds) but corpse tier>1 taking is still 0; equipped tier>1
holders peak 1–3/seed vs haven-corpse tier>1 pool 2–8/seed.
Gearaccess census (evidence/2026-12-04/sim-gearaccess-b.md, pruned
from this tree; read via gearvoice prereg quoting commit 2bf5bce29):
123 tier>1 grants, corpse destination never taken. A person who
sees a better weapon lying with a dead comrade, and knows what it
is, takes it — with feeling, not silently. Steve: villagers act
like people; no silent actions; perception- and knowledge-gated.

Canon: docs/CANON.md ("No silent actions"; "If you don't know, it
doesn't show"; monster tiers ≠ loot tiers — lines name the weapon,
never a tier number). No canon doc covers corpse-gear taking —
stated plainly; this arm extends the landed gearvoice shapes and
invents no canon.

## Code census (before prereg, this worker)

`villagerGearDay()` (src/js/villager-build.js, daily) is the home
gear pass: people = living non-scholar roster, not away (at home,
perceiving). Steps: GEARACCESS scholar deposit, own stash, spare
gifts, armory weapons (biggest gain, one/villager/day, replaced
weapon returns to pile), armory armor, then GEARVOICE notices
(step 4) scanning unburied person corpses AT the haven node
(village px/py) for tier>1 weapons — notice only, never a take.
Wild corpses are not perceivable from home and stay unscanned.
`_gearVoice` kinds take/gift/deposit/spare/corpse, cadence events
≤2/day, notices ≤1/day and ≤1/7d per kind, dedicated RNG stream,
default ON, GEARVOICE=0 opt-out.

## Build (frozen shape)

New step 3c in `villagerGearDay()`, after armory weapons+armor,
before GEARVOICE notices (so a taken weapon is acted on, not
noticed that day). Env-gated `CORPSEGEAR=1`, default OFF: when off
the step returns on the env read alone — zero state reads/writes,
zero RNG, off leg byte-identical (proof-pinned). No default flip
in this arm regardless of result; flip is a coordinator/Steve call.
[needs-eyes] on the build commit.

- Perception/knowledge gate, exactly the corpse-notice gate:
  takers are the gear pass's `people` (living, non-scholar, at
  home, not away); corpses are unburied person corpses at the
  haven node only; weapon named/known only from its item def;
  unknown def, tier≤1, sentimental class, or bonded/keepsake
  corpse item = never taken (the dead's personal piece stays).
- Eligibility: villager's equipped weapon in the corpse weapon's
  slot is strictly worse in tier (empty slot = tier 0) AND
  `_gearValue` gain > 0 (so autoEquip actually equips it — no
  spoken carry that didn't happen). Among eligible
  (villager, corpse, item) triples pick biggest
  gain × villagerGearFit (armory pattern). At most ONE corpse
  take per day village-wide — somebody finally does it while the
  village watches; the pool drains over days, not in one silent
  sweep. One item instance removed from that corpse's items.
- Old weapon: the replaced equipped weapon goes to the armory
  pile (step-3 pattern: lesser steel stays communal, next hands
  get it), unless bonded/keepsake — then it stays in the taker's
  items. Why not leave it with the corpse: swapping steel onto a
  body is ghoulish bookkeeping nobody would do, and the armory
  is where replaced weapons already go.
- Voice: new `_gearVoice('corpse-take', …)` kind, taker speaks,
  dead and weapon named, grief/respect register, 3 shapes,
  dedicated RNG stream. Cadence: the 1/day take cap IS the
  cadence; corpse-take lines are exempt from the ≤2/day event
  cap (a take must never be silent because two armory lines
  fired first) but increment the event counter. GEARVOICE=0
  still silences the line (opt-out chosen) while the take
  happens — fixture-pinned, corpus runs voice default ON.
- Telemetry: `tele('villager_gear', {via:'corpse', …})`.

## Corpus design (frozen)

- Fresh bands: pilot 121601–121608, confirm 121609–121616
  (8+8 seeds × 150d death-aware reachability horizon §10 —
  gearvoice precedent; corpse pool/holders/wave-4 kills are
  mid-late phenomena, median survival was 146d there).
  Freshness: grepped 2026-12-05 by this worker — each literal
  121601…121616 and prefix 1216: 0 hits over
  `evidence/*/sim-*-prereg.md`, convergence tracker, and
  sim-findings; no `*1216*` perseed dirs under evidence/;
  gearvoice 121501–121508 not reused. Named = used.
- Paired legs, identical seeds, competent verbatim, current
  defaults: SITVERB and COURT_ANSWER default ON (unset both
  legs — wall numbers national/table/wins may be nonzero, record
  honestly), GEARVOICE default ON (unset both legs). Substrate
  pinned both legs as gearvoice (the deposit→armory→holder flow
  the census measured): `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1
  FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 PARTYSTART=1
  TIERSTRIKE=1 GEARACCESS=1 HOLDERLAUNCH=1`. Sole leg variable:
  before CORPSEGEAR unset (off), after CORPSEGEAR=1. Driver
  refuses leg/flag mismatch loudly.
- Instruments cloned from gearvoice: driver
  `scripts/corpsegear-field-driver-b.js` (say capture incl.
  corpse-take marker, tele capture for via=corpse takes, daily
  gear snapshot pure reads: armoryTier/holders/corpseTier,
  deaths with kind/player), analyzer
  `scripts/analyze-corpsegear-b.js` (+ `--selftest`), panel
  builder clone. Proof `scripts/test-corpsegear-b.js` staged
  encounter-realistic fixture (geared party at home, haven
  corpse with tier>1 weapon; average encounter gear per
  local-proof-of-effect: hatchet+hide villagers, geared scholar,
  party present — the gearvoice staging) + off-leg
  byte-identity + silence legs.
- Metrics (analyzer, both legs): corpse takes (tele via=corpse;
  lines cross-check), holder-days (Σ daily holders) and
  maxHolders, corpseTier-days (Σ daily stranded pool) and
  maxCorpseTier, w4+ kills (monster deaths whose monsters.json
  wave ≥4) total + seeds, lead deaths (deaths player=true),
  villages lost, villager+person deaths (kind villager|person —
  NOT all-deaths, which counts monster deaths) and rate per
  100 game-days pooled, wall numbers (national/table/wins,
  wave4/5 unlocks, median survival, villages lost).
- Pricing: bars are ABSOLUTE totals/deltas over the band, not
  per-conversion rates — the corpse pool varies by seed, so a
  rate would reward tiny pools. Per-take holder-days reported
  descriptively only.
- Balanced panel (§15) built from per-seed JSONs, compare .md
  attached; panel is instrument, bars are judge. Panel
  communityLost is a guardrail below. Telemetry check vs
  scale-wall baseline run and reported (recorder-refusal
  expected, never re-seeded).

## Frozen bars

Pilot (121601–121608) GO-to-confirm requires ALL of P1–P5.
Any miss = killed-at-pilot, confirm unrun, classified §14a.

- **P1 mechanism fires:** after-leg corpse takes ≥8 total AND
  on ≥4/8 seeds; before-leg takes = 0 (tele and lines);
  take lines = takes (every take voiced, GEARVOICE on);
  ≤1 take per seed-day. INSUFFICIENT-DATA (frozen): if
  before-leg maxCorpseTier ≥1 on <4/8 seeds (pool never
  staged), verdict caps at INSUFFICIENT-DATA — band NOT
  extended; fixture verdict separate. Pool staged + takes
  below bar = NO-GO, not insufficient.
- **P2 holders up, stranded pool down:** holder-days delta
  (after−before) ≥ +20 AND corpseTier-days delta < 0.
- **P3 w4+ kills not hurt, spread:** w4+ kill total delta ≥ 0
  AND after-leg w4+ kills on ≥2 seeds.
- **P4 guardrails:** lead deaths delta ≤ +1; villages lost
  delta ≤ +1; villager+person deaths/100d pooled rate delta
  ≤ +10% relative; panel communityLost delta ≤ +0.125.
- **P5 sense-read:** verbatim take lines judged as people
  taking a dead comrade's weapon with feeling — grief/respect,
  dead named, no tier numbers/stats; robotic repetition named.
  Judgment bar: failure = NO-GO even if P1–P4 pass.

Confirm (121609–121616, only on pilot GO; judged POOLED 16 seeds
against C1–C5, pilot numbers included as run):

- **C1:** takes ≥16 total, ≥8/16 seeds, before 0, lines=takes,
  ≤1/seed-day.
- **C2:** holder-days delta ≥ +40 AND corpseTier-days delta < 0.
- **C3:** w4+ kill total delta ≥ +2 AND seeds with positive
  w4+ delta ≥2 (kill-spread: not one seed's luck).
- **C4 guardrails pooled:** lead deaths delta ≤ +2; villages
  lost delta ≤ +2; villager+person/100d rate delta ≤ +10%
  relative; panel communityLost delta ≤ +0.125.
- **C5:** sense-read as P5 over pooled lines.

GO = pilot P1–P5 and pooled C1–C5 → lever is a flip candidate
(default stays OFF in this arm; coordinator/Steve flips).
Fixture bars (proof): take fires + equips + old weapon to pile
+ line truthful (taker/dead/weapon); silent/no-take legs:
CORPSEGEAR off (byte-identical state), tier≤1 corpse weapon,
equipped tier not strictly worse, buried corpse, wild corpse,
bonded corpse item, no people home, second take same day.
Metric review in evidence regardless. Convergence line in
evidence.
