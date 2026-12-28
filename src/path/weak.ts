import { planDate } from '../domain/start';
/** Review day with nothing behind: four questions from the two weakest Math boxes. Pure: "now" comes in. */
import type { StudyState } from '../domain/study';
import { localDate } from '../domain/time';
import { boxes, emptyPath, warmups, type ColdQuestion } from './engine';
import { boxNames, byBox, counted, marksFor } from './marking';
import { unit1 } from './unit1';
import { papers } from './papers';
import type { Problem, Step } from './types';

export const weakDay = planDate(30);

export interface Weak { names: string[]; questions: { box: string; problem: Problem }[] }

/** Undefined when every box is solid: that makes it a day off. */
export function weakSet(steps: readonly Step[], state: StudyState, now: Date): Weak | undefined {
  const day = localDate(now);
  const path = state.path ?? emptyPath;
  // Today's answers don't count here, so the four questions stay the same all day.
  const cold = Object.fromEntries(Object.entries(path.cold).map(([id, history]) => [id, history.filter((entry) => entry.day < day)]));
  const state0: StudyState = { ...state, path: { ...path, cold } };
  // Unit 1 has no step, only its questions from the break and its marks on papers.
  const tried = unit1.some((problem) => cold[problem.id]?.length);
  const done: Pick<Step, 'id' | 'later' | 'problems'>[] = [
    ...(tried ? [{ id: 'u1', later: unit1, problems: [] }] : []),
    ...steps.filter((step) => step.subject === 'math' && path.steps[step.id]?.doneOn && step.later.length),
  ];
  // Solid for Unit 1: a right answer on a later day, and no paper miss since.
  const firstTry = unit1.flatMap((problem) => cold[problem.id] ?? []).map((entry) => entry.day).sort()[0];
  const missed = (cold['paper:u1'] ?? []).filter((entry) => !entry.right).map((entry) => entry.day).sort().at(-1);
  const u1Solid = [...unit1.flatMap((problem) => cold[problem.id] ?? []), ...cold['paper:u1'] ?? []].some((entry) => entry.right && entry.day > firstTry && (!missed || entry.day > missed));
  const state1: Record<string, string> = { ...boxes(steps, state0), u1: u1Solid ? 'solid' : 'pencil' };
  if (done.every((step) => state1[step.id] === 'solid')) return undefined;

  const share = (right: number, of: number) => of ? right / of : 1;
  // Papers first, then the checks asked cold, then first tries. Nothing to go on counts as fine.
  const result = (step: (typeof done)[number]) => {
    const marks = papers.flatMap((paper) => {
      const record = path.papers?.[paper.id];
      return record?.doneOn ? byBox(paper, record).filter((row) => row.box === step.id) : [];
    });
    const checks = step.later.flatMap((problem) => cold[problem.id] ?? []);
    const tries = step.problems.flatMap(({ first }) => path.steps[step.id]?.marks[first.id] ?? []);
    return [
      share(marks.reduce((sum, row) => sum + row.got, 0), marks.reduce((sum, row) => sum + row.of, 0)),
      share(checks.filter((entry) => entry.right).length, checks.length),
      share(tries.filter(Boolean).length, tries.length),
    ];
  };
  const worst = done.map((step) => ({ step, result: result(step), solid: state1[step.id] === 'solid' }))
    .sort((a, b) => Number(a.solid) - Number(b.solid) || a.result[0] - b.result[0] || a.result[1] - b.result[1] || a.result[2] - b.result[2])
    .slice(0, 2);
  const seen = (problem: Problem) => cold[problem.id]?.at(-1)?.day ?? '';
  return {
    names: worst.map(({ step }) => boxNames[step.id] ?? step.id),
    questions: worst.flatMap(({ step }) => [...step.later].sort((a, b) => seen(a).localeCompare(seen(b))).slice(0, 2).map((problem) => ({ box: step.id, problem }))),
  };
}

/** How many of them have been answered today. */
export const weakAnswered = (set: Weak, state: StudyState, now: Date) => set.questions.filter(({ problem }) => state.path?.cold[problem.id]?.some((entry) => entry.day === localDate(now))).length;

/**
 * Final review: three questions missed on Paper 3, filled from Paper 2, then from warm-ups. With no paper done it is all warm-ups.
 * Today's answers are ignored while picking, so the three stay the same all day.
 */
export function fixSet(steps: readonly Step[], state: StudyState, now: Date): ColdQuestion[] {
  const day = localDate(now);
  const path = state.path ?? emptyPath;
  const misses = ['paper3', 'paper2'].flatMap((id) => {
    const paper = papers.find((item) => item.id === id)!, record = path.papers?.[id];
    return record?.doneOn ? counted(paper, record).filter((question) => marksFor(question, record.answers[question.id]) < question.marks) : [];
  }).slice(0, 3).map((question): ColdQuestion => ({ id: question.id, question }));
  if (misses.length === 3) return misses;
  const cold = Object.fromEntries(Object.entries(path.cold).map(([id, history]) => [id, history.filter((entry) => entry.day < day)] as const).filter(([, history]) => history.length));
  return [...misses, ...warmups(steps, { ...state, path: { ...path, cold } }, now, undefined, 3 - misses.length)];
}

export const answeredToday = (list: readonly ColdQuestion[], state: StudyState, now: Date) => list.filter(({ id }) => state.path?.cold[id]?.some((entry) => entry.day === localDate(now))).length;
