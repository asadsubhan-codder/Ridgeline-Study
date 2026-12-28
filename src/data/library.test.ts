import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { lessonCatalog } from './content';
import { parseBackup } from './schema';
import { emptyState } from '../domain/study';

it('ships every Math topic with separate paper prompts without private PDFs', () => {
  const math = lessonCatalog([]).filter(({ subject }) => subject === 'math');
  expect(math).toHaveLength(21);
  expect(new Set(math.map(({ id }) => id)).size).toBe(21);
  for (const lesson of math) {
    const prompts = [lesson.first, lesson.practice, ...(['fresh', 'return2', 'return7'] as const).map((round) => lesson.fresh(round, 0, null))];
    expect(new Set(prompts.map(({ prompt }) => prompt)).size, lesson.id).toBe(prompts.length);
    expect(new Set(prompts.map(({ solution }) => solution)).size, lesson.id).toBe(prompts.length);
    expect(lesson.worksheet).toBeUndefined();
    expect(lesson.solutions).toBeUndefined();
  }
});

it('ships the 18 engineering lessons with distinct answers and optional older PDFs', () => {
  const classes = lessonCatalog([]).filter(({ subject }) => subject === 'engineering');
  expect(classes).toHaveLength(18);
  for (const lesson of classes) {
    const answers = [lesson.first, lesson.practice, ...(['fresh', 'return2', 'return7'] as const).map((round) => lesson.fresh(round, 0, null))].map(({ solution }) => solution);
    expect(new Set(answers).size, lesson.id).toBe(5);
    expect(lesson.unit, lesson.id).toBeTruthy();
    expect(lesson.worksheet).toBeUndefined();
    if (lesson.olderWorksheet) expect(existsSync(`public/${lesson.olderWorksheet}`)).toBe(true);
  }
});

it('round-trips legacy work and rejects malformed or duplicate data before restore', () => {
  const header = { app: 'ridgeline', version: 1, savedAt: '2038-01-10T12:00:00.000Z' };
  const event = { id: 'periodic-functions:fresh', kind: 'fresh', day: '2038-01-10', lessonId: 'periodic-functions' };
  const original = { ...header, data: { ...emptyState, events: [event] } };
  expect(parseBackup(JSON.stringify(original))).toEqual(original);
  expect(() => parseBackup(JSON.stringify({ ...original, version: 3 }))).toThrow();
  expect(() => parseBackup(JSON.stringify({ ...header, data: { ...emptyState, events: [event, event] } }))).toThrow();
  expect(() => parseBackup(JSON.stringify({ ...header, data: { ...emptyState, activity: { focus: { endsAt: -1 } } } }))).toThrow();
});
