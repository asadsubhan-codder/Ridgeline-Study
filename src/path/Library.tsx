import type { LessonContent } from '../data/content';
import { lessonStatus, type StudyState } from '../domain/study';
import { localDate } from '../domain/time';
import { statusLabel } from '../screens/Learn';
import { allSteps } from './all';
import { leftOut } from './engine';

const groups = [['math', 'Math'], ['engineering', 'Computer engineering']] as const;

export function Library({ lessons, state, now }: { lessons: LessonContent[]; state: StudyState; now: Date }) {
  const day = localDate(now);
  const out = new Set(leftOut(state, now));
  return <main className="court-page" id="main-content" tabIndex={-1}><div className="court plain">
    <h1>Library</h1>
    <p className="library-note">These are the old full lessons. <a href="#/today">Today</a> is the way to go.</p>
    <div className="shelves">{groups.map(([subject, name]) => {
      const course = lessons.filter((lesson) => lesson.subject === subject);
      const open = allSteps.filter((step) => step.subject === subject && out.has(step.id));
      return <section key={subject} aria-labelledby={`shelf-${subject}`}>
        <h2 id={`shelf-${subject}`}>{name}</h2>
        {open.length > 0 && <><h3>Left out of the plan, open any time</h3><ul>{open.map((step) => <li key={step.id}><a href={`#/go/${step.id}`}>{step.title}</a></li>)}</ul></>}
        {[...new Set(course.map((lesson) => lesson.unit ?? ''))].map((unit) => <div key={unit}>
          {unit && <h3>{unit}</h3>}
          <ul>{course.filter((lesson) => (lesson.unit ?? '') === unit).map((lesson) => {
            const status = lessonStatus(state, lesson.id);
            return <li key={lesson.id}><a href={`#/lesson/${lesson.id}`}>{lesson.title}{status.kind !== 'new' && <small>{statusLabel(status, day)}</small>}</a></li>;
          })}</ul>
        </div>)}
      </section>;
    })}</div>
    <p className="library-note">Add your own material in <a href="#/learn/english">Writing</a> and <a href="#/learn/cooking">Other topics</a>.</p>
  </div></main>;
}
