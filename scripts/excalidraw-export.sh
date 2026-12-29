#!/bin/bash

# Pick a Chromium-based browser explicitly so the CLI never falls back to Firefox,
# which macOS quarantine can block.
for CANDIDATE in \
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  "/Applications/Chromium.app/Contents/MacOS/Chromium" \
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" \
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"; do
  if [ -x "$CANDIDATE" ]; then
    export EXCALIDRAW_BROWSER_PATH="$CANDIDATE"
    echo "Using browser: $CANDIDATE"
    break
  fi
done

for FILE in content/subjects/**/*.excalidraw; do

OUT="${FILE%.excalidraw}.png"
  if [ -f "$OUT" ] && [ "$OUT" -nt "$FILE" ]; then
    echo "Skipping $FILE (up to date)"
    continue
  fi
  pnpm dlx @excalidraw/cli render "$FILE" --out "$OUT"

done