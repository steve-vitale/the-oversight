#!/bin/bash
export TMP=D:/owtmp/w7 TEMP=D:/owtmp/w7
until [ -f D:/owtmp/w7/depth/HOLDDONE ]; do sleep 20; done
export O=D:/owtmp/w7/depth/ext; mkdir -p $O
job(){ r=$1; s=$2; f=$O/$r-$s.json; [ -s $f ] && return; cd D:/owtmp/w7/depth/s-$r && SEED=$s POLICY=capable DAYS=120 OUT=$f node scripts/dprobe.js > $O/$r-$s.log 2>&1; }
export -f job
for s in 73001 73002 73003 73004 73005 73006; do for r in 390eaa055 a396043d0 d62f27ecb 8ce002014; do echo "$r $s"; done; done | xargs -P 3 -L 1 bash -c 'job $0 $1'
touch D:/owtmp/w7/depth/EXTDONE
