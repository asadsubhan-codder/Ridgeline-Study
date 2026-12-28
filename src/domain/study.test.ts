import { describe, expect, it } from 'vitest';
import { applyAction, climberProgress, emptyState, lessonStatus, nextStudy, ridgeProgress, type LessonRef, type StudyState } from './study';
import { nextExam } from './subjects';
import { addDays, daysBetween, localDate } from './time';
import { activityWeek, rankFor, totalXp } from './xp';

const when = (day: number) => new Date(2038, 0, day, 12);
const math: LessonRef = { id: 'periodic', subject: 'math', essential: true, order: 1 };
const circuits: LessonRef = { id: 'circuits', subject: 'engineering', essential: true, order: 1 };
const lessons = [math, circuits];

function finishFresh(state: StudyState, lesson: LessonRef, day: number) {
  for (let i = 0; i < 3; i++) state = applyAction(state, lesson.id, { kind: 'advance' }, when(day));
  state = applyAction(state, lesson.id, { kind: 'mistake', mistake: null }, when(day));
  state = applyAction(state, lesson.id, { kind: 'advance' }, when(day));
  state = applyAction(state, lesson.id, { kind: 'reveal' }, when(day));
  return applyAction(state, lesson.id, { kind: 'pass' }, when(day));
}

describe('lesson progression', () => {
  it('resumes steps and records the step sheet only once', () => {
    const tried = applyAction(emptyState, math.id, { kind: 'advance' }, when(1));
    expect(tried.drafts[math.id].step).toBe('follow');
    expect(applyAction(tried, math.id, { kind: 'start' }, when(2))).toBe(tried);
    expect(lessonStatus(tried, math.id)).toEqual({ kind: 'learning' });
    let state = applyAction(tried, math.id, { kind: 'advance' }, when(2));
    state = applyAction(state, math.id, { kind: 'advance' }, when(2));
    state = applyAction(state, math.id, { kind: 'mistake', mistake: 'algebra' }, when(2));
    expect(state.drafts[math.id].mistake).toBe('algebra');
    expect(state.events.map((event) => event.kind)).toEqual(['newStarted', 'sheet']);
  });

  it('requires a mistake choice and skips redo only after No mistake', () => {
    let marking = emptyState;
    for (let i = 0; i < 3; i++) marking = applyAction(marking, math.id, { kind: 'advance' }, when(1));
    expect(applyAction(marking, math.id, { kind: 'advance' }, when(1))).toBe(marking);
    const after = (mistake: 'algebra' | null) => applyAction(
      applyAction(marking, math.id, { kind: 'mistake', mistake }, when(1)), math.id, { kind: 'advance' }, when(1),
    );
    expect(after(null).drafts[math.id].step).toBe('fresh');
    expect(after('algebra').drafts[math.id].step).toBe('redo');
  });

  it('requires an unaided attempt and two successful returns on later days', () => {
    expect(applyAction(emptyState, math.id, { kind: 'pass' }, when(1))).toBe(emptyState);
    const fresh = finishFresh(emptyState, math, 1);
    expect(lessonStatus(fresh, math.id)).toEqual({ kind: 'return', round: 'return2', due: '2038-01-03' });
    expect(applyAction(fresh, math.id, { kind: 'reveal' }, when(2))).toBe(fresh);
    expect(applyAction(fresh, math.id, { kind: 'pass' }, when(3))).toBe(fresh);
    const marked = applyAction(fresh, math.id, { kind: 'reveal' }, when(5));
    const second = applyAction(marked, math.id, { kind: 'pass' }, when(5));
    expect(lessonStatus(second, math.id)).toEqual({ kind: 'return', round: 'return7', due: '2038-01-12' });
    const final = applyAction(applyAction(second, math.id, { kind: 'reveal' }, when(12)), math.id, { kind: 'pass' }, when(12));
    expect(lessonStatus(final, math.id)).toEqual({ kind: 'learned' });
    expect(totalXp(final.events)).toBe(210);
    expect(applyAction(final, math.id, { kind: 'pass' }, when(12))).toBe(final);
    expect(ridgeProgress(lessons, final)).toEqual([1, 0, 0, 0]);
  });

  it('preserves the round after a failed return and gives a fresh attempt the next day', () => {
    const fresh = finishFresh(emptyState, math, 1);
    const ready = applyAction(fresh, math.id, { kind: 'reveal' }, when(3));
    const retry = applyAction(ready, math.id, { kind: 'retry' }, when(3));
    expect(lessonStatus(retry, math.id)).toEqual({ kind: 'return', round: 'return2', due: '2038-01-04' });
    expect(retry.drafts[math.id]).toMatchObject({ attempt: 1, revealed: false });
    expect(totalXp(retry.events)).toBe(totalXp(fresh.events));
    expect(climberProgress(lessons, retry)).toBe(climberProgress(lessons, fresh));
  });

  it('keeps the climber in the same place when a personal topic is added', () => {
    const topic = { id: 'own-first', subject: 'english', title: 'First', prompt: 'Explain it.' } as const;
    const a = { ...topic, essential: true, order: 1 };
    const b = { ...a, id: 'own-second', title: 'Second', order: 2 };
    const passed = finishFresh({ ...emptyState, personal: [topic] }, a, 1);
    expect(climberProgress([a, b], { ...passed, personal: [topic, b] })).toBe(climberProgress([a], passed));
  });
});

describe('queue and calendar', () => {
  it('breaks ties by catalog order and normally puts a due review first', () => {
    expect(nextStudy(lessons, emptyState, when(1))?.lesson.id).toBe(math.id);
    const state = finishFresh(emptyState, circuits, 1);
    expect(nextStudy(lessons, state, when(2))?.lesson.id).toBe(math.id);
    expect(nextStudy(lessons, state, when(4))).toMatchObject({ lesson: circuits, mode: 'review' });
    expect(nextStudy(lessons, state, when(4), 'math')?.lesson.id).toBe(math.id);
  });

  it('makes space for new work after two reviews, without blocking a subject-only queue', () => {
    const first = finishFresh(emptyState, circuits, 1);
    const state: StudyState = { ...first, events: [...first.events,
      { kind: 'return2', id: 'previous:return2', lessonId: 'previous', day: '2038-01-02' },
      { kind: 'reviewAttempt', id: 'other:attempt', day: '2038-01-03' },
    ] };
    expect(nextStudy(lessons, state, when(4))?.lesson.id).toBe(math.id);
    expect(nextStudy(lessons, state, when(4), 'engineering')?.mode).toBe('review');
  });

  it('uses calendar dates across month and daylight-saving boundaries, without a preset exam', () => {
    expect(localDate(new Date(2038, 0, 1, 23, 59))).toBe('2038-01-01');
    expect(addDays('2038-01-30', 2)).toBe('2038-02-01');
    expect(daysBetween('2038-03-13', '2038-03-15')).toBe(2);
    expect(nextExam(new Date())).toBeUndefined();
  });

  it('shares new topics by workload per day and interrupts a two-topic run', () => {
    const mathTopics = Array.from({ length: 14 }, (_, i) => ({ ...math, id: `math-${i}`, order: i }));
    const engineeringTopics = Array.from({ length: 18 }, (_, i) => ({ ...circuits, id: `tej-${i}`, order: i }));
    const all = [...mathTopics, ...engineeringTopics];
    expect(nextStudy(all, emptyState, when(10))?.lesson.id).toBe('tej-0');
    const moreMath = [...mathTopics, ...mathTopics.map((item) => ({ ...item, id: `extra-${item.id}`, order: item.order + 20 })), ...engineeringTopics];
    let state = emptyState;
    for (const topic of mathTopics.slice(0, 2)) state = finishFresh(state, topic, 10);
    expect(nextStudy(moreMath, state, when(10))?.lesson.id).toBe('tej-0');
    expect(nextStudy(moreMath, state, when(10), 'math')?.lesson.subject).toBe('math');
  });

  it('resumes a started lesson before new work across subjects', () => {
    const start = applyAction(emptyState, circuits.id, { kind: 'start' }, when(10));
    expect(nextStudy(lessons, start, when(10))).toMatchObject({ lesson: circuits, mode: 'resume' });
  });
});

it('caps daily XP, deduplicates actions and keeps non-study XP off the ridge', () => {
  const xp: StudyState = { ...emptyState, events: [
    ...Array.from({ length: 7 }, (_, i) => ({ id: `habit-${i}`, kind: 'habit' as const, day: '2038-01-01' })),
    ...Array.from({ length: 6 }, (_, i) => ({ id: `focus-${i}`, kind: 'focus' as const, day: '2038-01-01' })),
    { id: 'workout', kind: 'workout', day: '2038-01-01' }, { id: 'workout', kind: 'workout', day: '2038-01-01' },
    { id: 'tomorrow', kind: 'habit', day: '2038-01-02' },
  ] };
  expect(totalXp(xp.events)).toBe(95);
  expect(rankFor(100).current.name).toBe('Treeline');
  expect(climberProgress(lessons, xp)).toBe(0);
  expect(activityWeek(xp.events, when(2)).filter((day) => day.active)).toHaveLength(2);
});
