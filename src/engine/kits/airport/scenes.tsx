// KIT airport/scenes: the 7 non-EXIT sets of the airport-story full version (diary, terminal,
// escalator, aerial Paris, departures board, open suitcase, arrivals). Same glossy muted low-poly
// language as exit.tsx (rcToon + thin Ink w 0.55, canvas-texture signs, glossy tile floor via the
// airport floor standard). Every set lives in the same stage space as EXIT (characters around the
// origin, set behind at z -1..-2.5, overscan to x +-4.5) so one camera grammar frames all scenes.
// f = LOCAL scene frame (30 fps). EXIT itself stays in exit.tsx (shared, v6 Sculta merge).
import React from 'react';
import * as THREE from 'three';
import {Ink, rcToon} from '../royalcourt/mats';
import {AirportGlossyFloor} from './floor';

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- canvas textures (cached) ----------
const cache = new Map<string, THREE.Texture>();
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const fin = (key: string, c: HTMLCanvasElement, rep = false) => {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; cache.set(key, t); return t;
};
const memo = (key: string, f: () => THREE.Texture) => cache.get(key) ?? f();

const tileTex = () => memo('sc-tile', () => {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#7e8a92'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
    const v = 0.96 + ((x * 3 + y * 5) % 3) * 0.03;
    g.fillStyle = `rgb(${Math.round(186 * v)},${Math.round(196 * v)},${Math.round(200 * v)})`;
    g.fillRect(x * 256 + 4, y * 256 + 4, 248, 248);
    const gr = g.createLinearGradient(x * 256, y * 256, x * 256 + 256, y * 256 + 256);
    gr.addColorStop(0, 'rgba(255,255,255,.34)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(90,80,70,.12)');
    g.fillStyle = gr; g.fillRect(x * 256 + 4, y * 256 + 4, 248, 248);
  }
  g.strokeStyle = 'rgba(70,84,94,.55)'; g.lineWidth = 5;
  for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 256); g.lineTo(512, i * 256); g.stroke(); }
  const t = fin('sc-tile', c, true); t.repeat.set(5, 5); return t;
});
const skyTex = () => memo('sc-sky', () => {
  const [c, g] = cv(64, 512);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#5b8ab4'); gr.addColorStop(0.45, '#8fb4d2'); gr.addColorStop(0.8, '#c8dde8'); gr.addColorStop(1, '#e8f0e4');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  return fin('sc-sky', c);
});
/** sign face: lines of [text, sizePx, colour] on a flat ground with a soft sheen */
const signTex = (key: string, bg: string, lines: [string, number, string][], w = 1024, h = 256) => memo(key, () => {
  const [c, g] = cv(w, h);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.14)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const total = lines.reduce((s, l) => s + l[1] * 1.18, 0); let y = (h - total) / 2;
  for (const [txt, size, col] of lines) { g.fillStyle = col; g.font = `900 ${size}px Arial, Helvetica, sans-serif`; g.fillText(txt, w / 2, y + size * 0.59); y += size * 1.18; }
  return fin(key, c);
});
/** departures split-flap board: exact reference text, flap seams between rows */
const boardTex = () => memo('sc-board', () => {
  const rows: [string, string][] = [
    ['WELCOME TO PARIS', '#ffd21a'], ['THE YEAR IS 1988', '#f4f1ea'],
    ['13:05  MADRID    BOARDING', '#7ee2a0'], ['LONDON', '#f4f1ea'],
    ['14:20  NEW YORK  ON TIME', '#7ee2a0'],
  ];
  const [c, g] = cv(1400, 880);
  g.fillStyle = '#14181e'; g.fillRect(0, 0, 1400, 880);
  g.fillStyle = '#1d232c'; g.fillRect(0, 0, 1400, 96);
  g.fillStyle = '#ffd21a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 62px Arial, Helvetica, sans-serif'; g.fillText('DEPARTURES', 700, 52);
  rows.forEach(([txt, col], i) => {
    const y = 96 + i * 156;
    g.fillStyle = i % 2 ? '#181d24' : '#151a20'; g.fillRect(24, y + 8, 1352, 140);
    g.fillStyle = col; g.textAlign = 'left';
    g.font = '900 84px "Courier New", monospace';
    g.fillText(txt, 64, y + 80);
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(24, y + 76, 1352, 5);           // flap seam
    g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(24, y + 8, 1352, 10);
  });
  return fin('sc-board', c);
});
/** open diary pages: handwriting lines, a date, a small plane doodle */
const diaryTex = () => memo('sc-diary', () => {
  const [c, g] = cv(1024, 640);
  g.fillStyle = '#f6eeda'; g.fillRect(0, 0, 1024, 640);
  const gr = g.createLinearGradient(0, 0, 1024, 0);
  gr.addColorStop(0, 'rgba(120,90,50,.18)'); gr.addColorStop(0.48, 'rgba(120,90,50,0)'); gr.addColorStop(0.5, 'rgba(90,60,30,.35)');
  gr.addColorStop(0.52, 'rgba(120,90,50,0)'); gr.addColorStop(1, 'rgba(120,90,50,.18)');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = '#5a4632'; g.font = 'italic 700 44px Georgia, serif'; g.textAlign = 'left';
  g.fillText('1988', 70, 80);
  g.strokeStyle = 'rgba(70,60,90,.75)'; g.lineWidth = 4; g.lineCap = 'round';
  for (let p = 0; p < 2; p++) for (let i = 0; i < 9; i++) {
    const x0 = 70 + p * 512, y = 150 + i * 52, len = 300 + hash(p * 20 + i) * 110;
    g.beginPath(); g.moveTo(x0, y);
    for (let x = 0; x <= len; x += 18) g.lineTo(x0 + x, y + Math.sin(x * 0.11 + i * 2.1) * 5 - (x % 72 < 18 ? 7 : 0));
    g.stroke();
  }
  // plane doodle, right page
  g.strokeStyle = '#2E6FD8'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(700, 540); g.quadraticCurveTo(820, 470, 950, 500); g.stroke();
  g.beginPath(); g.moveTo(880, 492); g.lineTo(930, 440); g.lineTo(952, 498); g.stroke();
  return fin('sc-diary', c);
});

// ---------- materials ----------
let _m: ReturnType<typeof mk> | null = null;
const mk = () => {
  const T = (color: string, ink: string, o: THREE.MeshToonMaterialParameters = {}) => rcToon({color, ink, ...o});
  const basic = (o: THREE.MeshBasicMaterialParameters) => { const m = new THREE.MeshBasicMaterial(o); m.userData.noInk = true; return m; };
  const phys = (o: THREE.MeshPhysicalMaterialParameters) => { const m = new THREE.MeshPhysicalMaterial(o); m.userData.noInk = true; return m; };
  return {
    frame: T('#77828c', '#3a454e'), frameDark: T('#525c64', '#2a3238'),
    wall: T('#9aa6ae', '#4a545c'), wallWarm: T('#b8a58c', '#5c4c38'), wallTeal: T('#5e7a7c', '#2e4042'),
    column: phys({color: '#a7b4bc', roughness: 0.18, metalness: 0.55, clearcoat: 0.8}),
    metal: phys({color: '#c3ccd4', roughness: 0.28, metalness: 0.85}),
    glass: phys({color: '#e8f4f8', transmission: 0.82, roughness: 0.16, thickness: 0.02, ior: 1.5, transparent: true, opacity: 0.55}),
    sheen: basic({color: '#ffffff', transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false}),
    sky: basic({map: skyTex(), fog: false}),
    cloud: basic({color: '#ffffff', transparent: true, opacity: 0.55, fog: false}),
    red: T('#C1292D', '#5c1214'), redDark: T('#9c2024', '#4a0e0a'),
    caseBlue: T('#2E6FD8', '#163a6e'), caseDark: T('#2456aa', '#102c58'), lining: T('#d8e2ee', '#6a7a8c'),
    wood: T('#8a6742', '#453118'), woodDark: T('#6e5132', '#38260f'),
    paper: T('#f6eeda', '#8a7a5c'), cream: T('#f4ead6', '#8a7a5c'),
    green: T('#86a878', '#4c6244'), greenDark: T('#5e8262', '#2e4632'),
    tarmac: T('#969da0', '#565c5e'), belt: T('#2c3036', '#121418'),
    lampGlow: basic({color: '#ffd9a0', toneMapped: false}),
    signGreen: T('#177a34', '#0e4a20'), signBlue: T('#1d4e89', '#0e2a4a'), signDark: T('#232a32', '#0c0f12'),
    eiffel: T('#7a6a58', '#3c3226'), roof: T('#8a94a0', '#454e52'), river: phys({color: '#4a86b8', roughness: 0.12, metalness: 0.1, clearcoat: 0.7}),
    planeBody: T('#eef2f5', '#59626a'), planeBlue: T('#2E6FD8', '#163a6e'),
    face: (tex: THREE.Texture, glow = 0.3) => { const m = new THREE.MeshStandardMaterial({map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: glow, roughness: 0.4}); m.userData.noInk = true; return m; },
    flat: (tex: THREE.Texture) => basic({map: tex}),
  };
};
const M = () => (_m ??= mk());

type V3 = [number, number, number];
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; ry?: number; rz?: number; rx?: number; ink?: boolean}> =
  ({p, s, m, ry = 0, rz = 0, rx = 0, ink = true}) => {
    const mesh = <mesh position={p} rotation={[rx, ry, rz]} material={m} castShadow receiveShadow><boxGeometry args={s} /></mesh>;
    return ink ? <Ink w={0.55}>{mesh}</Ink> : mesh;
  };
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; ry?: number; rz?: number; rx?: number; r2?: number; ink?: boolean}> =
  ({p, r, h, m, ry = 0, rz = 0, rx = 0, r2, ink = true}) => {
    const mesh = <mesh position={p} rotation={[rx, ry, rz]} material={m} castShadow receiveShadow><cylinderGeometry args={[r2 ?? r, r, h, 20]} /></mesh>;
    return ink ? <Ink w={0.55}>{mesh}</Ink> : mesh;
  };
const Sph: React.FC<{p: V3; r: number; m: THREE.Material; s?: V3}> = ({p, r, m, s}) => (
  <mesh position={p} scale={s} material={m} castShadow receiveShadow><sphereGeometry args={[r, 20, 14]} /></mesh>);

/** glossy tile floor + window wall with sky (shared terminal shell) */
const Shell: React.FC<{wall?: THREE.Material; windows?: boolean; f?: number}> = ({wall, windows = true, f = 0}) => {
  const m = M();
  return (<>
    <AirportGlossyFloor tileTexture={tileTex()} />
    <mesh position={[0, 5, -11]} material={m.sky}><planeGeometry args={[44, 16]} /></mesh>
    {[[-4.5, 4.6, -9, 0.85], [2.8, 5.2, -9.5, 1.1], [6.5, 4.2, -9, 0.7]].map(([x, y, z, s], i) => (
      <group key={i} position={[x + f * 0.003, y, z]} scale={[1.5, 0.45, 1]}>
        <mesh material={m.cloud}><sphereGeometry args={[s, 20, 14]} /></mesh>
        <mesh position={[s * 0.85, -s * 0.16, 0]} material={m.cloud}><sphereGeometry args={[s * 0.64, 18, 12]} /></mesh>
      </group>))}
    {windows ? <>
      <mesh position={[0, 2.0, -2.25]} material={m.glass}><planeGeometry args={[9.2, 4.0]} /></mesh>
      {[-4.2, -3.0, -1.8, -1.14, 1.14, 1.8, 3.0, 4.2].map((x, i) => <Box key={i} p={[x, 2.0, -2.23]} s={[0.08, 4.0, 0.08]} m={m.frameDark} ink={false} />)}
      <Box p={[0, 3.86, -2.23]} s={[9.2, 0.09, 0.09]} m={m.frameDark} ink={false} />
      <Box p={[0, 0.1, -2.23]} s={[9.2, 0.09, 0.09]} m={m.frameDark} ink={false} />
      <mesh position={[1.55, 2.0, -2.2]} rotation={[0, 0, 0.5]} material={m.sheen}><planeGeometry args={[0.42, 3.6]} /></mesh>
    </> : <Box p={[0, 2.0, -2.3]} s={[9.2, 4.0, 0.15]} m={wall ?? m.wall} />}
    <Box p={[-2.25, 2.0, -0.65]} s={[0.3, 4.0, 0.3]} m={m.column} />
    <Box p={[2.25, 2.0, -0.65]} s={[0.3, 4.0, 0.3]} m={m.column} />
  </>);
};

/** hanging sign: box + textured face */
const Sign: React.FC<{p: V3; w: number; h: number; box: THREE.Material; tex: THREE.Texture; glow?: number; rods?: boolean}> =
  ({p, w, h, box, tex, glow = 0.35, rods = true}) => {
    const m = M();
    return (<group position={p}>
      {rods && <>{[-w * 0.36, w * 0.36].map((x, i) => <Cyl key={i} p={[x, h / 2 + 0.45, 0]} r={0.016} h={0.9} m={m.frameDark} ink={false} />)}</>}
      <Box p={[0, 0, 0]} s={[w + 0.08, h + 0.08, 0.1]} m={box} />
      <mesh position={[0, 0, 0.055]} material={m.face(tex, glow)}><planeGeometry args={[w, h]} /></mesh>
    </group>);
};

/** traveler's small blue suitcase, telescopic handle top at baseY + 0.50 (grip point, as EXIT) */
export const SmallSuitcase: React.FC<{p: V3; ry?: number}> = ({p, ry = -0.15}) => {
  const m = M();
  return (<group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.17, 0]} s={[0.18, 0.30, 0.12]} m={m.caseBlue} />
    {[-0.05, 0.05].map((x, i) => <Box key={i} p={[x, 0.17, 0.065]} s={[0.02, 0.24, 0.015]} m={m.caseDark} ink={false} />)}
    <Box p={[-0.06, 0.40, -0.04]} s={[0.022, 0.18, 0.022]} m={m.metal} ink={false} />
    <Box p={[0.06, 0.40, -0.04]} s={[0.022, 0.18, 0.022]} m={m.metal} ink={false} />
    <Box p={[0, 0.50, -0.04]} s={[0.17, 0.04, 0.05]} m={m.frameDark} />
    <mesh position={[-0.09, 0.03, 0]} rotation={[0, 0, Math.PI / 2]} material={m.frameDark}><cylinderGeometry args={[0.03, 0.03, 0.04, 12]} /></mesh>
    <mesh position={[0.09, 0.03, 0]} rotation={[0, 0, Math.PI / 2]} material={m.frameDark}><cylinderGeometry args={[0.03, 0.03, 0.04, 12]} /></mesh>
  </group>);
};

// ================= 1. DIARY (0-1.0s): desk close-up, open diary, pen, warm lamp =================
export const DiarySet: React.FC<{f: number}> = ({f}) => {
  const m = M();
  const pageLift = Math.sin(cl(f / 29) * Math.PI) * 0.06;   // page corner breathes as it settles
  return (<>
    <Shell wall={m.wallWarm} windows={false} f={f} />
    {/* window with blinds, left back */}
    <group position={[-1.7, 2.2, -2.2]}>
      <Box p={[0, 0, 0]} s={[1.3, 1.7, 0.08]} m={m.woodDark} />
      <mesh position={[0, 0, 0.05]} material={m.sky}><planeGeometry args={[1.14, 1.54]} /></mesh>
      {Array.from({length: 7}, (_, i) => <Box key={i} p={[0, 0.66 - i * 0.2, 0.09]} s={[1.14, 0.09, 0.02]} m={m.cream} rx={0.5} ink={false} />)}
    </group>
    {/* framed plane picture, right back */}
    <group position={[1.75, 2.35, -2.2]}>
      <Box p={[0, 0, 0]} s={[1.15, 0.8, 0.06]} m={m.woodDark} />
      <mesh position={[0, 0, 0.04]} material={m.face(signTex('sc-pic', '#8fb4d2', [['✈', 150, '#ffffff']], 512, 360), 0.05)}><planeGeometry args={[1.0, 0.66]} /></mesh>
    </group>
    {/* desk */}
    <group position={[0, 0, 0.18]}>
      <Box p={[0, 0.76, 0]} s={[2.3, 0.09, 0.95]} m={m.wood} />
      {[-1.02, 1.02].map((x, i) => <Box key={i} p={[x, 0.36, 0]} s={[0.34, 0.72, 0.8]} m={m.woodDark} />)}
      {[-1.02, 1.02].map((x, i) => [0.18, 0.42, 0.64].map((y, j) =>
        <Box key={i + '-' + j} p={[x, y, 0.41]} s={[0.26, 0.16, 0.02]} m={m.wood} ink={false} />))}
      {/* open diary, centre of the desk */}
      <group position={[-0.12, 0.815, 0.08]} rotation={[0, 0.1, 0]}>
        <Box p={[0, -0.012, 0]} s={[0.86, 0.025, 0.56]} m={m.redDark} />
        <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.flat(diaryTex())} receiveShadow>
          <planeGeometry args={[0.8, 0.5]} /></mesh>

      </group>
      {/* pen resting on the right page */}
      <group position={[0.18, 0.845, 0.16]} rotation={[0, -0.7, 0]}>
        <Cyl p={[0, 0, 0]} r={0.016} h={0.34} m={m.signBlue} rz={Math.PI / 2} />
        <Cyl p={[0.19, 0, 0]} r={0.004} r2={0.016} h={0.05} m={m.metal} rz={-Math.PI / 2} ink={false} />
      </group>
      {/* warm lamp, right */}
      <group position={[1.02, 0.805, -0.3]}>
        <Cyl p={[0, 0.02, 0]} r={0.13} h={0.04} m={m.frameDark} />
        <Cyl p={[0, 0.3, 0]} r={0.022} h={0.56} m={m.metal} ink={false} />
        <Cyl p={[0, 0.66, 0]} r={0.21} r2={0.13} h={0.28} m={rcToon({color: '#e8a812', ink: '#6e4c08'})} />
        <pointLight position={[0, 0.6, 0.25]} intensity={2.2} distance={4.5} color="#ffb36b" />
      </group>
      {/* mug + book stack + loose papers, left */}
      <group position={[-0.85, 0.805, 0.18]}>
        <Cyl p={[0, 0.07, 0]} r={0.07} h={0.14} m={m.red} />
        <mesh position={[0.085, 0.07, 0]} rotation={[0, 0, -0.4]} material={m.red} castShadow><torusGeometry args={[0.045, 0.014, 10, 20]} /></mesh>
      </group>
      {[['#2e6b5e', 0], ['#C1292D', 0.07], ['#1d4e89', 0.14]].map(([col, y], i) =>
        <Box key={i} p={[-0.88, 0.845 + (y as number), -0.28]} s={[0.42 - i * 0.04, 0.065, 0.3]} m={rcToon({color: col as string, ink: '#2a2a2a'})} ry={i * 0.14} />)}
      <Box p={[0.62, 0.812, 0.28]} s={[0.34, 0.012, 0.44]} m={m.paper} ry={-0.25} ink={false} />
      <Box p={[0.66, 0.82, 0.26]} s={[0.34, 0.012, 0.44]} m={m.cream} ry= {-0.1} ink={false} />
    </group>
    {/* rug under the desk */}
    <mesh position={[0, 0.012, 0.35]} rotation={[-Math.PI / 2, 0, 0]} material={rcToon({color: '#9c5548', ink: '#4a2a24'})} receiveShadow>
      <planeGeometry args={[3.4, 2.2]} /></mesh>
  </>);
};

// ================= 2. TERMINAL (1.0-3.0s): red seat rows, big windows, TERMINAL 1 HALL 18 =================
const Seat: React.FC<{p: V3}> = ({p}) => {
  const m = M();
  return (<group position={p}>
    <Box p={[0, 0.46, 0]} s={[0.52, 0.09, 0.46]} m={m.red} />
    <Box p={[0, 0.82, -0.24]} s={[0.52, 0.72, 0.09]} m={m.red} rx={-0.1} />
    <Box p={[0, 0.82, -0.2]} s={[0.44, 0.6, 0.03]} m={m.redDark} rx={-0.1} ink={false} />
    {[-0.2, 0.2].map((x, i) => <Box key={i} p={[x, 0.21, 0.05]} s={[0.06, 0.42, 0.34]} m={m.metal} ink={false} />)}
    {[-0.28, 0.28].map((x, i) => <Box key={'a' + i} p={[x, 0.64, 0.02]} s={[0.05, 0.05, 0.4]} m={m.frameDark} ink={false} />)}
  </group>);
};
export const TerminalSet: React.FC<{f: number}> = ({f}) => {
  const m = M();
  return (<>
    <Shell f={f} />
    {/* plane silhouette outside the glass, left */}
    <group position={[-2.6, 1.15, -4.6]} rotation={[0, 0.5, 0]}>
      <Cyl p={[0, 0, 0]} r={0.34} h={3.4} m={m.planeBody} rz={Math.PI / 2} />
      <Box p={[-0.1, -0.05, 0.75]} s={[0.8, 0.07, 1.7]} m={m.planeBody} ry={0.35} />
      <Box p={[-1.75, 0.45, 0]} s={[0.55, 0.85, 0.08]} m={m.planeBlue} rz={0.35} />
      <Box p={[0.4, 0.12, 0.33]} s={[2.2, 0.14, 0.03]} m={m.planeBlue} ink={false} />
    </group>
    <Sign p={[0, 2.95, -1.55]} w={2.3} h={0.62} box={m.signBlue}
      tex={signTex('sc-terminal', '#1d4e89', [['TERMINAL 1', 118, '#ffffff'], ['HALL 18', 74, '#ffd21a']], 1200, 340)} />
    {/* two rows of red seats */}
    {[-1.65, -1.05, -0.45, 0.45, 1.05, 1.65].map((x, i) => <Seat key={i} p={[x, 0, -1.35]} />)}
    {[-2.0, -1.4, 1.4, 2.0].map((x, i) => <Seat key={'b' + i} p={[x, 0, -0.55]} />)}
    <Box p={[0, 0.06, -1.35]} s={[4.1, 0.12, 0.14]} m={m.frameDark} ink={false} />
    {/* planters at the edges */}
    {[-2.7, 2.7].map((x, i) => (<group key={i} position={[x, 0, -0.4]}>
      <Cyl p={[0, 0.28, 0]} r={0.34} r2={0.27} h={0.56} m={m.frame} />
      <Sph p={[0, 0.95, 0]} r={0.42} m={m.greenDark} s={[1, 0.85, 1]} />
      <Sph p={[0.28, 0.78, 0.1]} r={0.28} m={m.green} />
      <Sph p={[-0.26, 0.8, -0.08]} r={0.26} m={m.green} />
    </group>))}
  </>);
};

// ================= 3. ESCALATOR (5.7-7.5s): diagonal ride up, glass sides =================
/** traveler step position during the escalator scene (shared with stage + suitcase) */
export const escPos = (lf: number): V3 => {
  const u = cl(lf / 54), e = u * u * (3 - 2 * u) * 0.3 + u * 0.7;
  return [0.28 + 0.62 * e, 0.18 + 0.92 * e, -0.02 - 0.62 * e];
};
export const EscalatorSet: React.FC<{f: number}> = ({f}) => {
  const m = M();
  const ang = Math.atan2(0.92, 1.55);              // slope of the run (x 0.1..1.65 in plan, z recedes)
  const steps = Array.from({length: 13}, (_, i) => {
    const u = ((i + (f % 30) / 30 * 0.55) % 13) / 12;
    return [ -0.15 + 1.9 * u, 0.1 + 1.05 * u, -0.05 - 1.05 * u ] as V3;
  });
  return (<>
    <Shell f={f} />
    <Sign p={[-0.82, 2.9, -1.7]} w={1.7} h={0.44} box={m.signGreen}
      tex={signTex('sc-dep-arrow', '#177a34', [['DEPARTURES ↑', 92, '#ffffff']], 1100, 280)} />
    {/* escalator body: two glass balustrades + truss, diagonal in plan so the ride reads in 9:16 */}
    <group position={[0.72, 0, -0.55]} rotation={[0, 0.5, 0]}>
      {[-0.42, 0.42].map((z, i) => (<group key={i}>
        <Box p={[0, 0.62, z]} s={[2.5, 0.16, 0.1]} m={m.metal} rz={ang} ink={false} />
        <mesh position={[0, 1.02, z]} rotation={[0, 0, ang]} material={m.glass}><boxGeometry args={[2.5, 0.72, 0.03]} /></mesh>
        <Box p={[0, 1.42, z]} s={[2.55, 0.09, 0.13]} m={m.belt} rz={ang} />
      </group>))}
      <Box p={[0, 0.28, 0]} s={[2.6, 0.5, 0.95]} m={m.frame} rz={ang} />
    </group>
    {/* moving steps (world space, under the traveler's feet path) */}
    {steps.map((p, i) => <Box key={i} p={p} s={[0.62, 0.09, 0.42]} m={i % 2 ? m.metal : m.frame} ry={0.5} ink={false} />)}
    {/* landings */}
    <Box p={[-0.35, 0.05, 0.15]} s={[1.1, 0.1, 1.0]} m={m.frameDark} />
    <Box p={[1.85, 1.18, -1.25]} s={[1.2, 0.12, 1.1]} m={m.frame} />
    <Box p={[1.85, 0.55, -1.25]} s={[1.0, 1.1, 0.9]} m={m.wall} />
    {/* second, static escalator behind for depth */}
    <group position={[-1.9, 0, -1.5]} rotation={[0, 0.5, 0]}>
      <Box p={[0, 0.5, 0]} s={[2.6, 0.45, 0.9]} m={m.frame} rz={ang} />
      {[-0.4, 0.4].map((z, i) => <Box key={i} p={[0, 1.3, z]} s={[2.55, 0.09, 0.13]} m={m.belt} rz={ang} />)}
    </group>
  </>);
};

// ================= 4. AERIAL (7.5-9.3s): low-poly Paris, Eiffel, Seine, plane crossing =================
export const AerialSet: React.FC<{f: number}> = ({f}) => {
  const m = M();
  const u = cl(f / 54);
  const planeX = -6.5 + 13 * u, planeY = 4.7 - 0.7 * u;
  const blocks: React.ReactNode[] = [];
  for (let i = 0; i < 90; i++) {
    const x = -9 + hash(i * 3 + 1) * 18, z = -8 + hash(i * 7 + 2) * 13.5;
    if (Math.abs(z + 1.2 - Math.sin(x * 0.35) * 1.4) < 0.95) continue;      // keep the river clear
    if (Math.hypot(x - 2.2, z + 3.4) < 1.5) continue;                        // keep the tower clear
    const h = 0.45 + hash(i * 11) * 1.1, w = 0.6 + hash(i * 13) * 0.75;
    const cols = ['#d8c8a8', '#cbb894', '#e2d4b4', '#c4b294', '#d0be9c'];
    blocks.push(<Box key={i} p={[x, h / 2, z]} s={[w, h, w * 0.85]}
      m={rcToon({color: cols[i % cols.length], ink: '#5c4c38'})} ry={hash(i * 17) * 0.5 - 0.25} ink={false} />);
    blocks.push(<Box key={'r' + i} p={[x, h + 0.07, z]} s={[w * 1.04, 0.14, w * 0.9]} m={m.roof} ry={hash(i * 17) * 0.5 - 0.25} ink={false} />);
  }
  return (<>
    <mesh position={[0, 6, -16]} material={m.sky}><planeGeometry args={[60, 24]} /></mesh>
    {[[-6, 5.4, -11, 1.2], [4.5, 6.2, -12, 1.5], [8, 4.8, -10, 0.9]].map(([x, y, z, s], i) => (
      <group key={i} position={[x + f * 0.01, y, z]} scale={[1.6, 0.42, 1]}>
        <mesh material={m.cloud}><sphereGeometry args={[s, 20, 14]} /></mesh>
        <mesh position={[s * 0.85, -s * 0.16, 0]} material={m.cloud}><sphereGeometry args={[s * 0.64, 18, 12]} /></mesh>
      </group>))}
    {/* city ground */}
    <mesh position={[0, -0.02, 2]} rotation={[-Math.PI / 2, 0, 0]} material={m.green} receiveShadow>
      <planeGeometry args={[60, 42]} /></mesh>
    {/* Seine: a glossy ribbon of overlapping discs */}
    {Array.from({length: 26}, (_, i) => {
      const x = -10 + i * 0.8, z = -1.2 + Math.sin(x * 0.35) * 1.4;
      return <mesh key={i} position={[x, 0.015, z]} rotation={[-Math.PI / 2, 0, 0]} material={m.river} receiveShadow>
        <circleGeometry args={[0.85, 20]} /></mesh>;
    })}
    {/* bridges */}
    {[-3.4, 0.6, 4.4].map((x, i) => <Box key={i} p={[x, 0.14, -1.2 + Math.sin(x * 0.35) * 1.4]} s={[0.5, 0.16, 2.4]} m={m.cream} ry={Math.cos(x * 0.35) * 0.3} />)}
    {blocks}
    {/* trees along the river */}
    {Array.from({length: 22}, (_, i) => {
      const x = -9 + i * 0.85, z = -1.2 + Math.sin(x * 0.35) * 1.4 + (i % 2 ? 1.05 : -1.05);
      return <Sph key={i} p={[x, 0.32, z]} r={0.3} m={i % 2 ? m.greenDark : m.green} s={[1, 0.9, 1]} />;
    })}
    {/* Eiffel tower */}
    <group position={[1.9, 0, -3.2]} scale={1.35}>
      {[[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62]].map(([x, z], i) =>
        <Box key={i} p={[x * 0.62, 0.85, z * 0.62]} s={[0.16, 1.9, 0.16]} m={m.eiffel}
          rz={Math.sign(x) * 0.30} rx={-Math.sign(z) * 0.30} />)}
      <Box p={[0, 0.62, 0]} s={[1.15, 0.34, 0.14]} m={m.eiffel} ink={false} />
      <Box p={[0, 1.62, 0]} s={[0.95, 0.16, 0.95]} m={m.eiffel} />
      {[[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].map(([x, z], i) =>
        <Box key={'u' + i} p={[x * 0.7, 2.25, z * 0.7]} s={[0.11, 1.35, 0.11]} m={m.eiffel}
          rz={Math.sign(x) * 0.22} rx={-Math.sign(z) * 0.22} />)}
      <Box p={[0, 2.92, 0]} s={[0.52, 0.14, 0.52]} m={m.eiffel} />
      <Cyl p={[0, 3.45, 0]} r={0.05} r2={0.16} h={1.0} m={m.eiffel} />
      <Cyl p={[0, 4.15, 0]} r={0.02} h={0.5} m={m.eiffel} ink={false} />
      <Sph p={[0, 4.42, 0]} r={0.07} m={m.lampGlow} />
    </group>
    {/* the little plane crossing to Paris */}
    <group position={[planeX, planeY, -5.6]} rotation={[0, 0, 0.06]} scale={1.7}>
      <Cyl p={[0, 0, 0]} r={0.17} h={1.7} m={m.planeBody} rz={Math.PI / 2} />
      <Sph p={[0.85, 0, 0]} r={0.17} m={m.planeBody} s={[1.2, 1, 1]} />
      <Box p={[0.05, -0.04, 0]} s={[0.42, 0.05, 1.55]} m={m.planeBody} ry={0.18} />
      <Box p={[-0.82, 0.22, 0]} s={[0.3, 0.45, 0.05]} m={m.planeBlue} rz={0.4} />
      <Box p={[0.25, 0.06, 0.16]} s={[1.0, 0.09, 0.03]} m={m.planeBlue} ink={false} />
      {[-0.45, 0.45].map((z, i) => <Cyl key={i} p={[0.05, -0.14, z]} r={0.09} h={0.3} m={m.frameDark} rz={Math.PI / 2} ink={false} />)}
    </group>
  </>);
};

// ================= 5. DEPARTURES (9.5-11.7s): split-flap board, exact text =================
export const DeparturesSet: React.FC<{f: number}> = ({f}) => {
  const m = M();
  return (<>
    <Shell f={f} />
    {/* the board, hanging centre-top */}
    <group position={[0, 2.62, -1.6]}>
      {[-1.0, 1.0].map((x, i) => <Cyl key={i} p={[x, 1.25, 0]} r={0.02} h={0.9} m={m.frameDark} ink={false} />)}
      <Box p={[0, 0, 0]} s={[2.75, 1.78, 0.14]} m={m.signDark} />
      <mesh position={[0, 0, 0.08]} material={m.face(boardTex(), 0.42)}><planeGeometry args={[2.6, 1.63]} /></mesh>
    </group>
    {/* clock + side seats + queue posts */}
    <group position={[-2.05, 2.7, -1.9]}>
      <Cyl p={[0, 0, 0]} r={0.3} h={0.07} m={m.frameDark} rx={Math.PI / 2} />
      <mesh position={[0, 0, 0.045]} material={m.flat(signTex('sc-clock', '#f4f1ea', [['13:05', 120, '#232a32']], 512, 512))}>
        <circleGeometry args={[0.26, 28]} /></mesh>
    </group>
    {[-2.0, -1.45, 1.45, 2.0].map((x, i) => <Seat key={i} p={[x, 0, -1.15]} />)}
    {[-1.15, 1.15].map((x, i) => (<group key={i} position={[x, 0, -0.35]}>
      <Cyl p={[0, 0.45, 0]} r={0.035} h={0.9} m={m.metal} ink={false} />
      <Sph p={[0, 0.93, 0]} r={0.06} m={m.metal} />
      <Cyl p={[0, 0.03, 0]} r={0.17} h={0.06} m={m.frameDark} />
    </group>))}
    <Box p={[0, 0.82, -0.35]} s={[2.3, 0.07, 0.03]} m={m.red} ink={false} />
  </>);
};

// ================= 6. SUITCASE (11.9-14.1s): big open case, passport missing =================
export const SuitcaseSet: React.FC<{f: number}> = ({f}) => {
  const m = M();
  const lid = -0.55 + Math.sin(cl(f / 40) * Math.PI * 0.5) * 0.18;   // lid settles open, leaning back
  return (<>
    <Shell f={f} />
    <Sign p={[0, 3.0, -1.8]} w={1.9} h={0.46} box={m.signBlue}
      tex={signTex('sc-checkin', '#1d4e89', [['CHECK-IN', 110, '#ffffff']], 1000, 260)} />
    {/* check-in counter behind */}
    <group position={[0, 0, -1.55]}>
      <Box p={[0, 0.55, 0]} s={[3.4, 1.1, 0.7]} m={m.frame} />
      <Box p={[0, 1.14, 0]} s={[3.55, 0.09, 0.85]} m={m.frameDark} />
      <Box p={[-0.9, 1.42, -0.1]} s={[0.62, 0.46, 0.05]} m={m.signDark} rx={-0.08} />
      <mesh position={[-0.9, 1.42, -0.07]} rotation={[-0.08, 0, 0]} material={m.face(signTex('sc-screen', '#173a5e', [['LONDON', 92, '#7ee2a0']], 640, 420), 0.4)}>
        <planeGeometry args={[0.54, 0.38]} /></mesh>
      <Box p={[0.95, 1.3, 0.05]} s={[0.5, 0.24, 0.4]} m={m.metal} />
    </group>
    {/* the big open blue suitcase on the floor, centre foreground */}
    <group position={[0.02, 0, 0.3]} rotation={[0, -0.12, 0]}>
      <Box p={[0, 0.11, 0]} s={[1.15, 0.22, 0.78]} m={m.caseBlue} />
      <Box p={[0, 0.225, 0]} s={[1.04, 0.03, 0.67]} m={m.lining} ink={false} />
      {/* lid, opened back */}
      <group position={[0, 0.2, -0.39]} rotation={[lid, 0, 0]}>
        <Box p={[0, 0.39, 0]} s={[1.15, 0.78, 0.09]} m={m.caseBlue} />
        <Box p={[0, 0.39, 0.055]} s={[1.02, 0.66, 0.02]} m={m.lining} ink={false} />
        <Box p={[-0.28, 0.42, 0.08]} s={[0.4, 0.5, 0.03]} m={m.caseDark} ink={false} />
        <Box p={[0.3, 0.55, 0.08]} s={[0.34, 0.24, 0.03]} m={m.paper} ry={0.06} ink={false} />
      </group>
      {/* folded clothes, left half */}
      {[['#339C89', -0.3, 0.28], ['#f4ead6', -0.3, 0.37], ['#C1292D', -0.28, 0.46]].map(([col, x, y], i) =>
        <Box key={i} p={[x as number, y as number, 0.02]} s={[0.46, 0.09, 0.52]} m={rcToon({color: col as string, ink: '#333333'})} ry={i * 0.07 - 0.05} />)}
      {/* documents, right half */}
      <Box p={[0.3, 0.27, -0.12]} s={[0.42, 0.05, 0.34]} m={m.paper} ry={0.1} ink={false} />
      <Box p={[0.32, 0.31, -0.1]} s={[0.4, 0.04, 0.32]} m={m.cream} ry={-0.06} ink={false} />
      {/* the EMPTY passport slot: a bare outlined rectangle where the passport should be */}
      <group position={[0.3, 0.245, 0.22]} rotation={[0, 0.05, 0]}>
        <Box p={[0, 0, 0]} s={[0.34, 0.015, 0.24]} m={m.caseDark} ink={false} />
        {[[0, -0.115, 0.34, 0.02], [0, 0.115, 0.34, 0.02]].map(([x, z, w, d], i) =>
          <Box key={i} p={[x, 0.012, z]} s={[w, 0.012, d]} m={m.lampGlow} ink={false} />)}
        {[-0.16, 0.16].map((x, i) => <Box key={'s' + i} p={[x, 0.012, 0]} s={[0.02, 0.012, 0.24]} m={m.lampGlow} ink={false} />)}
      </group>
      {/* straps + handle + wheels */}
      {[-0.35, 0.35].map((x, i) => <Box key={i} p={[x, 0.13, 0.4]} s={[0.09, 0.16, 0.03]} m={m.frameDark} ink={false} />)}
      <Box p={[0, 0.16, 0.43]} s={[0.34, 0.06, 0.05]} m={m.frameDark} />
      {[-0.48, 0.48].map((x, i) => <mesh key={i} position={[x, 0.045, 0.3]} rotation={[0, 0, Math.PI / 2]} material={m.frameDark}>
        <cylinderGeometry args={[0.045, 0.045, 0.05, 12]} /></mesh>)}
    </group>
  </>);
};

// ================= 7. ARRIVALS (14.2-15.27s): sign, moving belt, police + sad traveler =================
export const ArrivalsSet: React.FC<{f: number}> = ({f}) => {
  const m = M();
  const bags: [string, number][] = [['#C1292D', 0], ['#339C89', 1.5], ['#e8a812', 3.0], ['#7a4a8a', 4.4]];
  return (<>
    <Shell f={f} />
    <Sign p={[0, 2.95, -1.6]} w={2.2} h={0.56} box={m.signGreen}
      tex={signTex('sc-arrivals', '#177a34', [['ARRIVALS', 122, '#ffffff']], 1200, 320)} />
    {/* baggage belt, diagonal foreground, slats + bags moving */}
    <group position={[0, 0, -0.62]} rotation={[0, -0.16, 0]}>
      <Box p={[0, 0.34, 0]} s={[4.6, 0.5, 0.95]} m={m.frame} />
      <Box p={[0, 0.62, 0]} s={[4.6, 0.09, 0.85]} m={m.belt} />
      {Array.from({length: 16}, (_, i) => {
        const x = -2.3 + ((i * 0.31 + f * 0.035) % 4.6);
        return <Box key={i} p={[x, 0.67, 0]} s={[0.05, 0.02, 0.8]} m={m.metal} ink={false} />;
      })}
      {[-2.32, 2.32].map((x, i) => <Cyl key={i} p={[x, 0.55, 0]} r={0.3} h={0.9} m={m.metal} rx={Math.PI / 2} ink={false} />)}
      {bags.map(([col, off], i) => {
        const x = -2.5 + ((off + f * 0.035) % 5.0);
        return (<group key={i} position={[x, 0.67, (i % 2 ? 0.14 : -0.14)]} rotation={[0, i * 0.4, 0]}>
          <Box p={[0, 0.17, 0]} s={[0.44, 0.34, 0.2]} m={rcToon({color: col, ink: '#2a2a2a'})} />
          <Box p={[0, 0.38, 0]} s={[0.2, 0.05, 0.06]} m={m.frameDark} ink={false} />
        </group>);
      })}
      {/* rubber flap curtain at the tunnel mouth, left */}
      <Box p={[-2.15, 1.15, -0.15]} s={[0.9, 1.1, 0.7]} m={m.frameDark} />
      {Array.from({length: 5}, (_, i) =>
        <Box key={i} p={[-2.15, 1.12, -0.42 + i * 0.14]} s={[0.06, 0.95, 0.11]} m={m.belt} ink={false} />)}
    </group>
    {/* barrier rail in front of the belt */}

  </>);
};
