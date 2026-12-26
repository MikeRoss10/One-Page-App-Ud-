# ISF 2026 reel

Beat-cut 27.4 s vertical reel (1080x1920, 16:9 picture between black bars).

- `edl.py`: every shot with its source file, start time, crop and slot. Edit this to swap shots.
- `build.py`: grade, strips, title, block reveal, push-downs and flashes; writes `frA/` or `frB/`.
- `seg.py`: cuts, crops and tone-maps source clips. `ext.py`: extends the music. `enc.sh`: final encode.

Layout: `<root>/{py,drive,gpd,st,fonts,seg,out}`; run `VAR=A python3 py/build.py <root>` then `bash py/enc.sh <root> out/reel.mp4 A`.
Footage, music, fonts and renders are not in git.

Two cuts: `VAR=A` (creator in about a third of the screen time) and `VAR=B` (mostly other people). `count.py` prints the share.
