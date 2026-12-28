import { describe, expect, it } from 'vitest';
import { emptyState, type PaperRecord, type StudyState } from '../domain/study';
import { allSteps } from './all';
import { applyPath, missedPapers, offeredPaper } from './engine';
import { handIn } from './marking';
import { papers } from './papers';
import { answeredToday, fixSet } from './weak';

const at = (day: string) => new Date(`${day}T17:00:00`);
const byId = (id: string) => papers.find((paper) => paper.id === id)!;
const finished = Object.fromEntries(allSteps.map((step) => [step.id, { stage: 9, marks: {}, startedOn: '2038-01-02', doneOn: '2038-01-02' }]));
const ready: StudyState = { ...emptyState, path: { steps: finished, cold: {} } };
/** Hands a paper in with all answers right except on the first `wrong` questions. */
function sit(state: StudyState, id: string, wrong: number, day: string, extra: Partial<PaperRecord> = {}) {
  const paper = byId(id);
  const answers = Object.fromEntries(paper.questions.slice(wrong).map((question) => [question.id, question.parts.map((part) => String(part.value))]));
  return handIn(state, paper, { answers, seconds: 60, startedOn: day, ...extra }, at(day));
}

describe('a paper missed on its day', () => {
  it('is offered one at a time, and the later Math paper comes first', () => {
    expect(offeredPaper(ready, '2038-01-03')).toBeUndefined();
    expect(offeredPaper(ready, '2038-01-08')).toBe('paper1');
    expect(offeredPaper(sit(ready, 'paper1', 0, '2038-01-08'), '2038-01-08')).toBeUndefined();
    expect(offeredPaper(ready, '2038-01-22')).toBe('paper2');
    expect(offeredPaper(sit(sit(ready, 'paper1', 0, '2038-01-03'), 'paper2', 0, '2038-01-17'), '2038-01-22')).toBe('epaper');
    expect(missedPapers(ready, '2038-01-24').map((paper) => paper.id)).toEqual(['paper1', 'paper2', 'epaper', 'paper3']);
  });

  it('counts only what was answered on the short Paper 3', () => {
    const state = sit(ready, 'paper3', byId('paper3').questions.length - 5, '2038-01-24', { short: true });
    expect(state.path!.papers!.paper3.unseen).toHaveLength(byId('paper3').questions.length - 5);
  });
});

describe('fixing three misses', () => {
  const from = (state: StudyState) => fixSet(allSteps, state, at('2038-01-24')).map((item) => item.id);

  it('takes them from Paper 3', () => {
    expect(from(sit(ready, 'paper3', 4, '2038-01-23'))).toEqual(byId('paper3').questions.slice(0, 3).map((question) => question.id));
  });

  it('fills from Paper 2, then warm-ups', () => {
    const list = from(sit(sit(ready, 'paper2', 1, '2038-01-17'), 'paper3', 1, '2038-01-23'));
    expect(list.slice(0, 2)).toEqual([byId('paper3').questions[0].id, byId('paper2').questions[0].id]);
    expect(list).toHaveLength(3);
    expect(list[2]).not.toMatch(/^paper/);
  });

  it('is all warm-ups with no paper done, and stays the same once answered', () => {
    let state = ready;
    const before = from(state);
    expect(before).toHaveLength(3);
    expect(before.some((id) => id.startsWith('paper'))).toBe(false);
    for (const id of before) state = applyPath(state, { kind: 'cold', question: id, right: true }, at('2038-01-24'));
    expect(from(state)).toEqual(before);
    expect(answeredToday(fixSet(allSteps, state, at('2038-01-24')), state, at('2038-01-24'))).toBe(3);
  });
});
