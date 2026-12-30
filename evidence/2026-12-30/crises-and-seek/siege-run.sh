#!/bin/bash
# Siege/blood-on-air census (line $1): read-only hook on the frozen tip efcad089fe, playloop, 32 seeds 27901-27932, 150 days.
S=D:/owtmp/goal/fights-out/siege; R=$S/TIP
if [ -f $S/runner.pid ] && kill -0 $(awk '{print $2}' $S/runner.pid) 2>/dev/null; then echo "live runner, exit"; exit 1; fi
echo "pid $$" > $S/runner.pid
L=$(D:/owtmp/goal/fights-out/waitslot.sh $1 "fights (queue line $1: siege/blood-on-air census, 32 cases)"); echo "locked $L $(date -Iseconds)"
cd $R && TRACE=$S/out NODE_OPTIONS="-r $S/hook.js" node scripts/balance-panel.js --root $R --policies playloop --seeds $(seq -s, 27901 27932) --days 150 --par 5 --case-timeout 1800 --out $S/panel > $S/panel.log 2>&1; echo "panel exit=$? $(date -Iseconds)"
D:/owtmp/goal/fights-out/donelock.sh $1 "$L" "fights (queue line $1"
echo done $(date -Iseconds)
