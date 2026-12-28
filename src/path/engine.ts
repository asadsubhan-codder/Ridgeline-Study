import { planDate } from '../domain/start';
/** The route, the daily screen and the saved session, all as pure functions. No clock and no randomness: "now" comes in. */
import { lessonChecks, type CheckQuestion } from '../data/checks';
import type { PathState, StepRecord, StudyState } from '../domain/study';
import { addDays, localDate } from '../domain/time';
import { dropOrder, planDays } from './calendar';
import { unit1, unit1Days } from './unit1';
import type { Figure } from '../data/puzzles-sensors';
import type { PlanDay, Problem, Step } from './types';

export const emptyPath: PathState = { steps: {}, cold: {} };
const pathOf = (state: StudyState) => state.path ?? emptyPath;

type Track = 'math' | 'engineering';
export const trackOf = (id: string): Track => id.startsWith('m') ? 'math' : 'engineering';
const stepPattern = /^[em]\d+$/;

/** Every step in the order the calendar teaches it. */
const order = planDays.flatMap((plan) => [plan.main, plan.second]
  .flatMap((id, slot) => id && stepPattern.test(id) ? [{ id, day: plan.day, main: slot === 0 }] : []));

const breakEnds = planDate(11);
const buildNight = 'e9';
const buildNightDay = planDays.find((plan) => plan.main === buildNight)!.day;
const examsStart = planDate(33);
export const lastDay = planDays[planDays.length - 1].day;

const weekday = (day: string) => new Date(`${day}T00:00:00Z`).getUTCDay();
export const isSchoolDay = (day: string) => day > breakEnds && day < examsStart && weekday(day) > 0 && weekday(day) < 6;

/**
 * The last day a step can land: the day before the last full paper. Engineering fits before its own practice paper on a normal
 * run; when it is behind it may use the free days after it, because later sessions allow extra practice.
 */
const deadline = planDate(30);

const doneOn = (state: StudyState, id: string) => pathOf(state).steps[id]?.doneOn;
const doneDays = (state: StudyState) => new Set(Object.values(pathOf(state).steps).flatMap((record) => record.doneOn ? [record.doneOn] : []));

/** Circuits the game doesn't need. When things slip, the coding steps go ahead of them. */
const canWait = new Set(['e5', 'e8', 'e2', 'e7']);

/** An engineering step the calendar only had as a second one. */
const extraOf = (item: (typeof order)[number]) => !item.main && trackOf(item.id) === 'engineering';

/** A second step left undone on two break days when the learner did show up moves into the main slot. */
function promoted(state: StudyState, item: (typeof order)[number], today: string): boolean {
  if (item.main) return true;
  const active = doneDays(state);
  return planDays.filter((plan) => plan.day >= item.day && plan.day < today && plan.day <= breakEnds && active.has(plan.day)).length >= 2;
}

function place(state: StudyState, today: string, skip: ReadonlySet<string>, mathFirst = false, mathTwice = false): { days: PlanDay[]; left: string[] } {
  const queues: Record<Track, typeof order> = { math: [], engineering: [] };
  for (const item of order) if (!doneOn(state, item.id) && !skip.has(item.id)) queues[trackOf(item.id)].push(item);
  const doneToday = order.filter(({ id }) => doneOn(state, id) === today)
    .sort((a, b) => Number(b.main) - Number(a.main));

  const days = planDays.filter((plan) => plan.day >= today).map((plan): PlanDay => {
    if (plan.kind !== 'step' && plan.kind !== 'catchup') return plan;
    const done = plan.day === today ? doneToday.map(({ id }) => id) : [];
    // From build night on, the extra parts that were due before it give way to it.
    if (plan.day >= buildNightDay && queues.engineering.some(({ id }) => id === buildNight)) queues.engineering = queues.engineering.filter(({ id, day }) => !dropOrder.includes(id) || day > buildNightDay);
    // Build night keeps its date, whatever else has slipped: unfinished parts run on spares.
    const nightAt = plan.main === buildNight ? queues.engineering.findIndex(({ id }) => id === buildNight) : -1;
    const ready = (track: Track) => {
      const head = queues[track].find((item) => item.day <= plan.day && !canWait.has(item.id)) ?? queues[track][0];
      return head && head.day <= plan.day && plan.day <= deadline ? head : undefined;
    };
    const take = (item: (typeof order)[number] | undefined) => item && queues[trackOf(item.id)].splice(queues[trackOf(item.id)].indexOf(item), 1)[0].id;

    let main = done[0];
    if (!main) {
      const heads = [ready('math'), ready('engineering')].filter((item) => !!item);
      // A catch-up day takes anything that is behind. Other days only take a main, or a second that keeps being skipped.
      const eligible = heads.filter((item) => plan.kind === 'catchup' || promoted(state, item, today))
        // A skipped extra never pushes out the Math step whose day it is.
        .sort((a, b) => Number(extraOf(a)) - Number(extraOf(b)) || a.day.localeCompare(b.day) || order.indexOf(a) - order.indexOf(b));
      // When Math is running out of days it takes the main slot, early or second steps included.
      const rescue = mathFirst && plan.day <= deadline ? queues.math[0] : undefined;
      main = nightAt >= 0 ? queues.engineering.splice(nightAt, 1)[0].id : take(rescue ?? eligible[0] ?? (plan.main ? heads[0] : undefined))!;
    }
    let second = done[1];
    if (!second && plan.second && main) {
      const other: Track = trackOf(main) === 'math' ? 'engineering' : 'math';
      const paired = trackOf(plan.main!) === trackOf(plan.second);
      // Only when Math doesn't fit one a day does it take the extra slot as well.
      const extra = mathTwice && other === 'engineering' && plan.day <= deadline ? queues.math[0] : undefined;
      second = take(extra ?? ready(other) ?? (paired ? ready(trackOf(main)) : undefined))!;
    }
    return { day: plan.day, kind: plan.kind, ...(plan.title ? { title: plan.title } : {}), ...(plan.note ? { note: plan.note } : {}), ...(main ? { main } : {}), ...(second ? { second } : {}) };
  });
  return { days, left: [...queues.math, ...queues.engineering].map(({ id }) => id) };
}

/** The days a Math step can take as its main one. */
const mathDays = planDays.filter((plan) => (plan.kind === 'step' || plan.kind === 'catchup') && plan.day <= deadline && plan.main !== buildNight);

/** Days with two Math steps. */
const pairs = mathDays.filter((plan) => plan.second && trackOf(plan.main!) === 'math' && trackOf(plan.second) === 'math');

/** Showed up on two or more days that had an extra step, and left it. */
function skipsExtras(state: StudyState, today: string): boolean {
  const steps = Object.values(pathOf(state).steps);
  return planDays.filter((plan) => plan.second && plan.day < today && steps.filter((record) => record.doneOn === plan.day).length === 1).length >= 2;
}

/**
 * With no spare day left, the Math still to do takes every main slot until it is done. The days with a second Math
 * step count twice, unless extra steps are being skipped.
 */
function mathAtRisk(state: StudyState, today: string): boolean {
  const needed = order.filter(({ id }) => trackOf(id) === 'math' && !dropOrder.includes(id) && !doneOn(state, id)).length;
  const used = order.some(({ id }) => doneOn(state, id) === today);
  const days = mathDays.filter((plan) => plan.day >= today && !(used && plan.day === today)).length;
  const twice = skipsExtras(state, today) ? 0 : pairs.filter((plan) => plan.day >= today).length;
  return needed > 0 && days + twice - needed <= 0;
}

/** Today and every day ahead. Steps that slipped move into the next days with room. */
export function routeFor(state: StudyState, now: Date): PlanDay[] {
  const today = localDate(now);
  const skip = new Set<string>();
  let result = place(state, today, skip);
  const drop = (mathFirst: boolean, mathTwice: boolean) => {
    for (const id of dropOrder) {
      // Only drop for a track that is actually over.
      if (!result.left.some((left) => trackOf(left) === trackOf(id) && !skip.has(left))) return;
      if (doneOn(state, id) || skip.has(id)) continue;
      skip.add(id);
      result = place(state, today, skip, mathFirst, mathTwice);
    }
  };
  drop(false, false);
  // Math is worth more of the mark, so if some of it might not fit, it takes the main slots first.
  if (mathAtRisk(state, today) || result.left.some((id) => trackOf(id) === 'math')) {
    result = place(state, today, skip, true);
    const twice = result.left.some((id) => trackOf(id) === 'math');
    if (twice) result = place(state, today, skip, true, true);
    // Math took some of the room, so the least important circuits may have to go now.
    drop(true, twice);
  }
  return result.days;
}

/** Steps the route has no room for. Nothing is deleted: they stay open in the Library. */
export function leftOut(state: StudyState, now: Date): string[] {
  const ahead = new Set(routeFor(state, now).flatMap((plan) => [plan.main, plan.second]));
  return order.filter(({ id }) => !doneOn(state, id) && !ahead.has(id)).map(({ id }) => id);
}

/** The next day after `day` on which the plan asks questions, so a promised check really happens. */
export const nextAsking = (day: string) => planDays.find((plan) => plan.day > day && (plan.kind === 'step' || plan.kind === 'small' || plan.kind === 'catchup'))?.day;

export interface Tomorrow { day: string; text: string }
export type Today =
  | { kind: 'step'; phase: 'start' | 'resume' | 'second' | 'done'; day: string; id: string; step?: Step; doneStep?: Step; stopped: boolean; tomorrow?: Tomorrow }
  | { kind: 'small'; day: string; title: string; note?: string; done: boolean; tomorrow?: Tomorrow }
  | { kind: 'off'; day: string; tomorrow?: Tomorrow }
  | { kind: 'free'; day: string; tomorrow?: Tomorrow }
  | { kind: 'paper'; day: string; id: string; phase: 'start' | 'resume' | 'done'; tomorrow?: Tomorrow }
  | { kind: 'ask'; day: string; title: string }
  | { kind: 'exam'; day: string; title: string }
  | { kind: 'after'; day: string };

/** Writing is one timed answer on this day, with its own clock. */
export const timedDay = planDate(28);
export const timedMinutes = 40;
export const timedEvent = `timed:${timedDay}`;

/** Papers whose day has gone by without being handed in. Plan keeps every one of them reachable. */
export const missedPapers = (state: StudyState, day: string) => planDays
  .filter((plan) => plan.kind === 'paper' && plan.day < day && !pathOf(state).papers?.[plan.main!]?.doneOn)
  .map((plan) => ({ id: plan.main!, day: plan.day }));

/**
 * The one missed paper Home may put on a free or catch-up day, and never a second one the same day. Math comes first,
 * the later paper before the earlier one, because it covers more. Paper 3 has its own shorter offer the day after.
 */
export function offeredPaper(state: StudyState, day: string): string | undefined {
  if (Object.values(pathOf(state).papers ?? {}).some((record) => record.doneOn === day)) return undefined;
  const missed = missedPapers(state, day).map(({ id }) => id);
  return ['paper2', 'paper1', 'epaper'].find((id) => missed.includes(id) && (id === 'epaper' || day < planDate(31)));
}

/** The day after Paper 3. */
export const fixDay = planDate(32);

export const paperNames: Record<string, string> = { paper1: 'Paper 1', paper2: 'Paper 2', paper3: 'Paper 3', epaper: 'Computer engineering paper' };

export function dayLine(steps: readonly Step[], plan: PlanDay): string {
  if (plan.kind === 'off') return 'Day off';
  if (plan.kind === 'paper') return paperNames[plan.main!] ?? 'A paper';
  if (plan.main) return steps.find(({ id }) => id === plan.main)?.title ?? (trackOf(plan.main) === 'math' ? 'A Math step' : 'A scorekeeper step');
  return plan.title ?? 'Catch-up, or a day off';
}

export const todayKey = (day: string) => `old:${day}`;
const seenToday = (state: StudyState, day: string) => Object.entries(pathOf(state).cold).filter(([, history]) => history.some((entry) => entry.day === day)).map(([id]) => id);

export function today(steps: readonly Step[], state: StudyState, now: Date): Today {
  const day = localDate(now);
  if (day > lastDay) return { kind: 'after', day };
  const route = routeFor(state, now);
  const plan = route.find((item) => item.day === day) ?? route[0];
  const next = route.find((item) => item.day > plan.day);
  const tomorrow = next && { day: next.day, text: dayLine(steps, next) };
  if (plan.kind === 'exam') return { kind: 'exam', day, title: plan.title! };
  if (plan.kind === 'ask') return { kind: 'ask', day, title: plan.title! };
  if (plan.kind === 'off') return { kind: 'off', day, tomorrow };
  if (plan.kind === 'paper') {
    const sitting = pathOf(state).papers?.[plan.main!];
    return { kind: 'paper', day, id: plan.main!, phase: sitting?.doneOn ? 'done' : sitting ? 'resume' : 'start', tomorrow };
  }
  if (plan.kind === 'small') return { kind: 'small', day, title: plan.title!, note: plan.note, done: seenToday(state, day).length >= 3, tomorrow };
  if (!plan.main) return { kind: 'free', day, tomorrow };
  const stopped = !!pathOf(state).rest?.includes(day);
  const find = (id: string) => steps.find((step) => step.id === id);
  const base = { kind: 'step' as const, day, stopped, tomorrow };
  if (doneOn(state, plan.main) !== day) {
    return { ...base, phase: stopped ? 'done' : pathOf(state).steps[plan.main] ? 'resume' : 'start', id: plan.main, step: find(plan.main) };
  }
  const doneStep = find(plan.second && doneOn(state, plan.second) === day ? plan.second : plan.main);
  if (plan.second && doneOn(state, plan.second) !== day && !stopped) return { ...base, phase: 'second', id: plan.second, step: find(plan.second), doneStep: find(plan.main) };
  return { ...base, phase: 'done', id: plan.main, step: find(plan.main), doneStep };
}

/* ---------- Questions asked cold ---------- */

export interface ColdQuestion { id: string; question: CheckQuestion; figure?: Figure; kind?: string; start?: readonly string[]; slip?: string }
interface Source extends ColdQuestion { since: string; track: Track; later: boolean }

/** Old sine wave lessons. They stay out of warm-ups: once the sine steps are done, those steps bring their own questions. */
const waveLessons = new Set(['periodic-functions', 'mcr-02-sin-cos', 'mcr-03-interpreting', 'mcr-05-transformations', 'mcr-06-sketching', 'mcr-07-equation', 'mcr-09-modelling', 'mcr-12-solving', 'mcr-18-review-u6']);

const asCold = ({ id, figure, kind, start, slip, ...question }: Problem): ColdQuestion => ({ id, question: { ...question }, figure, kind, start, slip });

/** Unit 1 questions not yet tried whose day has come. Only in the break: they are done before Paper 1. */
export function unit1Waiting(state: StudyState, day: string): ColdQuestion[] {
  if (day >= planDate(11)) return [];
  return Object.entries(unit1Days).filter(([from]) => from <= day).flatMap(([, ids]) => ids)
    .filter((id) => !pathOf(state).cold[id]?.length).map((id) => asCold(unit1.find((problem) => problem.id === id)!));
}

/** Everything that can be asked again, with the day it was first learned. */
function sources(steps: readonly Step[], state: StudyState, day: string): Source[] {
  const { steps: records, cold } = pathOf(state);
  const list: Source[] = [];
  const add = (problem: Problem, since: string, track: Track, later: boolean) =>
    list.push({ ...asCold(problem), since, track, later });
  for (const step of steps) {
    const record = records[step.id];
    if (!record?.doneOn) continue;
    for (const problem of step.later) add(problem, record.doneOn, step.subject, true);
    for (const { first, again } of step.problems) {
      // Missed with no second chance left, or left for later on a school day.
      if (record.marks[first.id] === undefined) add(first, record.doneOn, step.subject, false);
      else if (!record.marks[first.id] && !record.marks[again.id]) add(again, record.doneOn, step.subject, false);
    }
  }
  // Once tried, a Unit 1 question comes back like any other check.
  for (const problem of unit1) if (cold[problem.id]?.length) add(problem, cold[problem.id][0].day, 'math', true);
  if (list.length >= 3) return list;
  // Until the steps have left enough to ask: the lessons already passed.
  for (const event of state.events) {
    const check = event.kind === 'fresh' && event.lessonId && !waveLessons.has(event.lessonId) ? lessonChecks[event.lessonId] : undefined;
    if (!check) continue;
    for (const skill of check.skills) {
      const key = `old:${event.lessonId}:${skill.id}`;
      const old = oldQuestion(key, earlier(cold[key], day))!;
      // A warm-up is quick, so nothing with more than two answers.
      if (old.question.parts.length > 2) continue;
      list.push({ ...old, since: event.day, track: event.lessonId!.startsWith('mcr') ? 'math' : 'engineering', later: false });
    }
  }
  return list;
}

function oldQuestion(key: string, round: number): ColdQuestion | undefined {
  const [, lessonId, skillId] = key.split(':');
  const skill = lessonChecks[lessonId]?.skills.find(({ id }) => id === skillId);
  return skill && { id: key, question: skill.ask(round) };
}

/** Old questions change their numbers each day they are asked, but not within a day. */
const earlier = (history: PathState['cold'][string] | undefined, day: string) => history?.filter((entry) => entry.day < day).length ?? 0;

/** Looks a saved warm-up id back up. `day` is when it was picked. */
export function coldQuestion(steps: readonly Step[], state: StudyState, id: string, day: string): ColdQuestion | undefined {
  if (id.startsWith('old:')) return oldQuestion(id, earlier(pathOf(state).cold[id], day));
  const problem = [...unit1, ...steps.flatMap((step) => [...step.later, ...step.problems.flatMap(({ first, again }) => [first, again])])].find((item) => item.id === id);
  return problem && asCold(problem);
}

/** Three questions: one they got right before, then whatever has waited longest. */
export function warmups(steps: readonly Step[], state: StudyState, now: Date, track?: Track, count = 3): ColdQuestion[] {
  const day = localDate(now);
  const { cold, steps: records } = pathOf(state);
  const shown = new Set([...seenToday(state, day), ...Object.values(records).filter((record) => record.startedOn === day).flatMap((record) => record.warm ?? [])]);
  const due = (source: Source) => {
    const history = cold[source.id] ?? [];
    const last = history.at(-1);
    if (!last) return source.later ? nextAsking(source.since) ?? addDays(source.since, 1) : addDays(source.since, 2);
    const rights = history.filter((entry) => entry.right).length;
    return addDays(last.day, !last.right ? 1 : rights >= 2 ? 7 : 2);
  };
  const open = sources(steps, state, day).filter((source) => !shown.has(source.id))
    .sort((a, b) => due(a).localeCompare(due(b)) || a.since.localeCompare(b.since) || a.id.localeCompare(b.id));
  const picked: Source[] = [];
  const pick = (source: Source | undefined) => { if (source && picked.length < count && !picked.includes(source)) picked.push(source); };
  // Something known: answered right before, or (with no history yet) the oldest thing they finished.
  pick(open.find((source) => cold[source.id]?.at(-1)?.right) ?? [...open].sort((a, b) => a.since.localeCompare(b.since))[0]);
  // The check that was promised when a step was finished.
  const fresh = open.filter((source) => !cold[source.id] && due(source) <= day).sort((a, b) => b.since.localeCompare(a.since) || (a.track === b.track ? 0 : a.track === 'math' ? -1 : 1));
  pick(fresh.find((source) => source.later));
  if (track === 'math') pick(fresh.find((source) => source.track === 'math' && !source.later && !source.id.endsWith('-b')));
  if (track === 'math') pick(open.find((source) => source.track === 'math' && source.later));
  // Don't fill all three from one lesson.
  const group = (source: Source) => source.id.startsWith('old:') ? source.id.split(':')[1] : source.id.split('-')[0];
  for (const source of open.filter((item) => due(item) <= day)) if (!picked.some((old) => group(old) === group(source))) pick(source);
  for (const source of open) pick(source);
  return picked.map(({ id, question, figure, kind, start, slip }) => ({ id, question, figure, kind, start, slip }));
}

/* ---------- What has been built ---------- */

export type BoxState = 'empty' | 'pencil' | 'solid';
export const boxIds = order.map(({ id }) => id).filter((id) => trackOf(id) === 'math').sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));

export function boxes(steps: readonly Step[], state: StudyState): Record<string, BoxState> {
  const { cold } = pathOf(state);
  return Object.fromEntries(boxIds.map((id): [string, BoxState] => {
    const since = doneOn(state, id);
    if (!since) return [id, 'empty'];
    // Unit 1 is `u1` on the papers.
    const paper = cold[`paper:${id === 'm17' ? 'u1' : id}`] ?? [];
    const later = [...steps.find((step) => step.id === id)?.later.flatMap((problem) => cold[problem.id] ?? []) ?? [], ...paper];
    // A paper question for this box is saved under `paper:<box>`.
    const missed = paper.filter((entry) => !entry.right).map((entry) => entry.day).sort().at(-1);
    const solid = later.some((entry) => entry.right && entry.day > since && (!missed || entry.day > missed));
    return [id, solid ? 'solid' : 'pencil'];
  }));
}

export const partIds = ['eye', 'switch', 'brain', 'memory', 'referee', 'face'] as const;
export type PartId = (typeof partIds)[number];
/** The steps that build each part. */
export const partSteps: Record<PartId, readonly string[]> = { eye: ['e1'], switch: ['e2', 'e9'], brain: ['e3'], memory: ['e4', 'e5'], referee: ['e6', 'e7', 'e12'], face: ['e10', 'e8'] };

export function builtParts(state: StudyState, now: Date): PartId[] {
  // A dropped step no longer holds its part back, and neither does one that comes after build night.
  const ahead = new Set(routeFor(state, now).flatMap((plan) => [plan.main, plan.second]).filter((id) => !order.some((item) => item.id === id && item.day > buildNightDay)));
  return partIds.filter((part) => {
    const done = partSteps[part].filter((id) => doneOn(state, id));
    // Build night wires the switch in for anyone who hasn't done its own step.
    if (part === 'switch') return done.length > 0;
    return done.length > 0 && partSteps[part].every((id) => doneOn(state, id) || !ahead.has(id));
  });
}

/* ---------- The session ---------- */

export const stageNames = ['warm', 'guess', 'touch', 'clip', 'p1', 'p2', 'p3', 'code', 'say', 'done'] as const;
export type StageName = (typeof stageNames)[number];
export const sessionLimit = 35 * 60;
export const secondChances = 2;

/** Two problems are enough on a school day, for a second step, or when there is code to write too. */
export const asksThird = (step: Step, day: string, second: boolean, hasCode: boolean) => step.problems.length > 2 && !second && !hasCode && !isSchoolDay(day);
export const minutesFor = (step: Step, day: string, second: boolean, hasCode: boolean) => step.minutes - (step.problems.length > 2 && !asksThird(step, day, second, hasCode) ? 6 : 0);

/** Whether the code stage has anything in it: lines checked here, something to build outside the app, or both. */
export const hasTask = (step: Step, hasCode: boolean) => hasCode || !!step.bench;

/** The stages this step has, in saved-number order. */
export function stagesFor(step: Step, record: StepRecord, hasCode = false): StageName[] {
  return stageNames.filter((name) => name === 'warm' ? !!record.warm?.length
    : name === 'touch' ? !!step.touch || !!step.scene
    : name === 'clip' ? !!step.clip
    : name === 'p1' ? step.problems.length > 0
    : name === 'p2' ? step.problems.length > 1
    : name === 'p3' ? asksThird(step, record.startedOn, !!record.second, hasCode)
    : name === 'code' ? hasCode
    : true);
}

export const stageOf = (step: Step, record: StepRecord, hasCode = false): StageName => stagesFor(step, record, hasCode).find((name) => stageNames.indexOf(name) >= record.stage) ?? 'done';
export const chancesUsed = (step: Step, record: StepRecord) => step.problems.filter(({ again }) => record.marks[again.id] !== undefined).length;

export type PathAction =
  | { kind: 'begin'; step: string; warm: readonly string[] }
  | { kind: 'warm'; step: string; question: string; right: boolean }
  | { kind: 'guess'; step: string; guess: string }
  | { kind: 'mark'; step: string; key: string; right: boolean }
  | { kind: 'stage'; step: string; stage: StageName }
  | { kind: 'finish'; step: string }
  | { kind: 'stop'; step: string }
  | { kind: 'cold'; question: string; right: boolean }
  | { kind: 'code'; step: string; text: string };

/** `seconds` is the time spent on the screen that led to this action. */
export function applyPath(state: StudyState, action: PathAction, now: Date, seconds = 0): StudyState {
  const day = localDate(now);
  const path = pathOf(state);
  const answered = (cold: PathState['cold'], id: string, right: boolean) => ({ ...cold, [id]: [...(cold[id] ?? []), { day, right }] });
  if (action.kind === 'cold') return { ...state, path: { ...path, cold: answered(path.cold, action.question, action.right) } };
  if (action.kind === 'code') return path.code?.[action.step] === action.text ? state : { ...state, path: { ...path, code: { ...path.code, [action.step]: action.text } } };
  const old = path.steps[action.step];
  const spent = (record: StepRecord): StepRecord => seconds > 0 ? { ...record, seconds: (record.seconds ?? 0) + Math.min(Math.round(seconds), 600) } : record;
  const save = (record: StepRecord, extra?: Partial<PathState>): StudyState => ({ ...state, path: { ...path, ...extra, steps: { ...path.steps, [action.step]: record } } });

  if (action.kind === 'begin') {
    const rest = path.rest?.filter((item) => item !== day);
    if (!old) {
      const second = Object.values(path.steps).some((record) => record.doneOn === day) || routeFor(state, now).find((plan) => plan.day === day)?.second === action.step;
      return save({ stage: 0, marks: {}, startedOn: day, warm: [...action.warm], ...(second ? { second } : {}) }, rest && { rest });
    }
    return rest && rest.length !== path.rest!.length ? { ...state, path: { ...path, rest } } : state;
  }
  if (!old || old.doneOn) return state;
  if (action.kind === 'warm') {
    const key = `w:${action.question}`;
    return key in old.marks ? state : save(spent({ ...old, marks: { ...old.marks, [key]: action.right } }), { cold: answered(path.cold, action.question, action.right) });
  }
  if (action.kind === 'guess') return old.guess ? state : save(spent({ ...old, guess: action.guess }));
  if (action.kind === 'mark') return action.key in old.marks ? state : save(spent({ ...old, marks: { ...old.marks, [action.key]: action.right } }));
  if (action.kind === 'stage') {
    const stage = stageNames.indexOf(action.stage);
    return stage <= old.stage ? state : save(spent({ ...old, stage }));
  }
  if (action.kind === 'stop') return save(spent(old), { rest: [...(path.rest ?? []).filter((item) => item !== day), day] });
  const id = `step:${action.step}`;
  return {
    ...save(spent({ ...old, stage: stageNames.indexOf('done'), doneOn: day })),
    events: state.events.some((event) => event.id === id) ? state.events : [...state.events, { id, kind: 'sheet', day }],
  };
}
