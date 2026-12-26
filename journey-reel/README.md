# Illustrated intro reel (31.4 s, 1080x1920)

One continuous camera flight through a drawn 3D street.

1. `matte.py`, `matte2.py`: cut the person out of the photos (BiRefNet lite ONNX).
2. `art.py`: ink-style cutouts, posters, buildings, fire, props and all on-screen text.
   `drape.py` draws the red banner behind the standing figure.
3. `index.html`: three.js world (buildings, plaza, gate, bridge, terrace, back street), ink shader, camera keyframes and timing. `render.js` writes frames with Playwright; `look.js` views the world from a free camera.

Photos, music, fonts, models and renders are not in git.
