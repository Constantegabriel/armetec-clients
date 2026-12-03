#!/usr/bin/env bash
# Film 02 stills at given SECONDS: scripts/film02/stills.sh out.jpg 1.0 3.9 ...
set -e
cd "$(dirname "$0")/../.."
OUTJ=$1; shift
export REMOTION_BROWSER=${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
mkdir -p out/f2
npx remotion bundle --out-dir=out/bundle >/dev/null 2>&1
files=()
for s in "$@"; do
  fr=$(python3 -c "print(round($s*60))")
  npx remotion still out/bundle ArmeTecFilm02 "out/f2/$s.jpg" --frame="$fr" --scale=0.5 --jpeg-quality=85 2>&1 | grep -iE "^error|Error:" | head -3 || true
  files+=("out/f2/$s.jpg")
done
python3 scripts/contact.py "$OUTJ" "${files[@]}"
