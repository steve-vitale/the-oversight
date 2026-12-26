#!/bin/bash
# runoneN.sh <arm O3|N> <seed> <policy> <region>: the manioc 16, probe v6.
export TMP=D:/owtmp/w11 TEMP=D:/owtmp/w11
a=$1; s=$2; p=$3; r=$4; o=D:/owtmp/w11/arms/outN/$a-$p-$s.json
mkdir -p D:/owtmp/w11/arms/outN; [ -f "$o" ] && exit 0
unset PACK_EAT CAP_NOSTANDHOME COMPETENT_NODAYEND_HOME
for t in 1 2; do
  node D:/owtmp/w11/arms/armprobe6.js D:/owtmp/w11/arm$a $s $p 120 $r $o > D:/owtmp/w11/arms/outN/$a-$p-$s.try$t.log 2>&1 && { echo "OK $a $p $s"; exit 0; }
done
echo "CRASH $a $p $s"
