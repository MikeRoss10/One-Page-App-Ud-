# ISF 2026 reel

Beat-cut 27.4 s vertical reel (1080x1920, 16:9 picture between black bars).

- `edl.py`: every shot with its source file, start time, crop and slot. Edit this to swap shots.
- `build.py`: grade, strips, title, block reveal, push-downs and flashes; writes `fr<VAR>/`.
- `seg.py`: cuts, crops and tone-maps source clips. `ext.py`: extends the music. `enc.sh`: final encode.

Layout: `<root>/{py,drive,gpd,st,fonts,seg,out}`; run `VAR=F python3 py/build.py <root>` then `bash py/enc.sh <root> out/reel.mp4 F`.
Footage, music, fonts and renders are not in git.

Final cut: `edl.py`. `edl_ab.py` holds two unused alternates; copy it over `edl.py` and set `VAR=A` or `VAR=B` (`count.py` works with that file only).
