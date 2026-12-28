/** Saving and marking a paper. Pure: "now" comes in. */
import { isRight } from '../data/checks';
import type { PaperRecord, StudyState } from '../domain/study';
import { localDate } from '../domain/time';
import { emptyPath } from './engine';
import type { Paper, PaperQuestion } from './papers';

export const boxNames: Record<string, string> = {
  u1: 'Functions and transformations', m1: 'Completing the square', m2: 'Solving quadratics', m3: 'Radicals', m4: 'Inverses', m5: 'The discriminant',
  m6: 'Exponent rules', m7: 'Exponential graphs', m8: 'Solving with one base', m9: 'Growth and decay', m10: 'Rational expressions', m11: 'Exact trig values',
  m12: 'Trig equations', m13: 'Identities', m14: 'Sine and cosine laws', m15: 'How many triangles', m16: 'Adding rationals, holes',
  m17: 'Inputs and outputs', m18: 'Reading a wave', m19: 'Moving a wave', m20: 'Wave equations',
  e1: 'Light to voltage', e2: 'The transistor switch', e3: 'Readings and thresholds', e4: 'Counting changes', e5: 'Binary', e6: 'Logic gates', e7: 'K-maps', e8: 'Seven segments', e9: 'Build night', e10: 'Words on a screen', e11: 'Chance and functions', e12: 'A small whole game', e13: 'Circuit basics', e14: 'Buttons and colours',
  'x-net': 'Networks', 'x-circuit': 'Series and parallel', 'x-cap': 'Capacitors and the 555', 'x-code': 'Hex and colour codes', 'x-pins': 'Pins, buttons and brightness', 'x-design': 'Design and ethics',
};

export function savePaper(state: StudyState, id: string, record: PaperRecord): StudyState {
  const path = state.path ?? emptyPath;
  // A handed-in paper is finished for good.
  if (path.papers?.[id]?.doneOn) return state;
  return { ...state, path: { ...path, papers: { ...path.papers, [id]: record } } };
}

/** Marks in halves, shared equally between the parts of a question. */
export function marksFor(question: PaperQuestion, given: readonly string[] = []): number {
  const right = question.anyOrder ? (isRight(question, given) ? question.parts.length : 0)
    : question.parts.filter((part, i) => isRight({ ...question, parts: [part] }, [given[i] ?? ''])).length;
  return Math.round(question.marks * right / question.parts.length * 2) / 2;
}

/** The step that teaches this question hasn't been finished. */
export const notLearned = (state: StudyState, question: PaperQuestion) => /^[em]\d+$/.test(question.box) && !state.path?.steps[question.box]?.doneOn;

/** Questions that count: all of them, except ones on unfinished steps that weren't got right anyway. */
export const counted = (paper: Paper, record: PaperRecord) => paper.questions.filter((question) => !record.unseen?.includes(question.id) || marksFor(question, record.answers[question.id]) === question.marks);

export function byBox(paper: Paper, record: PaperRecord): { box: string; got: number; of: number }[] {
  const boxes = new Map<string, { box: string; got: number; of: number }>();
  for (const question of counted(paper, record)) {
    const row = boxes.get(question.box) ?? { box: question.box, got: 0, of: 0 };
    boxes.set(question.box, { box: question.box, got: row.got + marksFor(question, record.answers[question.id]), of: row.of + question.marks });
  }
  return [...boxes.values()];
}

/** The missed question worth the most. */
export function worstMiss(paper: Paper, record: PaperRecord): PaperQuestion | undefined {
  const lost = (question: PaperQuestion) => question.marks - marksFor(question, record.answers[question.id]);
  return counted(paper, record).filter((question) => lost(question) > 0).sort((a, b) => lost(b) - lost(a))[0];
}

export function handIn(state: StudyState, paper: Paper, record: PaperRecord, now: Date): StudyState {
  const path = state.path ?? emptyPath;
  if (path.papers?.[paper.id]?.doneOn) return state;
  const day = localDate(now);
  // On the short sitting, the questions passed over don't count against you.
  const unseen = paper.questions.filter((question) => notLearned(state, question) || (record.short && !record.answers[question.id]?.some((value) => value.trim()))).map((question) => question.id);
  record = { ...record, ...(unseen.length ? { unseen } : {}) };
  const cold = { ...path.cold };
  for (const { box, got, of } of byBox(paper, record)) cold[`paper:${box}`] = [...(cold[`paper:${box}`] ?? []), { day, right: got === of }];
  const id = `paper:${paper.id}`;
  return {
    ...state,
    path: { ...path, cold, papers: { ...path.papers, [paper.id]: { ...record, doneOn: day } } },
    events: state.events.some((event) => event.id === id) ? state.events : [...state.events, { id, kind: 'sheet', day }],
  };
}
