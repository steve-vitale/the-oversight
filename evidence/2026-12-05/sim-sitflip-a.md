# SITVERB default flip ON (sim-sitflip-a) — EVIDENCE

Run: fleshout-20261205T0915Z (Loop A). Axis: scale-onramp.
Base: master 4a5fc9025 (sitverb merged). Policy-side only,
no src/js change, no win price / deed gate / bar touched.

## Decision record
Coordinator executive call: flip the competent take-seat verb
(SITVERB) default ON now. **This is NOT a re-scoring of the
sitverb arm: its verdict stands NO-GO (guardrail), classified
METRIC-BROKEN** — starvation rate +0.179/100d vs the frozen
+0.15 bar while pooled people-starvation deaths fell 11 -> 10
and per-seed armed <= off on 16/16, the rate rising only
because winning truncates exposure (2,234 -> 1,490
village-days). The flip rests on the per-seed proof, not on
the broken rate: armed sat 15/16, wins 15/16, off 0/16;
full-seat delivery 1/1; vp deaths -2.06/100d; villages lost
7 -> 1; panel community-loss no regression
(evidence/2026-12-05/sim-sitverb-a.md). Steve can overrule;
opt-out is SITVERB=0.

## The flip
`scripts/policies/competent.js`: `sitVerbOn()` changed from
`process.env.SITVERB === '1'` to `process.env.SITVERB !== '0'`
— the COUNTER_ANSWER / COURT_ANSWER precedent in the same
file. Header + call-site comments updated (default ON,
=0 opt-out, census legs pin =0). Verb body untouched:
deliver-payable-capstone-first when deed ok, sit first
preview-ready dawn, first-option door drain with
conscript/trial/seat carve-outs. One proof leg in
test-sim-sitverb-a.js updated (unset no longer off; =0 still
zero-read) — the other 19 legs unchanged.

## Proof (scripts/test-sim-sitflip-a.js, 8/8)
- sitVerbOn: unset ON, =1 ON, other values ON, only =0 off.
- Default unset, lesser ready: sits; calls
  [preview, deed, sit] and ctx identical to armed =1.
- Default unset, deed ok + tribute payable: deliver-first,
  re-read, sits full; calls + ctx identical to armed =1.
- Opt-out =0: return null, zero Game reads, ctx untouched —
  on a ready fixture and with a pending table modal standing
  (not drained). That zero-read/zero-write behavior is exact
  pre-flip off behavior (pre-flip unset and =0 both asserted
  exactly that in the sitverb proof).
- Default guards (not-ready / tableDone -> no sit) and drain
  carve-outs (conscript refused) unchanged.
- sitverb driver still pins both legs explicitly.
test-sim-sitverb-a.js re-run: 20/20.

## Reproduction corpus (determinism check)
scripts/sitflip-driver-20261205.js re-ran sitverb band seeds
151001-151008, 150d, substrate pinned exactly as the sitverb
driver (COMPETENT_TALK/PARTYSTART/TIERSTRIKE/COUNTER_ANSWER/
COURT_ANSWER=1, COURT_SHAPE=host, RAISER_SEAT/ANSWERMAIL_DRIVE
unset) with SITVERB **unset** (asserted unset + sitVerbOn()
true before every seed). Per-seed comparison vs the committed
sitverb armed leg on won, tableDone, gameDays, endReason,
villageLost, maxWave, seat kind/day, path, delivered
capstone, death count, seat/door call counts, instrument
errors: **8/8 exact**. Sat+won lesser (Feared) on
151001 d96, 151002 d94, 151003 d97, 151004 d96, 151005 d90,
151006 d111, 151007 d91; 151008 village lost d81, unsat —
identical to armed. Corpus:
evidence/2026-12-05/perseed-sitflip-a/ (8 files, each with
its reproduction block; flags.sitverb=null = unset).

## Wall (from sitverb armed leg, now the default)
National-ever 14/16, regional 16/16, lesser 16/16, full
1/16, sat 15/16 (14 lesser + 1 full, median sit ~d90),
wins 15/16, wave4 16/16, wave5 9/16 (wins before unlock),
median gameDays 90, villages lost 1/16, vp deaths 110,
starvation 10 pooled. Off leg for contrast: sat/wins 0/16,
villages lost 7/16, vp deaths 211, starvation 11 pooled.

## Instruments affected
Grep for SITVERB across scripts/: only competent.js (the
flip), sitverb-driver-20261205.js (pins =0/=1 explicitly —
unaffected), test-sim-sitverb-a.js, and this arm's new
driver/proof. balance-panel.js and sim-harness.js carry no
SITVERB reference. **Every other competent-using driver that
leaves SITVERB unset now sits and wins** where it previously
stood in front of the standing offer — that is the point of
the flip, but it changes their baselines: **future census /
off-leg measurements must pin SITVERB=0 explicitly**, and
before/after comparisons against pre-flip corpora must say
which side of the flip each leg ran on. No sibling/other-arm
drivers were edited.

## Metric review (§14)
No new bars were frozen for this flip; the sitverb prereg's
bars and NO-GO stand as recorded. Standing note carried
forward: per-100d death rates are broken for win-truncating
levers (exposure not matched) — censor both legs at the sit
dawn per seed or bar on pooled paired counts. With the verb
default, future sit work should bar on seat kind / door
variety / full-seat conversion, where the wall now sits
(14/15 wins lesser, Feared 15/15 first-option).
Convergence: converging — sitting/winning is now default
policy behavior; scale-onramp not converged until door
choice and wait-for-full legs are measured.
