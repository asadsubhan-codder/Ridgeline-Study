
export const subjects = [
  { id: 'math', name: 'Math', tint: '#7CC4FF' },
  { id: 'english', name: 'Writing', tint: '#C9B2FF' },
  { id: 'cooking', name: 'Other topics', tint: '#F6C177' },
  { id: 'engineering', name: 'Computer engineering', tint: '#7FE0C3' },
] as const;

export type SubjectId = (typeof subjects)[number]['id'];
export const subjectById = Object.fromEntries(subjects.map((subject) => [subject.id, subject])) as Record<SubjectId, (typeof subjects)[number]>;

export function nextExam(_now: Date): (typeof subjects)[number] & { day: string } | undefined { return undefined; }
