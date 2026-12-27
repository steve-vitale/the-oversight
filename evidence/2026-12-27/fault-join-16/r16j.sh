# r16j.sh <policy> <first> <last> [folder] [days]: base = j16b, join = j16n, whole frozen checkouts
source D:/owtmp/w15/env.sh; O=D:/owtmp/w15/${4:-j16}; mkdir -p $O
for s in $(seq $2 $3); do for a in base join; do n=$a-$1-$s; [ -s $O/$n.json ] && continue
  cd D:/owtmp/w15/$([ $a = base ] && echo j16b || echo j16n)
  SEED=$s POLICY=$1 DAYS=${5:-125} SIM_LANDING=varied DOUT=$O/$n.hook.json OUT=$O/$n.tmp node -r D:/owtmp/w15/hook8.js scripts/goals-probe.js > $O/$n.log 2>&1 < /dev/null && mv $O/$n.tmp $O/$n.json || echo "$n failed" >> $O/failed.txt
done; done; cat $O/failed.txt 2>/dev/null; echo "$1 over"
