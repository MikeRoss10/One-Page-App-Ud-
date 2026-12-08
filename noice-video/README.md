# Unveil with Eresh — Noice (Swiggy Instamart) reel

~2:30 vertical reel (1080×1920, 30 fps) built in Remotion. The length follows the voiceover.

- **Voiceover:** deep British male voice (Kokoro open-source TTS, voice `bm_lewis`, with a bass boost and compression), in `public/vo/s1–s6.wav`. ElevenLabs was out of credits.
- **Captions:** word-synced to the voiceover (`src/words.json`). Every scene cue is triggered by the spoken word.
- **Characters:** flat vector motion-graphic characters in an Indian style, drawn in code (`src/chars.tsx`). They blink, lip-sync (narrator) and stir, ride, wave, etc.
- **SFX only, no BGM:** ElevenLabs sound effects (`public/sfx/`): whoosh, pop, stamp, clock, shutter, scooter, cha-ching, alarm, sparkle
- **Motion:** kinetic type, Ken Burns parallax, embers, news headline cards, counters, flow and feedback-loop diagrams, risk cards, and a truck-art border

## Timeline
| Time | Scene | Visual |
|---|---|---|
| 0:00–0:12 | Hook | Truck-art packs → house party → Mint headline card → narrator + "Secret weapon?" |
| 0:12–0:26 | Broken supply chain | Dusty warehouse + ticking clock "Days/Weeks" → "24–36 HRS" stamp |
| 0:26–0:54 | Pillar 1 | 0→70 counter, home-cook maker (800 → 3,000+ sq ft), baker duo |
| 0:54–1:18 | Pillars 2 & 3 | Maker → Warehouse → Customer flow, feedback loop, +10pp / 1.5x stat cards |
| 1:18–1:42 | 3 risks | Competition / Scaling quality (SOP checklist) / Wastage (stock chart) |
| 1:42–2:00 | Takeaway & outro | "Quick commerce = D2C operating system", CTA, follow |

## Commands
```bash
npm install
npx remotion studio src/index.ts      # preview + tweak
npx remotion render src/index.ts NoiceReel out/noice-reel.mp4 --props='{"captions":false}'
```
`captions: true` burns in the script as subtitles. They are paced evenly across each section, so re-time them to your actual VO, or turn them off.

## Notes
- The illustrated maker characters stand in for the real people in the story. They are not likenesses of them.
- News overlays are headline cards that quote reported facts and credit the source (Mint, Jan 2026; analyst note on Swiggy Capital Markets Day, 6 Aug 2026). The sandbox could not reach the news sites to capture live screenshots. You can drop real screenshots into `public/shots/` and swap them into `NewsCard`.
- The retention stat is "+10 percentage points", not "+10%". The on-screen text says "+10pp" to match the script.
