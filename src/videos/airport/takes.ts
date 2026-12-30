// airport EXIT camera: one continuous push-in, no cut. creator measured contract: sign 0.443 -> 0.778 of
// frame width (1.75x), narrator head ~0.21 -> 0.33, characters ~0.31 -> 0.55 of frame height.
// The push is mostly LENS (fov 62 -> 30) + a short dolly, like the reference: sign and heads grow at
// nearly the same rate, which a pure dolly past the characters cannot do. Keys are v5 key(): `at` is the
// 90 %-arrival moment, so at=1.95/dur=2.3 starts the move at ~0 s and is ~99 % arrived by 2.3 s.
import {key, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
export const PROPS: Props = {
  gate: [[0, 1.7, -1.0], [1.0, 0.85, 0.2]],
  suitcase: [[0.05, 0.3, 0.55], [0.16, 0.26, 0.12]],
};
export const TAKES: Take[] = [
  {name: 'exit', why: 'wide two-shot at the EXIT gate, lens push-in 1.75x as the shutter + NO EXIT descend', fill: false, keys: [
    key(0, ['narrator', 'traveler'], 'WS', {az: 2, el: 2, fov: 62, zoom: 1.32, sx: -0.06, sy: 0.05, creep: 0}),
    key(1.95, ['narrator', 'traveler'], 'FS', {move: 'push', dur: 2.3, az: 3, el: 0, fov: 30, zoom: 1.122, sx: -0.10, sy: -0.085, creep: 0}),
  ]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
