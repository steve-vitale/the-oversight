# sim-flipdriver-b — evidence (stale combined-flip drivers retired)

**Verdict: GO — RETIRE, not repair** (frozen prereg
`sim-flipdriver-b-prereg.md` 70533f247; build b6c76f75d). The
flipconfirm/fliprejudge drivers now refuse immediately in every
env (exit 2, RETIRED message naming the single-lever successors
with exact legs) instead of refusing valid current-default env
for a stale-regex reason that pointed nowhere. Proof
`test-flipdriver-b.js` **46 checks PASS** incl. broken control and
both inherited suites as subprocesses at unchanged counts
(flipconfirm **51**, fliprejudge **52**, analyzer selftests 10/12
inside them). No corpus, no panel, no telemetry — frozen in
prereg, reasons below. No src/js, policies, analyzers, or panel
builders touched. Convergence: **converged** (instrument trap
closed; combined flip stays concept-dead).

## Why retire (the call, plain words)

These drivers priced one experiment: both defaults ON together
vs both opted out. That experiment was judged twice and refused
both times (flipconfirm PILOT-NO-GO; fliprejudge combined price
lead +5, vp +1.03). Since then each lever was priced alone on
current substrate and settled: corpse-gear default ON stands
(corpseflip GO pooled, primary 2→9, lead −6), narrow stay
default OFF settled (narrowflip NO-GO pooled, Δ+1 vs bar ≥+2,
opt-in `=narrow`). The old after leg — both env vars unset — is
no longer a treatment at all; it is simply how the shipped game
runs today. Repairing the regex would resurrect an instrument
for a sum nobody acts on: corpsegear's default stands regardless
of the combined total, fleestay's default is refused regardless,
and the one marginal that could matter (narrow on top of
corpsegear-default) is already what narrowflip priced and what
the narrowstay driver prices as opt-in today. A repaired
combined driver would be a standing invitation to re-litigate a
concept-dead flip. Retirement with a truthful pointer is the
honest instrument.

## Frozen bars — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| R1 refusal matrix | 2 drivers × 4 env shapes (empty; valid current-default after + substrate pins; before both opt-outs; garbage MODE) = 8/8 exit 2, RETIRED, 3 successors named, substrate truth stated, zero files written | **8/8** exit 2; every stderr carries RETIRED + concept-dead + corpseflip/narrowstay/narrowflip + "CORPSEGEAR default ON" / "FLEESTAY default OFF" + narrowflip flip-build caveat (c4237e24c); probe OUTDIR absent after all 8 | pass |
| R2 inherited suites | flipconfirm 51, fliprejudge 52, exit 0, no coverage dropped | **51 / 52** exit 0 as proof subprocesses (counts unchanged from flipproof; refusal pins relabeled stale→retired, same refusal-check count 5/6, helper now also asserts successors + substrate truth inside each check) | pass |
| R3 proof | test-flipdriver-b all pass, broken control first | **46/46**: dead `FLEESTAY === '0'` term absent from fieldFights.js while both drivers' historical `FLEESTAY_PRESENT` still demands it; substrate gate pins; banner before harness load (source order); matrix; successor leg pins read from successor sources; suites | pass |
| R4 scope | only 2 drivers + 2 suites + proof + evidence | diff = exactly those 5 files + prereg/evidence; analyzers/panel builders/src/policies byte-untouched | pass |

Before/after behavior: before, valid current-default after env
(full substrate pins, both lever vars unset) was refused with
"FLEESTAY lever code + expedition tag must be present" — false
(the code is present; the regex demanded a dead gate term) and
actionable nowhere. After, the same env — and every other env —
is refused with the true reason and three named instruments with
exact legs. Refusal is unconditional and happens before
harness/policy load, so it cannot be bypassed by env shaping and
cannot write corpus files.

Successor pointers, verified against successor sources in the
proof (not just asserted in prose): corpseflip driver guards
before `CORPSEGEAR=0` / after UNSET / `FLEESTAY=0` pinned;
narrowstay guards before `FLEESTAY=0` / after `FLEESTAY=narrow`
(CORPSEGEAR unset both legs = default ON today); narrowflip
guards before `FLEESTAY=0` / after UNSET with its own header
caveat that the after leg only flips on flip build c4237e24c —
the RETIRED message repeats that caveat so the pointer does not
create a new trap.

## Corpus / wall / village

None, per frozen prereg: no game code or lever changed, the
combined experiment is concept-dead, and successor instruments
are already corpus-proven on this substrate (corpseflip pooled
16; flipproof cloned-driver pilot 8 paired, takes 27, stay fires
0; narrowflip pooled 16). Spending a fresh band re-proving
successors to decorate a retirement — on competent.js while Loop
A edits it — would measure nothing in question. Scale wall: no
corpus leg, none claimed; last measured wall stands in
sim-flipproof-b (national 0/8 both legs, wins 6/8, wave5
1/8→2/8, median 94d→92d). Panel/telemetry: not run, same reason
(no before/after pair exists); telemetry recorder-refusal
standing unchanged, baseline not re-seeded.

## Sense-test (§4)

Read both RETIRED messages as the future worker who just typed
the old command: it says what died (combined flip, judged twice,
concept-dead with the price), what the substrate is now (both
defaults with opt-out/opt-in spellings), why their env cannot
fix it (both-unset is the shipped defaults; dead regex term),
and exactly what to run instead, leg by leg, including the one
caveat that could bite (narrowflip after leg). No step requires
reading evidence to act. Pass.

## Blanks filled / documented

Filled: the dead-instrument trap (flipproof residual #3) — a
future worker now gets a loud, truthful refusal pointing at the
right instrument instead of a false "lever code must be present"
stop. Documented residuals (outside this arm's area, proposed
findings in report): narrowstay driver header still says
"CORPSEGEAR unset (OFF)" — stale since corpseflip (unset is ON
today; its legs are still correct for narrow-on-current-
substrate, the header sentence is not); narrowflip driver
accepts its after-leg env on current substrate where unset no
longer flips (header warns, guard does not refuse — same trap
class, smaller); flipconfirm/fliprejudge analyzers + panel
builders remain historical, selftested, bars untouched.

## Metric review (§14)

Bars held as frozen; GO on them. Count-form refusal/suite bars
were the right instrument for a retirement: the claim is "every
env shape refuses truthfully and nothing else broke," and 8/8 +
51/52 + 46/46 is exactly that claim with no room to re-score.
The one judgment the counts cannot make — retire vs repair —
was frozen in the prereg with evidence before building, per
§14a: combined flip CONCEPT-DEAD, successors cover every live
question. If a future arm ever needs a combined interaction
price, it should clone a successor under its own prereg and
name, not resurrect these drivers.

## Files / incidents

Prereg 70533f247; build b6c76f75d (both driver banners, both
suite re-pins, proof). Index clobber after prereg and build
commits (staged-deleted/MM with byte-identical worktree copies),
repaired via `git ls-tree -r HEAD -- <paths> | git update-index
--add --index-info` each time; status verified clean on
completed runs, hash-object = HEAD blob spot-checked. Proof
re-run green post-commit. `check.js --only flipdriver` /
`--only flipconfirm`: 0 scripts (not on green list), no claim
made from it. No push/bump/merge — coordinator lands
sequentially, merged locally pending ship.
