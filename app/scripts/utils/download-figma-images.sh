#!/usr/bin/env bash
#
# download-figma-images.sh — Fetch remaining images from Figma design
#
# NOTE: Figma MCP asset URLs require an active Figma MCP session.
# They return 404 when accessed via curl.
#
# To extract: Use Figma MCP get_design_context or manual export from Figma.
# Design: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-247
#

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
IMAGES_DIR="$(cd "$SCRIPT_DIR/../static/images" && pwd)"
BASE_URL="https://www.figma.com/api/mcp/asset"

# url_id|output_filename
ASSETS="
6b5ae0a5-b405-4b4a-b444-106e5e05e787|blog-rectangle-15.jpg
e5aa1be9-abb2-4b16-bc0d-c1da6ee89a4e|blog-rectangle-16.jpg
8efdb8be-7c25-4406-86be-a46409ab0529|blog-rectangle-17.jpg
c4781e01-613c-4a20-9ae8-0c1b8a60e54d|blog-rectangle-18.jpg
6391ce06-143d-4355-a6de-7ebd2c7268c0|decor-ladder.jpg
0e0a70e3-b218-4d0c-9c1f-2948c92cf874|decor-desk.jpg
1e0c1500-f307-4029-a606-0a2bdeff522d|product-image-2.jpg
f09ec004-69d4-4d59-ba9a-18ff127f5651|product-rectangle-481.jpg
1d069a68-0b1b-4818-a3bd-b99b2988eefa|logo-group.png
f3847850-4a42-46f1-9168-b9c57d68242a|logo-group-1.png
c024c720-591a-4b25-b794-1ed1ebd32395|logo-group-2.png
68825456-c27b-40bd-a8af-7b07dd0c1d36|icon-vector-phone.png
b84c7e13-17ba-4604-b08a-656ff20499fe|icon-search.png
32ed5eab-5db5-466a-a6da-1c3059868378|icon-style-outlined.png
268751b1-2084-457c-a21d-d455bfa2e487|icon-shopping-cart.png
4d08ec30-0aea-4ce6-bd33-e0d763945c95|icon-favorite.png
29f51d71-ee8b-4977-aafb-1131d3fc737c|icon-person.png
"

echo "=== Figma Image Download ==="
echo "Target: $IMAGES_DIR"
echo ""

downloaded=0
failed=0

echo "$ASSETS" | grep -v '^$' | while IFS='|' read -r id out; do
  url="$BASE_URL/$id"
  dest="$IMAGES_DIR/$out"

  if [ -f "$dest" ]; then
    echo "  SKIP $out (exists)"
    continue
  fi

  if curl -sfL -o "$dest" "$url" 2>/dev/null; then
    echo "  OK   $out"
  else
    echo "  FAIL $out (requires Figma MCP auth)"
  fi
done

echo ""
echo "Run with Figma MCP enabled to fetch assets."
