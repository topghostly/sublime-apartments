#!/usr/bin/env bash
# Cuts the client's WhatsApp videos into the ones in public/video. Run it again when he sends better
# copies: keep the file names, and check the start times below still match.
#
#   npm run videos -- "/path/to/Sublime Assets"
#
# Needs ffmpeg and python3. Takes a few minutes: the drone shots are slowed down with in-between frames.
# Sound is removed. How long each room lasts is written in content/videos.ts.
set -euo pipefail
V="${1:?Give the folder with the videos}"
F="${FFMPEG:-ffmpeg}"
D="$(cd "$(dirname "$0")/.." && pwd)/public/video"
O="$(mktemp -d)"
trap 'rm -rf "$O"' EXIT
mkdir -p "$D"

# 1. The pieces
L="$V/VID-20261223-WA0012.mp4"; T1="$V/VID-20261205-WA0046.mp4"; T2="$V/VID-20261223-WA0010.mp4"; P2="$V/VID-20261205-WA0020.mp4"; P1="$V/VID-20261223-WA0005.mp4"
ENC="-an -c:v libx264 -crf 12 -preset veryfast -pix_fmt yuv420p"
# name file start length slow extra-filters [in-between rate] : slow motion with in-between frames, for the fast drone cuts and the short pans
slow(){ "$F" -v error -y -ss $3 -t $4 -i "$2" -vf "hqdn3d=1.5:1.5:4:4,minterpolate=fps=${7:-90}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,setpts=$5*PTS,fps=30,$6" $ENC "$O/$1.mp4"; }
# the gate passes close to the camera, which smears unless every other frame is a real one
gate(){ "$F" -v error -y -ss $2 -t $3 -i "$1" -vf "hqdn3d=1.5:1.5:4:4,minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bilat:me=epzs:search_param=48:vsbmc=0,setpts=2*PTS,fps=30,$WIDE" $ENC "$O/gate.mp4"; }
# a little slower, every source frame shown once
ease(){ "$F" -v error -y -ss $3 -t $4 -i "$2" -vf "hqdn3d=1:1:3:3,setpts=1.25*PTS,fps=30,$5" $ENC "$O/$1.mp4"; }
WIDE="scale=1280:720:flags=lanczos,cas=0.35"; UP="scale=720:1280:flags=lanczos"
DIM="eq=gamma=1.18:saturation=1.04"; WARM="eq=gamma=1.05:saturation=0.8,colorbalance=rm=-0.03:bm=0.05:bh=0.03"
slow push "$L" 0 1.93 2 "$WIDE" &
slow side "$L" 2.3 0.77 2.6 "$WIDE" &
slow corner "$L" 3.14 0.96 2.6 "$WIDE" &
slow over "$L" 4.17 0.93 2.6 "$WIDE" &
gate "$L" 5.17 0.85 &
slow sofa "$L" 6.22 0.88 2.4 "$WIDE" &
wait
# only the sofa: a second later the dining chairs come into view, packed on the table
slow pan2 "$P2" 0 0.95 3.6 "$DIM,$UP" 108 &
slow pan1 "$P1" 0 4.05 1.75 "eq=gamma=1.06,$UP" &
ease live1 "$T1" 1.68 1.2 "$UP" &
ease live2 "$T1" 10.28 2.02 "$UP" &
ease bed1 "$T1" 18.8 2.1 "$UP" &
ease bed2 "$T2" 13.0 2.2 "$WARM,$UP" &
ease kit1 "$T1" 5.88 2.05 "$UP" &
ease kit2 "$T1" 14.62 1.8 "$UP" &
ease wash "$T1" 12.42 2.0 "$UP" &
ease bath "$T2" 16.85 1.6 "$WARM,$UP" &
wait
# photos of the 2-bedroom flat with no video: an upright window slides slowly across each
glide(){ "$F" -v error -y -loop 1 -t $3 -i "$2" -vf "fps=30,scale=-2:2560,crop=1440:2560:x='(iw-ow)*($4+($5-$4)*(0.5-0.5*cos(PI*t/$3)))':y=0,scale=720:1280:flags=lanczos" $ENC "$O/$1.mp4"; }
C="$V/2-bedroom-c"
glide dine2 "$C/2-bedroom-c-dining-1.webp" 3.6 0.15 0.75 &
glide room2 "$C/2-bedroom-c-bedroom-1-wide.webp" 3.6 0.95 0.35 &
wait

# 2. The finished videos
WEB="-an -c:v libx264 -profile:v high -preset slow -pix_fmt yuv420p -movflags +faststart -g 60"
# cuts joined end to end
join(){ out=$1; crf=$2; size=$3; shift 3; n=$#; in=(); f=""; i=0; for s in "$@"; do in+=(-i "$O/$s.mp4"); f+="[$i:v]setsar=1[s$i];"; i=$((i+1)); done; for ((k=0;k<n;k++)); do f+="[s$k]"; done
  "$F" -v error -y "${in[@]}" -filter_complex "${f}concat=n=$n:v=1,scale=$size:flags=lanczos,fps=30[v]" -map "[v]" -crf $crf $WEB "$D/$out.mp4"; }
# wide drone cuts, each fading into the next
len(){ { "$F" -hide_banner -i "$1" 2>&1 || true; } | sed -n 's/.*Duration: 00:00:\([0-9.]*\).*/\1/p'; }
fade3(){ out=$1; crf=$2; a=$3; b=$4; c=$5; pa=$6; pb=$7; pc=$8; la=$(len "$O/$a.mp4"); lb=$(len "$O/$b.mp4"); o1=$(python3 -c "print($la-0.35)"); o2=$(python3 -c "print($la+$lb-0.7)")
  "$F" -v error -y -i "$O/$a.mp4" -i "$O/$b.mp4" -i "$O/$c.mp4" -filter_complex "[0:v]$pa,settb=AVTB[a];[1:v]$pb,settb=AVTB[b];[2:v]$pc,settb=AVTB[c];[a][b]xfade=duration=0.35:offset=$o1[x];[x][c]xfade=duration=0.35:offset=$o2,fps=30[v]" -map "[v]" -crf $crf $WEB "$D/$out.mp4"; }
fade3 hero-wide 26 push gate sofa null null null &
fade3 hero-tall 25 push gate sofa "crop=540:720:x='330+190*min(t/2,1)':y=0" "crop=540:720:x='560-330*min(t/1.65,1)':y=0" "crop=540:720:x='150+90*t/2.1':y=0" &
fade3 building 26 side corner over null null null &
join gate 27 960:540 corner gate &
join kitchen 26 608:1080 kit1 kit2 wash &
join mini-flat 26 608:1080 live2 live1 bed1 bed2 kit1 kit2 wash bath &
wait
join 2-bedroom 26 608:1080 pan2 dine2 room2 &
join single-room 26 608:1080 pan1 &
wait

for name in hero-wide hero-tall building gate kitchen single-room mini-flat 2-bedroom; do
  [ -s "$D/$name.mp4" ] || { echo "$name.mp4 was not made" >&2; exit 1; }
done

# The first frame of each, shown while it loads.
for v in "$D"/*.mp4; do
  name="$(basename "$v" .mp4)"
  case "$name" in hero-*) continue ;; esac
  "$F" -v error -y -i "$v" -frames:v 1 -c:v libwebp -quality 80 "$D/$name.webp"
done
