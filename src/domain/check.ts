import type { PuzzleSet } from '../data/puzzles-sensors';
import { initialDraft, type StudyEvent, type StudyState } from './study';
import { localDate } from './time';

export const provesNeeded = 2;
export interface CheckAnswer { skill: string; right: boolean; sure: boolean }
export interface SkillWork { marks: Record<string, boolean>; streak: number; tries: number }
export interface CheckState { answers: CheckAnswer[]; work: Record<string, SkillWork>; /** How many times a finished lesson was practised again. */ round?: number }
export const emptyWork: SkillWork = { marks: {}, streak: 0, tries: 0 };

/** Practice on a finished lesson is kept apart, so it can't change the pass, the XP or the review dates. */
export const againKey = (id: string) => `${id}:again`;

export type CheckAction =
  | { kind: 'begin' }
  | { kind: 'answer'; right: boolean; sure: boolean }
  | { kind: 'mark'; skill: string; question: string; right: boolean; round?: number }
  | { kind: 'prove'; skill: string; right: boolean; round?: number; tries?: number };

/** Replay saved attempts to get the next idea and form. A miss goes to the back. */
export function ladderProgress(ladder: PuzzleSet['ladder'], marks: SkillWork['marks']) {
  const queue = ladder.map(({ id, first, again }) => ({ id, first, again, retry: false }));
  const attempts = Object.keys(marks).flatMap((key) => {
    const match = /^try-([1-9]\d*)-([a-zA-Z0-9:-]+)$/.exec(key);
    return match ? [{ key, number: Number(match[1]), id: match[2] }] : [];
  }).sort((a, b) => a.number - b.number);
  let count = 0;
  for (const attempt of attempts) {
    const current = queue[0];
    if (!current || attempt.number !== count + 1 || attempt.id !== current.id) continue;
    count++;
    queue.shift();
    if (!marks[attempt.key]) queue.push({ ...current, retry: !current.retry });
  }
  const current = queue[0];
  return {
    solved: ladder.length - queue.length,
    next: current && { key: `try-${count + 1}-${current.id}`, puzzle: current.retry ? current.again : current.first },
  };
}

/** Missed skills still to fix. Ones the learner was sure about come first: those are the gaps they can't see. */
export function skillsToFix(check: CheckState): string[] {
  return check.answers.filter(({ skill, right }) => !right && (check.work[skill]?.streak ?? 0) < provesNeeded)
    .sort((a, b) => Number(b.sure) - Number(a.sure)).map(({ skill }) => skill);
}

export function applyCheck(state: StudyState, id: string, skills: readonly string[], action: CheckAction, now: Date, puzzles?: PuzzleSet): StudyState {
  const day = localDate(now);
  const again = state.events.some((event) => event.id === `${id}:fresh`);
  const key = again ? againKey(id) : id;
  const old = state.checks?.[key] ?? (again && action.kind !== 'begin' ? { answers: [], work: {}, round: 1 } : undefined);
  const add = (events: StudyEvent[], ...kinds: ('newStarted' | 'sheet' | 'fresh')[]) => [
    ...events, ...kinds.filter((kind) => !events.some((event) => event.id === `${id}:${kind}`)).map((kind): StudyEvent => ({ id: `${id}:${kind}`, kind, day, lessonId: id })),
  ];
  const save = (check: CheckState): StudyState => {
    if (again) return { ...state, checks: { ...state.checks, [key]: check } };
    const finished = check.answers.length === skills.length && !skillsToFix(check).length;
    return { ...state, checks: { ...state.checks, [id]: check }, drafts: { ...state.drafts, [id]: initialDraft }, events: add(state.events, ...(finished ? ['newStarted', 'sheet', 'fresh'] as const : ['newStarted'] as const)) };
  };
  if (action.kind === 'begin') return again ? save({ answers: [], work: {}, round: (old?.round ?? 0) + 1 }) : old ? state : save({ answers: [], work: {} });
  if (!old) return state;
  if (action.kind === 'answer') {
    const skill = skills[old.answers.length];
    return skill ? save({ ...old, answers: [...old.answers, { skill, right: action.right, sure: action.sure }] }) : state;
  }
  if (!skills.includes(action.skill)) return state;
  const work = old.work[action.skill] ?? emptyWork;
  const done = !again && !skillsToFix(old).includes(action.skill);
  const nextPuzzle = puzzles && ladderProgress(puzzles.ladder, work.marks).next;
  if (!again && (old.answers.length < skills.length || (done && !(puzzles && action.kind === 'mark')))) return state;
  if (puzzles) {
    if (action.round !== undefined && action.round !== (old.round ?? 0)) return state;
    if (action.kind === 'mark' && action.question !== nextPuzzle?.key) return state;
    if (action.kind === 'prove' && (nextPuzzle || (action.tries !== undefined && action.tries !== work.tries))) return state;
  }
  const next = action.kind === 'mark' ? { ...work, marks: { ...work.marks, [action.question]: action.right } }
    : { ...work, tries: work.tries + 1, streak: action.right ? work.streak + 1 : 0 };
  const check = { ...old, work: { ...old.work, [action.skill]: next } };
  return done ? { ...state, checks: { ...state.checks, [id]: check } } : save(check);
}

/** Three skills per review: the ones missed in the first check come first, and the second review moves on to the next three. */
export function reviewSkills(skills: readonly string[], check: CheckState | undefined, round: 'return2' | 'return7'): string[] {
  const missed = new Set(check?.answers.filter(({ right }) => !right).map(({ skill }) => skill));
  const order = [...skills].sort((a, b) => Number(missed.has(b)) - Number(missed.has(a)));
  const from = round === 'return2' ? 0 : 3;
  return Array.from({ length: Math.min(3, order.length) }, (_, i) => order[(from + i) % order.length]);
}
