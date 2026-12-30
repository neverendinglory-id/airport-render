// airport-full set: dispatch on the shot; EXIT is the shared kit (v6 Sculta merge) on local
// frames f-90, the other 7 scenes are kits/airport/scenes.tsx on their local frames.
// During a dissolve both sides render with their own stage frame, so each side shows its own set.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {AirportExit} from '../../engine/kits/airport/exit';
import {DiarySet, TerminalSet, EscalatorSet, AerialSet, DeparturesSet, SuitcaseSet, ArrivalsSet, SmallSuitcase} from '../../engine/kits/airport/scenes';
import {setCharLitNormal} from '../../engine/chars/rig';
import {shotAt} from '../../engine/core/clock';
import {caseAt, type Stage} from './stage';
// Laigter recipe (as EXIT): characters get procedural normal+AO lighting, shape unchanged.
setCharLitNormal(true);
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null}; // cloud muted
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f}) => {
  const {name, lf} = shotAt(f);
  const caseP = caseAt(f);
  return (<>
    {name === 'diary' && <DiarySet f={lf} />}
    {name === 'terminal' && <TerminalSet f={lf} />}
    {name === 'exit' && <AirportExit f={lf} />}
    {name === 'escalator' && <EscalatorSet f={lf} />}
    {name === 'aerial' && <AerialSet f={lf} />}
    {name === 'departures' && <DeparturesSet f={lf} />}
    {name === 'suitcase' && <SuitcaseSet f={lf} />}
    {name === 'arrivals' && <ArrivalsSet f={lf} />}
    {caseP && <SmallSuitcase p={caseP} />}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
