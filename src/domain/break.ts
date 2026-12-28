import { planDate } from './start';
import type { EarlierPass } from './activity';
import { breakPlan } from './break-plan';
import { startCheck, type LessonRef, type StudyState } from './study';
import { addDays, daysBetween, localDate } from './time';

export const breakStart = planDate(0);
export const breakLength = 14;
const mostPerDay = 3;

export type DayLimits = Readonly<Record<string, number>>;
export const lighterDays: DayLimits = {};
export const isDayOff = (day: string, limits: DayLimits = lighterDays) => limits[day] === 0;
export const missingWork = (_state: StudyState, _now: Date): EarlierPass[] => [];

/** 1 to 14 during the break, otherwise undefined. */
export function breakDay(now: Date): number | undefined {
  const number = daysBetween(breakStart, localDate(now)) + 1;
  return number >= 1 && number <= breakLength ? number : undefined;
}

export function breakProgress(lessons: readonly LessonRef[], state: StudyState, now: Date, limits: DayLimits = lighterDays) {
  const number = breakDay(now);
  if (!number) return undefined;
  const today = localDate(now);
  const studied = new Set(state.events.filter(({ lessonId, kind }) => lessonId && kind !== 'focus').map(({ day }) => day));
  const days = Array.from({ length: breakLength }, (_, i) => {
    const day = addDays(breakStart, i);
    return { day, number: i + 1, studied: studied.has(day), when: i + 1 < number ? 'past' as const : i + 1 === number ? 'today' as const : 'ahead' as const };
  });
  const plan = lessons.filter(({ subject }) => subject === 'math' || subject === 'engineering');
  const passedOn = new Map(state.events.filter(({ kind }) => kind === 'fresh').map(({ lessonId, day }) => [lessonId, day]));
  const passed = plan.filter(({ id }) => passedOn.has(id)).length;
  // Today's share is fixed by what was left this morning, so finishing a lesson never adds another.
  const doneToday = plan.filter(({ id }) => passedOn.get(id) === today);
  const leftThisMorning = plan.length - passed + doneToday.length;
  const goal = Math.min(limits[today] ?? mostPerDay, Math.ceil(leftThisMorning / (breakLength - number + 1)));
  return { number, days, passed, total: plan.length, goal, doneToday: doneToday.map(({ id }) => id), startedToday: studied.has(today) };
}

export type BreakDayPlan = { day: string; number: number; when: 'past' | 'today' | 'ahead'; lessons: { id: string; done: boolean }[] };

/** Every day of the break: what was finished on past days, and what is planned from today on. Unfinished work moves forward. */
export function breakSchedule(lessons: readonly LessonRef[], state: StudyState, now: Date, limits: DayLimits = lighterDays) {
  const progress = breakProgress(lessons, state, now, limits);
  if (!progress) return undefined;
  const known = new Set(lessons.map(({ id }) => id));
  const passedOn = new Map(state.events.filter(({ kind }) => kind === 'fresh').map(({ lessonId, day }) => [lessonId, day]));
  const waiting = breakPlan.filter((id) => known.has(id) && !passedOn.has(id));
  const days = progress.days.map(({ day, number, when }): BreakDayPlan => {
    const done = breakPlan.filter((id) => known.has(id) && passedOn.get(id) === day).map((id) => ({ id, done: true }));
    if (when === 'past') return { day, number, when, lessons: done };
    const share = when === 'today' ? Math.max(0, progress.goal - done.length) : Math.min(limits[day] ?? mostPerDay, Math.ceil(waiting.length / (breakLength - number + 1)));
    return { day, number, when, lessons: [...done, ...waiting.splice(0, share).map((id) => ({ id, done: false }))] };
  });
  return { days, unplanned: waiting.length };
}
