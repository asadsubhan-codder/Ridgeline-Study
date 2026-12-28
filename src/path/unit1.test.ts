import { describe, expect, it } from 'vitest';
import { emptyState, type StudyState } from '../domain/study';
import { allSteps } from './all';
import { applyPath, coldQuestion, unit1Waiting, warmups } from './engine';
import { unit1, unit1Days } from './unit1';
import { weakSet } from './weak';

const at = (day: string) => new Date(`${day}T17:00:00`);
const answer = (state: StudyState, ids: readonly string[], day: string, right = true) => ids.reduce((old, id) => applyPath(old, { kind: 'cold', question: id, right }, at(day)), state);
const ids = (state: StudyState, day: string) => unit1Waiting(state, day).map((item) => item.id);

describe('the Unit 1 questions', () => {
  it('names real questions', () => {
    expect(Object.values(unit1Days).flat().sort()).toEqual(unit1.map((problem) => problem.id).sort());
  });

  it('asks each small day’s three, keeps missed ones waiting, and stops before Paper 1', () => {
    expect(ids(emptyState, '2037-12-23')).toEqual([]);
    expect(ids(emptyState, '2037-12-24')).toEqual(unit1Days['2037-12-24']);
    expect(ids(emptyState, '2037-12-29')).toEqual(unit1Days['2037-12-24']);
    const done = answer(emptyState, unit1Days['2037-12-24'], '2037-12-24');
    expect(ids(done, '2037-12-29')).toEqual([]);
    expect(ids(done, '2037-12-31')).toEqual(unit1Days['2037-12-31']);
    expect(ids(emptyState, '2037-12-31')).toHaveLength(6);
    expect(ids(emptyState, '2038-01-03')).toEqual([]);
  });

  it('carries the lines already done, and comes back like any other check', () => {
    expect(unit1Waiting(emptyState, '2037-12-24')[1].start!.length).toBeGreaterThan(0);
    const done = answer(emptyState, unit1Days['2037-12-24'], '2037-12-24', false);
    expect(warmups(allSteps, done, at('2037-12-26')).some((item) => item.id.startsWith('u1-'))).toBe(true);
    expect(coldQuestion(allSteps, done, 'u1-point', '2037-12-26')!.question.parts).toHaveLength(2);
  });

  it('can be one of the weakest boxes', () => {
    const done = answer(emptyState, unit1Days['2037-12-24'], '2037-12-24', false);
    expect(weakSet(allSteps, done, at('2038-01-22'))!.names).toContain('Functions and transformations');
  });
});
