# sim-realarmor-b — PREREG (frozen before any judged sim)

**Arm:** sim-realarmor-b · **Loop B run:** fleshout-loop-b-20261204T2030Z,
axis winnability-chain · **Branch:** `sim-realarmor-b` (worktree
`~/workspace/worktrees/sim-winflee2-b`, registry slug `sim-winflee2-b`,
coordinator-approved tree reuse; heartbeat timed out at start —
registry jam, noted, no retry-loop) · **Type:** BUILD pilot (env-gated
lever, 8 seeds; pilot GO = lever stays env-gated landed, confirm next
run; NO default-enable in this arm)
**Base at freeze:** `e37c89272` (master). This prereg is committed
first, before instruments, lever code, or any judged sim.

## §0. Question and root cause (code verified at base, not line-trusted)

winflee2-b (band 112821–112828): all 3 genuine winnable flees exited
T-HOPELESS-P4; tierconfirm-b §5: ordinary parties fled with the
monster at 81–118 HP. The suspect: the flee "hopeless" read judges
incoming damage as if armor were protection 4.

Verified in `src/js/fieldFights.js` at base:

1. Monster phase (~:2043–2056): `_p4Total` = the blow total after
   board/ability modifiers, before armor, mitigated **as if
   protection were 4** (`armorReduction(4, pierce)`), accumulated into
   `rec.vTakenP4` / `allyTakenP4` / `ally2TakenP4` / `ally3TakenP4`
   (leech split at the P4 rate; wornDamage/brace/shield-wall excluded).
2. Morale read (~:2870–2913, round ≥2): `vHpHypo = vHpStart −
   vTakenP4`, party-pooled hypothetical HP vs party P4 taken rate →
   `rtd`; `rtk = mlead.hp/(mDealt/round)`;
   `hopeless = rtd < rtk × 0.85`; `winning = rtk <= rtd × 1.1`.
   Hopeless-and-alone (after shout ladder / trick holds) → vFlee.
3. The P4 assumption is exactly where winflee2 said. Existing
   mitigations are separate env-gated holds (FLEEGUARD live-numbers
   guard, DOORFLEE2 door hold, HYPOFLOOR) — all OFF in this substrate
   and untouched by this arm. No second system is invented: this arm
   changes the protection number inside the existing parallel-total
   computation, nothing else.

**Lever (REALARMOR=1, env-gated, default OFF):** the parallel
incoming total that feeds the hopeless/winning race is mitigated with
the **target fighter's actual armor protection** (lead `varmor`,
ally `_hArmor` — the same values the live armor absorption below it
uses, including godpath armorAdd for the lead) instead of assumed 4.
Same exclusions as the P4 total (pre-armor total, pierce hook,
leech split at the same rate, wornDamage/brace/shield-wall not
applied), no new RNG draw. Audit accumulators
`vTakenReal`/`allyTakenReal`/`ally2TakenReal`/`ally3TakenReal` and
`rec.realArmor {on, leadArmor}` are recorded; ally-join resets mirror
the P4 resets. Off-mode (REALARMOR unset): the morale race reads the
P4 accumulators exactly as at base — byte-identical behavior; the
only off-mode record difference is the added audit fields
(`realArmor.on:false`, `*TakenReal` mirroring the real-armor total,
which is computed but never read by any decision when off).
In the browser `process` is undefined, so the flag is never on there.
Default behavior does not change → no [needs-eyes].

Plain words: a party wearing hide armor (protection ~30, letting
through roughly 40% of a blow) currently decides whether to run as if
it wore a flannel shirt (protection 4, ~83% through). With the lever
on, it judges the race wearing the armor it actually has. A party
whose real protection is exactly 4 sees no change at all; a party in
worse armor than 4 reads *more* hopeless than today (honest), a
party in better armor reads less.

## §1. Design (frozen)

- **Band:** 112921–112928 (8 seeds × 150d death-aware — reachability
  lever, waves 4–5, MEASUREMENT §10; same horizon as winflee2 /
  tierconfirm). **Freshness verified 2026-12-04:**
  `git grep -w -E '11292[1-8]'` over tracked `evidence/**/*.md`,
  `scripts/*.js`, `docs/*.md` — no hits (word-boundary, so numeric
  substrings inside census JSONs do not count; an unanchored grep
  over evidence JSONs matches pantry-kcal-style numbers and was
  discarded as the wrong instrument). Recently used blocks avoided:
  112801–112816 (tierconfirm), 112821–112828 (winflee2).
- **Policy:** competent verbatim (`scripts/policies/competent.js`,
  sha256 `c9142f66231fc980d4eb76539ca45b1ec1b67dfad88f4d529264119b827bb806`,
  verified at freeze).
- **Substrate env (identical on BOTH legs):** `VETREENGAGE=1
  PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1
  BOWOPEN=1 PARTYSTART=1 TIERSTRIKE=1`. `FLEEGUARD`, `DOORFLEE2`,
  `HYPOFLOOR`, `FLEEREPAIR3`, `PINQUAD`, `ALLYSLOT3`, `DMGPIN`,
  `FIELDCAPDMG`, `RAGEFREE`, `FREESTRIKE` unset on both legs (a set
  guard is a loud driver stop).
- **Legs:** before `REALARMOR` **unset**; after `REALARMOR=1`.
  Identical seeds, identical order, each leg ONE process over all
  8 seeds. Stage-0 is the proof test's staged geared fights (§3).
- **Population:** fought (rounds ≥1) expedition-origin wave-4+ rows
  in `v4encounters`; evades counted, not raced.
- **Winnable flee (FIXED definition, winflee2 metric review):**
  outcome `vFlee` AND race `rtk = mHpLeft/(mDealt/rounds)` ≤
  `rtd = vHpLeft/(vTaken/rounds)` AND **not a trick-leave**
  (trigger ≠ T-TRICK / `fleeWise` false) AND **`vTaken > 0`**.
  Both counts reported: fixed-definition (judged) and old-definition
  (continuity, includes trick-leave / vTaken=0 rows).
- **Instruments (ported to realarmor names):**
  `scripts/realarmor-field-driver-b.js` (from
  tierconfirm-field-driver-b; leg guards enforce TIERSTRIKE=1 +
  PARTYSTART=1 both legs, REALARMOR unset before / =1 after; corpus
  records `realarmorOn`/`realarmorEnv`/`realarmorPresent` + per-row
  `realArmor`/`vTakenReal` via fleeClassFields),
  `scripts/analyze-realarmor-b.js` (winflee2 trigger census +
  tierconfirm compare shape, judged bars §2, `--selftest`),
  `scripts/build-realarmor-b-panels.js` (from build-tierconfirm),
  proof `scripts/test-realarmor-b.js` (§3). Analyzer selftest +
  proof green BEFORE judged sims.

## §2. Frozen bars (the judge — metric binding §14)

| Bar | Rule |
|---|---|
| PRIMARY | Fixed-definition winnable flees after ≤ before − 2 **AND** wave-4+ kills (vKill, fought expedition wave-4+) after ≥ kills before |
| INSUFFICIENT-DATA | Before-leg fixed-definition winnable flees < 5 → stop, no extension, no re-score (verdict INSUFFICIENT-DATA regardless of after leg) |
| G-DEATHS guardrail | Villager+person deaths (`deaths[].kind` in {villager, person}; monsters excluded) pooled per 100d (Σdeaths/Σdays×100) delta after−before ≤ +2.0 |
| G-LEAD guardrail | Lead deaths (vDie in population) after ≤ before + 1 |
| W0 validity | 0 instrument errors both legs; every fought row before `realArmor.on===false`, after `realArmor.on===true`; TIERSTRIKE on + allyFromStart substrate present as in tierconfirm W0; 0 unclassified (T-OTHER) fixed-definition winnable flees |
| W4 panel | Balanced panel (§15) from FIELD before/after corpora (paired seeds); decision is instrument evidence, never the verdict |
| W5 wall | National / table / wins, wave 4–5 unlocks, median survival reported both legs (table uninstrumented on FIELD leg → null, never faked) |
| Telemetry | Deviation check vs scale-wall baseline attempted; result reported as-is (recorder-row refusal expected, not forced, baseline not rolled) |

**GO iff PRIMARY ∧ G-DEATHS ∧ G-LEAD ∧ W0** (and not
INSUFFICIENT-DATA). Pilot GO = lever stays env-gated landed; a
12–16-seed confirm is next run's arm; do NOT default-enable here.
Any miss is NO-GO with the failing bar named; kill taxonomy (§14a)
recorded. Guardrails are metrics too.

## §3. Proof staging (encounter gear, Steve rule)

`scripts/test-realarmor-b.js`: staged wave-4 fights field a geared
lead + geared ally (average encounter kit: hide/leather-tier armor
protection ~23–30 + real weapons, never a fresh un-geared scholar
alone), same-seed REALARMOR off/on pairs through the engine:
(a) party case — off leg flees hopeless (or everHopeless with fewer
rounds), on leg stays longer / kills / deals more, observable in
outcome+rounds+mDealt, not just flags; (b) solo geared case — same
flip shape without allies; (c) protection-exactly-4 identity — on vs
off rec identical modulo audit fields; (d) default shape —
REALARMOR unset ⇒ `realArmor.on===false` and P4 race; (e) analyzer
selftest incl. fixed winnable definition (trick-leave and vTaken=0
rows excluded, old count still reported) and compare bars;
(f) static wiring — REALARMOR read once in fieldFights.js, nowhere
else in src/js.

## §4. Reporting

Evidence `evidence/2026-12-04/sim-realarmor-b.md`: prereg header,
plain-words lever, before/after, wall numbers, village assessment,
sense-testing transcripts, metric review (mandatory), convergence
state. Corpora `perseed-realarmor-b-before/` + `-after/`, analyses
`realarmor-b-{before,after,compare}.json`, panel
`realarmor-b-panel*`. Out-of-scope findings to the coordinator
report (not sim-findings.md). Commits via `scripts/safe-commit.sh`
from this worktree only; no push/bump/merge (coordinator merges).
