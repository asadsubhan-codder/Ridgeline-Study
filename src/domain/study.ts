import { subjectById, subjects, type SubjectId } from './subjects';
import { addDays, daysBetween, localDate } from './time';
import { breakPlan, breakPlanDays } from './break-plan';
import type { CheckState } from './check';
import type { Activity, FocusMinutes } from './activity';

export const steps = ['try', 'follow', 'practice', 'mark', 'redo', 'fresh'] as const;
export const mistakes = ['method', 'algebra', 'reading', 'unsure'] as const;
export type Step = (typeof steps)[number];
export type Mistake = (typeof mistakes)[number];
export type Round = 'fresh' | 'return2' | 'return7';
export type EventKind = 'newStarted' | 'sheet' | Round | 'reviewAttempt' | 'workout' | 'habit' | 'focus';

export interface LessonRef { id: string; subject: SubjectId; essential: boolean; order: number }
export interface PersonalLesson { id: string; subject: 'english' | 'cooking'; title: string; prompt: string }
export interface StudyEvent { id: string; kind: EventKind; day: string; lessonId?: string; trailSize?: number; minutes?: FocusMinutes; /** Done before Ridgeline, on the learner's word. */ imported?: boolean }
export interface LessonDraft { step: Step; mistake: Mistake | null; mistakeChosen?: boolean; revealed: boolean; attempt: number; retryOn?: string }
/** Where one step of the path stands. `warm` holds the warm-up questions picked when it started, so reopening shows the same ones. */
export interface StepRecord { stage: number; marks: Record<string, boolean>; guess?: string; seconds?: number; second?: boolean; startedOn: string; doneOn?: string; warm?: string[] }
export interface PaperRecord { answers: Record<string, string[]>; /** Time used, so a reload gives the same time back. */ seconds: number; startedOn: string; doneOn?: string; at?: number; flagged?: string[]; /** Questions on steps not done when it was handed in. */ unseen?: string[]; /** Paper 3 sat late: any five questions in 30 minutes. */ short?: boolean }
export interface PathState { papers?: Record<string, PaperRecord>; code?: Record<string, string>;  steps: Record<string, StepRecord>; cold: Record<string, { day: string; right: boolean }[]>; /** Days the learner saved and stopped early. */ rest?: string[] }
export interface StudyState { drafts: Record<string, LessonDraft>; events: StudyEvent[]; personal: PersonalLesson[]; activity?: Activity; checks?: Record<string, CheckState>; path?: PathState }
export const emptyState: StudyState = { drafts: {}, events: [], personal: [] };
export const initialDraft: LessonDraft = { step: 'try', mistake: null, revealed: false, attempt: 0 };
export const hasMistakeChoice = (draft: LessonDraft) => draft.mistakeChosen === true || draft.mistake !== null;

/** A check of what you already know. It is done once, with no returns. */
export const startCheck = 'mcr-00-start-check';

export type LessonStatus = { kind: 'new' | 'learning' | 'learned' } | { kind: 'return'; round: 'return2' | 'return7'; due: string };

export function lessonStatus(state: StudyState, id: string): LessonStatus {
  const events = state.events.filter((event) => event.lessonId === id);
  if (events.some((event) => event.kind === 'return7')) return { kind: 'learned' };
  const second = events.find((event) => event.kind === 'return2');
  const first = events.find((event) => event.kind === 'fresh');
  const passed = second ?? first;
  if (first && id === startCheck) return { kind: 'learned' };
  if (!passed) return { kind: state.drafts[id] ? 'learning' : 'new' };
  const due = addDays(passed.day, second ? 7 : 2);
  const retryOn = state.drafts[id]?.retryOn;
  return { kind: 'return', round: second ? 'return7' : 'return2', due: retryOn && retryOn > due ? retryOn : due };
}

export type StudyAction = { kind: 'start' | 'advance' | 'reveal' | 'pass' | 'retry' } | { kind: 'mistake'; mistake: Mistake | null };

export function applyAction(state: StudyState, id: string, action: StudyAction, now: Date): StudyState {
  const day = localDate(now);
  const status = lessonStatus(state, id);
  const draft = state.drafts[id] ?? initialDraft;
  if (status.kind === 'learned' || (status.kind === 'return' && status.due > day)) return state;

  const save = (changes: Partial<LessonDraft>, event?: StudyEvent): StudyState => ({
    ...state,
    drafts: { ...state.drafts, [id]: { ...draft, ...changes } },
    events: event && !state.events.some((old) => old.id === event.id) ? [...state.events, event] : state.events,
  });
  const event = (kind: EventKind, suffix: string = kind): StudyEvent => ({ id: `${id}:${suffix}`, kind, day, lessonId: id });
  if (action.kind === 'start') return state.drafts[id] ? state : save({}, event('newStarted'));
  if (action.kind === 'mistake') return status.kind === 'learning' && draft.step === 'mark' ? save({ mistake: action.mistake, mistakeChosen: true }) : state;
  if (action.kind === 'advance') {
    if (status.kind === 'return' || draft.step === 'fresh') return state;
    if (draft.step === 'mark' && !hasMistakeChoice(draft)) return state;
    const step = draft.step === 'mark' && draft.mistake === null ? 'fresh' : steps[steps.indexOf(draft.step) + 1];
    const activity = draft.step === 'practice' ? event('sheet') : status.kind === 'new' ? event('newStarted') : undefined;
    return save({ step }, activity);
  }
  if (status.kind !== 'return' && draft.step !== 'fresh') return state;
  if (action.kind === 'reveal') return save({ revealed: true });
  if (!draft.revealed) return state;
  if (action.kind === 'pass') {
    const personal = state.personal.find((lesson) => lesson.id === id);
    const milestone = event(status.kind === 'return' ? status.round : 'fresh');
    if (personal) milestone.trailSize = state.personal.filter((lesson) => lesson.subject === personal.subject).length;
    return save({ revealed: false, attempt: 0, retryOn: undefined }, milestone);
  }
  return status.kind === 'return'
    ? save({ revealed: false, attempt: draft.attempt + 1, retryOn: addDays(day, 1) }, event('reviewAttempt', `reviewAttempt:${day}`))
    : save({ step: 'redo', revealed: false, attempt: draft.attempt + 1 });
}

export interface QueueItem { lesson: LessonRef; mode: 'review' | 'resume' | 'start'; due?: string }

export function nextStudy(lessons: readonly LessonRef[], state: StudyState, now: Date, subject?: SubjectId): QueueItem | undefined {
  const day = localDate(now);
  const queue: QueueItem[] = [];
  const unfinished = new Map<SubjectId, number>();
  for (const lesson of lessons) {
    if (subject && lesson.subject !== subject) continue;
    const status = lessonStatus(state, lesson.id);
    if (status.kind !== 'learned') unfinished.set(lesson.subject, (unfinished.get(lesson.subject) ?? 0) + 1);
    if (status.kind === 'new') queue.push({ lesson, mode: 'start' });
    if (status.kind === 'learning') queue.push({ lesson, mode: 'resume' });
    if (status.kind === 'return' && status.due <= day) queue.push({ lesson, mode: 'review', due: status.due });
  }
  const catalog = [...new Set(lessons.map(lesson => lesson.subject))];
  const subjectOrder = (a: QueueItem, b: QueueItem) => catalog.indexOf(a.lesson.subject) - catalog.indexOf(b.lesson.subject);
  const lessonOrder = (a: QueueItem, b: QueueItem) => Number(b.lesson.essential) - Number(a.lesson.essential) || a.lesson.order - b.lesson.order;
  const pressure = (id: SubjectId) => unfinished.get(id) ?? 0;
  const rank = (a: QueueItem, b: QueueItem) => pressure(b.lesson.subject) - pressure(a.lesson.subject) || subjectOrder(a, b) || lessonOrder(a, b);
  const reviews = queue.filter((item) => item.mode === 'review').sort((a, b) => a.due!.localeCompare(b.due!) || subjectOrder(a, b) || lessonOrder(a, b));
  const resumes = queue.filter((item) => item.mode === 'resume').sort(rank);
  // Lessons with a place in the break plan go in that order. Anything else is shared out by remaining work.
  const inBreak = daysBetween(breakPlanDays.from, day) >= 0 && daysBetween(day, breakPlanDays.to) >= 0;
  const place = ({ lesson }: QueueItem) => { const at = inBreak ? breakPlan.indexOf(lesson.id) : -1; return at < 0 ? breakPlan.length : at; };
  const newWork = queue.filter((item) => item.mode === 'start').sort((a, b) => place(a) - place(b) || rank(a, b));

  // An older save has first passes but no explicit starts. Count those only for lessons without a start event.
  const started = new Set(state.events.filter((event) => event.kind === 'newStarted').map(({ lessonId }) => lessonId));
  const recentSubjects = state.events.filter((event) => event.kind === 'newStarted' || (event.kind === 'fresh' && !started.has(event.lessonId)))
    .flatMap((event) => {
      const lesson = lessons.find(({ id }) => id === event.lessonId);
      return lesson ? [lesson.subject] : [];
    }).slice(-2);
  const alternate = newWork[0] && place(newWork[0]) === breakPlan.length && recentSubjects.length === 2 && recentSubjects[0] === recentSubjects[1]
    ? newWork.find(({ lesson }) => lesson.subject !== recentSubjects[0]) : undefined;
  const learning = resumes[0] ?? alternate ?? newWork[0];

  const attempts = state.events.filter((event) => ['newStarted', 'fresh', 'return2', 'return7', 'reviewAttempt'].includes(event.kind));
  const lastTwo = attempts.slice(-2);
  const reachedReviewLimit = lastTwo.length === 2 && lastTwo.every(({ kind }) => kind === 'return2' || kind === 'return7' || kind === 'reviewAttempt');
  return reachedReviewLimit ? learning ?? reviews[0] : reviews[0] ?? learning;
}

export function ridgeProgress(lessons: readonly LessonRef[], state: StudyState): number[] {
  return subjects.map(({ id }) => {
    const course = lessons.filter((lesson) => lesson.subject === id);
    if (!course.length) return 0;
    return course.reduce((sum, lesson) => {
      const status = lessonStatus(state, lesson.id);
      if (status.kind === 'learned') return sum + 1;
      if (status.kind === 'return') return sum + (status.round === 'return2' ? 1 / 3 : 2 / 3);
      return sum;
    }, 0) / course.length;
  });
}

export function climberProgress(lessons: readonly LessonRef[], state: StudyState): number {
  const milestones = state.events.filter((item) => item.kind === 'fresh' || item.kind === 'return2' || item.kind === 'return7');
  const event = milestones.at(-1);
  const lesson = event && lessons.find((item) => item.id === event.lessonId);
  if (!event || !lesson) return 0;
  const section = subjects.findIndex((subject) => subject.id === lesson.subject);
  let part = ridgeProgress(lessons, state)[section];
  if (lesson.subject === 'english' || lesson.subject === 'cooking') {
    const ids = new Set(lessons.filter((item) => item.subject === lesson.subject).map((item) => item.id));
    const earned = milestones.filter((item) => item.lessonId && ids.has(item.lessonId));
    const size = event.trailSize ?? new Set(earned.map((item) => item.lessonId)).size;
    part = Math.min(1, earned.length / (3 * size));
  }
  return (section + part) / subjects.length;
}
