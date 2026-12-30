# airport-full — full 8-scene airport-story (Stickman Studio engine)

15.27 s, 458 frames, 30 fps, 720x1280 (HD720). Scenes: diary 0-1.0, terminal 1.0-3.0,
exit 3.0-5.3 (shared kit `src/engine/kits/airport/exit.tsx`, v6 Sculta merge, local frames
f-90, v5 camera/timing verbatim: lens push-in 1.75x), escalator 5.7-7.5, aerial Paris
7.5-9.3, departures split-flap 9.5-11.7, open suitcase 11.9-14.1, arrivals 14.2-15.27.
Small timing gaps are dissolve/whip transition holds; arrivals is a hard cut at 14.2.
The 7 non-EXIT sets live in `src/engine/kits/airport/scenes.tsx` (glossy muted low-poly,
thin Ink, canvas-texture signs, airport glossy-floor standard). Departures board text is
exact: WELCOME TO PARIS / THE YEAR IS 1988 / 13:05 MADRID BOARDING / LONDON /
14:20 NEW YORK ON TIME. Captions: Bule group timings, style as EXIT v5 (y 0.79, size 40,
active yellow). Audio: `AUDIO.voice = 'airport-full/voice.wav'` (public/airport-full/voice.wav).

Checks (must PASS before render):
- `VIDEO=airport-full npx tsx --tsconfig src/videos/airport-full/tsconfig.json src/engine/check/gates.ts`
  (one FLOOR waiver: traveler rides escalator steps, feet above y=0 by design)
- `VIDEO=airport-full npx tsx --tsconfig src/videos/airport-full/tsconfig.json ../konsistensi-karakter/scripts/continuity.mts`
  (cop is unregistered in the cast registry: UNREG warning only)

Render (VM recipe):
`TMPDIR=$PWD/.tmp VIDEO=airport-full npx remotion render src/index.ts HD720 out/airport-story-full-v1.mp4 --gl=angle --timeout=120000 --concurrency=2 --browser-executable=<puppeteer chrome-headless-shell> --chromium-flags='{"enable-unsafe-swiftshader":true,"use-angle":"swiftshader","disable-dev-shm-usage":true}'`

QC stills + contact sheet: `out/airport-full-qc/`.
