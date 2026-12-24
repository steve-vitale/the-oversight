#!/bin/bash
# usage: panel.sh <worker 0|1> <nworkers>: seeds 78001-78064 x {playloop,capable} x {A,B}, 90 days, varied landing
W=$1; N=$2
export TMP=D:/owtmp/w11 TEMP=D:/owtmp/w11 SIM_LANDING=varied DAYS=90 ARM=none
cd D:/owtmp/w11/ammo; mkdir -p out/A out/B
i=0
for S in $(seq 78001 78064); do for P in playloop capable; do for R in A B; do
  if [ $((i % N)) -eq $W ]; then
    f=out/$R/$P-$S.json
    if [ ! -s $f ]; then ROOT=D:/owtmp/w11/ammo/root$R SEED=$S POLICY=$P OUT=$f node run.js > out/$R/$P-$S.log 2>&1; echo "$R $P $S exit $?"; fi
  fi
  i=$((i+1))
done; done; done
echo WORKER $W DONE
