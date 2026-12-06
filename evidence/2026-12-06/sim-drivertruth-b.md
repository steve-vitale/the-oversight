# sim-drivertruth-b — evidence (narrowflip retired, narrowstay header truth)

**Verdict: GO — RETIRE narrowflip, narrowstay corrected** (frozen
prereg `sim-drivertruth-b-prereg.md` d29c7c284; build 99ac3b0c4;
base a98a321be, master had not advanced). The narrowflip driver
now refuses immediately in every env (exit 2, RETIRED message
naming substrate truth + successor narrowstay with exact legs)
instead of silently running its "default-narrow" after leg
narrow-off. Narrowstay's header and CORPSEGEAR guard message now
say default ON (was stale OFF since corpseflip), its wrong
filenames are fixed, and STAYVOICE/GRANTVOICE/GEARVOICE gained
the unset guards narrowflip already had. Proof
`test-drivertruth-b.js` **28 checks PASS** incl. broken control
and both inherited suites as subprocesses at unchanged counts
(narrowflip **43** + selftest 15, narrowstay **759** + selftest
23 + inherited 667). No corpus, no panel, no telemetry — frozen
in prereg. No src/js, policies, harness, hierarchy.js, analyzers,
or panel builders touched. Convergence: **converged** (both
flipdriver residuals closed).

## Why retire, not guard-repair (plain words)

Narrowflip priced narrow stay as the DEFAULT: NO-GO pooled
(vKill 7→8, Δ+1 vs bar ≥+2), flip reverted, concept-dead at this
effect size, third default-narrow refusal. Its after leg
(FLEESTAY unset) flipped only on flip build c4237e24c; today
unset is byte-identical to FLEESTAY=0, so both legs are the same
treatment. Broken control observed pre-build: valid after-leg
env ran exit 0 and wrote a corpus file labelled mode=after with
fleestayOn **false** — a silently mislabelled leg, worse than
flipconfirm's loud false refusal. Refusing only the after leg
would leave a runnable before leg whose pair can never exist;
repairing it would re-litigate a settled flip. The live question
(narrow opt-in vs off on current substrate) is narrowstay's
exact legs. Retirement with a truthful pointer is the honest
instrument, same shape as flipdriver.

## Frozen bars — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| R1 refusal matrix | 4 env shapes (empty; valid after trap; valid before; garbage MODE) exit 2 RETIRED + concept-dead/Δ+1 + c4237e24c + substrate truth + successor legs, zero files, banner before harness | **4/4** exit 2, all strings present; probe OUTDIR absent before/after; source-order check pass | pass |
| R2 narrowstay truth | 4 stale strings absent; header states truth; CORPSEGEAR=0/STAYVOICE=0/GRANTVOICE=0/GEARVOICE=0 refused; valid before+after pass all guards (stop only at SEEDS) | stale **0/4 present**; refusals **4/4** exit 2 truthful; valid legs **2/2** stop at "SEEDS required"; zero files | pass |
| R3 inherited suites | narrowflip 43, narrowstay 759, exit 0, no coverage dropped | **43 / 759** as proof subprocesses; narrowflip re-pins enumerated below, narrowstay suite untouched | pass |
| R4 scope | exactly 2 drivers + test-narrowflip + proof + prereg/evidence | diff = exactly those 4 files + prereg/evidence | pass |

Re-pins (test-narrowflip-b, same count 43): 2 driver-source
checks (leg-guard regexes → retired-banner-before-harness +
successor/substrate-truth) and 5 driver-refusal checks (helper
now asserts RETIRED + successor + substrate truth inside each;
labels relabelled retired). No check dropped, none added there.
One build addition beyond the prereg's enumerated change,
disclosed: narrowstay's FLEESTAY_PRESENT now also requires the
substrate gate shapes its header claims (narrow opt-in term,
STAYVOICE term, CORPSEGEAR opt-out term in villager-build.js) —
without it a future default revert would make the corrected
header lie silently again. Behavior change only if substrate
code vanishes (loud refusal, the truthful outcome); R2 matrix
unaffected.

Before/after: before, narrowflip after leg accepted and
mislabelled; narrowstay header/guard said CORPSEGEAR default OFF
while unset actually ran default ON, and voice env could be set
silently. After, narrowflip refuses truthfully everywhere;
narrowstay header, guard messages, present-check, and legs all
describe the same substrate, and valid legs still accept.

## Corpus / wall / village

None, per frozen prereg: no game code or lever changed, the
default-flip question is concept-dead, successor already
corpus-proven (narrowstay GO pooled 40, narrowflip pooled 16).
Panel/telemetry not run (no pair, no corpus; recorder-refusal
standing unchanged). Scale wall: none claimed; last measured
stands in sim-retryspam-b (national 16/16, wins 16/16, wave5
13/16, median 90.5d, lost 0).

## Sense-test (§4)

Future worker typing the old narrowflip after command gets: what
died (default flip, NO-GO price, concept-dead), why their env
cannot fix it (unset ≡ =0, both legs same treatment, flip build
named), substrate truth (both defaults with opt-out/opt-in
spellings), and exactly what to run instead leg-by-leg. A worker
reading only narrowstay's header now sets CORPSEGEAR unset
knowing it means default ON, and any voice-env slip is refused
loudly. No step requires reading evidence. Pass.

## Blanks filled / documented

Filled: both flipdriver residuals (narrowflip trap, narrowstay
stale header). Documented residuals for coordinator findings:
flipconfirm/fliprejudge RETIRED messages still point at
narrowflip as "historical … do not run its after leg" — still
truthful (it now refuses), but the pointer could name the
retirement; narrowflip/narrowstay analyzers + panel builders
remain historical, selftested, bars untouched.

## Metric review (§14)

Bars held as frozen; GO on them. Count-form refusal/accept/
suite bars are exactly the claim ("every env shape refuses or
accepts truthfully, nothing else broke"): 4/4 + 4/4 + 2/2 +
43/759 + 28/28 leaves no room to re-score. The retire-vs-repair
judgment was frozen in prereg with evidence before building.
The one disclosed build addition (present-check terms) widens
no bar and changes no verdict; it is enumerated above rather
than silently absorbed. If narrow shaping ever enlarges the
eligible pool enough to re-price the default, clone narrowstay
under its own prereg — do not resurrect narrowflip.

## Files / incidents

Prereg d29c7c284; build 99ac3b0c4. Index clobber after both
commits (staged-deleted/MM, byte-identical worktree copies),
repaired via `git ls-tree -r HEAD -- <paths> | git update-index
--add --index-info`; status verified clean on completed runs,
hash-object = HEAD blob spot-checked. Broken-control probe
corpus deleted pre-prereg, never committed. No push/bump/merge
— coordinator lands sequentially, merged locally pending ship.
