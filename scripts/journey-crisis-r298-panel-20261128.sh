#!/bin/bash
# journey-crisis-r298-panel-20261128.sh — Lane B crisis r298 panel runner.
# Usage: bash scripts/journey-crisis-r298-panel-20261128.sh [pilot|after|fresh|all]
#   pilot: seeds 14599, 14600, 14601, 14603 (named days 14600 d32/d33 C3b
#     Alba pair + 14603 d83 mechanism C) into evidence/2026-11-28/, then
#     the analyzer on that dir. Expand to the full panel ONLY if the
#     pilot clears the named days.
#   after: seeds 14599-14604 (same-seed before/after; r287 AFTER on
#     identical seeds is the BEFORE) into evidence/2026-11-28/, then the
#     analyzer on that dir.
#   fresh: seeds 14611-14613 (fresh band, prereg-checked) into
#     evidence/2026-11-28/fresh/, then the analyzer on that dir.
#   all (default): pilot, then after, then fresh in order.
# The driver prints the per-seed JSON to stdout; each seed's stdout goes
# straight to its JSON file (r264 method note). Never pipe the analyzer
# through head (r264 method note: SIGPIPE truncation).
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
EVID_BASE="${EVID_BASE:-/home/hatch/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/evidence/2026-11-28}"
DRIVER="$ROOT/scripts/journey-crisis-r298-delayed-20261128.js"
ANALYZER="$ROOT/scripts/analyze-crisis-r298-delayed-20261128.js"
PHASE="${1:-all}"

run_seed() {
  local seed="$1" outdir="$2"
  mkdir -p "$outdir"
  echo "=== seed $seed -> $outdir"
  SEED="$seed" EVID="$outdir" node "$DRIVER" \
    > "$outdir/journey-crisis-r298-delayed-seed${seed}.json" \
    2> "$outdir/journey-crisis-r298-seed${seed}.stderr.log"
  echo "seed $seed exit $?"
}

run_phase() {
  local name="$1" outdir="$2"; shift 2
  for s in "$@"; do run_seed "$s" "$outdir"; done
  echo "=== analyzer on $outdir"
  node "$ANALYZER" "$outdir" > "$outdir/journey-crisis-r298-analyzer-$name.log" 2>&1
  echo "analyzer $name exit $?"
  grep -E "FIGHT-STALL SPLIT|STALL-GEOMETRY|DOWNEDTWICE|C3b-TRANSCRIPT" "$outdir/journey-crisis-r298-analyzer-$name.log" | tail -12
}

case "$PHASE" in
  pilot) run_phase pilot "$EVID_BASE" 14599 14600 14601 14603 ;;
  after) run_phase after "$EVID_BASE" 14599 14600 14601 14602 14603 14604 ;;
  fresh) run_phase fresh "$EVID_BASE/fresh" 14611 14612 14613 ;;
  all)
    run_phase pilot "$EVID_BASE" 14599 14600 14601 14603
    run_phase after "$EVID_BASE" 14599 14600 14601 14602 14603 14604
    run_phase fresh "$EVID_BASE/fresh" 14611 14612 14613
    ;;
  *) echo "usage: $0 [pilot|after|fresh|all]" >&2; exit 2 ;;
esac
