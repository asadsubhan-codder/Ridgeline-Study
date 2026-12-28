import type { CheckQuestion } from '../data/check-kit';
import type { Figure } from '../data/puzzles-sensors';

/** One step is one idea and one sitting. It is never a whole lesson. */
export interface Problem extends CheckQuestion {
  /** Stable for ever: saved marks point at it. */
  id: string;
  kind: string;
  figure?: Figure;
  /** Lines already done for you. The learner finishes the rest. */
  start?: readonly string[];
  /** What went wrong, in one line, shown before the worked answer after a miss. */
  slip?: string;
}
export interface Clip { id: string; title: string; author: string; start: number; end: number; look: string }
/** One small build. `jobs` go in order, each working before the next. `stuck` holds the few lines worth giving away. */
export interface Bench { title: string; minutes: number; intro: string; jobs: readonly string[]; stuck: string; know: string }
/** A thing you can drag. Each type has one component in `path/scenes`. */
export interface Scene { type: string; [setting: string]: unknown }
export interface Step {
  id: string;
  subject: 'math' | 'engineering';
  /** Scorekeeper part or paper boxes this step fills. */
  fills: readonly string[];
  /** Said on Home: "Make the scorekeeper see your hand." */
  title: string;
  minutes: number;
  /** One sentence. If it needs two, it is two steps. */
  idea: string;
  guess: { prompt: string; options: readonly string[]; answer: string; reveal: string };
  scene?: Scene;
  /** What to do with the scene, then what it showed. */
  touch?: { ask: string; saw: string };
  clip?: Clip;
  problems: readonly { first: Problem; again: Problem }[];
  /** Something to build outside the app, in TinkerCAD. Never marked here. */
  bench?: Bench;
  say: { prompt: string; options: readonly string[]; answer: string; model: string };
  /** "The Eye works." and what comes next. */
  done: string;
  next: string;
  /** Asked cold on later days. The first right answer on a later day makes the box solid. */
  later: readonly Problem[];
  /** Older lesson topics this step replaces, for the Library link. */
  from: readonly string[];
}
export type DayKind = 'step' | 'small' | 'off' | 'catchup' | 'paper' | 'ask' | 'exam';
export interface PlanDay { day: string; kind: DayKind; main?: string; second?: string; title?: string; note?: string }
