#!/bin/bash
# Beast Calm herd 16: neutrality, then seeds 79601-79616 x 4 policies x base/cand. Three processes at most. Resumable.
B=D:/owtmp/w13/bc; mkdir -p $B/panel; cd $B
: > $B/neutral.log
for arm in base cand; do
  ( cd $B/root-$arm; SIM_LANDING=varied POLICY=playloop SEED=79699 DAYS=120 OUT=$B/n-$arm-plain.json node scripts/goals-probe.js 2>/dev/null; echo "$arm plain rc=$?" >> $B/neutral.log ) &
  ( cd $B/root-$arm; SIM_LANDING=varied POLICY=playloop SEED=79699 DAYS=120 OUT=$B/n-$arm-obs.json node scripts/goals-probe-bc.js 2>/dev/null; echo "$arm obs rc=$?" >> $B/neutral.log ) &
  wait
  node -e "const f=p=>{const j=require(p);delete j.evocount;delete j.gc;return JSON.stringify(j)};console.log('$arm',f('$B/n-$arm-plain.json')===f('$B/n-$arm-obs.json')?'IDENTICAL':'DIFFER')" >> $B/neutral.log
done
grep -q DIFFER $B/neutral.log && { echo STOPPED >> $B/neutral.log; exit 1; }
echo NEUTRAL >> $B/neutral.log
for arm in base cand; do for pol in capable playloop maker caregiver; do for s in $(seq 79601 79616); do echo "$arm $pol $s"; done; done; done | \
xargs -P 3 -L 1 bash -c 'o=$0-$1-$2.json; [ -s D:/owtmp/w13/bc/panel/$o ] && exit 0; cd D:/owtmp/w13/bc/root-$0; SIM_LANDING=varied POLICY=$1 SEED=$2 DAYS=120 OUT=D:/owtmp/w13/bc/panel/$o.tmp node scripts/goals-probe-bc.js 2> D:/owtmp/w13/bc/panel/$0-$1-$2.err; rc=$?; [ $rc = 0 ] && mv D:/owtmp/w13/bc/panel/$o.tmp D:/owtmp/w13/bc/panel/$o; echo "$0 $1 $2 rc=$rc $(date +%H:%M)" >> D:/owtmp/w13/bc/panel/done.log'
echo ALLDONE >> D:/owtmp/w13/bc/panel/done.log
