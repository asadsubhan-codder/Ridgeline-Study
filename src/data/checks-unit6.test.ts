import { expect, it } from 'vitest';
import { answerNotes, questionName } from './check-kit';
import { lessonChecks } from './checks';
import { periodic } from './checks-unit6';

// Works each answer out again from the numbers in the prompt.
it('periodic function answers agree with a second calculation', () => {
  const [period, axis, amplitude, range, predict, context] = periodic.skills;
  const read = (skill: typeof period, n: number) => {
    const { prompt, parts } = skill.ask(n);
    return { prompt, numbers: (prompt.match(/-?\d+/g) ?? []).map(Number), values: parts.map(({ value }) => value) };
  };
  for (let n = 0; n < 12; n++) {
    const p = read(period, n), [from, to] = p.numbers;
    const cycle = p.prompt.includes('fourth') ? (to - from) / 3 : (to - from) * 2;
    expect(p.values).toEqual([cycle, p.prompt.includes('fourth') ? to + cycle : from + cycle]);
    const x = read(axis, n);
    expect((x.values[0] as number) - x.numbers[1]).toBe(x.numbers[0] - (x.values[0] as number));
    const a = read(amplitude, n);
    if (a.prompt.includes('axis')) expect(a.values).toEqual([a.numbers[0] - a.numbers[1], 2 * a.numbers[0] - a.numbers[1]]);
    else expect(a.values).toEqual([(a.numbers[1] - a.numbers[0]) / 2]);
    const r = read(range, n), [, size, middle] = r.numbers;
    expect(r.values).toEqual([middle - size, middle + size]);
    const f = read(predict, n), [length, x1, y1, x2, y2, far, before] = f.numbers;
    expect(Math.abs((far - x1) % length) + Math.abs((before - x2) % length)).toBe(0);
    expect((x2 - x1) % length).not.toBe(0);
    expect(f.values).toEqual([y1, y2]);
    const c = read(context, n), [low, t0, high, t1] = c.numbers;
    expect(c.values).toEqual([(t1 - t0) * 2, (high - low) / 2, t0 + 3 * (t1 - t0)]);
  }
});

it('clips match their lengths and stay short', () => {
  for (const { video } of periodic.skills) {
    expect(video.seconds).toBeLessThanOrEqual(360);
    if (video.end) expect(video.end - (video.start ?? 0)).toBe(video.seconds);
  }
});

it('names question parts and only notes questions that are used', () => {
  expect(['5', '15c', '13a to c'].map(questionName)).toEqual(['Question 5', 'Question 15, part c', 'Question 13, parts a to c']);
  const used = new Set(Object.values(lessonChecks).flatMap(({ skills }) => skills.flatMap(({ book, more }) => [...book, ...more].map(({ id }) => id))));
  expect(Object.keys(answerNotes).filter((id) => !used.has(id))).toEqual([]);
});
