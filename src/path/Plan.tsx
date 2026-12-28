import { useState } from 'react';
import type { StudyState } from '../domain/study';
import { addDays, formatDay, localDate } from '../domain/time';
import { allSteps } from './all';
import { planDays, dropOrder } from './calendar';
import { chains } from './chains';
import { dayLine, lastDay, leftOut, missedPapers, paperNames, routeFor, trackOf } from './engine';
import { boxNames } from './marking';
import type { PlanDay } from './types';

const monday = (day: string) => addDays(day, -((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7));
const long = { weekday: 'long', month: 'short', day: 'numeric' } as const;

/** What was finished on each day. Days with nothing are never listed. */
function doneByDay(state: StudyState) {
  const done = new Map<string, string[]>();
  const add = (day: string | undefined, name: string) => { if (day) done.set(day, [...done.get(day) ?? [], name]); };
  for (const [id, record] of Object.entries(state.path?.steps ?? {})) add(record.doneOn, allSteps.find((step) => step.id === id)?.title ?? boxNames[id] ?? id);
  for (const [id, record] of Object.entries(state.path?.papers ?? {})) add(record.doneOn, paperNames[id] ?? id);
  return done;
}

const stepName = (id: string) => allSteps.find((step) => step.id === id)?.title ?? boxNames[id];

function Line({ plan, today, open }: { plan: PlanDay; today: string; open?: boolean }) {
  const name = plan.main && chains[plan.main] ? stepName(plan.main) : dayLine(allSteps, plan);
  const about = [plan.main, plan.second].filter((id): id is string => !!id && !!chains[id]);
  // The colour of the block at the left: the subject, yellow for a day off, ink for exams and papers.
  const world = plan.kind === 'off' ? 'rest' : plan.kind === 'paper' || plan.kind === 'exam' ? 'ink' : plan.main && trackOf(plan.main) === 'engineering' ? 'eng' : 'math';
  return <li data-mark={world} aria-current={plan.day === today ? 'date' : undefined}>
    <span>{plan.day === today ? 'Today' : formatDay(plan.day, long)}</span>
    <div>
      <p>{name}{plan.day === today && plan.kind === 'paper' && <> <a href={`#/paper/${plan.main}`}>Open it</a></>}</p>
      {plan.second && <small>Then, if you want: {stepName(plan.second)}</small>}
      {open && about.length > 0 && <details><summary>What it uses and feeds</summary>
        {about.map((id) => <p key={id}><strong>{boxNames[id]}.</strong> Uses {chains[id][0]}. Feeds {chains[id][1]}.</p>)}
      </details>}
    </div>
  </li>;
}

export function Plan({ state, now }: { state: StudyState; now: Date }) {
  const [whole, setWhole] = useState(false);
  const day = localDate(now);
  const route = routeFor(state, now);
  const out = leftOut(state, now).filter((id) => !dropOrder.includes(id));
  const done = doneByDay(state);
  const weeks = [...new Set([...planDays.map((plan) => monday(plan.day))])];
  return <main className="court-page" id="main-content" tabIndex={-1}><div className="court plain">
    <h1>{whole ? 'The whole route' : 'This week'}</h1>
    {day <= lastDay && missedPapers(state, day).map((paper) => <p className="library-note" key={paper.id}>{paperNames[paper.id]} from {formatDay(paper.day, long)} isn’t done. <a href={`#/paper/${paper.id}`}>Sit it now</a></p>)}
    {out.length > 0 && <p className="library-note">Left out for now: {out.slice(0, 3).map((id) => boxNames[id]).join(', ')}
      {out.length > 3 ? <> and {out.length - 3} more, in the <a href="#/library">Library</a>.</> : <>. Still open in the <a href="#/library">Library</a>.</>}</p>}
    {day > lastDay ? <p>Your study plan is complete.</p> : !whole
      ? <ol className="route-list">{route.filter((plan) => plan.day <= addDays(day, 6)).map((plan) => <Line key={plan.day} plan={plan} today={day} />)}</ol>
      : weeks.map((week) => {
        const past = planDays.filter((plan) => monday(plan.day) === week && plan.day < day && done.has(plan.day));
        const ahead = route.filter((plan) => monday(plan.day) === week);
        if (!past.length && !ahead.length) return null;
        return <section key={week}>
          <h2 className="week-name">Week of {formatDay(week, { month: 'long', day: 'numeric' })}</h2>
          <ol className="route-list">
            {past.map((plan) => <li key={plan.day} data-mark="done"><span>{formatDay(plan.day, long)}</span><div><p>Done: {done.get(plan.day)!.join(', ')}</p></div></li>)}
            {ahead.map((plan) => <Line key={plan.day} plan={plan} today={day} open />)}
          </ol>
        </section>;
      })}
    {day <= lastDay && <button type="button" className="quiet-button route-toggle" onClick={() => setWhole(!whole)}>{whole ? 'Just this week' : 'Show the whole route'}</button>}
  </div></main>;
}
