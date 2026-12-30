// airport-full staging: narrator left / traveler right in every scene (screen direction kept),
// traveler grips the small blue suitcase wherever it stands beside him (gripIdle/gripWave,
// handle top = base + 0.50). EXIT staging is the v5 proof verbatim on local frames f-90.
// Aerial has no characters (city + plane carry it). Escalator: traveler rides the steps up
// (p.y > 0 is the step height; FLOOR gate waived for that take in solids.ts).
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {PersonP, seq} from '../../engine/chars/rig';
import {airportMotion} from '../../engine/kits/airport/exit';
import {escPos} from '../../engine/kits/airport/scenes';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

/** small-suitcase base position per scene (traveler x - 0.16, z + 0.10, as EXIT); null = no case */
export function caseAt(f: number): V3 | null {
  const {name, lf} = shotAt(f);
  switch (name) {
    case 'diary': return null;   // behind the desk; case appears from terminal on
    case 'terminal': return [0.42, 0, 0.22];
    case 'escalator': { const p = escPos(lf); return [p[0] - 0.16, p[1], p[2] + 0.34]; }
    case 'departures': return [0.44, 0, 0.22];
    case 'arrivals': return [0.5, 0, 0.3];
    default: return null;   // exit renders its own case in the kit; suitcase scene has the big open case; aerial none
  }
}

export function stage(f: number): Stage {
  const {name, lf} = shotAt(f);
  const P: PersonP[] = [];
  const narrator = (p: V3, list: Parameters<typeof seq>[1], gaze: PersonP['gaze'] = 'cam') =>
    P.push({who: 'narrator', p, seed: 11, gaze, ...seq(lf, list)});
  const traveler = (p: V3, list: Parameters<typeof seq>[1], extra: Partial<PersonP> = {}) =>
    P.push({who: 'traveler', p, seed: 12, dir: -1, gaze: 'cam', ...extra, ...seq(lf, list)});

  switch (name) {
    case 'diary':
      narrator([-0.62, 0, -0.55], [[0, 'talk', 'happy']]);
      traveler([0.62, 0, -0.55], [[0, 'idle', 'neutral']], {gaze: [-0.12, 0.85, 0.2]});
      break;
    case 'terminal':
      narrator([-0.6, 0, 0.12], [[0, 'talk', 'happy'], [30, 'present', 'calm']]);
      traveler([0.58, 0, 0.12], [[0, 'gripIdle', 'neutral'], [34, 'gripIdle', 'worried']], {gaze: [0, 2.6, -1.5]});
      break;
    case 'exit': {
      // v5 proof staging, local frame = f - 90 (holds past f68 through the 5.3-5.7 transition gap)
      const mo = airportMotion(lf);
      P.push({who: 'narrator', p: [mo.nx, 0, mo.z], seed: 11, gaze: 'cam',
        ...seq(lf, [[0, 'talk', 'happy'], [40, 'recoil', 'paleShock'], [56, 'recoil', 'worried']])});
      const view = lf < 54 ? 'back' : lf < 58 ? 'side' : 'front';
      P.push({who: 'traveler', p: [mo.tx, 0, mo.z + 0.07], seed: 12, view, dir: -1,
        gaze: lf < 58 ? [mo.tx, 1.5, -1.0] : 'cam',
        ...seq(lf, [[0, 'gripIdle', 'neutral'], [45, 'gripIdle', 'worried'], [58, 'gripWave', 'sad']])});
      break;
    }
    case 'escalator': {
      narrator([-0.68, 0, 0.35], [[0, 'talk', 'happy'], [26, 'point', 'calm']]);
      const p = escPos(lf);
      traveler(p, [[0, 'gripIdle', 'neutral'], [40, 'gripWave', 'calm']], {view: 'front', gaze: 'cam'});
      break;
    }
    case 'aerial':
      break;   // city + Eiffel + plane only
    case 'departures':
      narrator([-0.62, 0, 0.12], [[0, 'talk', 'happy'], [36, 'pointUp', 'calm']], [0, 2.6, -1.6]);
      traveler([0.6, 0, 0.12], [[0, 'gripIdle', 'neutral'], [48, 'gripIdle', 'worried']], {gaze: [0, 2.6, -1.6]});
      break;
    case 'suitcase':
      narrator([-0.72, 0, 0.18], [[0, 'talk', 'worried'], [40, 'hips', 'sad']], [0.1, 0.3, 0.4]);
      traveler([0.78, 0, 0.22], [[0, 'point', 'worried'], [44, 'slump', 'sad']],
        {reach: [0.32, 0.32, 0.5], gaze: [0.1, 0.25, 0.45]});
      break;
    case 'arrivals':
      narrator([-0.72, 0, 0.2], [[0, 'talk', 'worried']]);
      P.push({who: 'cop', p: [-0.05, 0, 0.3], seed: 13, dir: 1, gaze: [0.66, 1.4, 0.2],
        ...seq(lf, [[0, 'point', 'stern'], [24, 'cross', 'stern']])});
      traveler([0.66, 0, 0.2], [[0, 'gripIdle', 'sad']], {gaze: [-0.08, 1.4, 0]});
      break;
  }
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 13.08, nStoryCars: 0};
}
