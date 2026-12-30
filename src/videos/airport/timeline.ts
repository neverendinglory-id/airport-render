// airport EXIT proof timeline: 2.3 s scene (reference 3.0-5.3 s), identity warp.
// Words follow the reference caption groups: "and he / was not / allowed to / leave";
// "allowed to" at 1.4 s, "leave" at 1.9 s (creator measured); shutter lands 1.5 s, shock 1.3-1.4 s.
export const FPS = 30;
export const OLD_TOTAL = 69;
export const WORDS: [string, number, number][] = [
  ['and', 0.4, 0.55], ['he', 0.55, 0.7],
  ['was', 0.7, 1.05], ['not', 1.05, 1.4],
  ['allowed', 1.4, 1.65], ['to', 1.65, 1.9],
  ['leave', 1.9, 2.3],
];
export const CAPS: [number, number][] = [[0, 1], [2, 3], [4, 5], [6, 6]];
export const SHOT_START: Record<string, number> = {exit: 0};
export const SHOT_REAL: Record<string, number> = {exit: 0};
export const WORDS_REAL = WORDS;
export const END_REAL = 2.3;
export const VOICE_END = 2.3;
export const WARP: [number, number][] = [[0, 0], [2.3, 2.3]];
export const warp = (t: number) => t;
