#!/usr/bin/env bash
# SIM-QUEUE line 22: the fixed skills arm (goals-probe.js of 6a2b469ced) on base 9866ae3414 (git archive in h7/root, no long branch), skills-make-or-break, playloop+capable, 50101-50164, par 6.
cd D:/owtmp/goal/long-out/h7/root; H=D:/owtmp/goal/long-out/h7; Q=D:/owtmp/goal/SIM-QUEUE; L=""
myturn() { grep -v '^#' $Q | grep -v ' done$' | head -3 | grep -q "^22 long .*skills arm base compare"; }
MSG="long (SIM-QUEUE line 22: skills arm base compare, 9866ae3414 + fixed goals-probe, 6 processes)"
set -C
while [ -z "$L" ]; do
  if myturn; then for f in SIM-LOCK SIM-LOCK-2 SIM-LOCK-3; do if (echo "$MSG $(date -Iseconds)" > D:/owtmp/goal/$f) 2>/dev/null; then L=D:/owtmp/goal/$f; break; fi; done; fi
  [ -z "$L" ] && sleep 20
done
set +C
echo "locked $L $(date -Iseconds)"
node scripts/goals-eval.js --goal skills-make-or-break --policies playloop,capable --seeds $(seq -s, 50101 50164) --par 6 --no-confirm --out $H/base > $H/base.txt 2>&1
echo "end exit=$? $(date -Iseconds)"
sed -i "/^22 long .*skills arm base compare/s/\$/ done/" $Q
rm -f $L; echo "unlocked $L $(date -Iseconds)"
