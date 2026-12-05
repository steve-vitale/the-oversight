# sim-launchrepeat-b — prereg (holder-launch voice rotation + cross-plan same-day dedup)

Loop B, axis winnability-chain (villager voice). Branch
`sim-launchrepeat-b`, worktree `~/workspace/worktrees/sim-launchrepeat-b`,
base HEAD `ad7c66bcd`. Canon read first (`docs/CANON.md`), then
`sim-launchcapture-b.md` (the measured repetition + capture shape to
clone), `sim-stayrepeat-b.md` (the least-used rotation shape to mirror),
`docs/MEASUREMENT.md` §§14–15. No canon doc covers launch-voice
repetition (`docs/CONVERSATIONS.md` nearest for dialogue); this arm
invents no canon and adds no new lines — it rotates who speaks and
which of the existing 3 lines they speak.

## 1. Blank (measured, launchcapture corpus 125201–125216)

The holder-launch beat (`src/js/win-plan.js`
`winPlanDepartLaunchBeat`, ~line 1178) picks the FIRST equipped
tier>1 holder in party order and a line by `day % 3` from a 3-line
pool, dedup per-plan-per-day only. Measured: same speaker on
consecutive captured rows **161/306 pairs (53%)**, exact identical
line back-to-back **83/306 (27%)**, **37 extra rows exact same-day
duplicates** (two plans launching the same holder the same day speak
the identical sentence twice). One village script, read aloud launch
after launch — the stayvoice/stayrepeat repetition residual in launch
voice (sim-findings 2026-12-05, open).

## 2. Build (frozen shape)

`LAUNCHREPEAT`, default ON inside `HOLDERLAUNCH` (the beat only
exists there); `LAUNCHREPEAT=0` = exact old behavior byte-for-byte
(first holder in party order, `day % 3` line, per-plan-per-day dedup,
no memory read or written). Voice-only: no mechanics, no RNG draw,
no trajectory change except say lines + the `holderLaunchFires`
reduction from dedup (accounted explicitly in §5 IDENTITY).
Total/defensive like surrounding code (try/catch, never throws).

1. **Holder rotation:** among eligible equipped tier>1 holders in the
   launched party (same eligibility as today: party order
   `[leader].concat(launched)`, scholar excluded, equipped tier>1
   weapon via `holderlaunchWeaponOf`), prefer least-recently-spoken
   from village-level memory `v.holderBeatMemory` (plain JSON on
   village state; absent/malformed = fresh; survives save/load
   shape-safely). No RNG: deterministic tiebreak = party order
   (never-spoken counts as least recent; ties among never-spoken /
   equally-recent resolve to earliest party order, so a fresh-memory
   first pick is the old first holder).
2. **Line rotation:** least-used line index **for that speaker**
   (per-speaker counts in the same memory), excluding the village's
   last-spoken line index when an alternative exists (stayrepeat
   shape: least-used set, last-pick excluded, deterministic hash
   tiebreak within the candidate set — hash of speaker id + day,
   no RNG — so the village shape sequence does not become a
   0,1,2 metronome replacing the `day % 3` one; amended pre-build,
   pre-corpus, for exactly that sense reason). Counts per speaker
   differ by ≤1; a speaker's consecutive lines never repeat shape
   unless their least-used set is exactly the village's last index.
3. **Cross-plan same-day dedup:** a speaker+weapon already voiced
   today (any plan) does not voice again that day. Rotation first
   excludes already-voiced-today speaker+weapon pairs from the
   eligible pool (another holder in the party may speak instead);
   if no eligible holder remains, the beat does not fire:
   `plan.holderBeatDay` is stamped (no retry that day) and
   `v.holderLaunchFires` is **not** incremented, so the launchcapture
   invariant `launchSays.length == holderLaunchFires` still holds
   per seed both legs.

Instruments cloned, not edited: `scripts/launchrepeat-field-driver-b.js`
(from `launchcapture-field-driver-b.js`; capture ON **both** legs —
before-leg repetition must be audible to price the change — sole
variable `LAUNCHREPEAT=0` before vs UNSET after, driver refuses any
other pairing), `scripts/analyze-launchrepeat-b.js` (+`--selftest`),
`scripts/build-launchrepeat-b-panels.js`, proof
`scripts/test-launchrepeat-b.js`.

## 3. Design + sizing + substrate pins

- **Pilot: 8 paired seeds 125301–125308. Confirm: fresh 8 paired
  125309–125316, only on pilot mechanism+identity pass (§5).
  Judged pooled (16 paired)** — frozen here; confirm-only reported
  beside, never judged instead. Repetition bars are judged pooled;
  pilot repetition numbers are reported, not gated (8 seeds stage
  ~150 pairs; the pooled denominator is the priced one).
- **Freshness:** 125301–125316 verified 2026-12-05 by this worker
  before naming: 0 word-boundary hits over `evidence/`, `scripts/`,
  `docs/` (`*.md`/`*.js`). Naming the band here reserves it,
  including if confirm never runs.
- Legs paired, identical seeds, competent verbatim (single-policy
  disclosed), **120d death-aware horizon, win-truncated stated**
  (recent B substrate: games end ~d90 by win; exposure ends at
  win/loss in both legs alike).
- Substrate pins identical both legs, exactly launchcapture §3:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1
  GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`, `FLEESTAY=narrow`
  both legs, `STAYVOICE`/`STAYSEVERITY`/`STAYREPEAT` unset both
  legs (default-on-inside-narrow), `CORPSEGEAR`/`GRANTVOICE`/
  `PRIZEORDER`/`GEARVOICE`/`SITVERB`/`COURT_ANSWER` unset both legs
  (default ON), `COUNTER_ANSWER` unset (recorded), off/unset list
  as launchcapture (REALARMOR/FLEEGUARD/HYPOFLOOR/PINQUAD/
  ALLYSLOT3/DMGPIN/FLEEREPAIR3/DOORFLEE2/FIELDCAPDMG/RAGEFREE/
  FREESTRIKE/CHAMPRESTRAINT). **Sole variable: `LAUNCHREPEAT=0`
  before vs `LAUNCHREPEAT` UNSET (default ON) after.** Capture
  (launchSays + sysSays) ON both legs, observation-only per
  launchcapture GO.
- Encounter-gear staging for proofs (Steve 2026-11-13): geared
  party fixtures (multiple equipped tier>1 holders in launched
  party), never fresh un-geared solo.

## 4. Primary definitions

Repetition is priced on consecutive captured `launchSays` rows
within a seed (launchcapture's denominator): **same-speaker-
consecutive rate** = pairs sharing speaker / all consecutive pairs;
**exact-line back-to-back rate** = pairs with identical line text /
all pairs; **same-day exact duplicates** = extra rows beyond the
first with identical (day, line) within a seed. Co-primary
guardrail: **trajectory identity** — a voice arm that moves the
game is NO-GO however un-repetitive. Scale-wall numbers reported
both legs every stage (national / table / wins, wave-4/5 unlocks,
median survival, lost, max standing); identity requires them
identical except the fires accounting.

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Pilot 125301–125308, judged before confirm spend. Pilot pass =
mechanism + identity + validity + not-insufficient (repetition
reported beside); pilot fail ⇒ killed-at-pilot / insufficient,
confirm unrun.

- **INSUFFICIENT (pilot):** before-leg or after-leg
  `holderLaunchFires` total < 20 ⇒ INSUFFICIENT-DATA, no confirm
  (launchcapture staged ~20 fires/seed; <20 over 8 seeds means the
  substrate stopped staging the beat).
- **P-MECHANISM:** fires > 0 both legs; per seed both legs
  `launchSays.length == holderLaunchFires` exactly (dedup does not
  increment the counter — the invariant is the check); every row
  parses (speaker + weapon non-empty, shape ∈ {0,1,2}); overflow 0;
  before leg every row shape == `day % 3` (old behavior intact
  under `LAUNCHREPEAT=0`); after leg same-day exact duplicates = 0
  and no (day, speaker, weapon) repeats.
- **P-IDENTITY:** per seed, corpus fields byte-identical after
  removing only `mode`/`leg`, `launchrepeatEnv`, `launchSays`,
  `pinSays`, `sayCount`, `holderLaunchFires` — and the removed
  fields fully explained: `pinSays` non-launch rows identical and
  pin launch rows == that leg's `launchSays` lines (pin cap 600
  not hit; if hit, INVALID not explained-away);
  `sayCount` before−after == `holderLaunchFires` before−after ==
  deduped count ≥ 0 (after fires ≤ before fires per seed);
  `sysSays`/`vetSays` identical (inside the byte-compare). Wall
  identical both legs except fires. Any other diff = NO-GO +
  investigation, never a re-score.
- **Validity:** exact seed sets, env labels exact (substrate pins
  §3, `fleestayEnv='narrow'`, stayvoice/stayseverity/stayrepeat
  null, corpsegear/grantvoice/prizeorder/gearvoice/sitverb/
  court-answer null, GEARACCESS/HOLDERLAUNCH 1/1, leadshield `0`,
  `launchrepeatEnv` `'0'` before / null after, captureOn true both
  legs), arm `launchrepeat-b` exact, 0 instrument errors,
  `allFights` every file. Validity failure = INVALID, never a
  quiet NO-GO.

Pilot pass → confirm, judged pooled (16):

- **INSUFFICIENT (pooled):** fires < 40 either leg pooled ⇒
  INSUFFICIENT-DATA, never GO.
- **MECHANISM / IDENTITY / VALIDITY:** as pilot bars, pooled.
- **REPEAT-SPEAKER:** after same-speaker-consecutive rate <
  before rate **and** ≤ 35% pooled.
- **REPEAT-LINE:** after exact-line back-to-back rate ≤ 10% of
  pairs pooled (and reported vs before beside).
- **DEDUP:** after same-day exact duplicates = 0 pooled (before
  reported beside; launchcapture priced 37 on its band).
- **GUARDRAIL:** wall national/wins/lost/wave5/median reported
  both legs; no regression beyond ±1 seed (identity expects exact
  equality; any nonzero delta is an identity investigation first).
- **PANEL:** balanced panel (§15) pooled attached; expect
  zero-delta rows (voice-only); `review_required` screen
  acceptable and named, a nonzero trajectory delta is an identity
  investigation, not a re-score.
- **SENSE:** launch lines read whole per seed both legs
  (SENSE-TESTING LAW): name/weapon truthful, register fit,
  repetition/robotic feel before vs after judged in words, quoted
  lines in evidence. Lines that read as a rotation metronome or
  misattributed speakers fail here even if counts pass.
- Telemetry vs scale-wall baseline (`national,table,wins,exiled`)
  attempted — recorder-refusal is a known outcome, reported
  as-is, baseline never re-seeded.

**Enablement rule (frozen):** GO pooled ⇒ `LAUNCHREPEAT`
default-ON-inside-`HOLDERLAUNCH` stands as built;
`LAUNCHREPEAT=0` restores exact old lines. NO-GO / INSUFFICIENT /
killed-at-pilot ⇒ evidence lands either way, default does not
stand (revert to opt-in or remove, coordinator's landing call
with kill taxonomy §14a classified in evidence).

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-launchrepeat-b.js`: staged encounter-gear fixtures
(geared party, multiple tier>1 holders) proving observable
effects: repeat launches rotate to a different holder; same
speaker's repeat lines rotate (least-used, village last-line
excluded); cross-plan same-day dedup suppresses the second
same speaker+weapon voicing (fires not incremented, stamp set,
another holder may speak instead); `LAUNCHREPEAT=0` exact old
first-holder + `day % 3` line, no memory written; **broken
control** (memory disabled/absent each call ⇒ repetition returns:
same first holder, same-day duplicate speaks); memory JSON
round-trip (save/load shape) preserves rotation; malformed memory
never throws; RNG draw count identical on/off. Inherited proofs
re-run unedited pre/post: `test-launchcapture-b.js`,
`test-holderlaunch-b.js`, `test-launchvoice-r268.js`. Analyzer
`--selftest` (repetition metrics, dedup counting, identity
explained-delta accounting). Balanced panel (§15) clone builder
on judged seeds, compare `.md` attached. Sense-test: every
captured launch line read in context both legs.

Convergence entering: converging — launch preference + voice
landed (holderlaunch), capture converged (launchcapture), stay
voice repetition converged (stayrepeat); this arm prices whether
launch voice stops repeating robotically, then closes or
documents the residual.
