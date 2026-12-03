#!/bin/sh
# Makes see-through cut-outs of the official photos (needs ImageMagick).
# Bike: a pixel is kept when it differs from the grey backdrop.
cd "$(dirname "$0")/../public" || exit 1
mkdir -p cutouts
for id in 8766974-0 8766974-1 8766974-3; do
  magick "official/$id-1400.webp" -resize 1000x1000 \( +clone \( +clone -fill '#F5F5F5' -colorize 100 \) -compose difference -composite \
    -separate -evaluate-sequence max -level 3%,13% \) -alpha off -compose CopyOpacity -composite \
    -channel A -level 2%,100% +channel -trim +repage -quality 84 "cutouts/$id.webp"
done
# Socks: the outline comes from the dark sock, so the pale floor shadow is left out (the site draws its own).
# The white sock was photographed in the same pose as 8795951-1, so it borrows that outline.
sock() { # photo, outline, result
  magick "official/$1-1400.webp" -resize 1000x1000 \( "official/$2-1400.webp" -resize 1000x1000 -colorspace Gray -level 45%,60% -negate \
    -morphology Close Disk:9 -blur 0x0.8 \) -alpha off -compose CopyOpacity -composite -trim +repage -quality 84 "cutouts/$1.webp"
}
sock 8795951-1 8795951-1
sock 8795951-3 8795951-3
sock 8795952-1 8795951-1
