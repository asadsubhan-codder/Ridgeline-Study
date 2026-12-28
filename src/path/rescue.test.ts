/** Whatever days are missed, Math is only lost when there really are not enough days left. */
import { describe, expect, it } from 'vitest';
import { emptyState, type StudyState } from '../domain/study';
import { addDays } from '../domain/time';
import { dropOrder, planDays } from './calendar';
import { routeFor } from './engine';

const at = (day: string) => new Date(`${day}T17:00:00`);
const first = planDays[0].day, deadline = '2038-01-22';
const required = [...new Set(planDays.flatMap((plan) => [plan.main, plan.second]))]
  .filter((id): id is string => !!id && /^m\d+$/.test(id) && !dropOrder.includes(id));
/** Days on which a Math step can be the main one. Build night is spoken for. */
const slotsFrom = (day: string) => planDays.filter((plan) => plan.day >= day && plan.day <= deadline && (plan.kind === 'step' || plan.kind === 'catchup') && plan.main !== 'e9').length;

const span = (from: string, length: number) => new Set(Array.from({ length }, (_, i) => addDays(from, i)));

/** Lives through every day, doing what Home offers except on the missed ones. */
function live(missed: ReadonlySet<string>, seconds: boolean) {
  let state: StudyState = emptyState;
  const done: string[] = [];
  let short = 0;
  for (let day = first; day <= deadline; day = addDays(day, 1)) {
    if (missed.has(day)) continue;
    // What could not be saved by anyone, seen on each day the learner shows up.
    short = Math.max(short, required.filter((id) => !done.includes(id)).length - slotsFrom(day));
    for (let turn = 0; turn < (seconds ? 2 : 1); turn++) {
      const route = routeFor(state, at(day));
      const ids = route.flatMap((plan) => [plan.main, plan.second]).filter((id): id is string => !!id && /^[em]\d+$/.test(id));
      expect(new Set([...ids, ...done.filter((id) => !ids.includes(id))]).size, `${day}: nothing twice`).toBe(ids.length + done.filter((id) => !ids.includes(id)).length);
      const today = route.find((plan) => plan.day === day);
      if (!today || (today.kind !== 'step' && today.kind !== 'catchup')) break;
      const id = [today.main, today.second].find((item) => item && !state.path?.steps[item]?.doneOn);
      if (!id) break;
      done.push(id);
      const path = state.path ?? { steps: {}, cold: {} };
      state = { ...state, path: { ...path, steps: { ...path.steps, [id]: { stage: 9, marks: {}, startedOn: day, doneOn: day } } } };
    }
  }
  expect(new Set(done).size, 'no step done twice').toBe(done.length);
  return { done, lost: required.filter((id) => !done.includes(id)), short: Math.max(0, short) };
}

const starts = (from: string, to: string) => {
  const list = [from];
  while (list[list.length - 1] < to) list.push(addDays(list[list.length - 1], 1));
  return list;
};

describe('Math after missed days', () => {
  for (const seconds of [true, false]) {
    const who = seconds ? 'does both steps' : 'does main steps only';

    it(`${who}, never missing a day`, () => {
      expect(live(new Set(), seconds).lost).toEqual([]);
    });

    it(`${who}, four days missed in a row, from any day`, () => {
      for (const from of starts('2037-12-26', '2038-01-12')) {
        const { lost, short } = live(span(from, 4), seconds);
        expect(lost.length, `missed from ${from}: lost ${lost.join(', ')}`).toBeLessThanOrEqual(short);
      }
    });

    it(`${who}, a whole week missed`, () => {
      for (const from of starts('2037-12-26', '2038-01-10')) {
        const { lost, short } = live(span(from, 7), seconds);
        expect(lost.length, `missed from ${from}: lost ${lost.join(', ')}`).toBeLessThanOrEqual(short);
      }
    });
  }

  it('keeps build night on Jan 13 and m15 after Dec 27 to 30', () => {
    const { done } = live(span('2037-12-27', 4), true);
    expect(done).toContain('m15');
    expect(routeFor(emptyState, at('2038-01-08')).find((plan) => plan.day === '2038-01-13')!.main).toBe('e9');
  });
});
