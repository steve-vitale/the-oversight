#!/bin/bash
# runoneM.sh <arm O2|M> <seed> <policy>: the millet and sorghum 16, Sahel, probe v5.
export TMP=D:/owtmp/w11 TEMP=D:/owtmp/w11
a=$1; s=$2; p=$3; o=D:/owtmp/w11/arms/outM/$a-$p-$s.json
[ -f "$o" ] && exit 0
unset PACK_EAT
for t in 1 2; do
  node D:/owtmp/w11/arms/armprobe5.js D:/owtmp/w11/arm$a $s $p 120 africa_sahel_savanna $o > D:/owtmp/w11/arms/outM/$a-$p-$s.try$t.log 2>&1 && { echo "OK $a $p $s"; exit 0; }
done
echo "CRASH $a $p $s"
