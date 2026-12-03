# Release trailers and store stills (2026-12-03)
Everything comes from the demo build, so nothing past the hut can show. Wordless except the title (and "Free demo" on the long cut's end card).
- `Hoist_trailer_20s.mp4`: the title over dawn, then noon, Tama, rain, storm, dusk, night. 8 bars at 99 BPM.
- `Hoist_trailer_44s.mp4`: for itch and Reddit. Adds the harbour board, a gust, fishing, probing, the chart; ends on the logo card.
  (The committed MP4s are re-encoded smaller, crf 24; rerun `cut.py` for the full-quality ones.)
- `../../store/screenshots/`: seven 1920x1080 stills with the HUD on.

To rebuild:
1. `npx vite build && python3 scripts/single.py demo`, then serve the repo root: `python3 -m http.server 5174`.
2. `node shots.mjs` renders the frames (virtual clock, about 1 min a shot) to `OUT` (default `/tmp/hoist-trailer/frames`).
3. `node ov.mjs` renders the title and end card.
4. `python3 cut.py short` and `python3 cut.py long` mix the sound from `public/audio` stems and cut to the bar.
5. `node stills.mjs` renders the store stills.
Run one headless browser at a time.
