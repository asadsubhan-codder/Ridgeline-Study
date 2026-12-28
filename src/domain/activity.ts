import type { StudyEvent, StudyState } from './study';
import { addDays, localDate } from './time';

export const focusPresets = [15, 25, 45] as const;
export type FocusMinutes = (typeof focusPresets)[number];
export const focusMinutes = 25;
export const routineIds = ['full', 'fullB', 'fullC', 'walk', 'walkMobility', 'longWalk', 'stretch', 'simple'] as const;
export type Routine = (typeof routineIds)[number];
export type Unit = 'reps' | 'seconds' | 'minutes';
export interface Move { id: string; title: string; cue: string; sets: number; amount: number; unit?: Unit; perSide?: boolean }
export interface RoutinePlan { title: string; minutes: number; weights: boolean; moves: readonly Move[] }

const row: Move = { id: 'row', title: 'Supported one-arm row', sets: 2, amount: 8, perSide: true, cue: 'Support your free hand on a sturdy surface. Pull toward your hip.' };
const hinge: Move = { id: 'hinge', title: 'Dumbbell hip hinge', sets: 2, amount: 8, cue: 'Keep the weights close and bend at the hips with soft knees. Start with no weight to practise the motion.' };
const curl: Move = { id: 'curl', title: 'Standing curl', sets: 2, amount: 8, cue: 'Keep elbows near your sides. Lift and lower slowly without swinging.' };
const walk = (amount: number): Move => ({ id: 'walk', title: amount > 30 ? 'Long walk' : 'Walk', sets: 1, amount, unit: 'minutes', cue: 'Go at a pace where you can still talk. Split it into shorter walks if that’s easier.' });

export const routines: Record<Routine, RoutinePlan> = {
  full: { title: 'Full body A', minutes: 25, weights: true, moves: [
    { id: 'squat', title: 'Goblet squat', sets: 2, amount: 8, cue: 'Hold one dumbbell close to your chest. Sit back and stand tall. Practise without weight first.' },
    row,
    { id: 'press', title: 'Dumbbell floor press', sets: 2, amount: 8, cue: 'Lie on the floor with feet planted. Lower your elbows gently, then press up. Use a weight you can control.' },
    { id: 'plank', title: 'Plank', sets: 2, amount: 20, unit: 'seconds', cue: 'Elbows under shoulders, body in one line. Drop to your knees if your back sags.' },
  ] },
  fullB: { title: 'Full body B', minutes: 25, weights: true, moves: [
    hinge,
    { id: 'overhead', title: 'Overhead press', sets: 2, amount: 8, cue: 'Start at your shoulders and press up without leaning back. Use one dumbbell in both hands if two are too heavy.' },
    { id: 'lunge', title: 'Reverse lunge', sets: 2, amount: 8, perSide: true, cue: 'No weight yet. Step back, lower gently, then stand up. Hold a wall for balance if you need it.' },
    { id: 'deadbug', title: 'Dead bug', sets: 2, amount: 6, perSide: true, cue: 'Lie on your back. Lower the opposite arm and leg slowly while your lower back stays on the floor.' },
  ] },
  fullC: { title: 'Full body C', minutes: 25, weights: true, moves: [
    { id: 'pushup', title: 'Raised push-up', sets: 2, amount: 8, cue: 'Hands on a wall or a sturdy counter. The lower the surface, the harder it gets.' },
    { id: 'bridge', title: 'Glute bridge', sets: 2, amount: 12, cue: 'Lie on your back with knees bent. Push through your heels, lift your hips and pause at the top.' },
    row, curl,
    { id: 'carry', title: 'Dumbbell carry', sets: 2, amount: 30, unit: 'seconds', cue: 'Hold a dumbbell in each hand and walk slowly. Stand tall with your shoulders level.' },
  ] },
  walk: { title: 'Easy walk', minutes: 25, weights: false, moves: [walk(25)] },
  walkMobility: { title: 'Walk and loosen up', minutes: 25, weights: false, moves: [
    walk(20),
    { id: 'catcow', title: 'Cat-cow', sets: 1, amount: 8, cue: 'On hands and knees, round your back slowly, then let it dip.' },
    { id: 'hipflexor', title: 'Hip stretch', sets: 1, amount: 30, unit: 'seconds', perSide: true, cue: 'Kneel on one knee and shift forward until the front of your hip stretches gently.' },
  ] },
  longWalk: { title: 'Long walk', minutes: 45, weights: false, moves: [walk(45)] },
  stretch: { title: 'Rest and stretch', minutes: 5, weights: false, moves: [
    { id: 'chest', title: 'Doorway chest stretch', sets: 1, amount: 30, unit: 'seconds', cue: 'Forearms on the door frame. Lean forward gently. Good after a day at a desk.' },
    { id: 'hamstring', title: 'Back of leg stretch', sets: 1, amount: 30, unit: 'seconds', perSide: true, cue: 'Put one heel in front of you, keep your back flat and lean forward a little.' },
    { id: 'child', title: 'Child’s pose', sets: 1, amount: 30, unit: 'seconds', cue: 'Kneel, sit back on your heels and reach forward. Breathe slowly.' },
  ] },
  simple: { title: 'Short session', minutes: 8, weights: true, moves: [{ ...hinge, sets: 1 }, { ...curl, sets: 1 }] },
};

/** Monday first. Weights land on Monday, Wednesday and Friday, so there is always a day between them. */
export const weekPlan: readonly Routine[] = ['full', 'walk', 'fullB', 'walkMobility', 'fullC', 'longWalk', 'stretch'];

export function trainingWeek(state: StudyState, now: Date) {
  const today = localDate(now), index = (now.getDay() + 6) % 7;
  const finished = new Set(state.activity?.workouts.map((workout) => workout.finished));
  return weekPlan.map((routine, i) => {
    const day = addDays(today, i - index);
    return { day, routine, today: i === index, done: finished.has(day) };
  });
}
export interface Habit { id: string; title: string; archived?: boolean }
export interface WorkoutSet { id: string; move: string; reps: number }
export interface Workout { id: string; routine: Routine; day: string; sets: WorkoutSet[]; finished?: string }
export interface FocusBlock { id: string; lessonId: string; endsAt: number; endDay: string; minutes?: FocusMinutes }
export interface Activity {
  habits: Habit[];
  workouts: Workout[];
  focus: FocusBlock | null;
  restUntil: number | null;
  reduceMotion: boolean;
}
export const emptyActivity: Activity = { habits: [], workouts: [], focus: null, restUntil: null, reduceMotion: false };

export interface EarlierPass { id: string; kind: 'fresh' | 'return2'; day: string }

export type ActivityAction =
  | { kind: 'saveHabit'; id: string; title: string }
  | { kind: 'archiveHabit' | 'habitDone'; id: string }
  | { kind: 'startWorkout'; id: string; routine: Routine }
  | { kind: 'workoutSet'; workoutId: string; set: WorkoutSet }
  | { kind: 'finishWorkout' | 'discardWorkout'; id: string }
  | { kind: 'focusStart'; id: string; lessonId: string; minutes?: FocusMinutes }
  | { kind: 'focusFinish' | 'focusCancel'; id: string }
  | { kind: 'startRest' | 'clearRest' }
  | { kind: 'motion'; reduce: boolean }
  | { kind: 'catchUp'; lessons: readonly EarlierPass[] };

export function secondsLeft(endsAt: number, now: Date): number {
  return Math.max(0, Math.ceil((endsAt - now.getTime()) / 1000));
}

export function activeHabits(state: StudyState, now: Date) {
  const today = localDate(now);
  const done = new Set(state.events.filter((event) => event.kind === 'habit' && event.day === today).map(({ id }) => id));
  return (state.activity?.habits ?? []).filter(({ archived }) => !archived).map((habit) => ({ ...habit, done: done.has(`habit:${habit.id}:${today}`) }));
}

export const activeWorkout = (state: StudyState) => state.activity?.workouts.find(({ finished }) => !finished);

export function applyActivity(state: StudyState, action: ActivityAction, now: Date): StudyState {
  const activity = state.activity ?? emptyActivity;
  const day = localDate(now);
  const save = (patch: Partial<Activity>, event?: StudyEvent): StudyState => ({
    ...state, activity: { ...activity, ...patch }, events: event ? [...state.events, event] : state.events,
  });
  const hasEvent = (id: string) => state.events.some((event) => event.id === id);
  switch (action.kind) {
    case 'saveHabit': {
      const title = action.title.trim();
      if (!title || title.length > 90) return state;
      const old = activity.habits.find(({ id }) => id === action.id);
      if (old?.archived) return state;
      const habit = { id: action.id, title };
      return save({ habits: old ? activity.habits.map((item) => item.id === habit.id ? habit : item) : [...activity.habits, habit] });
    }
    case 'archiveHabit':
      return save({ habits: activity.habits.map((habit) => habit.id === action.id ? { ...habit, archived: true } : habit) });
    case 'habitDone': {
      const id = `habit:${action.id}:${day}`;
      if (hasEvent(id) || !activity.habits.some((habit) => habit.id === action.id && !habit.archived)) return state;
      return save({}, { id, kind: 'habit', day });
    }
    case 'startWorkout':
      if (activeWorkout(state) || activity.workouts.some(({ id }) => id === action.id)) return state;
      return save({ workouts: [...activity.workouts, { id: action.id, routine: action.routine, day, sets: [] }] });
    case 'workoutSet': {
      const workout = activeWorkout(state);
      const { set } = action;
      if (!workout || workout.id !== action.workoutId || !Number.isInteger(set.reps) || set.reps < 1 || set.reps > 100
        || workout.sets.some(({ id }) => id === set.id) || !routines[workout.routine].moves.some(({ id }) => id === set.move)) return state;
      return save({ workouts: activity.workouts.map((item) => item.id === workout.id ? { ...workout, sets: [...workout.sets, set] } : item) });
    }
    case 'finishWorkout': {
      const workout = activeWorkout(state);
      const id = `workout:${action.id}`;
      if (hasEvent(id) || workout?.id !== action.id || !workout.sets.length) return state;
      return save({ restUntil: null, workouts: activity.workouts.map((item) => item.id === workout.id ? { ...workout, finished: day } : item) }, { id, kind: 'workout', day });
    }
    case 'discardWorkout':
      if (activeWorkout(state)?.id !== action.id) return state;
      return save({ restUntil: null, workouts: activity.workouts.filter(({ id }) => id !== action.id) });
    case 'focusStart': {
      if (activity.focus || hasEvent(`focus:${action.id}`)) return state;
      const minutes = action.minutes ?? focusMinutes;
      const endsAt = now.getTime() + minutes * 60_000;
      return save({ focus: { id: action.id, lessonId: action.lessonId, endsAt, endDay: localDate(new Date(endsAt)), minutes } });
    }
    case 'focusFinish': {
      const focus = activity.focus;
      if (focus?.id !== action.id || secondsLeft(focus.endsAt, now) > 0) return state;
      const id = `focus:${focus.id}`;
      return save({ focus: null }, hasEvent(id) ? undefined : { id, day: focus.endDay, kind: 'focus', lessonId: focus.lessonId, minutes: focus.minutes ?? focusMinutes });
    }
    case 'focusCancel':
      if (activity.focus?.id !== action.id || secondsLeft(activity.focus.endsAt, now) === 0) return state;
      return save({ focus: null });
    case 'startRest':
      return activeWorkout(state) ? save({ restUntil: now.getTime() + 60_000 }) : state;
    case 'clearRest':
      return save({ restUntil: null });
    case 'catchUp': {
      const missing = action.lessons.filter(({ id, kind }) => !hasEvent(`${id}:${kind}`));
      if (!missing.length) return state;
      const drafts = Object.fromEntries(Object.entries(state.drafts).filter(([id]) => !missing.some((lesson) => lesson.id === id)));
      return { ...state, drafts, events: [...state.events, ...missing.map(({ id, kind, day }): StudyEvent => ({ id: `${id}:${kind}`, kind, day, lessonId: id, imported: true }))] };
    }
    case 'motion':
      return save({ reduceMotion: action.reduce });
  }
}
