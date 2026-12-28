import type { Step } from './types';

// Reads whatever step files are there, so a day whose step isn't written yet is simply missing.
const modules = import.meta.glob(['./steps/*.ts', '!./steps/*.test.ts'], { eager: true }) as Record<string, Record<string, unknown>>;

const isStep = (value: unknown): value is Step => !!value && typeof value === 'object' && 'id' in value && 'problems' in value && 'say' in value;

export const allSteps: readonly Step[] = [...new Map(
  Object.values(modules).flatMap((module) => Object.values(module).flatMap((value) => Array.isArray(value) ? value : [value]))
    .filter(isStep).map((step) => [step.id, step]),
).values()];

/** One test of the learner's code: what the sensors read on each pass, and the score there should be after each. */
export interface CodeTest { name: string; readings: readonly number[]; readingsB?: readonly number[]; expect: readonly number[] | Readonly<Record<string, readonly number[]>>; say: string }
export interface CodeTask { task: string; given: string; blankHint: string; tests: readonly CodeTest[] }

/** `e3Code` beside step e3, and so on. */
export const codeTasks: Readonly<Record<string, CodeTask>> = Object.fromEntries(
  Object.values(modules).flatMap((module) => Object.entries(module).flatMap(([name, value]) => {
    const step = /^(e\d+)Code$/.exec(name)?.[1];
    return step ? [[step, value as CodeTask]] : [];
  })),
);
