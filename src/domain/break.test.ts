import { expect, it } from 'vitest';
import { breakDay, breakProgress, missingWork } from './break';
import { emptyState } from './study';
import { lessonCatalog } from '../data/content';
it('starts with zero credit and no imported history', () => {
  const now = new Date(2037, 11, 23, 12);
  expect(breakDay(now)).toBe(1);
  expect(missingWork(emptyState, now)).toEqual([]);
  expect(breakProgress(lessonCatalog([]), emptyState, now)?.passed).toBe(0);
});
