cd D:/owtmp/w13/hd/root
lane() { for job in "$@"; do set -- $job; p=$1; s=$2; o=D:/owtmp/w13/hd/panel2/$p-$s.json; [ -s $o ] && continue; SIM_LANDING=varied POLICY=$p SEED=$s DAYS=120 OUT=$o node scripts/goals-probe-hm.js 2>D:/owtmp/w13/hd/panel2/$p-$s.err; echo "$p $s rc=$?" >> D:/owtmp/w13/hd/panel2/done.txt; done; }
A=(); B=(); i=0
for s in $(seq 79201 79216); do for p in capable playloop maker caregiver; do if [ $((i%2)) = 0 ]; then A+=("$p $s"); else B+=("$p $s"); fi; i=$((i+1)); done; done
lane "${A[@]}" & lane "${B[@]}"; wait
