import { expect, it } from 'vitest';
import { stateSchema } from '../data/schema';
import { activeHabits, applyActivity, secondsLeft, routineIds, routines, trainingWeek } from './activity';
import { emptyState } from './study';
import { totalXp, xpBySource } from './xp';

const now = new Date(2038, 0, 10, 23, 55);
const nextDay = new Date(2038, 0, 11, 7);

it('earns a habit once per local day, through renames and until archived', () => {
  const first = applyActivity(emptyState, { kind: 'saveHabit', id: 'read', title: ' Read ' }, now);
  const done = applyActivity(first, { kind: 'habitDone', id: 'read' }, now);
  const renamed = applyActivity(done, { kind: 'saveHabit', id: 'read', title: 'Read a chapter' }, now);
  expect(activeHabits(renamed, now)).toEqual([{ id: 'read', title: 'Read a chapter', done: true }]);
  expect(applyActivity(renamed, { kind: 'habitDone', id: 'read' }, now)).toBe(renamed);
  expect(activeHabits(renamed, nextDay)[0].done).toBe(false);
  const archived = applyActivity(renamed, { kind: 'archiveHabit', id: 'read' }, nextDay);
  expect(activeHabits(archived, nextDay)).toEqual([]);
  expect(totalXp(archived.events)).toBe(5);
});

it('uses a persisted focus deadline across sleep and awards exactly once', () => {
  const started = applyActivity(emptyState, { kind: 'focusStart', id: 'timer', lessonId: 'math' }, now);
  const finish = { kind: 'focusFinish', id: 'timer' } as const;
  expect(secondsLeft(started.activity!.focus!.endsAt, now)).toBe(1500);
  expect(applyActivity(started, finish, now)).toBe(started);
  expect(secondsLeft(started.activity!.focus!.endsAt, nextDay)).toBe(0);
  const finished = applyActivity(started, finish, nextDay);
  expect(finished.activity!.focus).toBeNull();
  expect(finished.events).toEqual([{ id: 'focus:timer', kind: 'focus', day: '2038-01-11', lessonId: 'math', minutes: 25 }]);
  expect(applyActivity(finished, finish, nextDay)).toBe(finished);
});

it('uses the selected focus duration and awards XP for a completed block of at least 25 minutes', () => {
  for (const [minutes, xp] of [[15, 0], [25, 10], [45, 10]] as const) {
    const started = applyActivity(emptyState, { kind: 'focusStart', id: `timer-${minutes}`, lessonId: 'math', minutes }, now);
    const focus = started.activity!.focus!;
    expect(secondsLeft(focus.endsAt, now)).toBe(minutes * 60);
    const completed = applyActivity(started, { kind: 'focusFinish', id: focus.id }, new Date(focus.endsAt));
    expect(completed.events[0]).toMatchObject({ kind: 'focus', minutes });
    expect(totalXp(completed.events)).toBe(xp);
  }
  expect(totalXp([{ id: 'old-session', kind: 'focus', day: '2038-01-10' }])).toBe(10);
});

it('logs workout sets and gives XP once for finishing, not each set', () => {
  const workout = applyActivity(emptyState, { kind: 'startWorkout', id: 'session', routine: 'full' }, now);
  const finish = { kind: 'finishWorkout', id: 'session' } as const;
  expect(applyActivity(workout, finish, now)).toBe(workout);
  const set = { kind: 'workoutSet', workoutId: 'session', set: { id: 'set-1', move: 'squat', reps: 8 } } as const;
  const logged = applyActivity(workout, set, now);
  expect(applyActivity(logged, set, now)).toBe(logged);
  const done = applyActivity(logged, finish, now);
  expect(done.activity?.workouts[0]).toMatchObject({ sets: [{ reps: 8 }], finished: '2038-01-10' });
  expect(xpBySource(done.events).workout).toBe(25);
  expect(applyActivity(done, finish, now)).toBe(done);
});

it('plans every day of the week, with a day between weights', () => {
  const monday = new Date(2037, 11, 21, 9), sunday = new Date(2037, 11, 27, 23);
  const week = trainingWeek(emptyState, monday);
  expect(week.map(({ day }) => day)).toEqual(trainingWeek(emptyState, sunday).map(({ day }) => day));
  expect(week[0]).toMatchObject({ day: '2037-12-21', routine: 'full', today: true, done: false });
  expect(trainingWeek(emptyState, sunday)[6]).toMatchObject({ day: '2037-12-27', routine: 'stretch', today: true });
  week.forEach(({ routine }, i) => expect(routines[routine].weights && routines[week[(i + 1) % 7].routine].weights).toBe(false));
  let state = emptyState;
  for (const [i, routine] of routineIds.entries()) {
    const id = `w${i}`;
    state = applyActivity(state, { kind: 'startWorkout', id, routine }, monday);
    for (const move of routines[routine].moves) state = applyActivity(state, { kind: 'workoutSet', workoutId: id, set: { id: `${id}-${move.id}`, move: move.id, reps: move.amount } }, monday);
    state = applyActivity(state, { kind: 'finishWorkout', id }, monday);
    expect(state.activity!.workouts[i]).toMatchObject({ finished: '2037-12-21', sets: { length: routines[routine].moves.length } });
  }
  expect(stateSchema.safeParse(state).success).toBe(true);
  expect(trainingWeek(state, monday)[0].done).toBe(true);
});
