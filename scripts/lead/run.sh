#!/usr/bin/env bash
# Rerun the E1 measurements (docs/proposals/LEAD_SPEC.md). About 25 minutes, one headless browser at a time.
#   npx vite --port 5181 --strictPort --host 127.0.0.1 &
#   bash scripts/lead/run.sh http://127.0.0.1:5181 <outDir> [url of a second server on commit 31aa3f6]
# Writes <outDir>/baseline.json and <outDir>/baseline.png; compare them with docs/proposals/lead/.
set -e
cd "$(dirname "$0")/../.."
URL=$1; OUT=$2; URL31=$3
[ -n "$URL" ] && [ -n "$OUT" ] || { echo "usage: run.sh <url> <outDir> [url31]"; exit 1; }
export NODE_PATH=${NODE_PATH:-$(npm root -g)}
mkdir -p "$OUT/head" "$OUT/head2"
M="node scripts/lead/measure.cjs"
node scripts/isle_checks.cjs "$URL" > "$OUT/isle_head.txt" || true
for k in tama monay ribcage s3; do $M "$URL" "$OUT/head" stills:$k; $M "$URL" "$OUT/head" counts:$k; done
$M "$URL" "$OUT/head" cpu:tama cpu:s3 isles
$M "$URL" "$OUT/head2" cpu:tama cpu:s3
if [ -n "$URL31" ]; then
  node scripts/isle_checks.cjs "$URL31" > "$OUT/isle_31.txt" || true
  $M "$URL31" "$OUT/at31" isles
fi
node scripts/lead/merge.cjs "$OUT"
python3 scripts/lead/sheet.py "$OUT/head" "$OUT/baseline.png"
