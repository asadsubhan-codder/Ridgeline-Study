import katex from 'katex';
import { expect, it } from 'vitest';
import { isRight, lessonChecks, readNumber, type CheckQuestion } from '../data/checks';
import { stateSchema } from '../data/schema';
import { againKey, applyCheck, ladderProgress, reviewSkills, skillsToFix, type CheckAction } from './check';
import { emptyState, lessonStatus, type StudyState } from './study';

const id = 'mcr-04-review-u1';
const skills = lessonChecks[id].skills.map((skill) => skill.id);
const now = new Date(2037, 11, 21, 18);
const run = (state: StudyState, ...actions: CheckAction[]) => actions.reduce((next, action) => applyCheck(next, id, skills, action, now), state);
const typed = (question: CheckQuestion) => question.parts.map(({ value }) => String(value));

it('reads the ways a student types a number', () => {
  expect(['-3', '−3', ' 1/2 ', '.5', 'x = 4', '-3/4', '+2'].map(readNumber)).toEqual([-3, -3, .5, .5, 4, -.75, 2]);
  expect(['62°', '25%', '$5', '10,125', '-16°', '1,234,567'].map(readNumber)).toEqual([62, 25, 5, 10125, -16, 1234567]);
  expect(['1,2', '4, 5', '12,34', '5%%'].map(readNumber)).toEqual(Array(4).fill(undefined));
  expect(['', 'abc', '1/0', '3x', '1/2/3', '--2'].map(readNumber)).toEqual(Array(6).fill(undefined));
});

function rendersMath(text: string) {
  expect(text).not.toMatch(/[\f\t\v\u0008]|undefined|NaN|\+-|--/);
  text.split(/\$([^$]+)\$/).filter((_, i) => i % 2).forEach((piece) => expect(() => katex.renderToString(piece, { throwOnError: true }), piece).not.toThrow());
}

it.each(Object.entries(lessonChecks))('%s: every question displays, accepts its own answer and rejects a wrong one', (_, check) => {
  const seen = new Set<string>();
  for (const skill of check.skills) {
    const prompts = Array.from({ length: 12 }, (_, n) => {
      const question = skill.ask(n);
      expect(isRight(question, typed(question)), `${skill.id} ${n}`).toBe(true);
      question.parts.forEach((_, i) => expect(isRight(question, typed(question).map((value, at) => at === i ? '999' : value))).toBe(false));
      for (const text of [question.prompt, question.solution, skill.remember, skill.note ?? '', ...question.parts.map(({ label }) => label)]) {
        if (seen.has(text)) continue;
        seen.add(text);
        rendersMath(text);
      }
      return question.prompt;
    });
    expect(new Set(prompts).size, skill.id).toBe(12);
    const ids = [...skill.book, ...skill.more].map((question) => question.id);
    expect(new Set(ids).size).toBe(ids.length);
  }
});

const sensorId = 'tej-05-pot-ldr-transistor';
const sensorSkills = lessonChecks[sensorId].skills;
const ladder = sensorSkills[0].puzzles!.ladder;

it('all sensor puzzles display, have distinct prompts and accept only the expected parts', () => {
  const prompts = new Set<string>();
  expect(sensorSkills).toHaveLength(5);
  for (const { puzzles } of sensorSkills) {
    expect(puzzles!.ladder).toHaveLength(6);
    expect(puzzles!.prove).toHaveLength(4);
    const ids = puzzles!.ladder.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id) => expect(`try-1-${id}`).toMatch(/^[a-zA-Z0-9:-]{1,200}$/));
    for (const puzzle of [...puzzles!.ladder.flatMap(({ first, again }) => [first, again]), ...puzzles!.prove]) {
      expect(prompts.has(puzzle.prompt), puzzle.prompt).toBe(false);
      prompts.add(puzzle.prompt);
      expect(isRight(puzzle, typed(puzzle)), puzzle.prompt).toBe(true);
      const figureLabels = puzzle.figure ? Object.values(puzzle.figure) : [];
      for (const value of [puzzle.prompt, puzzle.solution, puzzle.kind, ...figureLabels]) {
        if (value !== undefined) rendersMath(value);
      }
      puzzle.parts.forEach((part, i) => {
        rendersMath(part.label);
        const wrong = typed(puzzle);
        if ('options' in part) {
          expect(part.options).toContain(part.value);
          part.options.forEach(rendersMath);
          wrong[i] = part.options.find((option) => option !== part.value)!;
          expect(wrong[i]).toBeDefined();
        } else if (typeof part.value === 'number') {
          expect(Number(part.value.toFixed(2))).toBe(part.value);
          wrong[i] = String(part.value + 1);
        } else {
          wrong[i] = `${part.value}wrong`;
        }
        expect(isRight(puzzle, wrong), puzzle.prompt).toBe(false);
      });
    }
  }
});

it('replays ladder attempts in numeric order and sends misses to the back in alternating forms', () => {
  const key = (n: number, i: number) => `try-${n}-${ladder[i].id}`;
  const marks: Record<string, boolean> = { 'drill-1': true, 'drill-2': false };
  const progress = () => ladderProgress(ladder, Object.fromEntries(Object.entries(marks).reverse()));
  const expectNext = (n: number, i: number, form: 'first' | 'again', solved: number) => {
    expect(progress()).toEqual({ solved, next: { key: key(n, i), puzzle: ladder[i][form] } });
  };
  for (let i = 0; i < 6; i++) {
    expectNext(i + 1, i, 'first', 0);
    marks[key(i + 1, i)] = false;
  }
  for (let i = 0; i < 6; i++) {
    expectNext(i + 7, i, 'again', Math.max(0, i - 1));
    marks[key(i + 7, i)] = i > 0;
  }
  expectNext(13, 0, 'first', 5);
  marks[key(13, 0)] = false;
  expectNext(14, 0, 'again', 5);
  marks[key(14, 0)] = true;
  expect(progress()).toEqual({ solved: 6, next: undefined });
});

it('done-topic ladder practice keeps both kinds of passes and leaves events and drafts untouched', () => {
  const ids = sensorSkills.map(({ id }) => id);
  const act = (state: StudyState, action: CheckAction) => applyCheck(state, sensorId, ids, action, now,
    'skill' in action ? sensorSkills.find(({ id }) => id === action.skill)?.puzzles : undefined);
  let state = act(emptyState, { kind: 'begin' });
  ids.forEach((_, i) => { state = act(state, { kind: 'answer', right: i === 0 || i > 2, sure: true }); });
  const mark = (topic: number, i: number, right: boolean): CheckAction => ({
    kind: 'mark', skill: ids[topic], question: `try-${i + 1}-${sensorSkills[topic].puzzles!.ladder[i].id}`, right, round: 0,
  });
  for (let i = 0; i < 6; i++) state = act(state, mark(1, i, true));
  state = act(state, { kind: 'prove', skill: ids[1], right: true });
  state = act(state, { kind: 'prove', skill: ids[1], right: true });
  const before = state;
  state = act(state, mark(0, 0, false));
  expect(state.checks![sensorId].work[ids[0]].marks).toEqual({ [`try-1-${ladder[0].id}`]: false });
  expect(act(state, mark(0, 0, true))).toBe(state);
  for (let i = 1; i < 6; i++) state = act(state, mark(0, i, true));
  const retry: CheckAction = { kind: 'mark', skill: ids[0], question: `try-7-${ladder[0].id}`, right: true };
  state = act(state, retry);
  expect(act(state, { kind: 'prove', skill: ids[0], right: false })).toBe(state);
  expect(act(state, { kind: 'prove', skill: ids[1], right: false })).toBe(state);
  expect(skillsToFix(state.checks![sensorId])).toEqual([ids[2]]);
  expect(state.events).toBe(before.events);
  expect(state.drafts).toBe(before.drafts);
  expect(stateSchema.parse(state)).toEqual(state);
});

// Each answer is worked out again from the numbers in the prompt, not from the generator.
it('answers agree with a second calculation', () => {
  const numbers = (text: string) => (text.replace(/\\frac12/g, '').match(/-?\d+/g) ?? []).map(Number);
  const [evaluate, solve, , domain, mapping, equation, inverse] = lessonChecks[id].skills;
  for (let n = 0; n < 12; n++) {
    const e = evaluate.ask(n); const [a, , b, c, x] = numbers(e.prompt);
    expect(e.parts.map(({ value }) => value)).toEqual([a * x ** 2 + b * x + c, a * .25 + b * .5 + c]);
    const s = solve.ask(n);
    const rule = /x\^2\+(\d*)x([+-]\d+)?\$.*=(\d+)\$/.exec(s.prompt)!;
    for (const { value } of s.parts) expect((value as number) ** 2 + Number(rule[1] || 1) * (value as number) + Number(rule[2] ?? 0)).toBe(Number(rule[3]));
    const d = domain.ask(n); const [xSign, xEdge, ySign, yEdge] = d.parts.map(({ value }) => value) as [string, number, string, number];
    const left = /\\sqrt\{(\d+)-x\}/.exec(d.prompt), right = /\\sqrt\{x\+(\d+)\}/.exec(d.prompt);
    expect([xSign, xEdge]).toEqual(left ? ['≤', Number(left[1])] : ['≥', -Number(right![1])]);
    expect([ySign, yEdge]).toEqual([/=-\d/.test(d.prompt) ? '≤' : '≥', Number(/\}([+-]\d+)\$/.exec(d.prompt)![1])]);
    const p = mapping.ask(n); const [px, py, ma, mk, md, mc] = numbers(p.prompt);
    const [newX, newY] = p.parts.map(({ value }) => value as number);
    expect([mk * (newX + md), newY]).toEqual([px, ma * py + mc]);
    const t = equation.ask(n); const [ta, th, td, tc] = numbers(t.prompt);
    expect(t.parts.map(({ value }) => value)).toEqual([-ta, 1 / th, -td, -tc]);
    const i = inverse.ask(n); const [im, ib] = numbers(i.prompt); const target = Number(/f\^\{-1\}\((-?\d+)\)/.exec(i.prompt)![1]);
    const [slope, intercept, value] = i.parts.map((part) => part.value as number);
    expect(im * value + ib).toBe(target);
    expect(slope * target + intercept).toBeCloseTo(value);
  }
});

it('answers can come in any order, but not twice', () => {
  const question = lessonChecks[id].skills[1].ask(0);
  expect(isRight(question, typed(question).reverse())).toBe(true);
  expect(isRight(question, [typed(question)[0], typed(question)[0]])).toBe(false);
});

it('plans only what was missed, confident mistakes first, and passes after two proofs each', () => {
  const answers = skills.map((_, i): CheckAction => ({ kind: 'answer', right: i > 1, sure: i !== 0 }));
  let state = run(emptyState, { kind: 'begin' }, ...answers);
  expect(skillsToFix(state.checks![id])).toEqual(['solve', 'evaluate']);
  expect(lessonStatus(state, id).kind).toBe('learning');
  state = run(state, { kind: 'prove', skill: 'solve', right: true }, { kind: 'prove', skill: 'solve', right: false }, { kind: 'prove', skill: 'solve', right: true });
  expect(skillsToFix(state.checks![id])).toHaveLength(2);
  state = run(state, { kind: 'prove', skill: 'solve', right: true }, { kind: 'mark', skill: 'evaluate', question: 'p23-4', right: false }, { kind: 'prove', skill: 'evaluate', right: true });
  expect(lessonStatus(state, id).kind).toBe('learning');
  state = run(state, { kind: 'prove', skill: 'evaluate', right: true });
  expect(lessonStatus(state, id)).toMatchObject({ kind: 'return', due: '2037-12-23' });
  expect(stateSchema.parse(state)).toEqual(state);
});

it('a perfect check passes the lesson straight away', () => {
  const state = run(emptyState, { kind: 'begin' }, ...skills.map((): CheckAction => ({ kind: 'answer', right: true, sure: true })));
  expect(lessonStatus(state, id).kind).toBe('return');
});

it('a finished lesson can be done again without changing the pass', () => {
  const all = (right: boolean) => skills.map((): CheckAction => ({ kind: 'answer', right, sure: true }));
  const done = run(emptyState, { kind: 'begin' }, ...all(true));
  const again = run(done, { kind: 'begin' }, ...all(false), { kind: 'prove', skill: 'solve', right: true }, { kind: 'prove', skill: 'solve', right: true });
  expect(again.events).toBe(done.events);
  expect(again.checks![id]).toBe(done.checks![id]);
  expect(lessonStatus(again, id)).toEqual(lessonStatus(done, id));
  expect(skillsToFix(again.checks![againKey(id)])).toHaveLength(skills.length - 1);
  expect(run(again, { kind: 'begin' }).checks![againKey(id)]).toEqual({ answers: [], work: {}, round: 2 });
  expect(run(done, { kind: 'mark', skill: 'solve', question: 'p23-11', right: true }).checks![againKey(id)].work.solve.marks).toEqual({ 'p23-11': true });
  expect(stateSchema.parse(again)).toEqual(again);
});

it('reviews ask about the missed skills first, then the others', () => {
  const answers = ['a', 'b', 'c', 'd', 'e', 'f'].map((skill) => ({ skill, right: skill !== 'e', sure: true }));
  const ids = answers.map(({ skill }) => skill);
  expect(reviewSkills(ids, { answers, work: {} }, 'return2')).toEqual(['e', 'a', 'b']);
  expect(reviewSkills(ids, { answers, work: {} }, 'return7')).toEqual(['c', 'd', 'f']);
  expect(reviewSkills(['a', 'b'], undefined, 'return7')).toHaveLength(2);
});
