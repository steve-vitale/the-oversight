# sim-bondvoice2-b — prereg (bond-proposal + link-decline voice)

Run `fleshout-loop-b-20261211T2030Z`, Loop B arm sim-bondvoice2-b,
axis winnability-chain, base `eaa0ef3fd`. Canon read first
(`docs/CANON.md`), then `docs/CONVERSATIONS.md` (dialogue; no canon
doc covers bond/decline wording), `docs/SCALE.md` link sections,
`docs/MEASUREMENT.md` §§9–12,14–15, and
`evidence/2026-12-11/sim-raisevoice-b{,-prereg}.md` (exact shape
precedent; this arm closes its named residual). NOT touched:
`scripts/policies/competent.js`/any policy (sibling sim-talkflip-b),
win-plan/table/hierarchy files, Loop A files, any acceptance, price,
timing, cooldown, trust, or staging mechanic. Voice only, in
`src/js/bond-initiation.js` only.

## 1. Audit (verified in code at prereg time)

- **(a) Bond-proposal opener** `bondProposalLine(vid)`: pool of **3**
  verbatim lines, `bondPick` hash on `bondline:<vid>` + day. Speaker:
  the proposing villager to the scholar. No per-speaker guard (same
  villager re-proposing on another day can repeat their own words),
  no memory: `bondState()[pairKey(vid,scholar)]` holds the pair's
  last outcome (`accepted`/`refused` + day; expiry writes nothing),
  so a villager refused once and asking again after the 14d cooldown
  speaks as if it were the first time. Lines carry no name/numeral
  (`nameOf` result is unused). Staged by `npcBondTick` internally
  (trust ≥12 + warming drive; pending expires >2d unanswered) or
  `stageBondProposal` directly; stored verbatim in `pending.line`
  and the talk request.
- **(b) Link-decline reply** `declineLinkRaise(vid)`: **one verbatim
  line** — `"Not them. Not now." The idea is set aside, not
  forgotten.` Speaker: the raiser, acknowledging the bearer's no
  (the player's own choice label `"Not them. Not now."` is player
  words and is NOT changed; the two `bondTurn` error fallbacks with
  the same text are unreachable-when-pending and stay verbatim).
  Truthful keying available at the verb: the pending village
  (id → name) and the pair's prior `linkRaiseState` record. Field
  exposure expectation: raisevoice field answered 0/201 raises
  (risk-aware talk takes zero turns), so declines may stage **0**
  in the field on this substrate — scoped in §5, not assumed away.
- **(c) Village-link idea lines** = `linkRaiseLine`, **already
  varied** by sim-raisevoice-b (landed, base includes it): 6
  variants per lore `how` + tier-1/tier-2/refused memory pools,
  hash pick, per-pair guard, field GO pooled 16 (201 stagings,
  distinct 20→94). No work invented here; (c) is audit-closed and
  carries no bar. Adjacent verbatim surfaces NOT in this arm's
  scope, filed as findings: `acceptBondProposal` reply (1 line),
  `linkAcceptLine` pools (2 per `how`).

## 2. Build (frozen shape)

Voice-only, `src/js/bond-initiation.js` only, raisevoice shape:

- **(a) fresh pool widened 3 → 6** (variants 0–2 = old verbatim,
  same indices). **Refused-memory pool (6)**: served only when the
  pair's real `bondState` record is `refused` (staging already
  enforces the 14d cooldown, so the memory is weeks-old, truthful);
  lines acknowledge the earlier no, claim no numeral, no event the
  record doesn't prove.
- **(b) decline pool 1 → 6** (variant 0 = old verbatim); variants
  may name the pending village (name read from `otherVillages` at
  the verb, exactly as `acceptLinkRaise` does) and claim only that
  the idea is set aside for now.
- **Pick:** `bondHash`/`bondRoll` on speaker|day|poolKey (decline:
  speaker|villageId|day), **no RNG draws**. Guards (module vars,
  run-scoped, written only gate-on): global last-line + per-speaker
  last-line for (a); global + per-pair (vid|villageId) for (b) —
  consecutive and same-speaker/same-pair verbatim are 0 by
  construction. **No new persisted state at all** (no counter;
  memory reads the existing record).
- **Gate:** `BONDVOICE2=0` = exact old (old 3-pool + old
  `bondPick` salt, old decline verbatim, no guard writes).
  Default-ON only under §5 enablement: GO, or INSUFFICIENT field
  exposure with staged proof + identity + guardrails green ⇒
  default-ON stands. NO-GO ⇒ flip to opt-in (`BONDVOICE2=1`
  required) in a final commit, finding open.

## 3. Design + sizing + substrate

Paired fresh band **188101–188116**: pilot 188101–188108, confirm
188109–188116. Freshness verified by this worker across ALL
`evidence/*/sim-*-prereg.md` + `evidence/*/*prereg*.md` + `docs/*.md`:
whole-token hits for every seed in band = **0** (only `1881` hit is
a code line reference `game.js:1881+` in sim-fusioncell-a-prereg);
no perseed dirs carrying 1881; no forbidden/contaminated list names
this band. Live claims: Loop A scale-onramp, sibling sim-talkflip-b
(competent.js) — neither is this band. Sibling talkflip may land
mid-run flipping talk defaults: both legs run on THIS branch base,
so the paired contrast stays clean; rebase before final proof and
re-run proof post-rebase.

**Extension rule (frozen):** confirm runs iff pilot identity 8/8
modulo §4 strip AND truth audit 100% AND 0 instrument errors AND
pilot bond stagings ≥1 AND NOT (pilot bond stagings ≥12 AND
distinct after ≤ distinct before). Pilot stagings 0 ⇒
INSUFFICIENT at pilot, no confirm spend. Pilot variety miss at
≥12 stagings ⇒ NO-GO at pilot, no confirm. Thin pilot (1–11
stagings, identity/truth green) ⇒ confirm runs to judge the pooled
floor. Any pilot identity/truth/validity failure ⇒ STOP, fix, no
confirm spend (§9); instrument repairs discard corpora, bars
unchanged (raisevoice precedent).

Legs paired identical seeds, **risk-aware** policy, **120d
death-aware win-truncated** (raisevoice substrate/horizon).
Substrate pins identical both legs, exactly raisevoice §3:
`VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1
SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1 GEARACCESS=1
HOLDERLAUNCH=1 LEADSHIELD=0`, `FLEESTAY=narrow`, `SECONDLINK_CENSUS=1`
both, `RAISEVOICE` UNSET both (landed default-ON substrate),
default-ON unset list as driver guards. **Sole variable:
`BONDVOICE2=0` before vs unset after.**

Driver: clone `scripts/raisevoice-field-driver-b.js` →
`scripts/bondvoice2-field-driver-b.js`. Changes vs clone,
exhaustive: arm/mode/run labels + file prefix, sole variable
`BONDVOICE2` (before `=0`, after unset; `RAISEVOICE` guard becomes
must-be-unset both legs), and added pure-read wrappers (both legs)
recording `bondvoiceEvents`: `npcBondTick` pre/post `bondRequests`
snapshots {vid, day, line, priorOutcome, priorDay} (staging writes
no bondState record, so the snapshot read is the true prior),
`stageBondProposal` direct staged line + prior, `declineLinkRaise`
return line + pending villageId/name + prior record,
`acceptBondProposal`/`declineBondProposal` outcome counts.
Analyzer `scripts/analyze-bondvoice2-b.js` (+`--selftest`), panel
builder cloned from raisevoice pattern. Originals unedited.

Pool sizing (§14b): bond staging rate on this substrate is
unmeasured (raisevoice instrument did not capture it; trust ≥12 +
warming drive + 0.18/day tick lottery, ≤1 staging/day). Bars are
therefore rate-robust: pooled floor 30 stagings judges variety;
below that the verdict is INSUFFICIENT-DATA by construction, never
a silent bar edit. Decline floor 8 for a field claim; below that
(b) is staged-proof-only (§5).

## 4. Primary metric + identity strip (exact)

Primary: **bond-opener variety + truthful refused-memory, and
decline-reply variety where staged, at zero outcome delta** — per
leg bond stagings, distinct exact lines, max line share,
consecutive + same-speaker verbatim, memory-eligible (prior
refused) stagings and memory-worded share, decline count/distinct/
same-pair verbatim, truth-audit pass rate. Co-primary identity.
Wall both legs (national/table-where-observed/wins, wave4/5,
median/max survival, lost, max standing, max links).

Strip: delete `mode`/`leg`/`bondvoice2Env`; in `bondvoiceEvents`
replace captured voice line texts with `<BONDVOICE2>` (day/vid/
village/prior counts exact); in `sysSays` replace the exact
captured bond/decline line substring where it appears verbatim.
Everything else incl `seq` byte-identical — raise lines in
`secondlinkEvents`/`secondlinkDaily` are NOT stripped (identical
both legs by construction; stripping them would weaken the check).
Any other diff = identity breach, investigated same-run, never
silently stripped wider (a same-surface capture outside the strip
is an instrument repair: extend strip to that surface only,
discard corpora, re-run, bars unchanged).

## 5. Frozen bars (pooled 16; miss = NO-GO, no re-scoring)

- INSUFFICIENT: pooled bond stagings <30 (either leg; they must be
  equal) ⇒ INSUFFICIENT-DATA, never GO (enablement §2). Decline
  field count <8 ⇒ (b) is **staged-proof-only**, stated plainly,
  not blocking GO and never claimed as field variety.
- VARIETY (a): stagings after == before (total + per seed);
  distinct after ≥ 1.5× distinct before AND ≥5; max share after
  ≤40% AND < max share before; consecutive-verbatim after == 0
  AND same-speaker consecutive verbatim == 0.
- DECLINE (b), only if pooled declines ≥8: declines equal both
  legs; distinct after ≥3 templates (village name normalized);
  max share after ≤60%; same-pair consecutive verbatim == 0.
- TRUTH (100% audit): every memory-worded bond line's pair prior
  is truly `refused`; no fresh bond line claims a prior ask; every
  prior-refused staging after-leg is memory-worded; every decline
  line naming a village names the pending village truly; no line
  carries a numeral. Before leg: all bond lines from the old
  3-pool, all decline lines the old verbatim.
- IDENTITY 16/16 modulo §4 strip (pilot 8/8).
- GUARDRAILS wins/national/wave5 ≥ before−1, median ≥ before−5d,
  lost ≤ before+1 (zero-delta expected by construction).
- SENSE: read every distinct after line; coherent, asks like a
  person, memory acknowledges the no without nagging, decline
  reads as acceptance of the bearer's answer.
- Validity: exact seed sets, arm/policy/env labels, capture
  completeness (sysSays == sysSayCalls), 0 instrument errors,
  allFights every file.
- PANEL §15 attached, zero-delta expected on observed metrics;
  telemetry vs scale-wall baseline attempted, recorder-refusal
  verbatim if so, baseline not re-seeded.
- GO = not insufficient + variety + decline-if-staged + truth +
  identity + guardrails + sense + validity.

## 6. Proof plan (pre- AND post-corpus, post-rebase)

`scripts/test-bondvoice2-b.js`, encounter-gear fixture (geared
scholar + party, Steve 2026-11-13), sim-harness `loadGame({seed})`,
Math.random seeded before eval, never stub Game.save: (a) staged
bond proposals (fresh + prior-refused) and declines across
days/speakers/villages until all 6 variants per pool seen (or ≥5 +
deterministic search recorded), variant 0 = old verbatim in each
pool, old 3-pool indices preserved; (b) truth: memory lines only
under true prior refused, decline village names exact, no
numerals; (c) `BONDVOICE2=0` exact old pools/pick/verbatim and no
state-shape change; (d) 0 RNG draws in pick, deterministic
re-stage, global + per-speaker/per-pair verbatim guards; (e)
mechanics unchanged voice on/off (staging gates, cooldown, expiry,
accept/decline verbs, trust delta) + broken controls (audit
replica catches memory-without-prior and wrong-village decline;
grep confinement: `BONDVOICE2` read only in bond-initiation.js, no
new persisted keys). Analyzer selftest: GO-shaped, verbatim NO-GO,
thin INSUFFICIENT, identity breach, untruthful memory, wrong
village. No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-bondvoice2-b` if needed.

## 7. Residuals named up front

`acceptBondProposal` reply (1 verbatim line), `linkAcceptLine`
pools (2/`how`), `bondTurn` fallbacks + player choice labels
(player words, not NPC voice). Metric review + convergence in
evidence. Field-exposure honesty: any surface never staged in the
field is staged-proof-only, stated plainly.
