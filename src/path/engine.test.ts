import { describe, expect, it } from 'vitest';
import 'fake-indexeddb/auto';
import { db, readStudy, updatePath } from '../data/db';
import { backupSchema, stateSchema } from '../data/schema';
import { oldSave } from '../data/oldsave.fixture';
import { emptyState, type StudyState } from '../domain/study';
import { addDays, localDate } from '../domain/time';
import { planDays } from './calendar';
import { applyPath, boxes, boxIds, builtParts, coldQuestion, lastDay, routeFor, stagesFor, today, warmups } from './engine';
import { e1 } from './steps/e1';
import type { PlanDay } from './types';

const at = (day: string) => new Date(`${day}T17:00:00`);
const allIds = planDays.flatMap((plan) => [plan.main, plan.second]).filter((id): id is string => !!id && /^[em]\d+$/.test(id));
const finish = (state: StudyState, id: string, day: string) => applyPath(applyPath(state, { kind: 'begin', step: id, warm: [] }, at(day)), { kind: 'finish', step: id }, at(day));
const placed = (route: readonly PlanDay[]) => route.flatMap((plan) => plan.kind === 'step' || plan.kind === 'catchup' ? [plan.main, plan.second].filter((id): id is string => !!id) : []);
const dayOf = (route: readonly PlanDay[], id: string) => route.find((plan) => plan.main === id || plan.second === id)?.day;

/** Lives through the calendar, doing what `does` says each day. */
function live(from: string, to: string, does: (plan: PlanDay) => readonly (string | undefined)[], start: StudyState = emptyState) {
  let state = start;
  const log: { day: string; plan: PlanDay; did: string[] }[] = [];
  for (let day = from; day <= to; day = addDays(day, 1)) {
    const plan = routeFor(state, at(day))[0];
    if (!plan) break;
    const did = plan.kind === 'step' || plan.kind === 'catchup' ? does(plan).filter((id): id is string => !!id) : [];
    for (const id of did) state = finish(state, id, day);
    log.push({ day, plan, did });
  }
  return { state, log };
}
const everything = (plan: PlanDay) => [plan.main, plan.second];
const doneDay = (state: StudyState, id: string) => state.path!.steps[id]?.doneOn;

function checkRoute(route: readonly PlanDay[], done: StudyState = emptyState) {
  const ids = placed(route);
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of ids) {
    const day = dayOf(route, id)!;
    expect(day <= '2038-01-22').toBe(true);
    if (day !== route[0].day) expect(done.path?.steps[id]?.doneOn).toBeUndefined();
  }
  for (const track of ['m', 'e']) {
    // Build night keeps its date, and the circuits that can wait go behind the coding that slipped.
    const order = ids.filter((id) => id.startsWith(track) && !['e9', 'e5', 'e8', 'e2', 'e7'].includes(id));
    expect(order).toEqual(allIds.filter((id) => order.includes(id)));
  }
  for (const plan of route) {
    // Two Math steps share a day only where the calendar already has room for two.
    if (plan.main && plan.second && plan.main[0] === plan.second[0]) expect(planDays.find(({ day }) => day === plan.day)!.second, plan.day).toBeDefined();
  }
}

describe('the route', () => {
  it('follows the calendar when nothing is missed', () => {
    const route = routeFor(emptyState, at('2037-12-23'));
    for (const plan of planDays) expect(route.find(({ day }) => day === plan.day)).toEqual(plan);
    checkRoute(route);
  });

  it('finishes every step before the paper that uses it on a normal run', () => {
    const { state } = live('2037-12-23', lastDay, everything);
    for (const id of allIds) expect(doneDay(state, id), id).toBeDefined();
    for (const id of ['m1', 'm2', 'm3', 'm4', 'm5']) expect(doneDay(state, id)! < '2038-01-03').toBe(true);
    for (const id of allIds.filter((item) => item !== 'm13' && item.startsWith('m'))) expect(doneDay(state, id)! < '2038-01-17').toBe(true);
    for (const id of allIds.filter((item) => item.startsWith('e') && !['e2', 'e7'].includes(item))) expect(doneDay(state, id)! < '2038-01-19').toBe(true);
    expect(state.events).toHaveLength(allIds.length);
  });

  it('slides three missed days forward without doubling', () => {
    const route = routeFor(emptyState, at('2037-12-26'));
    expect(route[0]).toMatchObject({ main: 'e1', second: 'm17' });
    checkRoute(route);
    for (const plan of route) if (plan.kind === 'catchup') expect(plan.second).toBeUndefined();
    expect(placed(route)).toEqual(expect.arrayContaining(['m1', 'm2', 'm3', 'm4', 'm5', 'm13', 'm20', 'e10', 'e3', 'e9']));
  });

  it('absorbs a missed week without losing any Math or build night', () => {
    const route = routeFor(emptyState, at('2037-12-30'));
    checkRoute(route);
    expect(placed(route)).toContain('e9');
    expect(allIds.filter((id) => id.startsWith('m') && !placed(route).includes(id))).toEqual([]);
  });

  it('loses at most the last sine wave step when ten days are missed', () => {
    const route = routeFor(emptyState, at('2038-01-02'));
    checkRoute(route);
    expect(allIds.filter((id) => id.startsWith('m') && !placed(route).includes(id)).filter((id) => id !== 'm20')).toEqual([]);
  });

  it('never puts two mains on a school day, even far behind', () => {
    for (let day = '2038-01-05'; day < '2038-01-23'; day = addDays(day, 1)) {
      const route = routeFor(emptyState, at(day));
      checkRoute(route);
      for (const plan of route) {
        const original = planDays.find((item) => item.day === plan.day)!;
        if (!original.second) expect(plan.second).toBeUndefined();
      }
    }
  });

  it('keeps offering a skipped extra step, and lets Math have the main slot', () => {
    const { state, log } = live('2037-12-23', '2037-12-30', (plan) => [plan.main]);
    expect(log.find(({ day }) => day === '2037-12-26')!.plan).toMatchObject({ main: 'm17', second: 'e13' });
    expect(log.find(({ day }) => day === '2037-12-27')!.plan).toMatchObject({ main: 'm1', second: 'e13' });
    expect(log.find(({ day }) => day === '2037-12-28')!.plan).toMatchObject({ main: 'm2', second: 'e13' });
    expect(doneDay(state, 'm2')).toBe('2037-12-28');
  });

  it('keeps every Math step and build night when all extra steps are skipped', () => {
    const { state } = live('2037-12-23', '2038-01-24', (plan) => [plan.main]);
    const done = allIds.filter((id) => doneDay(state, id));
    expect(done).toEqual(expect.arrayContaining([...allIds.filter((id) => id.startsWith('m')), 'e9']));
  });

  it('leaves Christmas alone', () => {
    expect(today([e1], emptyState, at('2037-12-25'))).toMatchObject({ kind: 'off' });
    expect(today([e1], emptyState, at('2037-12-24'))).toMatchObject({ kind: 'small', title: 'Three old questions' });
    expect(routeFor(emptyState, at('2037-12-25'))[0]).toEqual({ day: '2037-12-25', kind: 'off' });
  });

  it('opens on January 24 without inventing a debt', () => {
    const route = routeFor(emptyState, at('2038-01-24'));
    expect(placed(route)).toEqual([]);
    expect(today([e1], emptyState, at('2038-01-24'))).toMatchObject({ kind: 'small', title: 'Fix three misses, then stop' });
    expect(today([e1], emptyState, at('2038-01-29'))).toMatchObject({ kind: 'after' });
  });

  it('copes with a day whose step is not written', () => {
    expect(today([], emptyState, at('2037-12-26'))).toMatchObject({ kind: 'step', phase: 'start', id: 'e1', step: undefined });
  });

  it('never moves finished work', () => {
    const state = finish(finish(emptyState, 'e1', '2037-12-23'), 'm1', '2037-12-26');
    for (let day = '2037-12-27'; day < '2038-01-24'; day = addDays(day, 1)) {
      expect(placed(routeFor(state, at(day)))).not.toContain('e1');
      expect(placed(routeFor(state, at(day)))).not.toContain('m1');
    }
    expect(state.path!.steps.m1.doneOn).toBe('2037-12-26');
  });

  it('offers the second step only after the main one, and calls the day done after it', () => {
    let state = finish(emptyState, 'e1', '2037-12-23');
    expect(today([e1], state, at('2037-12-23'))).toMatchObject({ kind: 'step', phase: 'done' });
    state = finish(state, 'm1', '2037-12-26');
    expect(today([], state, at('2037-12-26'))).toMatchObject({ phase: 'second', id: 'e13' });
    state = finish(state, 'e13', '2037-12-26');
    expect(today([], state, at('2037-12-26'))).toMatchObject({ phase: 'done' });
    expect(routeFor(state, at('2037-12-26'))[0]).toMatchObject({ main: 'm1', second: 'e13' });
  });
});

describe('the session', () => {
  const night = at('2037-12-23');
  const begun = applyPath(emptyState, { kind: 'begin', step: 'e1', warm: [] }, night);

  it('saves marks once, finishes once and adds exactly one event', () => {
    let state = applyPath(begun, { kind: 'mark', step: 'e1', key: 'e1-flip', right: false }, night, 40);
    expect(applyPath(state, { kind: 'mark', step: 'e1', key: 'e1-flip', right: true }, night)).toBe(state);
    state = applyPath(state, { kind: 'finish', step: 'e1' }, night);
    expect(applyPath(state, { kind: 'finish', step: 'e1' }, night)).toBe(state);
    expect(state.events).toEqual([{ id: 'step:e1', kind: 'sheet', day: '2037-12-23' }]);
    expect(state.path!.steps.e1).toMatchObject({ seconds: 40, doneOn: '2037-12-23', marks: { 'e1-flip': false } });
    expect(stateSchema.parse(state)).toStrictEqual(state);
  });

  it('never goes back a stage, and stopping still counts for the day', () => {
    let state = applyPath(begun, { kind: 'stage', step: 'e1', stage: 'clip' }, night);
    expect(applyPath(state, { kind: 'stage', step: 'e1', stage: 'guess' }, night)).toBe(state);
    state = applyPath(state, { kind: 'stop', step: 'e1' }, night);
    expect(today([e1], state, night)).toMatchObject({ phase: 'done', stopped: true });
    expect(today([e1], state, at('2037-12-26'))).toMatchObject({ phase: 'resume', id: 'e1' });
    expect(state.path!.steps.e1.stage).toBe(3);
  });

  it('asks two problems on a school day and three otherwise', () => {
    expect(stagesFor(e1, begun.path!.steps.e1)).toEqual(['guess', 'touch', 'clip', 'p1', 'p2', 'p3', 'say', 'done']);
    expect(stagesFor(e1, { ...begun.path!.steps.e1, startedOn: '2038-01-05' })).not.toContain('p3');
  });
});

describe('cold questions', () => {
  const done = finish(oldSave, 'e1', '2037-12-23');

  it('uses finished old lessons before any step is finished, the same way every time', () => {
    const list = warmups([e1], oldSave, at('2037-12-23'));
    expect(list).toHaveLength(3);
    expect(list.every(({ id }) => id.startsWith('old:mcr-04-review-u1:'))).toBe(true);
    expect(warmups([e1], oldSave, at('2037-12-23'))).toEqual(list);
    expect(coldQuestion([e1], oldSave, list[0].id, '2037-12-23')!.question.prompt).toBe(list[0].question.prompt);
    expect(warmups([e1], emptyState, at('2037-12-23'))).toEqual([]);
  });

  it('does not show one again the same day', () => {
    const first = warmups([e1], done, at('2037-12-26'), undefined, 1)[0];
    const state = applyPath(done, { kind: 'cold', question: first.id, right: true }, at('2037-12-26'));
    expect(warmups([e1], state, at('2037-12-26')).map(({ id }) => id)).not.toContain(first.id);
  });

  it('turns a box solid on a later day and back to pencil after a paper miss', () => {
    const step = { ...e1, id: 'm1', subject: 'math' as const, fills: ['m1'] };
    let state = finish(emptyState, 'm1', '2037-12-26');
    expect(boxIds).toHaveLength(20);
    expect(boxes([step], emptyState).m1).toBe('empty');
    state = applyPath(state, { kind: 'cold', question: 'e1-later-1', right: true }, at('2037-12-26'));
    expect(boxes([step], state).m1).toBe('pencil');
    state = applyPath(state, { kind: 'cold', question: 'e1-later-1', right: true }, at('2037-12-28'));
    expect(boxes([step], state).m1).toBe('solid');
    state = applyPath(state, { kind: 'cold', question: 'paper:m1', right: false }, at('2038-01-03'));
    expect(boxes([step], state).m1).toBe('pencil');
  });

  it('builds the eye once e1 is done', () => {
    expect(builtParts(emptyState, at('2037-12-23'))).toEqual([]);
    expect(builtParts(done, at('2037-12-23'))).toEqual(['eye']);
  });
});

describe('saving', () => {
  it('adds the path to an old save without touching anything else', async () => {
    await db.store.put({ id: 'study', revision: 3, data: structuredClone(oldSave) });
    await updatePath((state) => applyPath(state, { kind: 'begin', step: 'e1', warm: ['old:mcr-04-review-u1:inverse'] }, at('2037-12-23')));
    await updatePath((state) => applyPath(state, { kind: 'warm', step: 'e1', question: 'old:mcr-04-review-u1:inverse', right: true }, at('2037-12-23')));
    await updatePath((state) => applyPath(state, { kind: 'finish', step: 'e1' }, at('2037-12-23')));
    const { data, revision } = await readStudy();
    const { path, events, ...rest } = data;
    const { events: oldEvents, ...oldRest } = oldSave;
    expect(revision).toBe(6);
    expect(rest).toStrictEqual(oldRest);
    expect(events).toStrictEqual([...oldEvents, { id: 'step:e1', kind: 'sheet', day: localDate(at('2037-12-23')) }]);
    expect(path!.cold['old:mcr-04-review-u1:inverse']).toEqual([{ day: '2037-12-23', right: true }]);
    expect(backupSchema.parse({ app: 'ridgeline', version: 1, savedAt: '2037-12-23T22:00:00.000Z', data }).data).toStrictEqual(data);
    await db.delete();
  });
});
