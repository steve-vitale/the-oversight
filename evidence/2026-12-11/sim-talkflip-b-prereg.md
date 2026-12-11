# sim-talkflip-b — prereg (policy-default flip: COMPETENT_TALK + RAISER_SEAT default ON)

Run `fleshout-loop-b-20261211T2030Z`, Loop B arm sim-talkflip-b, axis
winnability-chain (1930Z blank 1). Branch/worktree `sim-talkflip-b`,
base HEAD `eaa0ef3fd`. **Policy/instrument-side only, zero `src/js`
changes**; the only game-policy edit is `scripts/policies/competent.js`
(two gate defaults + header comments), plus proof-test assertions that
encode the old default (audit §2). Touch NO win-plan/table/hierarchy
files (Loop A live on scale-onramp). Canon read first
(`docs/CANON.md`), then `docs/CONVERSATIONS.md`, `docs/SCALE.md`
(polity = ≥3 seasoned relationships), `docs/MEASUREMENT.md`
§§9–12,14–15, substrate `evidence/2026-12-11/sim-linktalk-b.md` +
prereg, flip precedent `evidence/2026-12-04/sim-counterflip-a.md`
(`counterAnswerOn() !== '0'`, likewise `sitVerbOn()`). No canon doc
covers policy-flag defaults; this arm invents no canon, tunes no
game threshold, and changes no dialogue/link mechanics.

## 1. Substrate finding + question

linktalk-b (pooled 16 paired, risk-aware, residual 0): treatment
`COMPETENT_TALK=1` + `RAISER_SEAT=1` second link 16/16, national
15/16, max links 6, post-first raises staged 59 / accepted 51 /
expired 8; control (flags unset = old default OFF) second 0/16,
national 0/16, staged 161 / accepted 0 / expired 159, offers with
`link:accept` 34 but held turns 0. The answer channel works
end-to-end when the scholar sits down; the blank is that the
competent/risk-aware **default** still holds no held conversations,
so every default-policy sim measures a scholar who never sits down
and the scale wall as usually reported is partly a policy artifact.

Question: **flip both defaults ON** — `talkOn()` and
`raiserSeatOn()` in `scripts/policies/competent.js` become
`process.env.X !== '0'` (unset ON, `=1` ON, explicit `=0` = exact
old behavior, any other value ON — the counterAnswerOn/sitVerbOn
precedent) — **and does the new default (flags UNSET) reproduce the
linktalk treatment on a fresh band without guardrail harm, against
control `COMPETENT_TALK=0 RAISER_SEAT=0` (exact old)?** Enablement
rule (frozen): GO ⇒ flip stays default-ON; NO-GO (incl.
killed-at-pilot) ⇒ revert the flip to opt-in (`=== '1'`) in this
same branch before landing, evidence still lands. No silent
half-flip: both gates move together or neither stays.

Secondary (measured, not a GO bar): the chain past national —
table offered / sat / full-vs-lesser per seed, observed from real
game state (linktalk instrument did not observe sitting). §15
panel contract ruling 665: `table` counts sittings, not
invitations; offered is reported separately and never conflated.

## 2. Flip + audit (frozen scope)

- `scripts/policies/competent.js` ONLY: `talkOn()` /
  `raiserSeatOn()` bodies to `!== '0'`; header comments for both
  gates rewritten truthfully (default ON since sim-talkflip-b,
  `=0` opt-out exact old, linktalk numbers cited); the stale
  "Gate is env-off by default" comment at the talkScore raiser
  signal updated. No picker/score/verb logic changes. The
  turn-picker recap/silence blank is NEXT run — not fixed here.
- Audit: `rg 'talkOn|raiserSeatOn|COMPETENT_TALK|RAISER_SEAT'
  scripts/test-*.js`. Update ONLY assertions that encode the old
  default-OFF for these two gates, stating why in evidence.
  Known at prereg: `test-talkturn-a.js` (unset/`''` → false),
  `test-raiserseat-a.js` (unset → false), `test-linktalk-b.js`
  (unset → false ×2; `RAISER_SEAT=yes` → false),
  `test-blitz-simpolicy.js` (unset OFF + deepTalk no-op leg —
  pin `=0` to preserve the leg's intent),
  `test-sim-retendflip-a.js` (raiser unset → false),
  `test-stallprobe-a.js` / `test-pairconfirm2-a.js` /
  `test-counterflip-a.js` / `test-counterrejudge-a.js`
  (`RAISER_SEAT` undefined → `raiserSeatOn()` false).
  Historical drivers/tests that merely delete the env are NOT
  rewritten; consequence documented in evidence: they now run
  talk-ON / raiser-seated unless they pin `=0` (same expected
  flip breakage counterflip documented for COUNTER_ANSWER).
  Pre-existing stale assertions on OTHER gates are not this
  arm's to fix and will be named if encountered.

## 3. Instrument (frozen shape)

- **Driver:** clone `scripts/linktalk-field-driver-b.js` →
  `scripts/talkflip-field-driver-b.js`. Changes vs clone source,
  exhaustive: arm `talkflip-b`, mode labels, file prefix
  `talkflip-b-s<seed>-field.json`, output dir under
  `evidence/2026-12-11/`, sole variable = `COMPETENT_TALK` +
  `RAISER_SEAT` (**before/control: both `=0` explicit — exact old
  behavior under the flipped default; after/treatment: both
  UNSET — the new default**; guards refuse any other
  combination), and the table-observation addition below.
  Everything else byte-preserved (substrate pins, census ON both
  legs, capture ON, funnel recorders, snapshot lineage).
- **Table observation** (both legs, identical pure reads, no RNG,
  no state writes): daily census row gains
  `table: {seat, waiting, done, previewSeat, previewReady}` from
  `Game.tableSeat()` / `Game.progState()` (`tableWaiting`,
  `tableDone`) / `Game.tablePreview()`; output gains
  `sitSummary` from policy ctx (`sitverbSat`, `sitverbSeatKind`,
  `sitverbSeatDay`, attempts/failed). Classifier (analyzer,
  proof-tested on synthetic cases): offered = any census row
  `waiting` or `previewSeat` non-null (first such day);
  sat = `done` ever or `sitverbSat > 0`; kind = `sitverbSeatKind`
  else last non-null `previewSeat` at/before first `done` row;
  full = sat && kind `full`, lesser = sat && kind `lesser`,
  sat-unknown-kind reported honestly, never guessed.
- **Analyzer** `scripts/analyze-talkflip-b.js` (+`--selftest`):
  linktalk summarize/funnel/taxonomy lineage (required, not
  copied) + table classifier + wall both legs (national / table
  offered / sat / full / lesser / wins / wave-4 / wave-5 /
  median survival / lost / max standing / max active links) +
  frozen bars (§5) + validity. No identity bar (legs
  intentionally differ); paired contrast + validity are judge.
- **Panel builder** `scripts/build-talkflip-b-panels.js` cloned
  from linktalk pattern (before=control, after=treatment, paired
  seeds; pseudo-policy `talkflip-b`); `table`/`entered` metrics
  now observed (sitting, ruling 665), rest as linktalk.
- **Proof** `scripts/test-talkflip-b.js`: gate semantics (unset
  ON, `=0` OFF, `=1` ON, other ON, both gates); control-leg
  identity semantics (`=0` ⇒ `deepTalk` strict no-op, raiser
  bonus absent from `talkScore`; unset ⇒ bonus present when a
  raiser is pending); staged encounter-gear fixture (geared
  scholar + party, Steve 2026-11-13; real load via sim-harness
  `loadGame({seed})`, seeded before eval, never stub
  `Game.save`, one harness per process): snapshot purity (RNG 0
  draws + state unchanged modulo empty lore, table reads
  included), **proof of effect through real verbs under DEFAULT
  flags (env unset)**: staged raise answered in a held
  conversation (`talkOpen` sees pending raise, `convoOffer`
  records `link:accept` once spoken, `convoTurn link:accept` →
  `acceptLinkRaise` → `proposeLink`, second link or honest
  counter/decline); broken controls (no wrapper → no funnel
  event; `=0` → no held turns); table-classifier synthetic
  cases (never-offered, offered-not-sat, sat-lesser, sat-full,
  sat-unknown-kind, done-without-ctx). No concurrent jest;
  `--cacheDirectory=/tmp/jest-cache-sim-talkflip-b` if needed.

## 4. Design + sizing + substrate

- **Pilot: 8 paired seeds 187101–187108** (control + treatment,
  identical seeds). **Confirm extension: 187109–187116 only if
  the pilot extension rule (§5) is met**; judged pooled 16 when
  run, else judged on pilot 8 as killed-at-pilot / NO-GO and the
  flip reverts (§1).
- **Freshness:** band 187101–187116 verified by this worker
  before sims: whole-token `rg -w '18710[1-9]|18711[0-6]'` over
  `evidence --glob '*-prereg.md'` + `scripts` + `docs` → **0
  hits**; wider `rg -w '187[0-9]{3}'` over preregs → 0 hits (no
  forbidden/contaminated list names this band). Suggested band
  stands, no collision.
- Legs paired identical seeds, **risk-aware** policy (exact
  linktalk substrate; wraps live competent.js so the flipped
  defaults are the treatment), **120d death-aware
  win-truncated** (linktalk horizon; contains first-link +
  national + lesser-seat window; §10).
- Substrate pins identical both legs, exactly linktalk §3:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1
  GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`, `FLEESTAY=narrow`,
  `SECONDLINK_CENSUS=1` both legs, default-ON unset list as
  driver guards. **Sole variable: `COMPETENT_TALK` +
  `RAISER_SEAT` `=0`/`=0` (control, exact old) vs unset/unset
  (treatment, new default).**
- Pool sizing (§14b): linktalk treatment national 15/16,
  control 0/16 on its band; addressable pool ≈15/16, GO bar
  (§5) sized well inside it. Contact/verb/horizon verified by
  linktalk on this substrate.

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary metric: national reach in treatment** (seeds ending
scaleRank national/global, the linktalk wall definition), paired
against control. Co-primary: second-link seeds, table
offered/sat/full/lesser, raise staged/accepted/expired
post-first, talk funnel. Wall both legs as §3. Sense-read:
raise + held-conversation dialogue quoted verbatim, judged like
people; recap/silence/`menu:more` share of convoTurns reported
(turnpick blank is next run, not judged here).

- **PILOT EXTENSION RULE (frozen):** run confirm 187109–187116
  iff pilot treatment national ≥4/8 **and** ≥ control +3 **and**
  pilot guardrails hold (below, n=8 form). Otherwise stop at
  pilot: verdict NO-GO / killed-at-pilot, flip reverts.
  Instrument validity failure at pilot ⇒ STOP, fix instrument,
  re-run pilot on same seeds, no confirm spend (§9).
- **GO (pooled 16, when confirm runs):** treatment national
  **≥12/16** AND **≥ control +8** AND treatment second-link
  **≥12/16** AND residual 0 AND validity clean AND guardrails
  hold. GO ⇒ flip stays default-ON (§1). **GO pilot-only is
  not claimable.**
- **INSUFFICIENT:** treatment first-link formed <4 (pooled) or
  <3 (pilot) ⇒ INSUFFICIENT-DATA, never GO; flip reverts.
- **COMPLETENESS:** every judged seed classified (linktalk
  taxonomy), residual 0, class counts sum to seed count, both
  legs; table classifier returns a class for every seed.
- **COVERAGE:** census rows ≥ `gameDays`−2 (linktalk §8
  denominator) AND row days contiguous, 0 census/instrument
  errors; formed link ⇒ ≥1 formation event.
- **GUARDRAILS:** treatment wins ≥ control −1, median survival
  ≥ control −5d, lost ≤ control +1 (pooled; pilot same form).
  A GO with a breached guardrail is NO-GO (§14).
- **SENSE:** dialogue quoted verbatim; coherent; refusal spam
  ≤2/seed-day either leg; recap/silence/menu:more share
  reported (no bar — next run's blank).
- **Validity:** exact seed sets, arm `talkflip-b`, policy
  `risk-aware`, `censusEnv '1'` both legs, control
  `talkEnv`/`raiserEnv` `'0'`/`'0'`, treatment null/null,
  capture completeness (sysSays == sysSayCalls), substrate
  labels exact, 0 instrument errors, `allFights` every file,
  table fields present every census row. Failure = INVALID.
- **PANEL:** balanced panel (§15) attached
  (`talkflip-b-panel.md`); status is evidence, never judge.
  Telemetry vs scale-wall baseline attempted — recorder-refusal
  reported verbatim if so, baseline not re-seeded.
- **NO-GO classification:** kill taxonomy (§14a) stated.
  CONCEPT-DEAD only if the new default held conversations and
  seated raisers yet national did not move; SUBSTRATE-MISSING
  if the default surface never fires (wiring); METRIC-BROKEN
  only with named mechanism.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-talkflip-b.js` per §3. Analyzer `--selftest`.
Inherited proof re-run: `test-linktalk-b.js` (updated assertions
only) count reported. Audited tests (§2) re-run where they encode
these gates; pre-existing failures on other gates named, not
hidden. No concurrent jest.

## 7. Metric review placeholder

Filled in evidence: did national-under-default measure the blank
Steve cares about (ordinary villages converging), or only the
policy surface? What did table observation add past national?
Convergence: converging | converged | parked | killed-at-pilot,
reported in evidence.
