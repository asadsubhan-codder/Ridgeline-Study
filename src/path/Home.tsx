import { planDate } from '../domain/start';
import { isValidElement, useState, type ReactNode } from 'react';
import type { StudyState } from '../domain/study';
import { formatDay } from '../domain/time';
import { allSteps, codeTasks } from './all';
import { boxes, builtParts, fixDay, hasTask, minutesFor, offeredPaper, unit1Waiting, paperNames, timedDay, timedEvent, timedMinutes, today as todayOf, trackOf, type Today, type Tomorrow } from './engine';
import { teacherAsks } from './asks';
import { Keeper } from './Keeper';
import { paperLine } from './review';
import { Paper } from './Paper';
import { DayPicture } from './props';
import { papers } from './papers';
import type { Step } from './types';
import { gameCoding, planDays } from './calendar';
import { answeredToday, fixSet, weakAnswered, weakDay, weakSet } from './weak';

const tomorrowLine = (tomorrow?: Tomorrow) => tomorrow && <p className="small-print">Tomorrow: {tomorrow.text}.</p>;

function Ask() {
  const [ticked, setTicked] = useState<string[]>(() => JSON.parse(localStorage.getItem('ridgeline-general-ask') ?? '[]') as string[]);
  const toggle = (who: string) => {
    const next = ticked.includes(who) ? ticked.filter((item) => item !== who) : [...ticked, who];
    localStorage.setItem('ridgeline-general-ask', JSON.stringify(next));
    setTicked(next);
  };
  return <ul className="ask-list">{teacherAsks.map(([who, question]) => <li key={who}><label>
    <input type="checkbox" checked={ticked.includes(who)} onChange={() => toggle(who)} />
    <span><strong>{who}</strong>{question}</span>
  </label></li>)}</ul>;
}

interface View { picture: ReactNode; title: string; lines: ReactNode; action?: ReactNode; /** Nothing left to do: the table turns yellow. */ rest?: boolean }

function describe(view: Today, state: StudyState, now: Date): View {
  const keeper = (step?: Step) => {
    const built = builtParts(state, now);
    const drawing = <Keeper built={built} today={step?.fills.includes('all') ? [] : step?.fills} />;
    // All six lit: the picture is the thing you can play with.
    return built.length === 6 ? <a className="play-keeper" href="#/keeper" aria-label="Play with your scorekeeper">{drawing}</a> : drawing;
  };
  const math = (id?: string) => <Paper boxes={boxes(allSteps, state)} today={id} />;
  const picture = (id: string, step?: Step) => trackOf(id) === 'math' ? math(id) : keeper(step);
  const one = <a className="small-link" href="#/one">Too much today? Do one question.</a>;
  const three = <a className="ball-button" href="#/old">Three old questions</a>;

  if (view.kind === 'step') {
    const { step, doneStep } = view;
    if (view.phase === 'done') return { picture: picture(view.id, step), rest: true, title: view.stopped ? 'You stopped here. That counts.' : 'You’re done for today.', lines: <>{doneStep && <p>{doneStep.done}</p>}{!view.stopped && doneStep && paperLine(doneStep.id) && <p className="small-print">{paperLine(doneStep.id)}</p>}{tomorrowLine(view.tomorrow)}</> };
    const record = state.path?.steps[view.id];
    // The Unit 1 day, the second review and a catch-up day have room for the Unit 1 questions, if they are waiting.
    const catchUp = (view.id === 'm17' || view.day === planDate(8) || planDays.some((plan) => plan.day === view.day && plan.kind === 'catchup')) && unit1Waiting(state, view.day).length > 0;
    const extra = catchUp && <a className="small-link" href="#/unit1">Questions from Unit 1</a>;
    const minutes = step ? minutesFor(step, record?.startedOn ?? view.day, record ? !!record.second : view.phase === 'second', hasTask(step, !!codeTasks[step.id])) : 25;
    if (view.phase === 'second') return {
      rest: true, picture: picture(view.id, step), title: 'The important part is done.',
      lines: <p>{step ? `Next, if you want it: ${step.title.charAt(0).toLowerCase()}${step.title.slice(1)}. ` : ''}{step?.subject === 'math' ? 'This one is Math. If you skip it, it moves to another day.' : gameCoding.includes(view.id) ? 'Skipping is fine, but this is practice for coding your game.' : 'Skipping is fine.'}</p>,
      action: step ? <a className="quiet-button" href={`#/go/${view.id}`}>{trackOf(view.id) === 'math' ? 'Add one Math step' : step.fills.length ? 'Add to the scorekeeper' : 'Check the basics'}, {minutes} min</a> : undefined,
    };
    if (!step) return { picture: picture(view.id), title: 'Today’s step isn’t ready yet.', lines: <p>Three old questions still count.</p>, action: three };
    return {
      picture: picture(view.id, step), title: step.title, lines: <p>About {minutes} minutes, then you’re done.</p>,
      action: <><a className="ball-button" href={`#/go/${view.id}`}>{view.phase === 'resume' ? 'Carry on' : 'Start'}</a>{one}{extra}</>,
    };
  }
  const unit = unit1Waiting(state, view.day);
  if (unit.length && (view.kind === 'small' || view.kind === 'free')) return {
    picture: math(), title: unit.length === 3 ? 'Three old questions' : 'Questions from Unit 1',
    lines: <p>{unit.length} from Unit 1. A few minutes, then you’re done.</p>, action: <a className="ball-button" href="#/unit1">Start</a>,
  };
  if (view.kind === 'free' || view.kind === 'off') {
    const id = offeredPaper(state, view.day);
    if (id) {
      const paper = papers.find((item) => item.id === id);
      return {
        picture: id === 'epaper' ? keeper() : math(), title: `${paperNames[id]} is waiting.`,
        lines: <p>{paper ? `${paper.minutes} minutes. ` : ''}Phone away. Paper and pencil. No notes.</p>,
        action: <a className="ball-button" href={`#/paper/${id}`}>{state.path?.papers?.[id] ? 'Carry on' : 'Sit it now'}</a>,
      };
    }
    if (Object.values(state.path?.papers ?? {}).some((record) => record.doneOn === view.day)) return { picture: math(), rest: true, title: 'You’re done for today.', lines: tomorrowLine(view.tomorrow) };
  }
  if (view.kind === 'small' && view.day === fixDay) {
    const list = fixSet(allSteps, state, now);
    const done = answeredToday(list, state, now);
    const short = state.path?.papers?.paper3;
    const done24 = short?.doneOn === view.day || (list.length > 0 && done === list.length);
    if (done24) return { picture: math(), rest: true, title: 'You’re done for today.', lines: tomorrowLine(view.tomorrow) };
    if (!short?.doneOn) return {
      picture: math(), title: 'Do any five questions, 30 minutes', lines: <p>This is Paper 3. Five questions is enough.</p>,
      action: <><a className="ball-button" href="#/paper/paper3">{short ? 'Carry on' : 'Start'}</a><a className="small-link" href="#/fix">Or fix three misses</a></>,
    };
    if (list.length) return { picture: math(), title: view.title, lines: <p>Write your first line before you touch the boxes.</p>, action: <a className="ball-button" href="#/fix">{done ? 'Carry on' : 'Start'}</a> };
  }
  if (view.kind === 'small' && view.day === timedDay) return state.events.some((event) => event.id === timedEvent)
    ? { picture: keeper(), rest: true, title: 'You’re done for today.', lines: tomorrowLine(view.tomorrow) }
    : { picture: keeper(), title: view.title, lines: <p>{view.note}</p>, action: <><a className="ball-button" href="#/timer">Start {timedMinutes} minutes</a><a className="small-link" href="#/old">Three old questions</a></> };
  if (view.kind === 'small') return view.done
    ? { picture: keeper(), rest: true, title: 'You’re done for today.', lines: tomorrowLine(view.tomorrow) }
    : { picture: keeper(), title: view.title, lines: <p>{view.note ?? 'A small day. A few minutes, then you’re done.'}</p>, action: three };
  if (view.kind === 'off') return { rest: true, picture: keeper(), title: 'Day off. Nothing is waiting.', lines: tomorrowLine(view.tomorrow) };
  const weak = view.kind === 'free' && view.day === weakDay ? weakSet(allSteps, state, now) : undefined;
  if (view.kind === 'free' && view.day === weakDay) {
    if (!weak) return { rest: true, picture: math(), title: 'Day off. Nothing is waiting.', lines: tomorrowLine(view.tomorrow) };
    const answered = weakAnswered(weak, state, now);
    if (answered === weak.questions.length) return { picture: math(), rest: true, title: 'You’re done for today.', lines: tomorrowLine(view.tomorrow) };
    return { picture: math(), title: 'Your two weakest boxes', lines: <p>{weak.names.join(' and ')}. {weak.questions.length} questions, then you’re done.</p>,
      action: <a className="ball-button" href="#/weak">{answered ? 'Carry on' : 'Start'}</a> };
  }
  if (view.kind === 'free') return { rest: true, picture: keeper(), title: 'You’re caught up.', lines: <><p>Day off. Nothing is waiting.</p>{tomorrowLine(view.tomorrow)}</> };
  if (view.kind === 'paper') {
    const picture = view.id === 'epaper' ? keeper() : math();
    if (view.phase === 'done') return { picture, rest: true, title: 'You’re done for today.', lines: <>{tomorrowLine(view.tomorrow)}</> };
    const paper = papers.find((item) => item.id === view.id);
    return {
      picture, title: `${paperNames[view.id]} is today.`, lines: <p>{paper ? `${paper.minutes} minutes. ` : ''}Phone away. Paper and pencil. No notes.</p>,
      action: <a className="ball-button" href={`#/paper/${view.id}`}>{view.phase === 'resume' ? 'Carry on' : 'Start'}</a>,
    };
  }
  if (view.kind === 'ask') return { picture: <Ask />, title: view.title, lines: <p>Tick each one when you’ve asked it.</p> };
  if (view.kind === 'exam') return { picture: math(), title: view.title, lines: null };
  return { rest: true, picture: keeper(), title: 'Finished.', lines: <p>Your study plan is complete. Nothing is waiting.</p> };
}

export function Home({ state, now }: { state: StudyState; now: Date }) {
  const view = todayOf(allSteps, state, now);
  const { picture, title, lines, action, rest } = describe(view, state, now);
  const paper = isValidElement(picture) && (picture.type === Paper || picture.type === Ask);
  // Yellow when there is nothing to do, otherwise blue for Math and green for the scorekeeper.
  const world = rest ? 'rest' : paper ? 'math' : 'eng';
  const asking = view.kind === 'ask';
  return <main className="court-page poster" id="main-content" tabIndex={-1} data-world={world}>
    <div className={`court${asking ? ' asking' : ''}`}>
      <span className="net" aria-hidden="true" />
      {view.kind === 'step' && !rest && <DayPicture id={view.id} />}
      <div className="court-picture">{picture}</div>
      <div className="court-words">
        <div className="court-say">
          <h1 className={title.length > 52 ? 'longest' : title.length > 40 ? 'long' : undefined}>{title}</h1>
          {lines}
        </div>
        <div className="court-do">{action ?? <p className="court-date">{formatDay(view.day, { weekday: 'long', month: 'long', day: 'numeric' })}</p>}</div>
      </div>
    </div>
  </main>;
}
