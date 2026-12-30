// airport EXIT solids for the checkers. Box = [x0, x1, y0, y1, z0, z1, name], matching the kit geometry.
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [
  [-1.22, -1.06, 0, 3.5, -1.14, -0.86, 'gate post L'],
  [1.06, 1.22, 0, 3.5, -1.14, -0.86, 'gate post R'],
  [-1.25, 1.25, 3.3, 3.54, -1.14, -0.86, 'gate header'],
  [-4.5, 4.5, 0, 4.0, -2.32, -2.18, 'glass wall'],
  [-2.45, -2.05, 0, 3.4, -0.85, -0.45, 'column L'],
  [2.05, 2.45, 0, 3.4, -0.85, -0.45, 'column R'],
  [-0.05, 0.3, 0, 0.5, 0.4, 0.7, 'suitcase'],
];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[6] !== 'glass wall' && b[6] !== 'gate header' && b[6] !== 'suitcase');
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
