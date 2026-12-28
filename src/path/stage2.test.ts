import { describe, expect, it } from 'vitest';
import { stateSchema } from '../data/schema';
import { oldSave } from '../data/oldsave.fixture';
import { emptyState, type PaperRecord, type StudyState } from '../domain/study';
import { allSteps, codeTasks } from './all';
import { dropOrder } from './calendar';
import { check } from './CodeBox';
import { applyPath, asksThird, boxes, leftOut, minutesFor, nextAsking, stagesFor, warmups } from './engine';
import { boxNames, byBox, handIn, savePaper, worstMiss } from './marking';
import { papers } from './papers';
import { scenes } from './scenes';
import { e1 } from './steps/e1';

const at = (day: string) => new Date(`${day}T17:00:00`);
const finish = (state: StudyState, id: string, day: string) => applyPath(applyPath(state, { kind: 'begin', step: id, warm: [] }, at(day)), { kind: 'finish', step: id }, at(day));

describe('the promised check', () => {
  it('names a day that asks questions, never a day off', () => {
    expect(nextAsking('2037-12-23')).toBe('2037-12-24');
    expect(nextAsking('2037-12-24')).toBe('2037-12-26');
    expect(nextAsking('2038-01-03')).toBe('2038-01-05');
  });

  it('really asks the finished step on that day', () => {
    const state = finish(oldSave, 'e1', '2037-12-23');
    expect(warmups([e1], state, at('2037-12-24')).map(({ id }) => id).some((id) => id.startsWith('e1-later'))).toBe(true);
  });

  it('keeps warm-ups from old lessons to two answers, with no sine wave lessons', () => {
    const passed: StudyState = { ...emptyState, events: ['mcr-05-transformations', 'mcr-08-review-u2a', 'tej-01-electricity-ohms-law'].map((lessonId) => ({ id: `${lessonId}:fresh`, kind: 'fresh', day: '2037-12-20', lessonId })) };
    const list = warmups([], passed, at('2037-12-23'), undefined, 20);
    expect(list.length).toBeGreaterThan(0);
    for (const item of list) {
      expect(item.question.parts.length).toBeLessThanOrEqual(2);
      expect(item.id).not.toContain('mcr-05');
    }
  });
});

describe('steps that no longer fit', () => {
  it('are all named, never silently lost', () => {
    expect(leftOut(emptyState, at('2037-12-23'))).toEqual([]);
    expect(leftOut(emptyState, at('2038-01-12')).filter((id) => !dropOrder.includes(id)).length).toBeGreaterThan(0);
  });
});

describe('papers', () => {
  const paper = papers[0];
  const perfect: PaperRecord = { answers: Object.fromEntries(paper.questions.map((question) => [question.id, question.parts.map((part) => String(part.value))])), seconds: 900, startedOn: '2038-01-03' };

  it('gives full marks for every answer and nothing to fix', () => {
    for (const row of byBox(paper, perfect)) expect(row.got).toBe(row.of);
    expect(worstMiss(paper, perfect)).toBeUndefined();
  });

  it('keeps the old save, marks once and turns a missed box back to pencil', () => {
    const before = finish(oldSave, 'm1', '2037-12-26');
    const record = { ...perfect, answers: { ...perfect.answers, 'paper1-4': [] } };
    const state = handIn(savePaper(before, paper.id, record), paper, record, at('2038-01-03'));
    expect(stateSchema.parse(state)).toStrictEqual(state);
    expect(state.drafts).toBe(before.drafts);
    expect(state.events.filter((event) => event.id === 'paper:paper1')).toHaveLength(1);
    expect(handIn(state, paper, record, at('2038-01-04'))).toBe(state);
    expect(savePaper(state, paper.id, perfect)).toBe(state);
    expect(worstMiss(paper, record)!.id).toBe('paper1-4');
    expect(boxes([], state).m1).toBe('pencil');
  });
});

describe('the code tasks', () => {
  it('fail as given', () => {
    for (const [id, task] of Object.entries(codeTasks)) {
      const result = check(task.given, task.tests);
      expect('rows' in result && result.rows.every((row) => row.wrong < 0), id).toBe(false);
    }
  });
});

describe('what the steps ask for', () => {
  it('has a model for every scene and a name for every step', () => {
    for (const step of allSteps) {
      if (step.scene) expect(scenes[step.scene.type], `${step.id} ${step.scene.type}`).toBeDefined();
      expect(boxNames[step.id], step.id).toBeDefined();
    }
  });
});

describe('how many problems a step asks', () => {
  const begin = (state: StudyState, id: string, day: string) => applyPath(state, { kind: 'begin', step: id, warm: [] }, at(day));
  const three = (state: StudyState) => stagesFor(e1, state.path!.steps.e1, false).includes('p3');

  it('is three on a free day, and two on a school day', () => {
    expect(three(begin(emptyState, 'e1', '2037-12-29'))).toBe(true);
    expect(three(begin(emptyState, 'e1', '2038-01-05'))).toBe(false);
  });

  it('is two for a second step or one with code, with six minutes less', () => {
    expect(three(begin(finish(emptyState, 'm1', '2037-12-29'), 'e1', '2037-12-29'))).toBe(false);
    expect(asksThird(e1, '2037-12-29', false, true)).toBe(false);
    expect(minutesFor(e1, '2037-12-29', false, true)).toBe(e1.minutes - 6);
    expect(minutesFor(e1, '2037-12-29', false, false)).toBe(e1.minutes);
  });
});

describe('a paper after missed days', () => {
  const paper = papers[0];
  const open = paper.questions.filter((question) => question.box === 'm3');
  const answers = (ids: readonly string[]) => Object.fromEntries(paper.questions.filter((question) => ids.includes(question.id)).map((question) => [question.id, question.parts.map((part) => String(part.value))]));
  const allBut = paper.questions.filter((question) => question.box !== 'm3').map((question) => question.id);
  const state = ['m1', 'm2', 'm4', 'm5'].reduce((old, id) => finish(old, id, '2037-12-29'), emptyState);
  const sit = (ids: readonly string[]) => {
    const done = handIn(state, paper, { answers: answers(ids), seconds: 60, startedOn: '2038-01-03' }, at('2038-01-03'));
    return { done, record: done.path!.papers![paper.id] };
  };

  it('leaves out a question on a step not done, unless it was got right', () => {
    const missed = sit(allBut);
    expect(open.length).toBeGreaterThan(0);
    expect(missed.record.unseen).toEqual(open.map((question) => question.id));
    expect(byBox(paper, missed.record).map((row) => row.box)).not.toContain('m3');
    expect(worstMiss(paper, missed.record)).toBeUndefined();
    expect(missed.done.path!.cold['paper:m3']).toBeUndefined();
    const got = sit([...allBut, ...open.map((question) => question.id)]);
    const row = byBox(paper, got.record).find((item) => item.box === 'm3')!;
    expect(row.got).toBe(row.of);
    expect(stateSchema.parse(got.done)).toStrictEqual(got.done);
  });
});
