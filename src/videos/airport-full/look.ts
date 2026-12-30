// airport-full look: EXIT v5 day mood for the terminal scenes, warmer key for the diary desk,
// same caption style (y 0.79, size 40, active yellow, x -0.035). Dissolves in the timing gaps,
// whip into escalator, hard cut into arrivals (14.2).
import type {Tod} from '../../engine/look/look';
import {rgb, type MoodKey} from '../../engine/look/moods';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.6, 0.5] as [number, number, number], lampPt: [0, 2.5, 0.5] as [number, number, number], cool: [0, 2.4, -1] as [number, number, number], warm: [0, 2.8, 1] as [number, number, number]};
export const MOOD = (_f: number) => 0;
const DAY = {sunCol: rgb('#fff1d8'), sunI: 2.6, sunEl: 38, sunAz: 140, fillSky: rgb('#bcd6e8'), fillGround: rgb('#cbb79a'), fillI: 1.6, ambCol: rgb('#e8e2d4'), ambI: 0.35, fogCol: rgb('#d8e6ee'), fogD: 0.0015, bloomThr: 0.95, bloomI: 0.25, sat: 0.94, vib: 0.0, ink: 0.55, lift: [0.004, 0.004, 0.004] as [number, number, number], gamma: [1, 1, 1] as [number, number, number], gain: [1.02, 1.0, 0.98] as [number, number, number], contrast: 1.05, shTint: [1.0, 1.0, 1.0] as [number, number, number], vignette: 0.12, ao: 0.5, aoCol: rgb('#3a352c'), shadowRadius: 1, shadowBox: 7, shadowBias: -0.0004} as const;
export const MOODS: MoodKey[] = [
  {at: 'diary', mood: 'day', o: {...DAY, sunCol: rgb('#ffd9ae'), sunI: 2.2, fillSky: rgb('#d8c4a8'), ambCol: rgb('#f0dfc4'), ambI: 0.45, fogCol: rgb('#e8dcc8'), vignette: 0.2}},
  {at: 'terminal', mood: 'day', o: DAY},
  {at: 'aerial', mood: 'day', o: {...DAY, fogD: 0.004} as typeof DAY},
];
export const CAPTIONS = [
  {from: 0, to: 15.27, y: 0.79, avoid: [0.30, 0.28, 0.65] as [number, number, number], r: 0.44},
];
export const CAPTION_STYLE = {x: -0.035, size: 40, stroke: 6, active: '#ffd21a', weight: 900};
export const FOCUS = [
  {from: 0, to: 15.27, px: 6},
];
export const TRANSITIONS = [
  {at: 'terminal', kind: 'dissolve', frames: 6, guard: false},
  {at: 'exit', kind: 'dissolve', frames: 6, guard: false},
  {at: 'escalator', kind: 'whip', dir: 1, ang: 0.5},
  {at: 'aerial', kind: 'dissolve', frames: 8, guard: false},
  {at: 'departures', kind: 'dissolve', frames: 6, guard: false},
  {at: 'suitcase', kind: 'dissolve', frames: 6, guard: false},
  {at: 'arrivals', kind: 'cut'},
] as const;
