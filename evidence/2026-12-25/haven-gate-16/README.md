# Haven gate 16: terms (w8, 2026-12-25; terms approved by the lead before any run)

What is measured: the Haven gate fix (agent/w8-haven-exit) in whole runs. A
monster that chased the bearer in through Haven's gate is put back outside
with its wounds (havenGateRestore). The roaming cap now thins unhurt
strangers first and nothing in view. A monster put back at the gate has lost
the bearer for the one step out only.

## Arms and runs

- base: 73d77a9159 (the branch's base, before the fix)
- candidate: e4656d6780 (gate fix 4d9d28efe7, census ae7e3f7738, cap order
  and one-step quiet e4656d6780)
- One frozen root per arm, built from `git archive` and checked with
  verify.py: zero undeclared differences. The probe (scripts/gprobe.js, a
  copy of the tribute 16's hprobe10.js plus read-only gate counts) is
  declared.
- Seeds 81301-81316 (unspent, not goal seeds). Policies playloop and
  capable-answers. 120 days, SIM_LANDING=varied. 64 runs, 2 at a time,
  launched after the tribute 16's base arm ends.
- Read once, at the end. Raw output stays on D:; this folder gets this
  README, the results and a gzipped summary.

## Harm rule (the standing one)

Harm is either bot showing a paired 95% bootstrap interval that lies wholly
on the bad side for:
- shared-window resident-days, or
- lost Havens.

Deaths and every count below are reported, not verdicts.

## Report order

1. **Exposure first.** Gate restores per run, and the number of runs in
   which any happened. If this is small, the 16 cannot speak to safety, and
   the claim rests on the staged tests (test-haven-gate-restore.js 37/37).
2. **The harm guards** (above).
3. **Deferred thinning.** How long the roaming count stayed above the cap
   because thinning was deferred:
   - the days over the cap;
   - the longest spell over the cap;
   - whether the bearer was within 2 squares of Haven on those days.

   If a bearer who stays near home can hold the count above the cap for
   days, that is how a ring would build, and it is fixed before the 64.
4. **Watched counts:**
   - monsters within 2 squares of Haven per day (median and max);
   - fights begun on the first step out of Haven;
   - deaths in those fights;
   - flees ending inside Haven;
   - of the monsters put back, how many were met again, how many were
     thinned before being met, and how many left the world another way;
   - thinnings while monsters were in view;
   - days Haven was ringed (every open neighbour held a monster);
   - fights and flees in total.
