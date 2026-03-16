#!/usr/bin/env bash
#
# optimize-images.sh — Compress and generate responsive variants for production
#
# Usage: ./scripts/optimize-images.sh [images_dir]
# Default: app/static/images
#
# Requires: sharp-cli (npm install -g sharp-cli)
#
# Output:
#   - Compressed JPEGs at 80% quality
#   - WebP variants
#   - Responsive sizes: 640w, 1280w, 1920w
#

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
IMAGES_DIR="${1:-$PROJECT_ROOT/static/images}"
OPTIMIZED_DIR="$IMAGES_DIR/.optimized"
SIZES="640 1280 1920"
JPEG_QUALITY=80
WEBP_QUALITY=82

if ! command -v sharp &>/dev/null; then
  echo "Error: sharp-cli not found. Install with: npm install -g sharp-cli"
  exit 1
fi

mkdir -p "$OPTIMIZED_DIR"
echo "=== Image Optimization ==="
echo "Source: $IMAGES_DIR"
echo "Output: $OPTIMIZED_DIR"
echo ""

total_before=0
total_after=0

for img in "$IMAGES_DIR"/*.jpg "$IMAGES_DIR"/*.jpeg "$IMAGES_DIR"/*.png ; do
  [ -f "$img" ] || continue
  base=$(basename "$img")
  name="${base%.*}"
  ext="${base##*.}"
  size_before=$(stat -f%z "$img" 2>/dev/null || stat -c%s "$img" 2>/dev/null)
  total_before=$((total_before + size_before))

  if [ "$(echo "$ext" | tr "[:upper:]" "[:lower:]")" = "png" ]; then
    sharp -i "$img" -o "$OPTIMIZED_DIR/$base" -q 90 2>/dev/null || cp "$img" "$OPTIMIZED_DIR/$base"
  else
    sharp -i "$img" -o "$OPTIMIZED_DIR/$base" -f jpeg -q $JPEG_QUALITY 2>/dev/null || cp "$img" "$OPTIMIZED_DIR/$base"
  fi
  size_after=$(stat -f%z "$OPTIMIZED_DIR/$base" 2>/dev/null || stat -c%s "$OPTIMIZED_DIR/$base" 2>/dev/null)
  total_after=$((total_after + size_after))

  sharp -i "$img" -o "$OPTIMIZED_DIR/${name}.webp" -f webp -q $WEBP_QUALITY 2>/dev/null || true
  for w in 640 1280 1920; do
    sharp -i "$img" -o "$OPTIMIZED_DIR/${name}-${w}w.jpg" resize $w -f jpeg -q $JPEG_QUALITY 2>/dev/null || true
    sharp -i "$img" -o "$OPTIMIZED_DIR/${name}-${w}w.webp" resize $w -f webp -q $WEBP_QUALITY 2>/dev/null || true
  done

  pct=$(( (size_before - size_after) * 100 / size_before ))
  echo "  $base: $(numfmt --to=iec-i --suffix=B $size_before 2>/dev/null || echo ${size_before}B) -> $(numfmt --to=iec-i --suffix=B $size_after 2>/dev/null || echo ${size_after}B) (-${pct}%)"
done

for img in "$IMAGES_DIR"/*.svg ; do
  [ -f "$img" ] || continue
  base=$(basename "$img")
  cp "$img" "$OPTIMIZED_DIR/$base"
  echo "  $base: (copied, SVG)"
done

echo ""
echo "Original total: $(numfmt --to=iec-i --suffix=B $total_before 2>/dev/null || echo ${total_before}B)"
echo "Optimized total: $(numfmt --to=iec-i --suffix=B $total_after 2>/dev/null || echo ${total_after}B)"
echo ""
echo "Optimized files in: $OPTIMIZED_DIR"
