#!/bin/bash
# run.sh JOBS W: lines "arm policy seed" -> out/ARM-POLICY-SEED.json (gsprobe2), W at a time, in the one root (patched to the arm first)
export TMP=D:/owtmp/w8 TEMP=D:/owtmp/w8 SIM_LANDING=varied
J=$1; W=${2:-2}; N=$(wc -l < $J); D=${DAYS:-120}; mkdir -p D:/owtmp/w8/gs16/out
work(){ i=$1; while [ $i -le $N ]; do set -- $(sed -n "${i}p" $J); A=$1; P=$2; S=$3
  OUT=D:/owtmp/w8/gs16/out/$A-$P-$S.json
  [ -s $OUT ] || SEED=$S POLICY=$P DAYS=$D ARM=none OUT=$OUT.part timeout 3600 node D:/owtmp/w8/gs16/root/scripts/gsprobe2.js >/dev/null 2>$OUT.err && [ -s $OUT.part ] && mv $OUT.part $OUT
  i=$((i+W)); done; }
for k in $(seq 1 $W); do work $k & done; wait; echo "done $J"
