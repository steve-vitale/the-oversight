# r16r.sh <policy> <first> <last> "<arms>" <folder> [days]
source D:/owtmp/w15/env.sh; O=D:/owtmp/w15/$5; mkdir -p $O; cd D:/owtmp/w15/base04
for s in $(seq $2 $3); do for a in $4; do n=$a-$1-$s; [ -s $O/$n.json ] && continue
  ARMDIR=D:/owtmp/w15/arms7/$a SEED=$s POLICY=$1 DAYS=${6:-125} SIM_LANDING=varied DOUT=$O/$n.jsonl OUT=$O/$n.tmp node -r D:/owtmp/w15/hook7.js scripts/goals-probe.js > $O/$n.log 2>&1 < /dev/null && mv $O/$n.tmp $O/$n.json || echo "$n failed" >> $O/failed.txt
done; done; echo "$1 done" >> $O/done.txt; cat $O/failed.txt 2>/dev/null; echo "$1 over"
