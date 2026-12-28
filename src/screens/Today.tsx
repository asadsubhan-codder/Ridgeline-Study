import { useEffect, useState, type CSSProperties } from 'react';
import { type LessonContent } from '../data/content';
import { activeHabits, activeWorkout, routines, trainingWeek } from '../domain/activity';
import { breakProgress, isDayOff } from '../domain/break';
import { climberProgress, lessonStatus, nextStudy, ridgeProgress, type StudyState } from '../domain/study';
import { nextExam, subjectById, subjects } from '../domain/subjects';
import { daysBetween, formatDay, localDate } from '../domain/time';
import { activityWeek, rankFor, totalXp } from '../domain/xp';
import { newClimb, passedLessons, readSeen, saveSeen } from '../mountain/celebrate';
import { Mountain } from '../mountain/Mountain';
import { Icon, SubjectIcon } from '../ui/icons';
import { BreakMeter } from '../ui/BreakMeter';
import { ActivityError, useActivityAction } from '../ui/activity';
import '../claude.css';

export function Today({ lessons, state, now, reduced }: { lessons: LessonContent[]; state: StudyState; now: Date; reduced: boolean }) {
  const day = localDate(now);
  const exam = nextExam(now);
  const remaining = exam && daysBetween(day, exam.day);
  const xp = totalXp(state.events);
  const rank = rankFor(xp);
  const week = activityWeek(state.events, now);
  const next = nextStudy(lessons, state, now);
  const lesson = next && lessons.find((item) => item.id === next.lesson.id);
  const subject = lesson && subjectById[lesson.subject];
  const progress = ridgeProgress(lessons, state);
  const position = climberProgress(lessons, state);
  const [climb] = useState(() => newClimb(lessons, state, readSeen(state)));
  useEffect(() => saveSeen(state), [state]);
  const habits = activeHabits(state, now);
  const workout = activeWorkout(state);
  const plannedWorkout = routines[trainingWeek(state, now).find((item) => item.today)!.routine];
  const sessionDone = state.activity?.workouts.some((session) => session.finished === day);
  const dayOff = isDayOff(day) && !breakProgress(lessons, state, now)?.doneToday.length;
  const { busy, error, run } = useActivityAction();

  return <main className="today screen" id="main-content" tabIndex={-1}>
    <div className="stage" aria-label="Your study ridge">
      <Mountain progress={progress} lanterns={passedLessons(lessons, state)} position={position} before={climb?.before} reduced={reduced} />
      <div className="stage-vignette" />
      <header className="stage-heading">
        <p className="quiet date">{formatDay(day, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        <h1>Today</h1>
      </header>
      {exam && <div className="exam-preview">
        <Icon name="calendar" />
        <div><span className="quiet">Next exam</span><strong>{exam.name} {remaining ? `in ${remaining} ${remaining === 1 ? 'day' : 'days'}` : 'today'}</strong></div>
      </div>}
    </div>
    {climb && <p className="climb-news" role="status"><Icon name="check" />{climb.message}</p>}
    <BreakMeter lessons={lessons} state={state} now={now} />

    <div className="today-lower">
      <section aria-labelledby="next-heading" className="today-next">
        <h2 id="next-heading">Next up</h2>
        {dayOff ? <div className="quiet-state"><h3>Day off</h3><p>Rest today. Your next step will be here tomorrow.</p><a href="#/learn">Open Learn</a></div>
        : lesson && subject && next ? <div className="next-lesson" style={{ '--subject': subject.tint } as CSSProperties}>
          <span className="subject-mark"><SubjectIcon id={subject.id} /></span>
          <div className="next-copy">
            <p className="subject-name">{next.mode === 'review' ? `Review ${subject.name}` : subject.name}</p>
            <h3>{lesson.title}</h3><p>{lesson.description}</p>
          </div>
          <a className="primary" href={`#/lesson/${lesson.id}`}>{next.mode === 'review' ? 'Review' : next.mode === 'resume' ? 'Resume' : 'Start'}</a>
        </div> : <div className="quiet-state"><h3>You’re caught up</h3><p>Your next review will appear here when it’s due.</p><a href="#/learn">Open Learn</a></div>}

        <section className="exam-trails" aria-labelledby="exam-heading">
          <h2 id="exam-heading">Exam trails</h2>
          <ul>{subjects.map((item, i) => {
            const subjectLessons = lessons.filter((lesson) => lesson.subject === item.id);
            const count = subjectLessons.filter((lesson) => lessonStatus(state, lesson.id).kind === 'learned').length;
            return <li key={item.id}>
            <a href={`#/learn/${item.id}`} style={{ '--subject': item.tint } as CSSProperties}>
              <span className="trail-subject"><span className="subject-icon"><SubjectIcon id={item.id} /></span><span>{item.name}</span></span>
              {subjectLessons.length ? <span className="trail-detail"><span className="trail-meter" role="meter" aria-label={`${item.name} study progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress[i] * 100)}><span style={{ width: `${progress[i] * 100}%` }} /></span><small>{count} of {subjectLessons.length} {subjectLessons.length === 1 ? 'lesson' : 'lessons'} learned</small></span>
                : <span className="trail-detail trail-empty">Add your first topic</span>}

            </a>
          </li>;})}</ul>
        </section>
      </section>

      <aside className="climb-summary" aria-labelledby="climb-heading">
        <h2 id="climb-heading">Your climb</h2>
        <div className="rank-row">
          <span className="rank-mark"><Icon name="mountain" /></span>
          <div><h3>{rank.current.name}</h3><span className="quiet">{rank.next ? `${rank.next.xp - xp} XP to ${rank.next.name}` : 'Highest rank reached'}</span></div>
          <strong className="xp">{xp} <span>XP</span></strong>
        </div>
        <div className="rank-progress" role="meter" aria-label="XP toward next rank" aria-valuemin={rank.current.xp} aria-valuemax={rank.next?.xp ?? rank.current.xp + 1} aria-valuenow={Math.min(xp, rank.next?.xp ?? rank.current.xp + 1)}>
          <span style={{ width: `${rank.next ? (xp - rank.current.xp) / (rank.next.xp - rank.current.xp) * 100 : 100}%` }} />
        </div>
        <div className="week-heading"><h3>Last 7 days</h3><span className="quiet">{week.filter((item) => item.active).length} active</span></div>
        <div className="week" role="list" aria-label="Activity over the last seven days">
          {week.map(({ day: date, active }) => <div key={date} role="listitem" className={date === day ? 'week-today' : ''} aria-label={`${formatDay(date, { weekday: 'long', month: 'short', day: 'numeric' })}: ${active ? 'active' : 'no activity'}`}>
            <span>{formatDay(date, { weekday: 'short' }).replace('.', '')}</span><span className={active ? 'week-dot active' : 'week-dot'}>{active && <Icon name="check" />}</span>
          </div>)}
        </div>
        <section className="today-training" aria-labelledby="today-training-heading"><h3 id="today-training-heading">Today’s training</h3>
          {habits.length ? <ul className="plain-list">{habits.map((habit) => <li key={habit.id}>
            {habit.done ? <span className="habit-done"><Icon name="check" />{habit.title}<span className="quiet">Done</span></span>
              : <button className="habit-check" disabled={busy} onClick={() => void run({ kind: 'habitDone', id: habit.id })}><span className="habit-circle" />{habit.title}</button>}
          </li>)}</ul> : <p className="quiet">Add your habits in Train.</p>}
          <a className="text-link" href="#/train">{workout ? `Resume ${routines[workout.routine].title.toLowerCase()}` : sessionDone ? 'View today’s workout' : `${plannedWorkout.title}, about ${plannedWorkout.minutes} min`}</a>
          <ActivityError error={error} />
        </section>
      </aside>
    </div>
  </main>;
}
