import 'fake-indexeddb/auto';
import { afterAll, beforeEach, expect, it } from 'vitest';
import { addPersonal, db, readStudy, updateStudy } from './db';
import { lessonStatus } from '../domain/study';

beforeEach(async () => { await db.store.clear(); });
afterAll(async () => { await db.delete(); });

it('keeps draft progress across database connections', async () => {
  const now = new Date(2038, 0, 3, 12);
  await updateStudy('periodic-functions', { kind: 'advance' }, now, 0);
  db.close();
  await db.open();
  const { revision, data } = await readStudy();
  expect(revision).toBe(1);
  expect(data.drafts['periodic-functions'].step).toBe('follow');
  expect(lessonStatus(data, 'periodic-functions').kind).toBe('learning');
});

it('serializes concurrent clicks so a step cannot be skipped', async () => {
  const now = new Date(2038, 0, 3, 12);
  await Promise.all([
    updateStudy('series-parallel', { kind: 'advance' }, now, 0),
    updateStudy('series-parallel', { kind: 'advance' }, now, 0),
  ]);
  const { revision, data } = await readStudy();
  expect(revision).toBe(1);
  expect(data.drafts['series-parallel'].step).toBe('follow');
});

it('stores personal topics alongside existing work and validates required text', async () => {
  await expect(addPersonal('cooking', ' ', 'Explain the method.')).rejects.toThrow();
  await addPersonal('english', '  My topic  ', '  My question  ');
  const { revision, data } = await readStudy();
  expect(revision).toBe(1);
  expect(data.personal).toEqual([{ id: expect.stringMatching(/^own-/), subject: 'english', title: 'My topic', prompt: 'My question' }]);
});
