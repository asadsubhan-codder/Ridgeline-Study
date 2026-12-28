import { planDate } from '../domain/start';
import type { PlanDay } from './types';

/** The coding steps that lead up to build night and the culminating game. */
export const gameCoding: readonly string[] = ['e3', 'e4', 'e10', 'e11', 'e14', 'e6', 'e8', 'e12'];

/** The one thing each day is about. Steps that slip move to the next day with room, so this is a route and not a set of debts. */
export const planDays: readonly PlanDay[] = [
  { day: planDate(0), kind: 'step', main: 'e1' },
  { day: planDate(1), kind: 'small', title: 'Three old questions' },
  { day: planDate(2), kind: 'off' },
  { day: planDate(3), kind: 'step', main: 'm17', second: 'e13' },
  { day: planDate(4), kind: 'step', main: 'm1', second: 'e3' },
  { day: planDate(5), kind: 'step', main: 'm2', second: 'e4' },
  { day: planDate(6), kind: 'step', main: 'm3', second: 'e10' },
  { day: planDate(7), kind: 'step', main: 'm4', second: 'e11' },
  { day: planDate(8), kind: 'step', main: 'e14' },
  { day: planDate(9), kind: 'off' },
  { day: planDate(10), kind: 'step', main: 'm5', second: 'e6' },
  { day: planDate(11), kind: 'paper', main: 'paper1' },
  { day: planDate(12), kind: 'ask', title: 'Check your learning goals' },
  { day: planDate(13), kind: 'step', main: 'm18', second: 'e5' },
  { day: planDate(14), kind: 'step', main: 'm19', second: 'e8' },
  { day: planDate(15), kind: 'step', main: 'e12' },
  { day: planDate(16), kind: 'step', main: 'm11' },
  { day: planDate(17), kind: 'step', main: 'm12', second: 'm6' },
  { day: planDate(18), kind: 'step', main: 'm20', second: 'm7' },
  { day: planDate(19), kind: 'step', main: 'm8' },
  { day: planDate(20), kind: 'step', main: 'm9' },
  { day: planDate(21), kind: 'step', main: 'e9' },
  { day: planDate(22), kind: 'step', main: 'm10' },
  { day: planDate(23), kind: 'step', main: 'm16' },
  { day: planDate(24), kind: 'step', main: 'm14', second: 'm15' },
  { day: planDate(25), kind: 'paper', main: 'paper2' },
  { day: planDate(26), kind: 'step', main: 'm13' },
  { day: planDate(27), kind: 'paper', main: 'epaper' },
  { day: planDate(28), kind: 'small', title: 'Write one timed answer', note: 'Choose a format before you begin.' },
  { day: planDate(29), kind: 'step', main: 'e2', second: 'e7' },
  { day: planDate(30), kind: 'catchup', title: 'Your two weakest boxes' },
  { day: planDate(31), kind: 'paper', main: 'paper3' },
  { day: planDate(32), kind: 'small', title: 'Fix three misses, then stop' },
];
/**
 * Dropped from the left when there are more steps than days left. Never a Math step.
 * e7 and e2 come after build night, on the day that Math takes first if it is behind.
 */
export const dropOrder: readonly string[] = ['e7', 'e2', 'e8', 'e5', 'e6'];
