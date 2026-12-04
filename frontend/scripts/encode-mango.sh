#!/bin/sh
# Usage: FFMPEG=/path/to/ffmpeg sh scripts/encode-mango.sh floating.mp4 cracking.mp4
set -eu
ffmpeg=${FFMPEG:-ffmpeg}
out="$(dirname "$0")/../public/media/hapus"
for width in 640 960; do
  mkdir -p "$out/$width"
  "$ffmpeg" -hide_banner -loglevel error -y -i "$1" -an -t 10 -vf "fps=15,scale=$width:-2" -c:v libwebp -quality 68 -start_number 0 "$out/$width/float-%03d.webp"
done
# Reframe the opening inside the original picture and retain native detail on desktop.
for width in 640 1184; do
  mkdir -p "$out/$width"
  detail="fps=15,crop=1184:666:0:24,scale=$width:-2:flags=lanczos,unsharp=5:5:0.35"
  "$ffmpeg" -hide_banner -loglevel error -y -t 1.8 -i "$1" -ss 0.9 -t 3 -i "$2" -filter_complex "[0:v]$detail,setsar=1[a];[1:v]$detail,setsar=1[b];[a][b]xfade=transition=fade:duration=0.27:offset=1.53,format=yuv420p[v]" -map "[v]" -an -c:v libwebp -quality 88 -start_number 0 "$out/$width/hero-%03d.webp"
done
