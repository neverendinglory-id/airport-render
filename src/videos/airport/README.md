# airport — EXIT proof (Stickman Studio engine)

Current version: v5 (2026-12-30), `out/airport-exit-proof-v5.mp4` — 2.3 s, 69 frames,
720x1280, 30 fps. Gates PASS hard=0 warnings=0, continuity PASS. QC in
`out/airport-v5-final/` (panel-ref-v4-v5.png, overlay-ref-v5.png, zoom-grip.png,
zoom-wajah.png); v3/v4 files untouched. v5 set-look round (creator choice + creator v4
measurements): planar floor reflection strengthened (tile overlay 0.62, brighter
reflector, readable barrier/case/grille reflection, not a mirror), set outline thinned
(Ink w 0.55, mood ink 0.55), palette muted (sat 0.94), narrator/traveler proportions
torsoK 0.57 / legK 1.35 / scale 1.31 (short torso, long stick legs), traveler anatomical
RIGHT hand raised + LEFT hand gripping the suitcase handle all scene (acts gripIdle/
gripWave, handle top y 0.50), white crescent behind traveler head removed (refFace back
hair to neck), push-in sign 0.419 -> 0.732 = 1.75x, end head ~0.33, NO EXIT end readable
between heads, caption 'leave' clear of the suitcase (caption x -0.035).

Cast, registered in konsistensi-karakter cast.json (series airport-story): narrator (red
polka-dot bandana, teal tunic) and traveler (mustache, tan suit, blue suitcase). Characters
stay reference big-head stick puppets, NOT Damar-Sari. Kit: src/engine/kits/airport/exit.tsx.

Render (VM recipe): `TMPDIR=$PWD/.tmp VIDEO=airport npx remotion render src/index.ts Preview
out/airport-exit-proof.mp4 --gl=angle --timeout=120000 --concurrency=2
--browser-executable=<puppeteer chrome-headless-shell>
--chromium-flags='{"enable-unsafe-swiftshader":true,"use-angle":"swiftshader","disable-dev-shm-usage":true}'`

## v4 state (overlay fixes + visual layers, 2026-12-30)

Measured: sign 0.429->0.732 = 1.71x push-in, caption yellow y 0.781-0.795.

- Sign raised above the gate opening (centre y 2.68; measured top y 0.106 at f45 vs ~0.23 in
  v3), backlit emissive 0.35. Grille widened edge-to-edge (bars x -1.08..1.08, rail 2.24 wide).
  Glass wall pushed to z=-2.25 (floor horizon lower); glass transmission 0.85, roughness 0.15.
- Floor: planar Reflector 512 (standard in kits/airport/floor.tsx, NOT SSRPass) under a
  translucent tile overlay 0.80, with a custom BNAO-approx shader (reflection sample bent
  toward open sky/away from gate, AO attenuation only steep-into-gate, grazing stays bright).
  Green glow streak and colour pools removed.
- Plane: img2threejs procedural factory (kits/airport/plane.ts, +landing gear), nose centre,
  blue tail right.
- Bloom: engine mipmap bloom, threshold 0.95, intensity 0.25 (on/off stills in
  out/airport-v4-qc3/compare-bloom.png, mean diff 0.29, sign text sharp, no halo).
- HDRI: Cloud Atlas airport-midday.hdr (public/airport/) as scene.environment IBL 0.5; the
  gradient sky plane stays the visible sky.
- Characters: Laigter-style procedural normal+AO from the alpha silhouette (opt-in
  setCharLitNormal, airport only); emissive base keeps flat colours, effect is a subtle rim
  light (compare-normal.png). Face fix (refFace look flag, registry updated): oval white eyes
  with small pupils, small hook nose, clear mouths (open smile / big O / frown), traveler
  mustache.
- Not applied: PCSS (patch targets three 0.188 chunk, engine is 0.170, sampler2DShadow) and
  the color-matcher grade (palette already measured close; HM-MVGD-HM optional later).

## Earlier versions

### v3 (glossy set round, 2026-12-30)

HD720 composition added to Root (720x1280). Dark metal gate frame; shutter grid clipped below
the sign (descends from above the opening, larger cells, metallic bars); rail lands higher
(y~0.62 frame); glossy floor (physical clearcoat + planar reflection streaks/pools);
translucent glass + sheen; plane right with blue stripe/tail; soft flattened clouds; DOF on
(FOCUS px 6); caption size 40 at y 0.79, active yellow clear of the suitcase, "and he" starts
0.4 s; sign texture darkened so graded green lands near #26AB4A (measured median #159D42).
Characters taller (scale 1.24, headK ~0.8), fixing vertical compression; suitcase smaller
(0.18 wide), handle at the traveler's hand. Proof: out/airport-exit-proof-v3.mp4 (2.3 s, 69 f,
720x1280, 2.2 MB); measured sign 0.429->0.735 = 1.71x, caption yellow y 0.781-0.795. Gates
PASS, continuity PASS.

### v2 (solver fix, 2026-12-30)

Root cause of the 1.02x push: the take used legacy K() with {move,dur}; camera.ts only treated
a key as v5 if it had a word/NaN az/shot, so the key fell back to legacy timing (move starts at
lead=2.15 s, ends 4.45 s, never arrives). Engine fix: move/dur/zoom/creep without `lead` now
declares v5 intent (`at` = 90 %-arrival), plus a warning when a move ends >0.35 s after its
take; 01_example gates still PASS. Proof: out/airport-exit-proof-v2.mp4 (2.3 s, 69 f, 540x960
Preview); measured sign 0.443->0.774 (1.75x), head end ~0.34, character height end ~0.55,
caption active word yellow at y 0.79. Kit rebuilt with overscan, NO EXIT starts above the sign,
descending red-white rail, neutral daylight mood (no violet cast).

### v1

2.3 s / 69 f / 30 fps. Gates PASS hard=0, continuity PASS. Known gaps vs creator's measured
contract: push-in ~1.1x not 1.75x (camera solver zoom ignored for multi-subject WS/FS; MS keys
fail), NO EXIT small behind grille/heads, plane tail barely visible, floor flat warm (basic
material to kill violet cast), no audio.
