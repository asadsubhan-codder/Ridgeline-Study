import { useState } from 'react';
import type { LessonContent } from '../data/content';
import { focusMinutes, focusPresets, secondsLeft, type FocusMinutes } from '../domain/activity';
import { nextStudy, type StudyState } from '../domain/study';
import { localDate } from '../domain/time';
import { ActivityError, timerText, useActivityAction } from '../ui/activity';
import { Icon } from '../ui/icons';

export function Focus({ lessons, state, now }: { lessons: LessonContent[]; state: StudyState; now: Date }) {
  const focus = state.activity?.focus;
  const [selected, setSelected] = useState<FocusMinutes>(focus?.minutes ?? focusMinutes);
  const minutes = focus ? focus.minutes ?? focusMinutes : selected;
  const next = nextStudy(lessons, state, now);
  const topic = lessons.find(({ id }) => id === (focus?.lessonId ?? next?.lesson.id));
  const seconds = focus ? secondsLeft(focus.endsAt, now) : minutes * 60;
  const today = localDate(now);
  const completed = state.events.filter(({ kind, day }) => kind === 'focus' && day === today).length;
  const { busy, error, run } = useActivityAction();
  return <main className="screen inner-screen" id="main-content" tabIndex={-1}>
    <header className="page-heading"><h1>Focus</h1></header>
    <section className="focus-panel" aria-labelledby="focus-heading">
      <span className="focus-mark"><Icon name="focus" /></span>
      <h2 id="focus-heading">{focus ? (seconds ? 'Focus in progress' : 'Focus complete') : 'Set a focus timer'}</h2>
      <p className="quiet">{topic?.title ?? 'Open Learn when you’re ready for another topic.'}</p>
      <div className="focus-clock">
        <p className="focus-time" role="timer" aria-label={`${Math.floor(seconds / 60)} minutes and ${seconds % 60} seconds remaining`}>{timerText(seconds)}</p>
        {!focus && <div className="focus-presets" role="group" aria-label="Focus duration">
          {focusPresets.map((preset) => <button key={preset} className="secondary" aria-pressed={preset === minutes} disabled={busy} onClick={() => setSelected(preset)}>{preset} min</button>)}
        </div>}
      </div>
      <div className="actions">
        {focus ? <>
          {topic && <a className="primary" href={`#/lesson/${topic.id}`}>Open lesson</a>}
          {!!seconds && <button className="secondary" disabled={busy} onClick={() => void run({ kind: 'focusCancel', id: focus.id })}>Cancel focus</button>}
        </> : topic ? <button className="primary" disabled={busy} onClick={async () => {
          if (await run({ kind: 'focusStart', id: crypto.randomUUID(), lessonId: topic.id, minutes })) window.location.hash = `/lesson/${topic.id}`;
        }}>Start focus and open lesson</button> : <a className="secondary" href="#/learn">Open Learn</a>}
      </div>
      {completed > 0 && <p className="quiet" role="status">{completed} focus {completed === 1 ? 'block' : 'blocks'} finished today</p>}
      <ActivityError error={error} />
    </section>
  </main>;
}
