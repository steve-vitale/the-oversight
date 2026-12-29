#!/bin/bash
# line 16: Producer knowledge as sign. 64 fresh seeds 27501-27564, 150 days, playloop;
# BASE = d87b5c7861, KNOWN = candidate; one collector (BASE's scripts); counter hook read-only;
# then seed 27106 re-traced on KNOWN (say lines). Max 6 node processes.
K=D:/owtmp/goal/fights-out/known; C=$K/BASE; H=$K/hook.js; P=D:/owtmp/goal/fights-out/probe9
L=$(D:/owtmp/goal/fights-out/waitslot.sh 16 "fights (queue line 16: Producer-known-sign holdout, 64 seeds x 2)"); echo "locked $L $(date -Iseconds)"
for r in BASE KNOWN; do
  [ -f $K/out-$r/panel.json.gz ] && continue
  cd $C && TRACE=$K/trace NODE_OPTIONS="-r $H" node scripts/balance-panel.js --root $K/$r --policies playloop --seeds $(seq -s, 27501 27564) --days 150 --par 5 --out $K/out-$r > $K/log-$r.txt 2>&1; echo "$r exit=$? $(date -Iseconds)"
done
mkdir -p $K/t27106; ( cd $K/KNOWN && TRACE=$K/t27106 NOSAY= node -r $P/hook.js $C/scripts/balance-panel.js --child --root $K/KNOWN --policy playloop --seed 27106 --observe 1 --days 150 --origin "Columbus, Ohio" --landing varied > $K/t27106/case.out 2> $K/t27106/case.err; echo "exit $?" >> $K/t27106/case.err )
D:/owtmp/goal/fights-out/donelock.sh 16 "$L" "fights (queue line 16"
cd $C && node scripts/balance-panel.js compare --before $K/out-BASE/panel.json.gz --after $K/out-KNOWN/panel.json.gz --out $K/cmp > $K/cmp.log 2>&1; echo "cmp exit=$?"
echo done
