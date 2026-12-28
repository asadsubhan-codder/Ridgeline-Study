import Dexie, { type EntityTable } from 'dexie';
import { applyActivity, type ActivityAction } from '../domain/activity';
import { applyCheck, type CheckAction } from '../domain/check';
import { applyAction, emptyState, type StudyAction, type StudyState } from '../domain/study';
import type { PuzzleSet } from './puzzles-sensors';
import { stateSchema } from './schema';

interface Record { id: 'study'; revision: number; data: StudyState }
export const db = new Dexie('ridgeline-general-v1') as Dexie & { store: EntityTable<Record, 'id'> };
db.version(1).stores({ store: 'id' });

export async function readStudy(): Promise<Record> {
  const saved = await db.store.get('study');
  return saved ? { ...saved, data: stateSchema.parse(saved.data) } : { id: 'study', revision: 0, data: emptyState };
}

export async function updateStudy(lessonId: string, action: StudyAction, now: Date, revision: number) {
  return db.transaction('rw', db.store, async () => {
    const current = await readStudy();
    if (current.revision !== revision) return;
    const data = applyAction(current.data, lessonId, action, now);
    if (data === current.data) return;
    await db.store.put({ id: 'study', data, revision: revision + 1 });
    return data;
  });
}

export async function updateCheck(lessonId: string, skills: readonly string[], action: CheckAction, now: Date, puzzles?: PuzzleSet) {
  return db.transaction('rw', db.store, async () => {
    const current = await readStudy();
    const data = applyCheck(current.data, lessonId, skills, action, now, puzzles);
    if (data === current.data) return false;
    await db.store.put({ id: 'study', data: stateSchema.parse(data), revision: current.revision + 1 });
    return true;
  });
}

/** Every change the path makes goes through here, one pure function at a time. */
export async function updatePath(change: (state: StudyState) => StudyState) {
  return db.transaction('rw', db.store, async () => {
    const current = await readStudy();
    const data = change(current.data);
    if (data !== current.data) await db.store.put({ id: 'study', data: stateSchema.parse(data), revision: current.revision + 1 });
  });
}

export async function addPersonal(subject: 'english' | 'cooking', title: string, prompt: string) {
  const lesson = { id: `own-${crypto.randomUUID()}`, subject, title: title.trim(), prompt: prompt.trim() };
  await db.transaction('rw', db.store, async () => {
    const current = await readStudy();
    const data = stateSchema.parse({ ...current.data, personal: [...current.data.personal, lesson] });
    await db.store.put({ id: 'study', data, revision: current.revision + 1 });
  });
}

export async function updateActivity(action: ActivityAction, now: Date) {
  return db.transaction('rw', db.store, async () => {
    const current = await readStudy();
    const data = applyActivity(current.data, action, now);
    if (data !== current.data) await db.store.put({ id: 'study', data: stateSchema.parse(data), revision: current.revision + 1 });
  });
}

export async function replaceStudy(state: StudyState) {
  const data = stateSchema.parse(state);
  await db.transaction('rw', db.store, async () => {
    const current = await readStudy();
    await db.store.put({ id: 'study', data, revision: current.revision + 1 });
  });
}
