#!/bin/bash
# SAFE-COMMIT (Steve 2026-10-07): race-proof commit for the hot shared tree.
# Uses a private index so sibling-staged changes can't leak into your commit.
# REFUSES to commit if the diff shows mass deletions (>50 lines in src/) —
# that's the stale-tree revert signature. Override with --force-delete.
#
# Usage: scripts/safe-commit.sh "commit message" -- path/to/file1 path/to/file2
#        scripts/safe-commit.sh "commit message" --force-delete -- path/...
set -euo pipefail
cd "$(dirname "$0")/.."

FORCE_DELETE=0
if [ "${1:-}" = "--force-delete" ]; then
  FORCE_DELETE=1
  shift
fi

MSG="$1"
shift
if [ "${1:-}" = "--paths-file" ]; then
  # NUL-delimited paths avoid Windows' command-line length limit on a merge.
  mapfile -d '' -t PATHS < "$2"
  shift 2
  if [ "$#" -ne 0 ]; then echo "ERROR: extra arguments after --paths-file"; exit 1; fi
else
  if [ "${1:-}" = "--" ]; then shift; fi
  PATHS=("$@")
fi

if [ ${#PATHS[@]} -eq 0 ]; then
  echo "ERROR: no paths specified. Use: safe-commit.sh \"msg\" -- path/..."
  exit 1
fi

do_commit() {
# Build on a private index from current HEAD (per-attempt, so a retry
# never reuses a flap-damaged index file)
IDX="/tmp/idx-safecommit-$$-$ATTEMPT"
REAL_INDEX=$(git rev-parse --git-path index)
export GIT_INDEX_FILE="$IDX"
BASE=$(git rev-parse HEAD)
# Preserve a real in-progress merge's ancestry. Never silently flatten it.
PARENTS=(-p "$BASE")
MERGE_FILE=$(git rev-parse --git-path MERGE_HEAD)
MERGE_PARENTS=()
if [ -f "$MERGE_FILE" ]; then
  if [ -n "$(GIT_INDEX_FILE="$REAL_INDEX" git ls-files -u)" ]; then
    echo "ERROR: resolve and stage every merge conflict before safe-commit"
    exit 1
  fi
  while IFS= read -r parent; do
    git cat-file -e "$parent^{commit}"
    MERGE_PARENTS+=("$parent")
    PARENTS+=(-p "$parent")
  done < "$MERGE_FILE"
fi
git read-tree "$BASE"

# Read metadata once: large reconciliations otherwise fork Git per path just
# to rediscover the same modes and sparse entries.
declare -A BASE_MODES=() INDEX_MODES=() INDEX_HASHES=() SKIP_FILES=()
git ls-tree -rz "$BASE" > "$IDX.base-modes"
while IFS= read -r -d '' row; do
  meta=${row%%$'\t'*}; entry=${row#*$'\t'}
  mode=${meta%% *}
  BASE_MODES["$entry"]="$mode"
done < "$IDX.base-modes"
GIT_INDEX_FILE="$REAL_INDEX" git ls-files -s -z > "$IDX.real-entries"
while IFS= read -r -d '' row; do
  meta=${row%%$'\t'*}; entry=${row#*$'\t'}
  mode=${meta%% *}; rest=${meta#* }; hash=${rest%% *}
  INDEX_MODES["$entry"]="$mode"; INDEX_HASHES["$entry"]="$hash"
done < "$IDX.real-entries"
GIT_INDEX_FILE="$REAL_INDEX" git ls-files -v -z > "$IDX.sparse-entries"
while IFS= read -r -d '' row; do
  if [[ "$row" = 'S '* ]]; then SKIP_FILES["${row:2}"]=1; fi
done < "$IDX.sparse-entries"

# Build the same exact entries in one index update. Rewriting the entire
# private index per sparse path makes large reconciliations needlessly slow.
: > "$IDX.entries"
for p in "${PATHS[@]}"; do
  if [ -e "$p" ]; then
    HASH=$(git hash-object -w "$p")
    MODE=${BASE_MODES[$p]:-${INDEX_MODES[$p]:-100644}}
    printf '%s %s\t%s\0' "$MODE" "$HASH" "$p" >> "$IDX.entries"
  else
    # A sparse incoming merge entry is intentionally absent from disk. Keep
    # its reviewed blob/mode from the real index; absence is not a deletion.
    if [ -n "${SKIP_FILES[$p]:-}" ]; then
      MODE=${INDEX_MODES[$p]}; HASH=${INDEX_HASHES[$p]}
      printf '%s %s\t%s\0' "$MODE" "$HASH" "$p" >> "$IDX.entries"
      continue
    fi
    # Path deleted from the worktree but tracked in HEAD: stage the deletion
    # (#762: kill-commits came out empty because deletions were never staged).
    if [ -n "${BASE_MODES[$p]:-}" ]; then
      printf '0 %040d\t%s\0' 0 "$p" >> "$IDX.entries"
    else
      echo "WARNING: $p does not exist and is not tracked, skipping"
    fi
  fi
done
git update-index -z --index-info < "$IDX.entries"

# MASS-DELETION GUARD: compare private index to base
DELETED_LINES=$(git diff --cached --numstat "$BASE" -- src/ | awk '$2 ~ /^[0-9]+$/ {sum += $2} END {print sum+0}')
if [ "$DELETED_LINES" -gt 50 ] && [ "$FORCE_DELETE" -eq 0 ]; then
  echo ""
  echo "REFUSED: this commit deletes $DELETED_LINES lines in src/."
  echo "This is the stale-tree revert signature. If this is intentional,"
  echo "re-run with --force-delete."
  echo ""
  git diff --cached --stat "$BASE" -- src/ | tail -10
  rm -f "$IDX"
  exit 1
fi

# Verify HEAD didn't move
CURRENT=$(git rev-parse HEAD)
if [ "$CURRENT" != "$BASE" ]; then
  echo "ERROR: HEAD moved during commit ($BASE -> $CURRENT). Aborting."
  rm -f "$IDX"
  exit 1
fi

# Commit and update
TREE=$(git write-tree)
NEW_SHA=$(git commit-tree "$TREE" "${PARENTS[@]}" -m "$MSG")
git update-ref refs/heads/$(git branch --show-current) "$NEW_SHA" "$BASE"
rm -f "$IDX"

echo "Committed $NEW_SHA"
echo "$MSG"

}  # end do_commit

# EPERM RETRY DRIVER (2026-11-04 flap): retry the commit ONLY when the failure
# carries the write-flap signature. All other failures (mass-deletion refusal,
# HEAD moved, no paths) print their output and exit 1 unchanged.
ATTEMPT=1
while [ "$ATTEMPT" -le 6 ]; do
  if OUT=$( ( do_commit ) 2>&1 ); then
    printf '%s\n' "$OUT"
    rm -f /tmp/idx-safecommit-$$-*
    exit 0
  fi
  if ! printf '%s' "$OUT" | grep -qE 'Operation not permitted|write error'; then
    printf '%s\n' "$OUT"
    rm -f /tmp/idx-safecommit-$$-*
    exit 1
  fi
  echo "safe-commit: EPERM flap on attempt $ATTEMPT, retrying in 20s..." >&2
  rm -f /tmp/idx-safecommit-$$-*
  ATTEMPT=$((ATTEMPT + 1))
  sleep 20
done
printf '%s\n' "$OUT"
rm -f /tmp/idx-safecommit-$$-*
exit 1
