#!/usr/bin/env bash
# Link formation and judge log, panel child, 4 seeds x base/cand (diagnostic mutant only logs). SIM-QUEUE line 3b.
H3=D:/owtmp/goal/long-out/h3; Q=D:/owtmp/goal/SIM-QUEUE; mkdir -p $H3/lg3; rm -f $H3/lg3/*
myturn() { [ "$(grep -v '^#' $Q | grep -v ' done' | head -1 | cut -c1-3)" = "3d " ]; }
set -C; until myturn && (echo "long (queue 3d: link-formation log, panel child, 4 seeds x 2 roots, 120 days) $(date -Iseconds)" > D:/owtmp/goal/SIM-LOCK) 2>/dev/null; do sleep 5; done; set +C
echo "locked $(date -Iseconds)"
for s in 63101 63108 63132 63149; do for arm in base cand; do R=D:/owtmp/goal/long-out/h2/cand; [ $arm = base ] && R=D:/owtmp/goal/long-out/base945
  (cd $R && SIM_MUTANT=$H3/m-log3.json SIM_LANDING=varied SCALE_LOG=$H3/lg3/$arm-$s.jsonl NODE_OPTIONS="--require $H3/lg-hook.js" node D:/owtmp/goal/long/scripts/balance-panel.js --child --root $R --policy playloop --seed $s --observe 1 --days 120 --landing varied > $H3/lg3/$arm-$s.out 2>&1) &
done; wait; done
sed -i "s/^\(3d .*\)$/\1 done/" $Q
rm -f D:/owtmp/goal/SIM-LOCK; echo "unlocked $(date -Iseconds)"
