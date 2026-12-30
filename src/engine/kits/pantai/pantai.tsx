// KIT pantai: south-coast beach for damar-sari. Sand foreground, animated sea + foam bands,
// prohibition sign "DILARANG BAJU HIJAU" centre-back, cliffs + palms at the edges, overscan
// for a slow push-in. 2D cartoon characters in a 3D world (Ricks Clips style).
import React from 'react';
import * as THREE from 'three';
import {Ink, rcToon} from '../royalcourt/mats';

const cache = new Map<string, THREE.Texture>();
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const fin = (key: string, c: HTMLCanvasElement, rep = false) => {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; cache.set(key, t); return t;
};
const memo = (key: string, f: () => THREE.Texture) => cache.get(key) ?? f();

const signTex = () => memo('pantai-sign', () => {
  const [c, g] = cv(768, 512);
  g.fillStyle = '#f7f2e4'; g.fillRect(0, 0, 768, 512);
  g.strokeStyle = '#b02a2a'; g.lineWidth = 26; g.strokeRect(20, 20, 728, 472);
  // green shirt with prohibition slash
  g.fillStyle = '#1e9e4a';
  g.beginPath(); g.moveTo(300, 70); g.lineTo(384, 40); g.lineTo(468, 70); g.lineTo(540, 150); g.lineTo(462, 196);
  g.lineTo(462, 300); g.lineTo(306, 300); g.lineTo(306, 196); g.lineTo(228, 150); g.closePath(); g.fill();
  g.strokeStyle = '#241726'; g.lineWidth = 10; g.stroke();
  g.strokeStyle = '#c1272d'; g.lineWidth = 34; g.beginPath(); g.arc(384, 172, 138, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(288, 268); g.lineTo(480, 76); g.stroke();
  g.fillStyle = '#241726'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 74px Arial, Helvetica, sans-serif';
  g.fillText('DILARANG', 384, 368);
  g.font = '900 66px Arial, Helvetica, sans-serif';
  g.fillText('BAJU HIJAU', 384, 448);
  return fin('pantai-sign', c);
});
const sandTex = () => memo('pantai-sand', () => {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#ecd9a8'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const x = (i * 197) % 512, y = (i * 311) % 512;
    g.fillStyle = i % 3 ? 'rgba(190,155,95,.5)' : 'rgba(255,248,225,.7)'; g.fillRect(x, y, 3, 2); }
  for (let i = 0; i < 7; i++) { g.strokeStyle = 'rgba(200,168,105,.45)'; g.lineWidth = 5; g.beginPath();
    g.moveTo(0, 40 + i * 72); g.bezierCurveTo(150, 10 + i * 72, 340, 70 + i * 72, 512, 35 + i * 72); g.stroke(); }
  const t = fin('pantai-sand', c, true); t.repeat.set(6, 6); return t;
});
const seaTex = () => memo('pantai-sea', () => {
  const [c, g] = cv(64, 512);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#2a7fae'); gr.addColorStop(0.55, '#2f9db8'); gr.addColorStop(1, '#7fd0c4');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  return fin('pantai-sea', c);
});
const skyTex = () => memo('pantai-sky', () => {
  const [c, g] = cv(64, 512);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#4a9ad8'); gr.addColorStop(0.6, '#9fd0ee'); gr.addColorStop(1, '#e8f4e2');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  return fin('pantai-sky', c);
});

let _m: ReturnType<typeof mk> | null = null;
const mk = () => {
  const T = (color: string, ink: string, o: THREE.MeshToonMaterialParameters = {}) => rcToon({color, ink, ...o});
  const basic = (o: THREE.MeshBasicMaterialParameters) => { const m = new THREE.MeshBasicMaterial(o); m.userData.noInk = true; return m; };
  return {
    sand: (() => { const m = new THREE.MeshStandardMaterial({map: sandTex(), roughness: 0.95}); m.userData.noInk = true; return m; })(),
    wet: T('#d9bd85', '#8a6f42'), sea: basic({map: seaTex()}), sky: basic({map: skyTex(), fog: false}),
    foam: basic({color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false}),
    wave: T('#3fb3c4', '#1d5a6e'), waveTop: T('#eafcff', '#7fb8c4'),
    cliff: T('#7a6a58', '#3d332a'), cliffTop: T('#5d8a4a', '#2e4a24'),
    trunk: T('#8a6a48', '#4a3620'), leaf: T('#3e8a4a', '#1e4a28'),
    wood: T('#9a7448', '#4f3a20'), sign: basic({map: signTex(), toneMapped: false}),
    cloud: basic({color: '#ffffff', transparent: true, opacity: 0.8, fog: false}),
    flag: T('#c1272d', '#5e1216'),
  };
};
const M = () => (_m ??= mk());

const Box: React.FC<{p: [number, number, number]; s: [number, number, number]; m: THREE.Material; ry?: number; rz?: number; rx?: number; ink?: boolean}> =
  ({p, s, m, ry = 0, rz = 0, rx = 0, ink = true}) => {
    const mesh = <mesh position={p} rotation={[rx, ry, rz]} material={m} castShadow receiveShadow><boxGeometry args={s} /></mesh>;
    return ink ? <Ink>{mesh}</Ink> : mesh;
  };

const Palm: React.FC<{p: [number, number, number]; s: number; lean: number; f: number}> = ({p, s, lean, f}) => {
  const m = M(), sway = Math.sin(f / 22 + p[0]) * 0.03;
  return (<group position={p} scale={s} rotation={[0, 0, lean + sway]}>
    <mesh position={[0, 1.1, 0]} rotation={[0, 0, lean * 0.6]} material={m.trunk} castShadow><cylinderGeometry args={[0.07, 0.11, 2.2, 8]} /></mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => { const a = i * Math.PI / 3;
      return <mesh key={i} position={[Math.cos(a) * 0.55, 2.35 - Math.abs(Math.sin(a)) * 0.12, Math.sin(a) * 0.55]}
        rotation={[Math.sin(a) * 0.7, -a, Math.cos(a) * -0.7]} material={m.leaf} castShadow>
        <coneGeometry args={[0.16, 1.25, 6]} /></mesh>; })}
    <mesh position={[0.12, 2.12, 0.08]} material={m.trunk}><sphereGeometry args={[0.09, 10, 8]} /></mesh>
    <mesh position={[-0.1, 2.1, -0.06]} material={m.trunk}><sphereGeometry args={[0.08, 10, 8]} /></mesh>
  </group>);
};

/** south-coast beach; f = scene frame (30 fps). Sign centre-back z=-1.15, sea behind, sand front. */
export const Pantai: React.FC<{f: number}> = ({f}) => {
  const m = M(), t = f / 30;
  const foamZ = -2.05 + Math.sin(t * 1.4) * 0.22;         // surf breathing in/out
  const foam2Z = -2.75 + Math.sin(t * 1.4 - 1.1) * 0.18;
  return (<>
    <mesh position={[0, 5.5, -14]} material={m.sky}><planeGeometry args={[48, 18]} /></mesh>
    {[[-5, 5.0, -11, 0.9], [3.4, 5.6, -11.5, 1.15], [7.5, 4.5, -11, 0.7]].map(([x, y, z, s], i) => (
      <group key={i} position={[x + f * 0.004, y, z]} scale={[1.6, 0.42, 1]}>
        <mesh material={m.cloud}><sphereGeometry args={[s, 20, 14]} /></mesh>
        <mesh position={[s * 0.85, -s * 0.15, 0]} material={m.cloud}><sphereGeometry args={[s * 0.62, 18, 12]} /></mesh>
        <mesh position={[-s * 0.85, -s * 0.18, 0]} material={m.cloud}><sphereGeometry args={[s * 0.55, 18, 12]} /></mesh>
      </group>))}
    {/* sea + animated foam bands + two wave crests rolling in */}
    <mesh position={[0, 0.02, -6.4]} rotation={[-Math.PI / 2, 0, 0]} material={m.sea} receiveShadow><planeGeometry args={[40, 9]} /></mesh>
    {[0, 1].map((i) => { const z = i ? foam2Z : foamZ, w = i ? 0.34 : 0.5;
      return <mesh key={i} position={[0, 0.045 + i * 0.01, z]} rotation={[-Math.PI / 2, 0, 0]} material={m.foam}>
        <planeGeometry args={[30, w]} /></mesh>; })}
    {[-4.6, -5.8].map((z0, i) => { const z = z0 + Math.sin(t * 1.4 - i * 1.4) * 0.3;
      return (<group key={i} position={[0, 0, z]}>
        <mesh position={[0, 0.16, 0]} rotation={[0, 0, Math.PI / 2]} material={m.wave} castShadow>
          <cylinderGeometry args={[0.17, 0.17, 24, 12, 1, false, 0, Math.PI]} /></mesh>
        <mesh position={[0, 0.3, 0.1]} rotation={[0, 0, Math.PI / 2]} material={m.waveTop}>
          <cylinderGeometry args={[0.07, 0.07, 24, 10, 1, false, 0, Math.PI]} /></mesh>
      </group>); })}
    {/* sand + wet band */}
    <mesh position={[0, 0, 1.6]} rotation={[-Math.PI / 2, 0, 0]} material={m.sand} receiveShadow><planeGeometry args={[30, 7.5]} /></mesh>
    <mesh position={[0, 0.012, -1.95]} rotation={[-Math.PI / 2, 0, 0]} material={m.wet} receiveShadow><planeGeometry args={[30, 0.85]} /></mesh>
    {/* cliffs left/right + palms */}
    <group position={[-4.6, 0, -4.2]}><mesh material={m.cliff} castShadow receiveShadow><coneGeometry args={[2.2, 2.6, 7]} /></mesh>
      <mesh position={[0, 1.15, 0]} material={m.cliffTop}><coneGeometry args={[1.15, 0.9, 7]} /></mesh></group>
    <group position={[4.8, 0, -4.6]}><mesh material={m.cliff} castShadow receiveShadow><coneGeometry args={[2.5, 3.0, 7]} /></mesh>
      <mesh position={[0, 1.35, 0]} material={m.cliffTop}><coneGeometry args={[1.3, 1.0, 7]} /></mesh></group>
    <Palm p={[-3.3, 0, -2.3]} s={0.8} lean={0.14} f={f} />
    <Palm p={[3.4, 0, -2.5]} s={0.9} lean={-0.12} f={f} />
    <Palm p={[-3.6, 0, -2.6]} s={0.65} lean={0.2} f={f} />
    {/* prohibition sign centre-back + red flag */}
    <group position={[0, 0, -1.15]}>
      <Box p={[-0.34, 0.75, 0]} s={[0.09, 1.5, 0.09]} m={m.wood} />
      <Box p={[0.34, 0.75, 0]} s={[0.09, 1.5, 0.09]} m={m.wood} />
      <Box p={[0, 1.8, -0.03]} s={[1.22, 0.9, 0.06]} m={m.wood} />
      <mesh position={[0, 1.8, 0.005]} material={m.sign}><planeGeometry args={[1.13, 0.81]} /></mesh>
      <Box p={[0.62, 1.15, 0]} s={[0.045, 2.3, 0.045]} m={m.wood} ink={false} />
      <mesh position={[0.62 + 0.17 + Math.sin(t * 3.2) * 0.02, 2.12, 0]} rotation={[0, Math.sin(t * 3.2) * 0.25, 0]} material={m.flag} castShadow>
        <planeGeometry args={[0.36, 0.22]} /></mesh>
    </group>
    {/* scattered shells / stones on the sand */}
    {[[-1.3, 0.9], [1.15, 1.25], [-0.4, 1.7], [1.7, 0.55], [-1.8, 0.3]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.03, z]} scale={[1, 0.45, 0.8]} material={i % 2 ? m.wet : m.wood} receiveShadow>
        <sphereGeometry args={[0.07, 10, 8]} /></mesh>))}
  </>);
};
