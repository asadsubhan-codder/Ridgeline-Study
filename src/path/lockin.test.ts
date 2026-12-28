/** The plan agreed on Dec 24: Unit 1 taught, sine waves in, the game before the gates, and wider papers. */
import { describe, expect, it } from 'vitest';
import { emptyState, type StudyState } from '../domain/study';
import { addDays } from '../domain/time';
import { allSteps, codeTasks } from './all';
import { dropOrder, planDays } from './calendar';
import { chains } from './chains';
import { applyPath, boxes, boxIds, builtParts, hasTask, partIds, routeFor, stagesFor } from './engine';
import { teacherAsks } from './asks';
import { boxNames } from './marking';
import { papers } from './papers';
import { onPaper } from './review';
import { check } from './CodeBox';
import { weakDay } from './weak';

const at = (day: string) => new Date(`${day}T17:00:00`);
const plan = (day: string) => planDays.find((item) => item.day === day)!;
const step = (id: string) => allSteps.find((item) => item.id === id)!;
const done = (ids: readonly string[], day = '2038-01-02'): StudyState => ({ ...emptyState, path: { cold: {}, steps: Object.fromEntries(ids.map((id) => [id, { stage: 9, marks: {}, startedOn: day, doneOn: day }])) } });

describe('Math in the plan', () => {
  it('teaches Unit 1 first', () => {
    expect(['2037-12-26', '2037-12-27', '2037-12-28', '2037-12-29', '2037-12-30'].map((day) => plan(day).main)).toEqual(['m17', 'm1', 'm2', 'm3', 'm4']);
  });
  it('teaches the sine waves in the first week back, while the class does them', () => {
    expect(['2038-01-05', '2038-01-06', '2038-01-10'].map((day) => plan(day).main)).toEqual(['m18', 'm19', 'm20']);
  });
  it('teaches each Math step after the ones it uses', () => {
    const at = (id: string) => planDays.findIndex(({ main, second }) => main === id || second === id) + (planDays.some(({ second }) => second === id) ? 0.5 : 0);
    for (const [early, late] of [['m18', 'm19'], ['m19', 'm20'], ['m11', 'm12'], ['m12', 'm20'], ['m6', 'm7'], ['m6', 'm8'], ['m7', 'm9'], ['m8', 'm9'], ['m10', 'm16'], ['m16', 'm13'], ['m11', 'm14'], ['m14', 'm15']]) expect(at(early) < at(late), `${early} before ${late}`).toBe(true);
  });
  it('only asks on a paper about steps that came before it', () => {
    for (const paper of papers.filter(({ id }) => id !== 'epaper')) {
      const day = planDays.find(({ main }) => main === paper.id)!.day;
      for (const { box } of paper.questions) {
        const id = box === 'u1' ? 'm17' : box;
        expect(planDays.find(({ main, second }) => main === id || second === id)!.day < day, `${paper.id} asks ${id}`).toBe(true);
      }
    }
  });
  it('never drops a Math step, identities included', () => {
    expect(dropOrder.filter((id) => id.startsWith('m'))).toEqual([]);
  });
  it('keeps the two weakest boxes, a day later', () => {
    expect(weakDay).toBe('2038-01-22');
    expect(plan(weakDay)).toMatchObject({ kind: 'catchup', title: 'Your two weakest boxes' });
  });
  it('has twenty boxes on the exam sheet', () => {
    expect(boxIds).toHaveLength(20);
  });
  it('turns the Unit 1 box back to pencil after a Unit 1 miss on a paper', () => {
    let state = done(['m17'], '2037-12-29');
    state = applyPath(state, { kind: 'cold', question: step('m17').later[0].id, right: true }, at('2038-01-02'));
    expect(boxes(allSteps, state).m17).toBe('solid');
    state = applyPath(state, { kind: 'cold', question: 'paper:u1', right: false }, at('2038-01-03'));
    expect(boxes(allSteps, state).m17).toBe('pencil');
  });
  it('sends every Math step on Units 1 to 5 to three review questions on paper', () => {
    for (const id of boxIds) {
      if (['m18', 'm19', 'm20'].includes(id)) expect(onPaper[id], id).toBeUndefined();
      else expect(onPaper[id], id).toMatch(/question/);
    }
  });
  it('has a 3D problem on the trig day', () => {
    const asked = [...step('m14').problems, ...step('m15').problems.slice(0, 2)].map(({ first }) => first.id);
    expect(asked).toContain('m15-space');
  });
});

describe('engineering in the plan', () => {
  it('checks the basics, then codes, then the gates and the digits, with the rest after build night', () => {
    expect(planDays.flatMap((item) => [item.main, item.second]).filter((id) => id?.startsWith('e') && id !== 'epaper'))
      .toEqual(['e1', 'e13', 'e3', 'e4', 'e10', 'e11', 'e14', 'e6', 'e5', 'e8', 'e12', 'e9', 'e2', 'e7']);
  });
  it('gives every coding night something to build, and shows it in the code stage', () => {
    for (const id of ['e10', 'e11', 'e14', 'e12', 'e9']) {
      expect(step(id).bench!.jobs.length, id).toBeGreaterThan(2);
      expect(hasTask(step(id), !!codeTasks[id]), id).toBe(true);
      expect(stagesFor(step(id), { stage: 0, marks: {}, startedOn: '2037-12-26' }, hasTask(step(id), !!codeTasks[id])), id).toContain('code');
    }
    expect(hasTask(step('m1'), false)).toBe(false);
  });
  it('checks the 428 game by what it does', () => {
    const right = `int winner = 0;
void setup() {
}
void loop() {
  int a = analogRead(A0);
  int b = analogRead(A1);
  bool okA = a <= 428;
  bool okB = b <= 428;
  winner = 0;
  if (okA && (!okB || a > b)) winner = 1;
  if (okB && (!okA || b > a)) winner = 2;
}`;
    const passes = (code: string) => { const result = check(code, codeTasks.e12.tests); return 'rows' in result && result.rows.every((row) => row.wrong < 0); };
    expect(passes(right)).toBe(true);
    expect(passes(right.replace('winner = 0;\n  if', 'if')), 'an old winner left behind').toBe(false);
    expect(passes(right.replaceAll('<=', '<')), 'exactly 428 is allowed').toBe(false);
    expect(passes(right.replace('(!okB || a > b)', 'a > b')), 'the other player over').toBe(false);
  });
  it('builds every part by the end of build night without the steps that come after it', () => {
    const early = ['e1', 'e13', 'e3', 'e4', 'e10', 'e11', 'e14', 'e6', 'e5', 'e8', 'e12'];
    expect(builtParts(done(early), at('2038-01-13'))).toEqual(partIds.filter((part) => part !== 'switch'));
    expect(builtParts(done([...early, 'e9']), at('2038-01-14'))).toEqual([...partIds]);
    expect(builtParts(done(['e1', 'e2']), at('2038-01-02'))).toContain('switch');
  });
  it('keeps the small game, all the Math and build night after any one missed day', () => {
    for (const missed of planDays.filter((item) => item.kind === 'step' && item.day > '2037-12-25' && item.day < '2038-01-07').map((item) => item.day)) {
      let state = done(['e1'], '2037-12-23');
      for (const { day } of planDays.filter((item) => item.day >= '2037-12-26' && item.day <= '2038-01-22' && item.day !== missed)) {
        const now = routeFor(state, at(day))[0];
        if (now.kind !== 'step' && now.kind !== 'catchup') continue;
        for (const id of [now.main, now.second]) if (id) state = { ...state, path: { ...state.path!, steps: { ...state.path!.steps, [id]: { stage: 9, marks: {}, startedOn: day, doneOn: day } } } };
      }
      const got = state.path!.steps;
      expect(boxIds.filter((id) => !got[id]), `missed ${missed}`).toEqual([]);
      expect(got.e12?.doneOn, `missed ${missed}`).toBeDefined();
      expect(got.e12.doneOn! < '2038-01-13', `missed ${missed}: game on ${got.e12.doneOn}`).toBe(true);
      expect(got.e9.doneOn).toBe('2038-01-13');
    }
  });
  it('keeps every coding step before build night after any two missed days in the break', () => {
    for (const first of ['2037-12-26', '2037-12-27', '2037-12-28', '2037-12-29', '2037-12-30']) {
      const missed = [first, addDays(first, 1)];
      let state = done(['e1'], '2037-12-23');
      for (const { day } of planDays.filter((item) => item.day >= '2037-12-26' && item.day <= '2038-01-22' && !missed.includes(item.day))) {
        const now = routeFor(state, at(day))[0];
        if (now.kind !== 'step' && now.kind !== 'catchup') continue;
        for (const id of [now.main, now.second]) if (id) state = { ...state, path: { ...state.path!, steps: { ...state.path!.steps, [id]: { stage: 9, marks: {}, startedOn: day, doneOn: day } } } };
      }
      const got = state.path!.steps;
      expect(boxIds.filter((id) => !got[id]), `missed from ${first}`).toEqual([]);
      for (const id of ['e3', 'e4', 'e10', 'e11', 'e14', 'e6', 'e12']) expect((got[id]?.doneOn ?? 'never') < '2038-01-13', `missed from ${first}: ${id} ${got[id]?.doneOn}`).toBe(true);
    }
  });
  it('does not schedule personal exams', () => { expect(planDays.some(p => p.kind === 'exam')).toBe(false); });
});

describe('the papers', () => {
  const asked = (id: string) => papers.find((paper) => paper.id === id)!.questions;
  it('asks about sine waves on Paper 3, one question for each step', () => {
    expect(asked('paper3').map(({ box }) => box)).toEqual(expect.arrayContaining(['m18', 'm19', 'm20']));
    expect(asked('paper3').length).toBeLessThanOrEqual(20);
  });
  it('covers every unit on the engineering paper', () => {
    expect(asked('epaper').map(({ box }) => box)).toEqual(expect.arrayContaining(['e10', 'e11', 'e12', 'x-net', 'x-circuit', 'x-cap', 'x-code', 'x-pins', 'x-design']));
  });
  it('has a name for every box and a chain for every step', () => {
    for (const { box } of papers.flatMap((paper) => paper.questions)) expect(boxNames[box], box).toBeDefined();
    for (const { id } of allSteps) { expect(boxNames[id], id).toBeDefined(); expect(chains[id], id).toBeDefined(); }
  });
  it('never repeats a question id', () => {
    const ids = [...papers.flatMap((paper) => paper.questions), ...allSteps.flatMap((item) => [...item.later, ...item.problems.flatMap(({ first, again }) => [first, again])])].map(({ id }) => id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });
});

it('offers open questions without assuming a specific class assignment', () => {
  expect(teacherAsks).toHaveLength(3);
  expect(teacherAsks.flat().join(' ')).not.toMatch(/Arduino|due date|January|cooking/i);
});
