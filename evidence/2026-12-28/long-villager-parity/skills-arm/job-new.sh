#!/usr/bin/env bash
# The fixed skills arm (6a2b469ced): skills-make-or-break, playloop and capable, 64 confirmation seeds.
cd D:/owtmp/goal/long; H=D:/owtmp/goal/long-out/h6; Q=D:/owtmp/goal/SIM-QUEUE; L=""
line() { grep -v '^#' $Q | grep -v ' done$' | head -3 | grep -E "^[0-9a-z]+ +long .*skills" | head -1; }
set -C
while [ -z "$L" ]; do
  N=$(line); if [ -n "$N" ]; then for f in SIM-LOCK SIM-LOCK-2 SIM-LOCK-3; do if (echo "long ($N; agent/goal-long $(git rev-parse --short HEAD), 6 processes) $(date -Iseconds)" > D:/owtmp/goal/$f) 2>/dev/null; then L=D:/owtmp/goal/$f; break; fi; done; fi
  [ -z "$L" ] && sleep 20
done
set +C
ID=$(echo "$N" | awk '{print $1}')
echo "locked $L line $ID $(date -Iseconds) $(git rev-parse HEAD)"
node scripts/goals-eval.js --goal skills-make-or-break --policies playloop,capable --seeds $(seq -s, 50101 50164) --par 6 --no-confirm --out $H/new > $H/new.txt 2>&1
echo "end exit=$? $(date -Iseconds)"
sed -i "/^$ID .*long/s/\$/ done/" $Q
rm -f $L; echo "unlocked $L $(date -Iseconds)"
