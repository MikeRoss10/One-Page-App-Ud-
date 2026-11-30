#!/usr/bin/env bash
# Usage: mix.sh <bgm.wav> <out.wav> [extra_boom=0|1]
# VO (ElevenLabs, voice "Mayank") starts at 0.5s. BGM is side-chain ducked under the voice.
set -e
cd "$(dirname "$0")"
BGM=$1; OUT=$2; BOOM=${3:-0}
d(){ echo "adelay=$1|$1"; }   # ms, stereo

BOOMIN=""; BOOMF=""; BOOMMIX=""
if [ "$BOOM" = "1" ]; then BOOMIN="-i sfx_riser_boom.wav"; BOOMF="[9:a]$(d 11300),volume=0.55[b];"; BOOMMIX="[b]"; fi

ffmpeg -y -loglevel error \
  -i vo_take1.mp3 -i "$BGM" \
  -i sfx_pay1.mp3 -i sfx_whoosh1.mp3 -i sfx_whoosh2.mp3 -i sfx_glitch1.mp3 \
  -i sfx_whoosh1.mp3 -i sfx_whoosh2.mp3 -i sfx_pay2.mp3 $BOOMIN \
  -filter_complex "\
[0:a]aformat=sample_rates=48000:channel_layouts=stereo,$(d 500),highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,volume=1.6,asplit=2[vo][key];\
[1:a]volume=0.85[bg];\
[bg][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[bgd];\
[2:a]aformat=sample_rates=48000:channel_layouts=stereo,$(d 2100),volume=0.8[s1];\
[3:a]aformat=sample_rates=48000:channel_layouts=stereo,$(d 4750),volume=0.9[s2];\
[4:a]aformat=sample_rates=48000:channel_layouts=stereo,$(d 14150),volume=0.7[s3];\
[5:a]aformat=sample_rates=48000:channel_layouts=stereo,$(d 8550),volume=0.75[s4];\
[6:a]aformat=sample_rates=48000:channel_layouts=stereo,$(d 16600),volume=0.65[s5];\
[7:a]aformat=sample_rates=48000:channel_layouts=stereo,$(d 19250),volume=0.7[s6];\
[8:a]aformat=sample_rates=48000:channel_layouts=stereo,$(d 24750),volume=0.6[s7];\
${BOOMF}\
[vo][bgd][s1][s2][s3][s4][s5][s6][s7]${BOOMMIX}amix=inputs=$([ "$BOOM" = "1" ] && echo 10 || echo 9):normalize=0:duration=longest,\
apad=whole_dur=27,atrim=0:27,afade=t=out:st=26.2:d=0.8,loudnorm=I=-14:TP=-1.0:LRA=9[out]" \
  -map "[out]" -ar 48000 "$OUT"
echo "mixed $OUT"
