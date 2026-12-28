import type { ComponentType } from 'react';
import type { SceneProps } from './kit';
import Binary from './Binary';
import Build from './Build';
import Circle from './Circle';
import Crossing from './Crossing';
import Decay from './Decay';
import Dice from './Dice';
import Digit from './Digit';
import Gate from './Gate';
import Growth from './Growth';
import Hole from './Hole';
import Knobs from './Knobs';
import Lcd from './Lcd';
import Light from './Light';
import Machine from './Machine';
import MapScene from './MapScene';
import Mirror from './Mirror';
import Npn from './Npn';
import Parabola from './Parabola';
import Powers from './Powers';
import Root from './Root';
import SineFit from './SineFit';
import Square from './Square';
import Swing from './Swing';
import Threshold from './Threshold';
import Triangle from './Triangle';
import TwoSides from './TwoSides';
import Unroll from './Unroll';
import Wave from './Wave';

/** One component for each scene type. An unknown type shows nothing. */
export const scenes: Record<string, ComponentType<SceneProps>> = {
  light: Light, npn: Npn, threshold: Threshold, wave: Wave, square: Square, parabola: Parabola, circle: Circle, swing: Swing,
  map: MapScene, binary: Binary, gate: Gate, digit: Digit, crossing: Crossing, root: Root, mirror: Mirror, powers: Powers,
  growth: Growth, decay: Decay, hole: Hole, twosides: TwoSides, triangle: Triangle, build: Build,
  machine: Machine, unroll: Unroll, sinefit: SineFit, lcd: Lcd, dice: Dice, knobs: Knobs,
};
