#!/usr/bin/env bash
# SIM-QUEUE line 20: skills-make-or-break (playloop) on the 64 confirmation seeds, three arms: tip, tip without C31, tip without C32 (SIM_MUTANT, mutant-fs for data); then the leak probe (what the skills arm leaves), seeds 63101-63104, none/skills, 90 days.
cd D:/owtmp/goal/long; H=D:/owtmp/goal/long-out/h5; Q=D:/owtmp/goal/SIM-QUEUE; TAG="skills-make-or-break"; L=""
myturn() { grep -v '^#' $Q | grep -v ' done$' | head -3 | grep -q "^20 .*long.*$TAG"; }
MSG="long (SIM-QUEUE line 20: $TAG ablation, playloop, 64 confirm seeds x 3 arms + leak probe, agent/goal-long $(git rev-parse --short HEAD), 6 processes)"
set -C
while [ -z "$L" ]; do
  if myturn; then for f in SIM-LOCK SIM-LOCK-2 SIM-LOCK-3; do if (echo "$MSG $(date -Iseconds)" > D:/owtmp/goal/$f) 2>/dev/null; then L=D:/owtmp/goal/$f; break; fi; done; fi
  [ -z "$L" ] && sleep 20
done
set +C
echo "locked $L $(date -Iseconds) $(git rev-parse HEAD)"
SEEDS=$(seq -s, 50101 50164)
for arm in tip noc31 noc32; do
  echo "start $arm $(date -Iseconds)"
  if [ $arm = tip ]; then node scripts/goals-eval.js --goal $TAG --policies playloop --seeds $SEEDS --par 6 --no-confirm --out $H/$arm > $H/$arm.txt 2>&1; rc=$?
  else SIM_MUTANT=$H/m-$arm.json NODE_OPTIONS="--require D:/owtmp/goal/long/scripts/lib/mutant-fs.js" node scripts/goals-eval.js --goal $TAG --policies playloop --seeds $SEEDS --par 6 --no-confirm --out $H/$arm > $H/$arm.txt 2>&1; rc=$?; fi
  echo "end $arm exit=$rc $(date -Iseconds)"
done
echo "start leak $(date -Iseconds)"
: > $H/leak.jsonl
for a in none skills; do for s in 63101 63102 63103 63104; do node $H/leak.js $s $a 90 >> $H/leak.jsonl 2>> $H/leak.err & done; wait; done
echo "end leak $(date -Iseconds)"
sed -i "/^20 .*$TAG/s/\$/ done/" $Q
rm -f $L; echo "unlocked $L $(date -Iseconds)"
