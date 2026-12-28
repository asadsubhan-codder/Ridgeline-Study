import Dexie, { type EntityTable } from 'dexie';

// The learner's own textbook PDF. It stays in this browser and is never part of the app or its backups.
const files = new Dexie('ridgeline-general-files') as Dexie & { books: EntityTable<{ id: string; file: Blob }, 'id'> };
files.version(1).stores({ books: 'id' });
export const readBook = async (id: string) => (await files.books.get(id))?.file ?? null;
export async function saveBook(id: string, file: File) {
  if (await file.slice(0, 5).text() !== '%PDF-') throw new Error('not a pdf');
  await files.books.put({ id, file: new Blob([await file.arrayBuffer()], { type: 'application/pdf' }) });
}
export const removeBook = (id: string) => files.books.delete(id);
