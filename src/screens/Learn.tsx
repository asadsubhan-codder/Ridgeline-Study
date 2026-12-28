import { useState, type CSSProperties, type FormEvent } from 'react';
import type { LessonContent } from '../data/content';
import { addPersonal } from '../data/db';
import { lessonStatus, nextStudy, type LessonStatus, type StudyState } from '../domain/study';
import { subjectById, subjects, type SubjectId } from '../domain/subjects';
import { formatDay, localDate } from '../domain/time';
import { Icon, SubjectIcon } from '../ui/icons';

export function statusLabel(status: LessonStatus, today: string) {
  if (status.kind === 'return') return status.due <= today ? 'Review due' : `Come back ${formatDay(status.due, { month: 'short', day: 'numeric' })}`;
  return { learned: 'Learned', learning: 'Learning', new: 'Not started' }[status.kind];
}

function PersonalForm({ subject }: { subject: 'english' | 'cooking' }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setError('');
    try {
      await addPersonal(subject, String(form.get('title')), String(form.get('prompt')));
      setOpen(false);
    } catch {
      setError('The lesson couldn’t be saved. Check your entries and try again.');
    } finally { setSaving(false); }
  }
  return open ? <form className="personal-form" onSubmit={submit}>
    <label>Topic<input name="title" autoFocus required maxLength={90} /></label>
    <label>First question or task<textarea name="prompt" required maxLength={500} rows={3} /></label>
    {error && <p role="alert">{error}</p>}
    <div className="actions"><button className="primary" disabled={saving}>Save lesson</button><button className="secondary" type="button" onClick={() => setOpen(false)}>Cancel</button></div>
  </form> : <button className="secondary" onClick={() => setOpen(true)}><Icon name="plus" />Add a lesson</button>;
}

export function Learn({ selected, lessons, state, now }: { selected: SubjectId; lessons: LessonContent[]; state: StudyState; now: Date }) {
  const subject = subjectById[selected];
  const course = lessons.filter((lesson) => lesson.subject === selected);
  const day = localDate(now);
  const next = nextStudy(lessons, state, now, selected)?.lesson.id;
  const units = [...new Set(course.map((lesson) => lesson.unit ?? ''))];
  return <main className="screen inner-screen" id="main-content" tabIndex={-1}>
    <header className="page-heading"><h1>Learn</h1></header>
    <nav className="subject-nav" aria-label="Subjects">
      {subjects.map((item) => <a key={item.id} href={`#/learn/${item.id}`} aria-current={selected === item.id ? 'page' : undefined} style={{ '--subject': item.tint } as CSSProperties}>
        <SubjectIcon id={item.id} /><span>{item.name}</span>
      </a>)}
    </nav>
    <section className="course-overview" style={{ '--subject': subject.tint } as CSSProperties} aria-labelledby="course-heading">
      <header className="course-heading">
        <span className="subject-mark"><SubjectIcon id={selected} /></span>
        <div><p className="subject-name">Study topics</p><h2 id="course-heading">{subject.name}</h2></div>
      </header>
      
    </section>
    <section className="lesson-list" style={{ '--subject': subject.tint } as CSSProperties} aria-labelledby="lessons-heading">
      <h2 id="lessons-heading">Lessons</h2>
      {course.length ? units.map((unit) => <section key={unit} className="lesson-unit">
        {unit && <h3 className="unit-heading">{unit}</h3>}
        <ul>{course.filter((lesson) => (lesson.unit ?? '') === unit).map((lesson) => {
          const status = lessonStatus(state, lesson.id);
          return <li key={lesson.id}><a href={`#/lesson/${lesson.id}`} className={lesson.id === next ? 'is-next' : undefined}>
            <Icon name="file" /><div><h4>{lesson.title}</h4>{lesson.description !== unit && <p>{lesson.description}</p>}</div>
            <span className="lesson-tags">{lesson.id === next && <span className="next-tag">Next</span>}
              <span className={status.kind === 'learned' ? 'lesson-state learned' : 'lesson-state'}>{status.kind === 'learned' && <Icon name="check" />}{statusLabel(status, day)}</span></span>
          </a></li>;
        })}</ul>
      </section>) : <p className="quiet">Add a topic from your class materials when you’re ready.</p>}
      {(selected === 'english' || selected === 'cooking') && <PersonalForm key={selected} subject={selected} />}
    </section>
  </main>;
}
