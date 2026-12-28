import { emptyState, type StudyState } from '../domain/study';
// Minimal synthetic example for compatibility tests.
export const oldSave: StudyState = { ...emptyState, events: [
  { id: 'mcr-04-review-u1:fresh', lessonId: 'mcr-04-review-u1', kind: 'fresh', day: '2037-12-22' }
] };
