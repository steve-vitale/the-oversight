#!/bin/bash
# Panic read 16: neutrality, then seeds 92710-92725 x 4 policies x base/cand.
# P processes at most (default 2, the lead's cap while the ship path runs). Resumable.
B=D:/owtmp/w13/pr; P=${P:-2}; mkdir -p $B/panel; : > $B/neutral.log
for arm in base cand; do
  ( cd $B/root-$arm; SIM_LANDING=varied POLICY=playloop SEED=92799 DAYS=120 OUT=$B/n-$arm-plain.json node scripts/goals-probe.js 2>/dev/null; echo "$arm plain rc=$?" >> $B/neutral.log ) &
  ( cd $B/root-$arm; SIM_LANDING=varied POLICY=playloop SEED=92799 DAYS=120 OUT=$B/n-$arm-obs.json node scripts/goals-probe-pr.js 2>/dev/null; echo "$arm obs rc=$?" >> $B/neutral.log ) &
  wait
  node -e "const f=p=>{const j=require(p);delete j.pr;return JSON.stringify(j)};console.log('$arm',f('$B/n-$arm-plain.json')===f('$B/n-$arm-obs.json')?'IDENTICAL':'DIFFER')" >> $B/neutral.log
done
grep -q DIFFER $B/neutral.log && { echo STOPPED >> $B/neutral.log; exit 1; }
echo NEUTRAL >> $B/neutral.log
for arm in base cand; do for pol in capable playloop maker caregiver; do for s in $(seq 92710 92725); do echo "$arm $pol $s"; done; done; done | \
xargs -P $P -L 1 bash -c 'o=$0-$1-$2.json; [ -s D:/owtmp/w13/pr/panel/$o ] && exit 0; cd D:/owtmp/w13/pr/root-$0; SIM_LANDING=varied POLICY=$1 SEED=$2 DAYS=120 OUT=D:/owtmp/w13/pr/panel/$o.tmp node scripts/goals-probe-pr.js 2> D:/owtmp/w13/pr/panel/$0-$1-$2.err; rc=$?; [ $rc = 0 ] && mv D:/owtmp/w13/pr/panel/$o.tmp D:/owtmp/w13/pr/panel/$o; echo "$0 $1 $2 rc=$rc $(date +%H:%M)" >> D:/owtmp/w13/pr/panel/done.log'
echo ALLDONE >> D:/owtmp/w13/pr/panel/done.log
