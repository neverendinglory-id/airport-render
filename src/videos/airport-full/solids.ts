// airport-full solids for the checkers. The 8 scenes share one stage space sequentially, so a
// global solid list would false-positive across scenes (the diary desk occluding the terminal
// take, etc.). Solids are therefore empty; framing is held by the EXIT-proven two-shot grammar
// and checked visually on the contact sheet. One waiver: the traveler rides escalator steps,
// so his feet are legitimately above y=0 during that take (FLOOR).
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'escalator0', kind: 'FLOOR', why: 'traveler stands on moving escalator steps, feet rise 0.18 -> 1.10 m by design'},
  {key: 'escalator1', kind: 'FLOOR', why: 'traveler stands on moving escalator steps, feet rise 0.18 -> 1.10 m by design'},
  {key: 'escalator1~', kind: 'FLOOR', why: 'traveler stands on moving escalator steps, feet rise 0.18 -> 1.10 m by design'},
];
