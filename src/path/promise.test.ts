/** "One quick check on Sunday" has to come true. Plays the whole calendar with the real steps. */
import { expect, it } from 'vitest';
import { emptyState, type StudyState } from '../domain/study';
import { addDays } from '../domain/time';
import { allSteps, codeTasks } from './all';
import { applyPath, hasTask, nextAsking, routeFor, stagesFor, warmups } from './engine';

const at = (day: string) => new Date(`${day}T17:00:00`);

function play() {
  let state: StudyState = emptyState;
  const asked: { day: string; id: string }[] = [];
  for (let day = '2037-12-23'; day <= '2038-01-22'; day = addDays(day, 1)) {
    const plan = routeFor(state, at(day)).find((item) => item.day === day)!;
    if (plan.kind === 'small' || (plan.kind === 'catchup' && !plan.main)) {
      for (const { id } of warmups(allSteps, state, at(day))) {
        asked.push({ day, id });
        state = applyPath(state, { kind: 'cold', question: id, right: true }, at(day));
      }
    }
    if (plan.kind !== 'step' && plan.kind !== 'catchup') continue;
    for (const step of [plan.main, plan.second].flatMap((id) => allSteps.find((item) => item.id === id) ?? [])) {
      const warm = warmups(allSteps, state, at(day), step.subject).map(({ id }) => id);
      expect(warm.length).toBeLessThanOrEqual(3);
      state = applyPath(state, { kind: 'begin', step: step.id, warm }, at(day));
      for (const question of warm) {
        asked.push({ day, id: question });
        state = applyPath(state, { kind: 'warm', step: step.id, question, right: true }, at(day));
      }
      const stages = stagesFor(step, state.path!.steps[step.id], hasTask(step, !!codeTasks[step.id])) as readonly string[];
      step.problems.forEach(({ first }, i) => {
        if (stages.includes(`p${i + 1}`)) state = applyPath(state, { kind: 'mark', step: step.id, key: first.id, right: true }, at(day));
      });
      state = applyPath(state, { kind: 'finish', step: step.id }, at(day));
    }
  }
  return { state, asked };
}

it('brings nearly every Math step back on the day it promised', () => {
  const { state, asked } = play();
  const math = allSteps.filter((step) => step.subject === 'math' && state.path!.steps[step.id]?.doneOn);
  expect(math).toHaveLength(20);
  const own = (id: string, step: string) => id.startsWith(`${step}-`);
  // The last step's promise falls on a paper weekend, so only count days that ask.
  const kept = math.filter((step) => asked.some(({ day, id }) => own(id, step.id) && day === nextAsking(state.path!.steps[step.id].doneOn!)));
  const back = math.filter((step) => asked.some(({ id }) => own(id, step.id)));
  expect(kept.length).toBeGreaterThanOrEqual(17);
  expect(back.length).toBeGreaterThanOrEqual(19);
});

it('asks about Unit 1 again at least three times before Paper 1, and never before it is taught', () => {
  const { asked } = play();
  const unit1 = asked.filter(({ day, id }) => /^(m17|u1)-/.test(id) && day < '2038-01-03');
  expect(unit1.length).toBeGreaterThanOrEqual(3);
  expect(unit1.every(({ day }) => day > '2037-12-24')).toBe(true);
});
