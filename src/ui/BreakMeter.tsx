import { useEffect, useState } from 'react';
import type { LessonContent } from '../data/content';
import { lessonChecks, skillMinutes } from '../data/checks';
import { skillsToFix } from '../domain/check';
import { breakLength, breakProgress, breakSchedule, isDayOff, missingWork, type BreakDayPlan } from '../domain/break';
import { lessonStatus, type StudyState } from '../domain/study';
import { focusMinutes, routines, trainingWeek } from '../domain/activity';
import { formatDay, localDate } from '../domain/time';
import { useActivityAction } from './activity';
import { Icon } from './icons';

/** What a test-first lesson needs next. */
function checkNote(state: StudyState, id: string) {
  const plan = lessonChecks[id];
  if (!plan || lessonStatus(state, id).kind === 'return') return null;
  const check = state.checks?.[id];
  if (!check || check.answers.length < plan.skills.length) return `Starts with a ${plan.skills.length}-question check`;
  const left = skillsToFix(check);
  const minutes = plan.skills.filter((skill) => left.includes(skill.id)).reduce((sum, skill) => sum + skillMinutes(skill), 0);
  return `${left.length} ${left.length === 1 ? 'topic' : 'topics'} to fix, about ${minutes} min`;
}

export function BreakMeter({ lessons, state, now }: { lessons: LessonContent[]; state: StudyState; now: Date }) {
  const missing = missingWork(state, now);
  const { run } = useActivityAction();
  const [picked, setPicked] = useState<string>();
  // Saving is safe to repeat: work that is already there is skipped.
  useEffect(() => { if (missing.length) void run({ kind: 'catchUp', lessons: missing }); }, [missing.length]);
  const progress = breakProgress(lessons, state, now);
  const schedule = breakSchedule(lessons, state, now);
  if (!progress || !schedule) return null;
  const { number, days, passed, total } = progress;
  const today = localDate(now);
  const reviews = lessons.filter(({ id }) => { const status = lessonStatus(state, id); return status.kind === 'return' && status.due <= today; }).length;
  const shown = schedule.days.find(({ day }) => day === picked) ?? schedule.days[number - 1];
  return <section className="break-meter" aria-labelledby="break-heading">
    <header><h2 id="break-heading">Winter break</h2><strong>Day {number} of {breakLength}</strong></header>
    <ol className="break-days" aria-label="Days of the break">{days.map((item) => <li key={item.day}>
      <button className={`break-day is-${item.when}${item.studied ? ' is-studied' : ''}`} aria-pressed={item.day === shown.day} aria-current={item.when === 'today' ? 'date' : undefined} onClick={() => setPicked(item.when === 'today' ? undefined : item.day)}
        aria-label={`Day ${item.number}, ${formatDay(item.day, { weekday: 'long', month: 'long', day: 'numeric' })}${item.when === 'today' ? ', today' : ''}${item.studied ? ', studied' : ''}`}>
        <span>{item.studied && <Icon name="check" />}</span><small>{item.number}</small>
      </button></li>)}</ol>
    <DayCard item={shown} today={number} lessons={lessons} state={state} reviews={reviews} onToday={() => setPicked(undefined)} />
    <div className="break-lessons"><span className="trail-meter" role="meter" aria-label="Lessons passed" aria-valuemin={0} aria-valuemax={total} aria-valuenow={passed}><span style={{ width: `${passed / total * 100}%` }} /></span>
      <p><strong>{passed} of {total}</strong> Math and Computer engineering lessons passed.{schedule.unplanned > 0 && ` ${schedule.unplanned} ${schedule.unplanned === 1 ? 'doesn’t' : 'don’t'} fit before the break ends.`}</p></div>
  </section>;
}

/** Reviews, focus time and training for one day: done on past days, expected on days ahead. */
function otherWork(item: BreakDayPlan, lessons: LessonContent[], state: StudyState): string[] {
  const title = (id?: string) => lessons.find((lesson) => lesson.id === id)?.title;
  if (item.when === 'ahead') {
    const [year, month, date] = item.day.split('-').map(Number);
    const { routine } = trainingWeek(state, new Date(year, month - 1, date, 12)).find((entry) => entry.today)!;
    return [
      ...lessons.filter(({ id }) => { const status = lessonStatus(state, id); return status.kind === 'return' && status.due === item.day; }).map((lesson) => `Quick review: ${lesson.title}`),
      `Training: ${routines[routine].title}, about ${routines[routine].minutes} min`,
    ];
  }
  const events = state.events.filter(({ day }) => day === item.day);
  const minutes = events.filter(({ kind }) => kind === 'focus').reduce((sum, event) => sum + (event.minutes ?? focusMinutes), 0);
  return [
    ...events.filter(({ kind, lessonId }) => (kind === 'return2' || kind === 'return7') && title(lessonId)).map(({ lessonId }) => `Reviewed: ${title(lessonId)}`),
    ...(state.activity?.workouts ?? []).filter(({ finished }) => finished === item.day).map(({ routine }) => `Trained: ${routines[routine].title}`),
    ...(minutes ? [`Focused for ${minutes} min`] : []),
  ];
}

function DayCard({ item, today, lessons, state, reviews, onToday }: { item: BreakDayPlan; today: number; lessons: LessonContent[]; state: StudyState; reviews: number; onToday: () => void }) {
  const current = item.when === 'today';
  const name = current ? 'Today' : item.number === today - 1 ? 'Yesterday' : item.number === today + 1 ? 'Tomorrow' : `Day ${item.number}`;
  const done = item.lessons.filter((lesson) => lesson.done).length;
  const count = item.lessons.length;
  const off = isDayOff(item.day) && !count;
  const note = off ? 'Day off' : item.when === 'past' ? `${done} finished` : item.when === 'ahead' ? `${count} planned` : count && done === count ? 'All done' : `${done} of ${count} done`;
  const extras = otherWork(item, lessons, state);
  return <article className={`day-card is-${item.when}`} aria-labelledby="day-card-name">
    <header aria-live="polite"><h3 id="day-card-name">{name}</h3><span>{formatDay(item.day, { weekday: 'long', month: 'long', day: 'numeric' })}</span><span className="day-note">{note}</span></header>
    {count ? <ul>{item.lessons.map(({ id, done: finished }) => { const extra = current && !finished && checkNote(state, id); return <li key={id}><a href={`#/lesson/${id}`}>
      <span className={finished ? 'week-dot active' : 'week-dot'}>{finished && <Icon name="check" />}</span>
      <span>{lessons.find((lesson) => lesson.id === id)?.title}{finished && <span className="sr-only"> (finished)</span>}{extra && <small>{extra}</small>}</span></a></li>; })}</ul>
      : <p>{off ? current ? 'Nothing to do today. Your lessons have moved to the days ahead.' : 'A day off.' : item.when === 'past' ? 'No lessons finished.' : 'No new lessons planned.'}</p>}
    {extras.map((text) => <p key={text}>{text}</p>)}
    {current && !off && reviews > 0 && <p>{reviews === 1 ? '1 quick review is due too.' : `${reviews} quick reviews are due too.`}</p>}
    {item.when === 'ahead' && <p>This can change. Anything you don’t finish moves to the next day.</p>}
    {!current && <button className="day-back" onClick={onToday}>Back to today</button>}
  </article>;
}
