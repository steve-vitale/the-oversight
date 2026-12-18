#!/bin/bash
export TMP=D:/owtmp/w7 TEMP=D:/owtmp/w7
until [ -f D:/owtmp/w7/depth/NATIVEDONE ]; do sleep 20; done
export O=D:/owtmp/w7/depth/scan; mkdir -p $O
job(){ r=$1; s=$2; f=$O/$r-$s.json; [ -s $f ] && return; cd D:/owtmp/w7/depth/s-$r && SEED=$s POLICY=capable DAYS=60 OUT=$f node scripts/dprobe.js > $O/$r-$s.log 2>&1; }
export -f job
for s in 73001 73002 73003 73004 73005 73006; do for r in 84fb382e9 726a00615 fe3ce9a3d 0839ff1f4 9dc188a5c 7715e1773 390eaa055 0d9e4bf7b a396043d0 d62f27ecb b3b164196 8ce002014; do echo "$r $s"; done; done | xargs -P 3 -L 1 bash -c 'job $0 $1'
touch D:/owtmp/w7/depth/SCANDONE
