import { describe, expect, it } from 'vitest';
import { emptyState, type StudyState } from '../domain/study';
import { allSteps } from './all';
import { applyPath, leftOut } from './engine';
import { weakAnswered, weakDay, weakSet } from './weak';

const at = (day = weakDay) => new Date(`${day}T17:00:00`);
const math = allSteps.filter((step) => step.subject === 'math');

/** Every Math step done, every first try right except in the named boxes. */
function caughtUp(missed: readonly string[], solid: readonly string[] = []): StudyState {
  const steps = Object.fromEntries(math.map((step) => [step.id, {
    stage: 9, startedOn: '2038-01-02', doneOn: '2038-01-02',
    marks: Object.fromEntries(step.problems.map(({ first }) => [first.id, !missed.includes(step.id)])),
  }]));
  const cold = Object.fromEntries(math.filter((step) => solid.includes(step.id)).map((step) => [step.later[0].id, [{ day: '2038-01-10', right: true }]]));
  return { ...emptyState, path: { steps, cold } };
}

describe('the two weakest boxes', () => {
  it('asks two questions from each of the two worst boxes and names them', () => {
    const set = weakSet(allSteps, caughtUp(['m3', 'm7']), at())!;
    expect(set.names).toEqual(['Radicals', 'Exponential graphs']);
    expect(set.questions.map((item) => item.box)).toEqual(['m3', 'm3', 'm7', 'm7']);
    expect(leftOut(caughtUp([]), at()).filter((id) => id.startsWith('m'))).toEqual([]);
  });

  it('puts a paper result ahead of first tries', () => {
    const state = caughtUp(['m3']);
    state.path!.papers = { paper1: { answers: {}, seconds: 1, startedOn: '2038-01-03', doneOn: '2038-01-03' } };
    expect(weakSet(allSteps, state, at())!.names).not.toContain('Exponential graphs');
    expect(weakSet(allSteps, state, at())!.names[0]).toBe('Radicals');
  });

  it('keeps the same four after they are answered, and counts them', () => {
    let state = caughtUp(['m3', 'm7']);
    const before = weakSet(allSteps, state, at())!;
    for (const { problem } of before.questions) state = applyPath(state, { kind: 'cold', question: problem.id, right: true }, at());
    const after = weakSet(allSteps, state, at())!;
    expect(after.questions).toEqual(before.questions);
    expect(weakAnswered(after, state, at())).toBe(4);
  });

  it('is a day off when every box is solid', () => {
    expect(weakSet(allSteps, caughtUp([], math.map((step) => step.id)), at())).toBeUndefined();
  });
});
