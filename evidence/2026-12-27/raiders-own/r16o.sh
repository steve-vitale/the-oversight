# r16o.sh <policy> <first> <last> [folder] [days]: owna = the base, ownb = raiders' belongings, ownc = and the defenders fetch theirs
source D:/owtmp/w15/env.sh; O=D:/owtmp/w15/${4:-own16}; mkdir -p $O; K=D:/owtmp/w15/ownkit; mkdir -p D:/owtmp/w15/arms7/none
for s in $(seq $2 $3); do for a in a b c; do n=$a-$1-$s; [ -s $O/$n.json ] && continue; cd D:/owtmp/w15/own$a
  ARMDIR=D:/owtmp/w15/arms7/none SEED=$s POLICY=$1 DAYS=${5:-125} SIM_LANDING=varied DOUT=$O/$n.jsonl DOWN=$O/$n.own OUT=$O/$n.tmp node -r $K/hook7.js -r $K/hookown.js scripts/goals-probe.js > $O/$n.log 2>&1 < /dev/null && mv $O/$n.tmp $O/$n.json || echo "$n failed" >> $O/failed.txt
done; done; cat $O/failed.txt 2>/dev/null; echo "$1 over"
