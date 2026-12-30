// airport EXIT staging: narrator left (x~23% frame), traveler right (x~72%), both heads ~33% of frame
// width at the end. Like the reference 2.5D puppets, the characters also drift toward camera and
// inward during the push (separation stays ~0.47 of frame width while heads grow 0.21 -> 0.33);
// airportMotion() in the kit is the single source for that drift, shared with the suitcase.
// Beats: shutter+NO EXIT descend f15-f45, land f45; narrator shock f40-56 on "leave";
// traveler turns back->side (f54-58) ->front sad, one hand raised, done by f60 (2.0 s).
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {PersonP, seq} from '../../engine/chars/rig';
import {airportMotion} from '../../engine/kits/airport/exit';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
export function stage(f: number): Stage {
  const P: PersonP[] = [], mo = airportMotion(f);
  P.push({
    who: 'narrator', p: [mo.nx, 0, mo.z], seed: 11, gaze: 'cam',
    ...seq(f, [[0, 'talk', 'happy'], [40, 'recoil', 'paleShock'], [56, 'recoil', 'worried']]),
  });
  const view = f < 54 ? 'back' : f < 58 ? 'side' : 'front';
  P.push({
    who: 'traveler', p: [mo.tx, 0, mo.z + 0.07], seed: 12, view, dir: -1,
    gaze: f < 58 ? [mo.tx, 1.5, -1.0] : 'cam',
    ...seq(f, [[0, 'gripIdle', 'neutral'], [45, 'gripIdle', 'worried'], [58, 'gripWave', 'sad']]),
  });
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 13.08, nStoryCars: 0};
}
