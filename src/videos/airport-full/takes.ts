// airport-full camera: one continuous moving take per scene (push-in / arc), never locked off.
// EXIT keys are the v5 proof verbatim, shifted +3.0 s (lens push 1.75x, sign 0.419 -> 0.732).
// Other scenes use the same grammar: WS two-shot, lens + short dolly push, creep 0 (the move
// itself carries the whole scene, arriving ~0.35 s before the cut).
import {key, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
export const PROPS: Props = {
  gate: [[0, 1.7, -1.0], [1.0, 0.85, 0.2]],
  diary: [[-0.12, 0.85, 0], [0.45, 0.3, 0.3]],
  board: [[0, 2.62, -1.6], [1.38, 0.9, 0.1]],
  paris: [[1.0, 1.5, -2.6], [2.3, 1.5, 1.7]],
  opencase: [[0.02, 0.35, 0.42], [0.6, 0.45, 0.42]],
};
const two = ['narrator', 'traveler'];
export const TAKES: Take[] = [
  {name: 'diary', why: 'desk close-up two-shot, slow push onto the open diary', fill: false, keys: [
    key(0, two, 'MS', {az: -4, el: 10, fov: 56, zoom: 1.18, sx: 0, sy: -0.02, creep: 0}),
    key(0.82, two, 'MS', {move: 'push', dur: 0.82, az: 2, el: 13, fov: 44, zoom: 1.34, sx: -0.02, sy: -0.06, creep: 0}),
  ]},
  {name: 'terminal', why: 'wide terminal two-shot, push-in under TERMINAL 1 sign', fill: false, keys: [
    key(1.0, two, 'WS', {az: 3, el: 3, fov: 60, zoom: 1.25, sx: -0.04, sy: 0.04, creep: 0}),
    key(2.75, two, 'FS', {move: 'push', dur: 2.0, az: -2, el: 1, fov: 40, zoom: 1.18, sx: -0.05, sy: -0.03, creep: 0}),
  ]},
  {name: 'exit', why: 'v5 EXIT proof verbatim (+3.0 s): lens push-in 1.75x, shutter + NO EXIT descend', fill: false, keys: [
    key(3.0, two, 'WS', {az: 2, el: 2, fov: 62, zoom: 1.32, sx: -0.06, sy: 0.05, creep: 0}),
    key(4.95, two, 'FS', {move: 'push', dur: 2.3, az: 3, el: 0, fov: 30, zoom: 1.122, sx: -0.10, sy: -0.085, creep: 0}),
  ]},
  {name: 'escalator', why: 'traveler rides up right, narrator foreground left; arc + push following the rise', fill: false, keys: [
    key(5.7, two, 'WS', {az: -6, el: 4, fov: 60, zoom: 1.22, sx: -0.03, sy: 0.02, creep: 0}),
    key(7.25, two, 'FS', {move: 'arc', dur: 1.8, az: 5, el: 7, fov: 42, zoom: 1.16, sx: -0.04, sy: -0.02, creep: 0}),
  ]},
  {name: 'aerial', why: 'Paris from above: slow arc + push over the Seine toward the Eiffel, plane crosses', fill: false, keys: [
    key(7.5, 'prop:paris', 'WS', {az: -14, el: 21, fov: 50, zoom: 2.15, sx: 0, sy: 0.22, creep: 0}),
    key(9.15, 'prop:paris', 'FS', {move: 'arc', dur: 1.9, az: 7, el: 17, fov: 44, zoom: 2.55, sx: 0.02, sy: 0.18, creep: 0}),
  ]},
  {name: 'departures', why: 'split-flap board over the two-shot, push-in as London lands', fill: false, keys: [
    key(9.5, two, 'WS', {az: 2, el: 5, fov: 60, zoom: 1.24, sx: -0.04, sy: 0.03, creep: 0}),
    key(11.45, two, 'FS', {move: 'push', dur: 2.2, az: -3, el: 2, fov: 40, zoom: 1.18, sx: -0.05, sy: -0.04, creep: 0}),
  ]},
  {name: 'suitcase', why: 'open case centre foreground, push down onto the empty passport slot', fill: false, keys: [
    key(11.9, two, 'WS', {az: -3, el: 8, fov: 58, zoom: 1.22, sx: -0.03, sy: 0.0, creep: 0}),
    key(13.85, two, 'FS', {move: 'push', dur: 2.2, az: 3, el: 12, fov: 42, zoom: 1.2, sx: -0.04, sy: -0.04, creep: 0}),
  ]},
  {name: 'arrivals', why: 'hard cut: police sends him back at the belt, short push-in', fill: false, keys: [
    key(14.2, ['narrator', 'cop', 'traveler'], 'WS', {az: 2, el: 3, fov: 60, zoom: 1.28, sx: -0.03, sy: 0.03, creep: 0}),
    key(15.14, ['narrator', 'cop', 'traveler'], 'FS', {move: 'push', dur: 0.98, az: -2, el: 1, fov: 46, zoom: 1.14, sx: -0.04, sy: -0.03, creep: 0}),
  ]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
