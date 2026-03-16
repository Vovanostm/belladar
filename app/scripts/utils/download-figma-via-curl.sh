#!/usr/bin/env bash
# Download Figma screenshots via REST API (returns URLs) + curl.
# Approach: Figma REST API → image URLs → curl download.
# Requires: FIGMA_ACCESS_TOKEN (Figma → Settings → Personal access tokens)
#
# Usage: FIGMA_ACCESS_TOKEN=xxx ./app/scripts/download-figma-via-curl.sh
# Or:   cd app && FIGMA_ACCESS_TOKEN=xxx ./scripts/download-figma-via-curl.sh

set -e
FILE_KEY="DJBC63r2JueF1NbN1TxFzK"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
FIXTURES="$ROOT/app/tests/visual/fixtures/figma"

# Node ID and dest path pairs (bash 3 compatible)
NODES="1:646 desktop/homepage-full.png
1:1153 desktop/brands-page.png
1:1371 desktop/brand-detail-page.png
1:1616 desktop/catalog-page.png
1:1839 desktop/product-detail-page.png
1:4124 mobile/homepage-full.png
1:5658 mobile/mobile-menu.png
1:4396 mobile/brands-page.png
1:4566 mobile/brand-detail-page.png
1:4770 mobile/catalog-page.png
1:4941 mobile/product-detail-page.png"

if [ -z "$FIGMA_ACCESS_TOKEN" ]; then
  echo "Error: FIGMA_ACCESS_TOKEN is required."
  echo "Get token from: Figma → Settings → Personal access tokens"
  echo "Usage: FIGMA_ACCESS_TOKEN=xxx $0"
  exit 1
fi

mkdir -p "$FIXTURES/desktop" "$FIXTURES/mobile"
IDS="1:646,1:1153,1:1371,1:1616,1:1839,1:4124,1:5658,1:4396,1:4566,1:4770,1:4941"

echo "Fetching image URLs from Figma REST API (format=png, scale=2)..."
RESP=$(curl -s -H "X-Figma-Token: $FIGMA_ACCESS_TOKEN" \
  "https://api.figma.com/v1/images/$FILE_KEY?ids=$IDS&format=png&scale=2")

if echo "$RESP" | jq -e '.err' >/dev/null 2>&1; then
  echo "Figma API error: $(echo "$RESP" | jq -r '.err')"
  exit 1
fi

OK=0
TOTAL=0

echo ""
echo "=== Download log ==="
echo "$NODES" | while read -r NODE_ID DEST; do
  [ -z "$NODE_ID" ] && continue
  TOTAL=$((TOTAL + 1))
  URL=$(echo "$RESP" | jq -r ".images[\"$NODE_ID\"] // empty")
  if [ -z "$URL" ] || [ "$URL" = "null" ]; then
    echo "skip: $DEST - No URL from Figma API"
    continue
  fi

  OUT="$FIXTURES/$DEST"
  if curl -sf "$URL" -o "$OUT"; then
    BYTES=$(wc -c < "$OUT")
    DIMS=""
    if command -v file &>/dev/null; then
      DIMS=$(file "$OUT" 2>/dev/null | grep -oE '[0-9]+ x [0-9]+' | head -1)
    fi
    [ -z "$DIMS" ] && DIMS="? x ?"
    echo "ok: $DEST ($BYTES bytes) - $DIMS"
    OK=$((OK + 1))
  else
    echo "fail: $DEST - curl failed"
  fi
done

echo ""
echo "=== Dimension report ==="
for f in desktop/homepage-full.png desktop/brands-page.png desktop/brand-detail-page.png desktop/catalog-page.png desktop/product-detail-page.png mobile/homepage-full.png mobile/mobile-menu.png mobile/brands-page.png mobile/brand-detail-page.png mobile/catalog-page.png mobile/product-detail-page.png; do
  p="$FIXTURES/$f"
  if [ -f "$p" ]; then
    BYTES=$(wc -c < "$p")
    DIMS=$(file "$p" 2>/dev/null | grep -oE '[0-9]+ x [0-9]+' | head -1)
    [ -z "$DIMS" ] && DIMS="? x ?"
    echo "$f: $DIMS ($((BYTES/1024)) KB)"
  fi
done

echo ""
echo "Fixtures saved to: $FIXTURES"
