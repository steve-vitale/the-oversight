#!/bin/bash
# field lane: Feed it with no flat per-night count, 64-seed holdout. Baseline snap4a (73f349f3d4 game),
# candidate snap4c (the same plus the new foodStore.js and tracks.json). Non-goal seeds 72001-72064,
# playloop, none arm, 90 days, 12 at a time, under the SIM-LOCK.
cd D:/owtmp/goal/field-out/surplus; mkdir -p out7a out7c
until ( set -o noclobber; echo "field (Feed it per-night count removal: 64-seed holdout 72001-72064, baseline vs candidate, goals-probe playloop 90 days) $(date -Is)" > D:/owtmp/goal/SIM-LOCK ) 2>/dev/null; do sleep 2; done
export SIM_LANDING=varied
for a in a c; do (cd snap4$a && SEED=72001 POLICY=playloop DAYS=3 ARM=none OUT=../out7$a/smoke.json node scripts/goals-probe.js > ../out7$a/smoke.log 2>&1) || { echo "smoke $a failed"; rm -f D:/owtmp/goal/SIM-LOCK; exit 1; }; done
for s in $(seq 72001 72064); do
  for a in a c; do
    while [ $(jobs -r | wc -l) -ge 12 ]; do sleep 2; done
    ( cd snap4$a && SEED=$s POLICY=playloop DAYS=90 ARM=none OUT=../out7$a/$s.json node scripts/goals-probe.js > ../out7$a/$s.log 2>&1 ) &
  done
done
wait
rm -f D:/owtmp/goal/SIM-LOCK
echo done
