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

# Same photos without their backdrop but uncropped, for the photo viewers: positions stay the same as in the official photos.
mkdir -p cutouts/full
# The cream frame has highlights as bright as the backdrop, so warm pixels (more red than blue) are kept too.
for id in 0 1 3 6 7 8 9 10 11; do
  magick "official/8766974-$id-1400.webp" \
    \( -clone 0 \( +clone -fill '#F5F5F5' -colorize 100 \) -compose difference -composite -separate -evaluate-sequence max -level 3%,13% \) \
    \( -clone 0 -channel R -separate +channel \) \( -clone 0 -channel B -separate +channel \) \
    \( -clone 2,3 -compose MinusSrc -composite -blur 0x1.5 -level 1.2%,2.6% -morphology Open Disk:3 -morphology Close Disk:6 -morphology Erode Disk:1.5 -blur 0x0.8 \) \
    -delete 2,3 \( -clone 1,2 -compose Lighten -composite \) -delete 1,2 \
    -alpha off -compose CopyOpacity -composite -quality 84 "cutouts/full/8766974-$id.webp"
done
for id in 1 2 3 4; do
  for color in 8795951 8795952; do
    magick "official/$color-$id-1400.webp" \( "official/8795951-$id-1400.webp" -colorspace Gray -level 45%,60% -negate \
      -morphology Close Disk:13 -blur 0x1 \) -alpha off -compose CopyOpacity -composite -quality 84 "cutouts/full/$color-$id.webp"
  done
done
