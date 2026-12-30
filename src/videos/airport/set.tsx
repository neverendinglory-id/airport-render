// airport EXIT set: the airport kit gate, rendered before the characters.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {AirportExit} from '../../engine/kits/airport/exit';
import {setCharLitNormal} from '../../engine/chars/rig';
// Laigter recipe for this video: characters get procedural normal+AO lighting (shape unchanged).
setCharLitNormal(true);
// PCSS patch (pcss.ts, UnityPCSS recipe) targets three 0.188 chunk markers; engine three 0.170
// getShadow uses sampler2DShadow compare, so PCSS is NOT applied in v4 (proven stack kept).
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f}) => <AirportExit f={f} />;
export const SetAfter: React.FC<P> = () => null;
