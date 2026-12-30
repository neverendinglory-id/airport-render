// KIT airport: EXIT gate set for the airport-story replica, rebuilt with overscan for a 1.75x lens
// push-in (set is wider/taller than the end frame at every beat). Glossy low-poly terminal: glass wall
// with depth (gradient sky, clouds, plane right, terminal silhouette left), green EXIT SORTIE sign
// (#26AB4A, no pictogram), grid shutter descending clipped behind the header together with the red
// NO EXIT board (starts ABOVE the sign), red-white bottom rail that descends with the shutter and
// lands on the floor, polished tile floor with soft reflection streaks (no mirror ghost).
// Beats (2.3 s scene): shutter + NO EXIT descend f15-f45 (0.5-1.5 s), rail lands f45.
// v4 (overlay fixes, characters unchanged reference stick-puppet style): sign raised above the
// gate opening (centre y 2.68), grille widened to fill the opening edge to edge, glass wall
// pushed back to z=-2.25 so the floor horizon sits lower, soft planar Reflector under a
// translucent tile overlay (no green glow streak / colour pools), img2threejs plane right.
// airportMotion(f) is the shared puppet drift (toward camera + inward) used by stage + suitcase.
import React from 'react';
import * as THREE from 'three';
import {Ink, rcToon} from '../royalcourt/mats';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {createPlane} from './plane';
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {useThree} from '@react-three/fiber';
import {delayRender, continueRender, staticFile} from 'remotion';

// Cloud Atlas HDRI (CC0 sky, ~/workspace/cloud-atlas-test) as scene environment/IBL;
// the gradient sky plane stays as the visible sky through the glass (HDRI lower half is ocean).

const fetchB64 = async (path: string, parts = 0): Promise<ArrayBuffer> => {
  // Large assets are split into .partN text files (GitHub connector request-size limit).
  const txt = parts > 0
    ? (await Promise.all(Array.from({length: parts}, async (_, i) =>
        (await fetch(staticFile(`${path}.part${i}`))).text()))).join('')
    : await (await fetch(staticFile(path))).text();
  const bin = atob(txt.trim()); const buf = new Uint8Array(bin.length);
  for (let i=0;i<bin.length;i++) buf[i]=bin.charCodeAt(i);
  return buf.buffer;
};

let _envDone = false;
const HdriEnv: React.FC = () => {
  const {scene, gl} = useThree();
  // delayRender must be taken during render, not in an effect, or the first frames capture
  // before the HDRI/GLB arrive (env pop + procedural fallback stills).
  const [h] = React.useState(() => (_envDone ? null : delayRender('airport HDRI environment')));
  React.useEffect(() => {
    gl.localClippingEnabled = true; // Sculta shutter is clipped behind the header (v6 merge)
    if (!h || _envDone) return; _envDone = true;
    fetchB64('airport/airport-midday.hdr.b64', 5).then((buf) => {
      const parsed:any = new RGBELoader().parse(buf);
      const tex:any = new THREE.DataTexture(parsed.data, parsed.width, parsed.height, parsed.format, parsed.type);
      tex.mapping = THREE.EquirectangularReflectionMapping; tex.needsUpdate = true;
      tex.mapping = THREE.EquirectangularReflectionMapping;
      const pm = new THREE.PMREMGenerator(gl);
      scene.environment = pm.fromEquirectangular(tex).texture;
      (scene as any).environmentIntensity = 0.5;
      tex.dispose(); pm.dispose(); continueRender(h);
    }).catch(() => continueRender(h));
  }, [scene, gl]);
  return null;
};

// ---------- v6 merge: Sculta GLB set (models/exit-set.glb, copied to public/airport/) ----------
// The good parts of Sculta inside the Stickman kit: watertight beveled gate_frame, shutter grid,
// red-white barrier + stripes, sign_box, noexit_board, glass_frame and the hero suitcase+handle,
// all PBR metal/gloss with NO ink outline (the toon outline was the v5 set-look deviation).
// Stickman keeps camera/timing/caption/puppets/floor reflection/plane. Each GLB node is scaled
// non-uniformly onto the exact v5 framing (sign 1.55 wide, shutter 2.2 wide, handle top y 0.50),
// so the passing push-in/caption measurements do not move.
type ScultaNodes = Record<string, THREE.Object3D>;
let _sculta: ScultaNodes | null = null;
const _scultaSubs = new Set<() => void>();
const shutterClip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 2.42);
// Module-level load + delayRender (same pattern as the caption font): the first frame is held
// until the GLB arrives, so no procedural-fallback frame or pop-in is ever captured.
if (typeof document !== 'undefined') {
  const h = delayRender('airport Sculta GLB set');
  fetchB64('airport/exit-set.glb.b64').then((buf)=>new Promise<any>((res,rej)=>new GLTFLoader().parse(buf,'',res,rej))).then((gltf:any) => {
      const nodes: ScultaNodes = {};
      gltf.scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = true; mesh.receiveShadow = true;
          const src = mesh.material as THREE.MeshStandardMaterial;
          const phys = new THREE.MeshPhysicalMaterial({
            color: src.color, metalness: src.metalness, roughness: Math.max(0.16, src.roughness * 0.8),
            emissive: src.emissive, emissiveIntensity: src.emissiveIntensity,
            clearcoat: 0.55, clearcoatRoughness: 0.28, envMapIntensity: 1.15,
          });
          phys.userData.noInk = true;
          if (mesh.name === 'gate_frame') { phys.color.set('#5a646c'); phys.metalness = 0.6; phys.roughness = 0.34; }
          if (mesh.name === 'glass_frame') { phys.color.set('#6b767e'); phys.metalness = 0.6; phys.roughness = 0.3; }
          if (mesh.name === 'shutter') {
            // Sculta shutter_metal renders near-black in this rig and swallows the NO EXIT board;
            // keep the GLB grid geometry, lift it to light steel like the v5/reference grille.
            phys.color.set('#b8c4cc'); phys.metalness = 0.25; phys.roughness = 0.4;
            phys.clippingPlanes = [shutterClip]; phys.clipShadows = true;
          }
          mesh.material = phys;
        }
        if (o.name) nodes[o.name] = o;
      });
      _sculta = nodes; _scultaSubs.forEach((fn) => fn()); continueRender(h);
    }).catch(() => continueRender(h));
}
const useSculta = (): ScultaNodes | null => {
  const [, force] = React.useReducer((x: number) => x + 1, 0);
  React.useEffect(() => {
    if (_sculta) return;
    _scultaSubs.add(force);
    return () => { _scultaSubs.delete(force); };
  }, []);
  return _sculta;
};

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const shutterK = (f: number) => { const u = cl((f - 15) / 30); return u * u * (3 - 2 * u); };
/** puppet drift during the push: ease matched to the camera move (steep early, settle late) */
export function airportMotion(f: number) {
  const t = cl(f / 68), e = t * t * (3 - 2 * t) * 0.55 + (1 - Math.pow(1 - t, 2.2)) * 0.45;
  return {e, nx: -0.65 + 0.30 * e, tx: 0.65 - 0.27 * e, z: 0.02 + 0.53 * e};
}

// ---------- canvas textures (cached) ----------
const cache = new Map<string, THREE.Texture>();
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const fin = (key: string, c: HTMLCanvasElement, rep = false) => {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; cache.set(key, t); return t;
};
const memo = (key: string, f: () => THREE.Texture) => cache.get(key) ?? f();

const signTex = () => memo('exit-sign2', () => {
  const [c, g] = cv(1024, 224);
  g.fillStyle = '#1C8A3C'; g.fillRect(0, 0, 1024, 224);
  const gr = g.createLinearGradient(0, 0, 0, 224); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,60,20,.14)');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 224);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 126px Arial, Helvetica, sans-serif';
  g.fillText('EXIT SORTIE', 512, 118);
  return fin('exit-sign2', c);
});
const noExitTex = () => memo('no-exit2', () => {
  const [c, g] = cv(768, 256);
  g.fillStyle = '#C1292D'; g.fillRect(0, 0, 768, 256);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 132px Arial, Helvetica, sans-serif';
  g.fillText('NO EXIT', 384, 136);
  return fin('no-exit2', c);
});
const floorTex = () => memo('airport-floor2', () => {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#7e8a92'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
    const v = 0.96 + ((x * 3 + y * 5) % 3) * 0.03;
    g.fillStyle = `rgb(${Math.round(186 * v)},${Math.round(196 * v)},${Math.round(200 * v)})`;
    g.fillRect(x * 256 + 4, y * 256 + 4, 248, 248);
    const gr = g.createLinearGradient(x * 256, y * 256, x * 256 + 256, y * 256 + 256);
    gr.addColorStop(0, 'rgba(255,255,255,.38)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(90,80,70,.12)');
    g.fillStyle = gr; g.fillRect(x * 256 + 4, y * 256 + 4, 248, 248);
  }
  g.strokeStyle = 'rgba(70,84,94,.55)'; g.lineWidth = 5;
  for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 256); g.lineTo(512, i * 256); g.stroke(); }
  const t = fin('airport-floor2', c, true); t.repeat.set(5, 5); return t;
});
const barrierTex = () => memo('barrier2', () => {
  const [c, g] = cv(512, 96);
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 512, 96);
  g.fillStyle = '#C1292D';
  for (let x = -96; x < 608; x += 128) { g.beginPath(); g.moveTo(x, 96); g.lineTo(x + 48, 0); g.lineTo(x + 112, 0); g.lineTo(x + 64, 96); g.closePath(); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.20)'; g.fillRect(0, 0, 512, 16);
  return fin('barrier2', c);
});
const skyTex = () => memo('airport-sky2', () => {
  const [c, g] = cv(64, 512);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#5b8ab4'); gr.addColorStop(0.45, '#8fb4d2'); gr.addColorStop(0.8, '#c8dde8'); gr.addColorStop(1, '#e8f0e4');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  return fin('airport-sky2', c);
});
const streakTex = () => memo('streak', () => {
  const [c, g] = cv(128, 256);
  const gr = g.createRadialGradient(64, 40, 6, 64, 128, 130);
  gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(0.55, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  return fin('streak', c);
});

// ---------- materials ----------
let _m: ReturnType<typeof mk> | null = null;
const mk = () => {
  const T = (color: string, ink: string, o: THREE.MeshToonMaterialParameters = {}) => rcToon({color, ink, ...o});
  const basic = (o: THREE.MeshBasicMaterialParameters) => { const m = new THREE.MeshBasicMaterial(o); m.userData.noInk = true; return m; };
  return {
    frame: T('#77828c', '#3a454e'), frameDark: T('#525c64', '#2a3238'),
    wall: T('#87929a', '#4a545c'), column: (() => { const m = new THREE.MeshPhysicalMaterial({color: '#a7b4bc', roughness: 0.18, metalness: 0.55, clearcoat: 0.8}); return m; })(),
    shutter: (() => { const m = new THREE.MeshPhysicalMaterial({color: '#c3ccd4', roughness: 0.28, metalness: 0.85}); m.userData.noInk = true; return m; })(),
    signBox: T('#177a34', '#0e4a20'),
    sign: (() => { const m = new THREE.MeshStandardMaterial({map: signTex(), emissive: '#ffffff', emissiveMap: signTex(), emissiveIntensity: 0.35, roughness: 0.4}); m.userData.noInk = true; return m; })(),
    noExit: basic({map: noExitTex(), toneMapped: false}),
    board: T('#8f1d20', '#4a0e0a'),
    barrier: rcToon({map: barrierTex(), ink: '#4a1414'}),
    glass: (() => { const m = new THREE.MeshPhysicalMaterial({color: '#e8f4f8', transmission: 0.85, roughness: 0.15, thickness: 0.02, ior: 1.5, metalness: 0}); m.userData.noInk = true; return m; })(),
    floor: (() => { const m = new THREE.MeshPhysicalMaterial({map: floorTex(), transparent: true, opacity: 0.62, roughness: 0.12, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 0.9, depthWrite: false}); m.userData.noInk = true; return m; })(),
    sheen: basic({color: '#ffffff', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false}),
    streak: (color: string, opacity: number) => basic({map: streakTex(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false}),
    blob: (color: string, opacity: number) => basic({map: streakTex(), color, transparent: true, opacity, depthWrite: false}),
    sky: basic({map: skyTex(), fog: false}),
    tarmac: T('#969da0', '#565c5e'), grass: T('#86a878', '#4c6244'),
    planeBody: T('#eef2f5', '#59626a'), planeBlue: T('#2E6FD8', '#163a6e'), planeWin: T('#2c3a4a', '#141c26'),
    terminal: T('#b4c0c6', '#5c686e'), terminalRoof: T('#7e8a90', '#454e52'),
    cloud: basic({color: '#ffffff', transparent: true, opacity: 0.55, fog: false}),
    caseBlue: T('#2E6FD8', '#163a6e'), caseDark: T('#2456aa', '#102c58'), metal: T('#c8ccd4', '#4c5054'),
  };
};
const M = () => (_m ??= mk());

const Box: React.FC<{p: [number, number, number]; s: [number, number, number]; m: THREE.Material; ry?: number; rz?: number; rx?: number; ink?: boolean}> =
  ({p, s, m, ry = 0, rz = 0, rx = 0, ink = true}) => {
    const mesh = <mesh position={p} rotation={[rx, ry, rz]} material={m} castShadow receiveShadow><boxGeometry args={s} /></mesh>;
    return ink ? <Ink w={0.55}>{mesh}</Ink> : mesh;
  };

let _plane: THREE.Group | null = null;
const planeObj = () => (_plane ??= createPlane());
let _refl: Reflector | null = null;
// BNAO approximation (bent-normal reflection occlusion, no baker): the reflection sample is bent
// toward the open direction (up / away from the gate) where the gate occludes the floor, and AO
// attenuation applies only when looking steeply into that occluded zone -- at grazing angles the
// open reflection stays bright instead of being darkened uniformly.
const bnaoShader = {
  name: 'BnaoReflector',
  uniforms: {color: {value: null}, tDiffuse: {value: null}, textureMatrix: {value: null}},
  vertexShader: `
    uniform mat4 textureMatrix;
    varying vec4 vUv; varying vec3 vWorld; varying vec3 vView;
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorld = wp.xyz; vView = cameraPosition - wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }`,
  fragmentShader: `
    uniform vec3 color; uniform sampler2D tDiffuse;
    varying vec4 vUv; varying vec3 vWorld; varying vec3 vView;
    void main() {
      float gateZone = smoothstep(1.6, 0.9, abs(vWorld.x)) * smoothstep(0.6, -0.9, vWorld.z);
      float grazing = 1.0 - abs(normalize(vView).y);
      vec2 uv = vUv.xy / vUv.w;
      uv.y += gateZone * 0.035;                       // bend sample toward open sky
      uv.x += sign(vWorld.x) * gateZone * 0.015;      // and away from the occluding gate
      vec3 refl = texture2D(tDiffuse, uv).rgb;
      float ao = 1.0 - 0.38 * gateZone * (1.0 - grazing);   // occlusion only steep-into-gate
      float strength = mix(0.70, 1.05, pow(grazing, 1.4)) * ao;
      vec3 ambient = vec3(0.52, 0.56, 0.58);
      gl_FragColor = vec4(mix(ambient, refl, strength) * color * 1.6, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};
const reflectorObj = () => (_refl ??= new Reflector(new THREE.PlaneGeometry(18, 12), {
  clipBias: 0.003, textureWidth: 512, textureHeight: 512, color: 0x9aa4ac, shader: bnaoShader as any,
}));

/** the EXIT gate set; f = scene frame (30 fps). Gate plane z=-1.0, glass z=-1.35, overscan to x+-4.5. */
export const AirportExit: React.FC<{f: number}> = ({f}) => {
  const m = M(), k = shutterK(f), mo = airportMotion(f), sc = useSculta();
  // shutter bottom rail: y 1.74 -> 0.13 (lands on the floor); grid above it, top clipped by header 2.30
  const railY = 2.30 + (0.30 - 2.30) * k, clipTop = 2.42, visH = Math.max(0.02, clipTop - railY);
  // NO EXIT board rides the shutter behind the grille: starts above the Sculta header beam
  // (centre y 3.45) and lands at 1.95, clear of the heads so the text stays readable at the end
  const noY = 3.45 + (1.95 - 3.45) * k;
  const bars: React.ReactNode[] = [];
  for (let i = 0; i <= 8; i++) bars.push(<Box key={'v' + i} p={[-1.08 + i * 0.27, railY + visH / 2, -1.02]} s={[0.024, visH, 0.024]} m={m.shutter} ink={false} />);
  for (let i = 1; i <= 12; i++) { const y = railY + i * 0.27; if (y < clipTop) bars.push(<Box key={'h' + i} p={[0, y, -1.02]} s={[2.20, 0.024, 0.024]} m={m.shutter} ink={false} />); }
  const caseX = mo.tx - 0.16, caseZ = mo.z + 0.10;
  return (<>
    <HdriEnv />
    {/* ---- outside: sky, clouds, tarmac, terminal left, plane right ---- */}
    <mesh position={[0, 5, -11]} material={m.sky}><planeGeometry args={[44, 16]} /></mesh>
    {[[-4.5, 4.6, -9, 0.85], [2.8, 5.2, -9.5, 1.1], [6.5, 4.2, -9, 0.7], [-7.5, 5.6, -10, 1.2]].map(([x, y, z, s], i) => (
      <group key={i} position={[x + f * 0.003, y, z]} scale={[1.5, 0.45, 1]}>
        <mesh material={m.cloud}><sphereGeometry args={[s, 20, 14]} /></mesh>
        <mesh position={[s * 0.85, -s * 0.16, 0]} material={m.cloud}><sphereGeometry args={[s * 0.64, 18, 12]} /></mesh>
        <mesh position={[-s * 0.85, -s * 0.18, 0]} material={m.cloud}><sphereGeometry args={[s * 0.56, 18, 12]} /></mesh>
      </group>))}
    <mesh position={[0, -0.02, -6]} rotation={[-Math.PI / 2, 0, 0]} material={m.tarmac} receiveShadow><planeGeometry args={[36, 10]} /></mesh>
    <mesh position={[0, -0.01, -2.1]} rotation={[-Math.PI / 2, 0, 0]} material={m.grass}><planeGeometry args={[36, 1.3]} /></mesh>
    <Box p={[-4.6, 0.85, -7.5]} s={[4.4, 1.7, 1.4]} m={m.terminal} />
    <Box p={[-4.6, 1.85, -7.5]} s={[4.8, 0.3, 1.8]} m={m.terminalRoof} />
    <Box p={[-2.6, 2.1, -7.5]} s={[0.42, 1.3, 0.42]} m={m.terminal} />
    {/* plane on the RIGHT: img2threejs procedural factory (./plane.ts), nose toward centre, blue tail right */}
    <primitive object={planeObj()} position={[0.8, 0.86, -3.7]} rotation={[0, Math.PI - 0.32, 0]} scale={0.62} />

    {/* ---- interior: soft planar reflection under translucent tile (no green glow), columns ---- */}
    <primitive object={reflectorObj()} position={[0, -0.002, 1.2]} rotation={[-Math.PI / 2, 0, 0]} />
    <mesh position={[0, 0, 1.2]} rotation={[-Math.PI / 2, 0, 0]} material={m.floor} receiveShadow><planeGeometry args={[18, 12]} /></mesh>
    <mesh position={[-1.9, 0.011, 0.7]} rotation={[-Math.PI / 2, 0, 0.25]} material={m.streak('#ffffff', 0.13)}><planeGeometry args={[0.9, 4.2]} /></mesh>
    <mesh position={[2.0, 0.011, 0.7]} rotation={[-Math.PI / 2, 0, -0.25]} material={m.streak('#ffffff', 0.13)}><planeGeometry args={[0.9, 4.2]} /></mesh>
    <Box p={[-2.25, 2.0, -0.65]} s={[0.3, 4.0, 0.3]} m={m.column} />
    <Box p={[2.25, 2.0, -0.65]} s={[0.3, 4.0, 0.3]} m={m.column} />

    {/* ---- glass wall behind the gate: mullions + clear panes + diagonal sheen ---- */}
    <mesh position={[0, 2.0, -2.25]} material={m.glass}><planeGeometry args={[9.2, 4.0]} /></mesh>
    {sc?.glass_frame
      ? <primitive object={sc.glass_frame} position={[0, 0, -2.23]} scale={[0.8, 0.54, 1]} />
      : <>
          {[-4.2, -3.0, -1.8, -1.14, 1.14, 1.8, 3.0, 4.2].map((x, i) => <Box key={i} p={[x, 2.0, -2.23]} s={[0.08, 4.0, 0.08]} m={m.frameDark} ink={false} />)}
          <Box p={[0, 3.86, -2.23]} s={[9.2, 0.09, 0.09]} m={m.frameDark} ink={false} />
          <Box p={[0, 0.1, -2.23]} s={[9.2, 0.09, 0.09]} m={m.frameDark} ink={false} />
        </>}
    <mesh position={[1.55, 2.0, -2.2]} rotation={[0, 0, 0.5]} material={m.sheen}><planeGeometry args={[0.42, 3.6]} /></mesh>
    <mesh position={[-1.7, 2.0, -2.2]} rotation={[0, 0, 0.5]} material={m.sheen}><planeGeometry args={[0.3, 3.6]} /></mesh>

    {/* ---- gate frame + header + sign raised above opening (sign face 1.55 wide, centre y 2.68) ---- */}
    {sc?.gate_frame
      ? <primitive object={sc.gate_frame} position={[0, 0, -1.0]} scale={[0.5, 0.7, 0.7]} />
      : <>
          <Box p={[-1.14, 1.75, -1.0]} s={[0.15, 3.5, 0.24]} m={m.frame} />
          <Box p={[1.14, 1.75, -1.0]} s={[0.15, 3.5, 0.24]} m={m.frame} />
          <Box p={[0, 3.42, -1.0]} s={[2.5, 0.24, 0.3]} m={m.frame} />
        </>}
    {sc?.sign_box
      ? <primitive object={sc.sign_box} position={[0, 2.68, -0.92]} scale={[0.535, 0.6, 1]} />
      : <Box p={[0, 2.68, -0.92]} s={[1.63, 0.42, 0.12]} m={m.signBox} />}
    <mesh position={[0, 2.68, -0.855]} material={m.sign}><planeGeometry args={[1.55, 0.34]} /></mesh>

    {/* ---- NO EXIT board descending with the grille, from above the sign; in front of the
         dense Sculta grid (behind the sign box) so the text stays readable at the end ---- */}
    <group position={[-0.04, noY, -0.98]}>
      {sc?.noexit_board
        ? <primitive object={sc.noexit_board} position={[0, 0, -0.03]} scale={[0.43, 0.607, 0.5]} />
        : <Box p={[0, 0, -0.03]} s={[0.84, 0.34, 0.05]} m={m.board} />}
      <mesh position={[0, 0, 0.0]} material={m.noExit}><planeGeometry args={[0.78, 0.29]} /></mesh>
    </group>

    {/* ---- shutter grille + descending red-white bottom rail (Sculta GLB, clipped at header) ---- */}
    {sc?.shutter && sc?.barrier && sc?.barrier_stripes
      ? <>
          <primitive object={sc.shutter} position={[0, railY - 0.075, -1.06]} scale={[0.5, 0.88, 1]} />
          <primitive object={sc.barrier} position={[0, railY - 0.085, -1.02]} scale={[0.498, 0.65, 0.5]} />
          <primitive object={sc.barrier_stripes} position={[0, railY - 0.085, -1.02]} scale={[0.498, 0.65, 0.5]} />
        </>
      : <>{bars}<Box p={[0, railY, -1.02]} s={[2.24, 0.13, 0.1]} m={m.barrier} /></>}

    {/* ---- traveler's small blue suitcase, telescopic handle up to his left hand ---- */}
    <group position={[caseX, 0, caseZ]} rotation={[0, -0.15, 0]}>
      {sc?.suitcase && sc?.suitcase_handle
        ? <>
            {/* Sculta hero suitcase: beveled body + ribs, handle top lands at y 0.50 = grip point */}
            <primitive object={sc.suitcase} position={[0, 0, 0]} scale={[0.333, 0.44, 0.46]} />
            <primitive object={sc.suitcase_handle} position={[0, 0, -0.04]} scale={[0.39, 0.45, 1]} />
          </>
        : <>
            <Box p={[0, 0.17, 0]} s={[0.18, 0.30, 0.12]} m={m.caseBlue} />
            {[-0.05, 0.05].map((x, i) => <Box key={i} p={[x, 0.17, 0.065]} s={[0.02, 0.24, 0.015]} m={m.caseDark} ink={false} />)}
            <Box p={[-0.06, 0.40, -0.04]} s={[0.022, 0.18, 0.022]} m={m.metal} ink={false} />
            <Box p={[0.06, 0.40, -0.04]} s={[0.022, 0.18, 0.022]} m={m.metal} ink={false} />
            <Box p={[0, 0.50, -0.04]} s={[0.17, 0.04, 0.05]} m={m.frameDark} />
            <mesh position={[-0.09, 0.03, 0]} rotation={[0, 0, Math.PI / 2]} material={m.frameDark}><cylinderGeometry args={[0.03, 0.03, 0.04, 12]} /></mesh>
            <mesh position={[0.09, 0.03, 0]} rotation={[0, 0, Math.PI / 2]} material={m.frameDark}><cylinderGeometry args={[0.03, 0.03, 0.04, 12]} /></mesh>
          </>}
    </group>
  </>);
};
