// airport EXIT look: bright terminal day, muted saturated palette (no violet/brown cast, no wash);
// bloom threshold high so sign text stays sharp; captions small at y 0.79, active word yellow; DOF off.
import type {Tod} from '../../engine/look/look';
import {rgb, type MoodKey} from '../../engine/look/moods';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.6, 0.5] as [number, number, number], lampPt: [0, 2.5, 0.5] as [number, number, number], cool: [0, 2.4, -1] as [number, number, number], warm: [0, 2.8, 1] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const MOODS: MoodKey[] = [
  {at: 'exit', mood: 'day', o: {sunCol: rgb('#fff1d8'), sunI: 2.6, sunEl: 38, sunAz: 140, fillSky: rgb('#bcd6e8'), fillGround: rgb('#cbb79a'), fillI: 1.6, ambCol: rgb('#e8e2d4'), ambI: 0.35, fogCol: rgb('#d8e6ee'), fogD: 0.0015, bloomThr: 0.95, bloomI: 0.25, sat: 0.94, vib: 0.0, ink: 0.55, lift: [0.004, 0.004, 0.004], gamma: [1, 1, 1], gain: [1.02, 1.0, 0.98], contrast: 1.05, shTint: [1.0, 1.0, 1.0], vignette: 0.12, ao: 0.5, aoCol: rgb('#3a352c'), shadowRadius: 1, shadowBox: 7, shadowBias: -0.0004}},
];
export const CAPTIONS = [
  {from: 0, to: 2.3, y: 0.79, avoid: [0.30, 0.28, 0.65] as [number, number, number], r: 0.44},
];
export const CAPTION_STYLE = {x: -0.035, size: 40, stroke: 6, active: '#ffd21a', weight: 900};
export const FOCUS = [
  {from: 0, to: 2.3, px: 6},
];
export const TRANSITIONS = [] as const;
