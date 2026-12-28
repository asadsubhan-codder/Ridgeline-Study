import { expect, test } from 'vitest';
import { emptyState, type StudyEvent, type StudyState } from '../domain/study';
import { newClimb, passedLessons } from './celebrate';
import { descents, summits, trailBetween, trailPart, trails } from './terrain';

const lessons = [
  { id: 'a', subject: 'math', essential: true, order: 1, title: 'Alpha' },
  { id: 'b', subject: 'math', essential: true, order: 2, title: 'Beta' },
  { id: 'c', subject: 'engineering', essential: true, order: 1, title: 'Circuits' },
] as const;
const pass = (lessonId: string, kind: StudyEvent['kind'], day: string): StudyEvent => ({ id: `${lessonId}:${kind}`, lessonId, kind, day });
const state = (...events: StudyEvent[]): StudyState => ({ ...emptyState, events });

test('walks only the new piece, and only once', () => {
  const now = state(pass('a', 'fresh', '2037-12-21'), pass('a', 'sheet', '2037-12-21'), pass('b', 'fresh', '2037-12-22'));
  const climb = newClimb(lessons, now, 1)!;
  expect(climb.before.progress[0]).toBeCloseTo(1 / 6);
  expect(climb.message).toBe('Beta: first pass. Review on Thursday, December 24.');
  expect(newClimb(lessons, now, 2)).toBeUndefined();
  expect(newClimb(lessons, now, 9)).toBeUndefined();
});

test('starts on the subject that advanced', () => {
  const climb = newClimb(lessons, state(pass('a', 'fresh', '2037-12-21'), pass('c', 'fresh', '2037-12-21')), 1)!;
  expect(climb.before.position).toBe(.75);
});

test('counts a lantern for each passed lesson', () => {
  expect(passedLessons(lessons, state(pass('a', 'fresh', '2037-12-21'), pass('a', 'return2', '2037-12-23'), pass('c', 'fresh', '2037-12-21')))).toEqual([1, 0, 0, 1]);
});

test('trails join up, and a new piece starts where the old one ended', () => {
  descents.forEach((down, i) => {
    expect(down[0]).toEqual(trails[i].at(-1));
    expect(down.at(-1)).toEqual(trails[i + 1][0]);
    expect(trails[i + 1][0][1]).toBeGreaterThan(250);
  });
  trails.forEach((trail, i) => {
    expect(summits[i][1]).toBeLessThan(trail.at(-1)![1]);
    const piece = trailBetween(i, .3, .6);
    expect(piece[0]).toEqual(trailPart(i, .3).at(-1));
    expect(piece.at(-1)).toEqual(trailPart(i, .6).at(-1));
  });
});
