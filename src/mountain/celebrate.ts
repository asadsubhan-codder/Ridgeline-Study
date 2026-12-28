import { climberProgress, lessonStatus, ridgeProgress, type LessonRef, type StudyEvent, type StudyState } from '../domain/study';
import { subjects } from '../domain/subjects';
import { formatDay } from '../domain/time';

const passes = ['fresh', 'return2', 'return7'];
const isPass = (event: StudyEvent) => passes.includes(event.kind);
export const passCount = (state: StudyState) => state.events.filter(isPass).length;

/** How many lessons in each subject have been passed at least once. */
export const passedLessons = (lessons: readonly LessonRef[], state: StudyState) => subjects.map(({ id }) =>
  lessons.filter((lesson) => lesson.subject === id && ['return', 'learned'].includes(lessonStatus(state, lesson.id).kind)).length);

/**
 * The ridge as it was when `seen` passes had been shown, so the new part can be walked once.
 * Returns nothing when there is no new pass, for example after a backup is restored.
 */
export function newClimb(lessons: readonly (LessonRef & { title: string })[], state: StudyState, seen: number) {
  if (passCount(state) <= seen) return undefined;
  const last = state.events.filter(isPass).at(-1)!;
  const lesson = lessons.find(({ id }) => id === last.lessonId);
  if (!lesson) return undefined;
  let index = 0;
  const earlier: StudyState = { ...state, events: state.events.filter((event) => !isPass(event) || index++ < seen) };
  const progress = ridgeProgress(lessons, earlier);
  const section = subjects.findIndex(({ id }) => id === lesson.subject);
  const status = lessonStatus(state, lesson.id);
  const result = last.kind === 'fresh' ? 'first pass' : last.kind === 'return2' ? 'second pass' : 'learned';
  const next = status.kind === 'return' ? ` Review on ${formatDay(status.due, { weekday: 'long', month: 'long', day: 'numeric' })}.` : '';
  return {
    // Start on this subject's own trail, so changing subject never sends the climber across the whole ridge.
    before: { progress, position: Math.min(climberProgress(lessons, state), (section + progress[section]) / subjects.length) },
    message: `${lesson.title}: ${result}.${next}`,
  };
}

const key = 'ridgeline-general-passes-seen';
export function readSeen(state: StudyState): number {
  try { return Number(localStorage.getItem(key) ?? passCount(state)); } catch { return passCount(state); }
}
export function saveSeen(state: StudyState) {
  try { localStorage.setItem(key, String(passCount(state))); } catch { /* The walk just won't replay. */ }
}
