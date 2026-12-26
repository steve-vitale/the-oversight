#!/bin/bash
# posts3 16: A=p3a (d53a245ff0, lead/next) vs B=p3b (36371bb9e6, A + the post rule), seeds 75801-75816
cd D:/owtmp/w12; export TMP=D:/owtmp/w12 TEMP=D:/owtmp/w12 SIM_LANDING=varied
O=D:/owtmp/w12/q16; mkdir -p $O/p3a $O/p3b
one(){ arm=$1 pol=$2 s=$3 obs=$4; f=$O/$arm/$pol-$s-obs$obs; [ -s $f.json ] && return
  if [ $obs = 1 ]; then pre="-r D:/owtmp/w12/obs/post3-panel.js"; else pre=""; fi
  (cd D:/owtmp/w12/roots/$arm && ROOT=D:/owtmp/w12/roots/$arm PKGOUT=$f.pkg.json OUT=$f.json SEED=$s DAYS=90 POLICY=$pol ARM=none node $pre scripts/goals-probe.js > $f.log 2>&1) || echo "FAIL $arm $pol $s $obs"; }
if [ "$1" = neutral ]; then for arm in p3a p3b; do for pol in capable playloop; do one $arm $pol 75801 0; one $arm $pol 75801 1; done; done; echo NEUTRALDONE; exit; fi
for s in $(seq 75801 75816); do for arm in p3a p3b; do for pol in capable playloop; do one $arm $pol $s 1; done; done; done
echo Q16DONE
