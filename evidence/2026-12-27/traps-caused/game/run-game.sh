# bash run-game.sh PROCS FROM TO DIR BASE ARM: the same runs again, with only a count of the game on the ground (t65.js)
cd D:/owtmp/w5; export DAYS=125 DIR=$4; mkdir -p $DIR
run(){ p=$1; s=$2; a=$3; t=$4; o=$DIR/$p-$a-$s; [ -s $o.json ] && [ -s $o.t65 ] && return; ROOT=D:/owtmp/w5/$t TRACE=D:/owtmp/w5/$o OUT=D:/owtmp/w5/$o.json SEED=$s POLICY=$p ARM=none SIM_LANDING=varied node -r ./trace6.js -r ./t62.js -r ./t65.js $t/scripts/goals-probe.js >$o.log 2>$o.err </dev/null || echo "FAILED $o"; }
export -f run
for s in $(seq $2 $3); do for p in capable playloop; do echo $p $s before $5; echo $p $s after $6; done; done | xargs -P $1 -L1 bash -c 'run $0 $1 $2 $3'
echo done game
