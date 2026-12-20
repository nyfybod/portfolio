#!/usr/bin/env bash
# Execute from project root, with Blender 4.3 and ImageMagick available.
set -eu
mkdir -p scratch/bake public/models
npx tsx scripts/geometry.ts
PX=1792 SAMPLES=40 blender -b -P scripts/render.py -- 0 {1..24}
for i in {0..23}; do
  convert scratch/bake/$i.png -trim +repage -quality 91 public/models/$i.webp
done
convert scratch/bake/-1.png -quality 92 public/loft.webp
