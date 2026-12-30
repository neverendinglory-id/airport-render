// STANDAR LANTAI GLOSSY KIT AIRPORT — planar reflection, BUKAN SSRPass.
// Keputusan 2026-12-30 dari tes ~/workspace/ssr-test/ (compare-ssr-vs-planar.png):
// planar Reflector resolusi rendah di bawah overlay tile tembus pandang memberi pantulan
// lembut seperti referensi (bukan cermin), warna tile hangat tetap, tidak putus di tepi
// frame, dan ~2-4x lebih murah di SwiftShader daripada SSRPass bawaan three
// (median terukur 540x960: tanpa reflection ~1,4 dtk/frame, planar ~1,4-1,8, SSR ~3,2-5,7;
// angka absolut bervariasi mengikuti beban VM, rasio yang dipakai).
// SSRPass juga membuat lantai pucat washed dan pantulannya lebih tajam seperti cermin.
// Catatan: SSRPass hanya ada di three 0.170 (versi engine ini); di three 0.188 sudah dihapus.
//
// Parameter standar (dari panel pemenang tes):
// - Reflector textureWidth/Height 256-512 (resolusi rendah = pantulan lembut, bukan tajam)
// - Reflector color ~0x7d8a8d, clipBias 0.003
// - Overlay tile MeshPhysicalMaterial opacity 0.84-0.88, roughness ~0.28, depthWrite false
// - Reflector 0.002 di bawah overlay; overlay receiveShadow
// EXIT v4 (exit.tsx) sudah memakai pola yang sama (Reflector + overlay 0.80 + shader BNAO);
// scene airport berikutnya (terminal, departures, arrivals, escalator) pakai komponen ini,
// jangan pasang SSRPass untuk lantai.
import React from 'react';
import * as THREE from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';

export const AIRPORT_FLOOR_STANDARD = {
  reflectorTexture: 384,
  reflectorColor: 0x7d8a8d,
  clipBias: 0.003,
  overlayOpacity: 0.86,
  overlayRoughness: 0.28,
} as const;

let _refl: Reflector | null = null;
let _reflKey = '';
const reflectorObj = (w: number, d: number) => {
  const key = `${w}x${d}`;
  if (!_refl || _reflKey !== key) {
    _reflKey = key;
    _refl = new Reflector(new THREE.PlaneGeometry(w, d), {
      clipBias: AIRPORT_FLOOR_STANDARD.clipBias,
      textureWidth: AIRPORT_FLOOR_STANDARD.reflectorTexture,
      textureHeight: AIRPORT_FLOOR_STANDARD.reflectorTexture,
      color: AIRPORT_FLOOR_STANDARD.reflectorColor,
    });
  }
  return _refl;
};

/** Lantai tile glossy standar airport: planar Reflector lembut + overlay tile tembus pandang. */
export const AirportGlossyFloor: React.FC<{
  width?: number;
  depth?: number;
  position?: [number, number, number];
  tileTexture: THREE.Texture;
}> = ({width = 18, depth = 12, position = [0, 0, 1.2], tileTexture}) => {
  const overlay = React.useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      map: tileTexture,
      transparent: true,
      opacity: AIRPORT_FLOOR_STANDARD.overlayOpacity,
      roughness: AIRPORT_FLOOR_STANDARD.overlayRoughness,
      metalness: 0.02,
      depthWrite: false,
    });
    (m as any).userData.noInk = true;
    return m;
  }, [tileTexture]);
  return (
    <group position={position}>
      <primitive object={reflectorObj(width, depth)} position={[0, -0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={overlay} receiveShadow>
        <planeGeometry args={[width, depth]} />
      </mesh>
    </group>
  );
};
