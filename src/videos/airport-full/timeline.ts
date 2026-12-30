// airport-full timeline: full 8-scene airport-story, 15.27 s / 458 frames / 30 fps, identity warp.
// Scene bounds (Bule): diary 0-1.0, terminal 1.0-3.0, exit 3.0-5.3, escalator 5.7-7.5,
// aerial 7.5-9.3, departures 9.5-11.7, suitcase 11.9-14.1, arrivals 14.2-15.27.
// The small gaps (5.3-5.7, 9.3-9.5, 11.7-11.9, 14.1-14.2) are transition holds: the outgoing
// take holds (dissolve/whip) until the next take's cut; arrivals is a hard cut at 14.2.
// Caption word onsets are Bule's measured group timings, split inside each group.
export const FPS = 30;
export const OLD_TOTAL = 458;
export const WORDS: [string, number, number][] = [
  ['He', 0.0, 0.25], ['lived', 0.25, 0.5],
  ['in', 0.5, 0.75], ['an', 0.75, 1.0],
  ['airport', 1.0, 1.5], ['for', 1.5, 2.0],
  ['eighteen', 2.0, 2.5], ['years', 2.5, 3.1],
  ['and', 3.25, 3.5], ['he', 3.5, 3.75],
  ['was', 3.75, 4.1], ['not', 4.1, 4.5],
  ['allowed', 4.5, 4.75], ['to', 4.75, 5.0],
  ['leave', 5.0, 5.6],
  ['Mehran', 6.0, 6.5], ['Karimi', 6.5, 7.0],
  ['Nasseri', 7.0, 7.4], ['arrived', 7.4, 7.75],
  ['at', 7.75, 8.0], ['Paris', 8.0, 8.25],
  ['Charles', 8.25, 8.55], ['de', 8.55, 8.75],
  ['Gaulle', 8.75, 9.1], ['Airport', 9.1, 9.45],
  ['in', 9.5, 9.85], ['nineteen', 9.85, 10.25],
  ['eighty-eight', 10.25, 10.7],
  ['on', 10.75, 10.9], ['his', 10.9, 11.0],
  ['way', 11.0, 11.15], ['to', 11.15, 11.25],
  ['London', 11.25, 11.7],
  ['His', 12.0, 12.4], ['passport', 12.4, 13.0],
  ['and', 13.0, 13.25], ['papers', 13.25, 13.5],
  ['were', 13.5, 13.8], ['gone', 13.8, 14.2],
  ['Britain', 14.25, 14.5], ['sent', 14.5, 14.75],
  ['him', 14.75, 15.0], ['back', 15.0, 15.27],
];
export const CAPS: [number, number][] = [
  [0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11], [12, 13], [14, 14],
  [15, 16], [17, 18], [19, 20], [21, 22], [23, 24], [25, 26], [27, 27],
  [28, 29], [30, 31], [32, 32], [33, 34], [35, 36], [37, 38], [39, 40], [41, 42],
];
export const SHOT_START: Record<string, number> = {
  diary: 0, terminal: 30, exit: 90, escalator: 171, aerial: 225,
  departures: 285, suitcase: 357, arrivals: 426,
};
export const SHOT_REAL: Record<string, number> = {
  diary: 0, terminal: 1.0, exit: 3.0, escalator: 5.7, aerial: 7.5,
  departures: 9.5, suitcase: 11.9, arrivals: 14.2,
};
export const WORDS_REAL = WORDS;
export const END_REAL = 15.27;
export const VOICE_END = 458 / 30;
export const WARP: [number, number][] = [[0, 0], [15.27, 15.27]];
export const warp = (t: number) => t;
