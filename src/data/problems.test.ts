import katex from 'katex';
import { expect, it } from 'vitest';
import { lessonCatalog } from './content';
import { fullAdder, ledResistor, mapped, shift } from './engineering-more';

const rounds = ['fresh', 'return2', 'return7'] as const;
it('every problem and answer displays, with no broken maths', () => {
  for (const lesson of lessonCatalog([])) {
    const problems = [lesson.first, lesson.practice, ...rounds.flatMap((round) => [0, 1, 2, 3].map((attempt) => lesson.fresh(round, attempt, null)))];
    for (const text of [...problems.flatMap(({ prompt, solution }) => [prompt, solution]), ...lesson.ideas ?? []]) {
      expect(text, lesson.id).not.toMatch(/[\f\t\v\u0008]|undefined|NaN|Infinity/);
      const pieces = text.split(/\$([^$]+)\$/);
      expect(text.split('$').length % 2, `${lesson.id}: ${text}`).toBe(1);
      pieces.filter((_, i) => i % 2).forEach((piece) => expect(() => katex.renderToString(piece, { throwOnError: true }), `${lesson.id}: ${piece}`).not.toThrow());
    }
    const seen = [lesson.first, lesson.practice, ...rounds.map((round) => lesson.fresh(round, 0, null))].map(({ prompt }) => prompt);
    expect(new Set(seen).size, lesson.id).toBe(5);
  }
});

it('second question types give known answers', () => {
  expect(shift('XYZ', 3)).toBe('ABC');
  expect(shift('ROUTER', 4)).toBe('VSYXIV');
  expect([0, 1, 3, 7].map((n) => [fullAdder(n).carry, fullAdder(n).sum])).toEqual([[0, 0], [0, 1], [1, 0], [1, 1]]);
  expect(ledResistor(6)).toEqual({ exact: 400, chosen: 470 });
  expect([mapped(0), mapped(512), mapped(1023)]).toEqual([0, 127, 255]);
});
