import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { asset, type LessonContent } from '../data/content';
import { readBook, removeBook, saveBook } from '../data/book';
import { isRight, skillMinutes, type BookQuestion, type CheckQuestion, type LessonCheck, type Skill } from '../data/checks';
import { answerNotes, drillGoal, questionName, skillVideos, watchSeconds } from '../data/check-kit';
import type { Puzzle } from '../data/puzzles-sensors';
import { updateCheck } from '../data/db';
import { againKey, emptyWork, ladderProgress, provesNeeded, skillsToFix, type CheckAction, type CheckState } from '../domain/check';
import { lessonStatus, type StudyState } from '../domain/study';
import { formatDay } from '../domain/time';
import { subjectById } from '../domain/subjects';
import { Icon } from '../ui/icons';
import { AnswerForm } from './AnswerForm';
import { Ladder, PuzzleFeedback, PuzzleProblem } from './Ladder';
import { MathText, Videos } from './Lesson';

type Act = (action: CheckAction) => Promise<boolean>;
/** A new version of each question every time the lesson is practised again. */
const variant = (progress: CheckState, n: number) => (n + 5 * (progress.round ?? 0)) % 12;
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** What step 2 of a topic holds, in words. */
const workCount = (skill: Skill) => skill.puzzles ? `${skill.puzzles.ladder.length} different problems` : skill.book.length ? `${skill.book.length} textbook questions` : `${drillGoal} practice questions`;

function Book({ check, target }: { check: Required<LessonCheck>; target: { page: number; label: string } }) {
  const file = useLiveQuery(() => readBook(check.book), [check.book]);
  const [url, setUrl] = useState<string>();
  const [error, setError] = useState('');
  useEffect(() => {
    if (!file) { setUrl(undefined); return; }
    const made = URL.createObjectURL(file);
    setUrl(made);
    return () => URL.revokeObjectURL(made);
  }, [file]);
  if (file === undefined) return null;
  return <section className="documents book" aria-label="Textbook">
    <header><h2>{target.label}</h2>{url && <button className="text-button" onClick={() => void removeBook(check.book)}>Change PDF</button>}</header>
    {url ? <iframe key={`${url}:${target.page}`} className="pdf-frame" title={`${check.book}, ${target.label}`} src={`${url}#page=${target.page + check.pageOffset}&navpanes=0&view=FitH`} />
      : <div className="book-picker"><Icon name="learn" /><h3>Open your textbook here</h3>
        <p>Choose <strong>{check.book}.pdf</strong> from your Downloads folder. You only do this once, and it stays on this device.</p>
        <label className="primary">Choose the PDF<input className="visually-hidden" type="file" accept="application/pdf,.pdf" onChange={(event) => {
          const chosen = event.target.files?.[0];
          if (chosen) void saveBook(check.book, chosen).then(() => setError(''), () => setError('That file couldn’t be opened as a PDF. Try another one.'));
        }} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <p className="quiet">You can also use a paper copy. The page numbers match.</p></div>}
  </section>;
}

/** One textbook question at a time, with the answer hidden until it's asked for. */
function BookQuestions({ questions, check, marks, onMark }: { questions: readonly BookQuestion[]; check: Required<LessonCheck>; marks: Record<string, boolean>; onMark: (id: string, right: boolean) => void }) {
  const [at, setAt] = useState(() => Math.max(0, questions.findIndex(({ id }) => marks[id] === undefined)));
  const [shown, setShown] = useState(false);
  const justMarked = useRef(new Set<string>()); // saving takes a moment, so quick taps can't rely on marks
  const heading = useRef<HTMLHeadingElement>(null);
  const item = questions[at] ?? questions[0];
  const name = questionName(item.number);
  const go = (i: number) => { setAt(i); setShown(false); };
  function mark(right: boolean) {
    onMark(item.id, right);
    justMarked.current.add(item.id);
    const next = questions.findIndex(({ id }) => marks[id] === undefined && !justMarked.current.has(id));
    if (next >= 0) { go(next); heading.current?.focus(); }
  }
  return <>
    <ul className="question-tabs" aria-label="Questions">{questions.map(({ id, number, page }, i) => <li key={id}>
      <button className="question-tab" aria-current={i === at ? 'true' : undefined} data-mark={marks[id] === undefined ? undefined : marks[id] ? 'right' : 'missed'} aria-label={`${questionName(number)}, page ${page}${marks[id] === undefined ? '' : marks[id] ? ', got it' : ', missed'}`} onClick={() => go(i)}>
        {i + 1}{marks[id] !== undefined && <span aria-hidden="true">{marks[id] ? '✓' : '✗'}</span>}</button></li>)}</ul>
    <h4 ref={heading} tabIndex={-1}>{name} <span className="quiet">page {item.page}</span></h4>
    <Book check={check} target={shown ? { page: item.answers, label: `Answers, page ${item.answers}` } : { page: item.page, label: `Page ${item.page}` }} />
    {shown && answerNotes[item.id] && <p className="remember"><MathText text={answerNotes[item.id]} /></p>}
    <div className="actions">{shown ? <><button className="primary" aria-pressed={marks[item.id] === true} onClick={() => mark(true)}>Got it</button><button className="secondary" aria-pressed={marks[item.id] === false} onClick={() => mark(false)}>Missed</button><button className="text-button" onClick={() => setShown(false)}>Hide answer</button></>
      : <button className="primary" onClick={() => setShown(true)}>I tried it. Show the answer</button>}</div>
  </>;
}

/** Practice for topics without a textbook. The app marks each answer, and a miss means one more question. */
function Drills({ skill, first, done, marks, onMark }: { skill: Skill; first: number; done: boolean; marks: Record<string, boolean>; onMark: (id: string, right: boolean) => void }) {
  const [result, setResult] = useState<{ right: boolean; question: CheckQuestion }>();
  const heading = useRef<HTMLHeadingElement>(null);
  const count = Object.keys(marks).length;
  const question = skill.ask((first + 1 + count) % 12);
  useEffect(() => { if (result) heading.current?.focus(); }, [result]);
  if (result) return <>
    <h4 ref={heading} tabIndex={-1}>{result.right ? 'Right' : 'Not yet'}</h4>
    <div className="problem"><MathText text={result.question.prompt} /></div>
    <div className="worked-answer" role="status"><h3>Worked answer</h3><p><MathText text={result.question.solution} /></p></div>
    {!result.right && <p>Find the first line where yours is different. You’ll get one more question.</p>}
    <div className="actions"><button className="primary" onClick={() => setResult(undefined)}>{done ? 'Finish practice' : 'Next question'}</button></div>
  </>;
  if (done) return <p>All {drillGoal} right. Prove it next.</p>;
  return <AnswerForm key={count} question={question} onAnswer={(given) => { const right = isRight(question, given); setResult({ right, question }); onMark(`drill-${count + 1}`, right); }}>
    {() => <button className="primary">Check my answer</button>}</AnswerForm>;
}

function SkillStudy({ skill, check, progress, act, onBack, again }: { skill: Skill; check: LessonCheck; again: boolean; progress: CheckState; act: Act; onBack: () => void }) {
  const { puzzles } = skill;
  const round = progress.round ?? 0;
  const practiceOnly = puzzles && !again && !skillsToFix(progress).includes(skill.id);
  const work = progress.work[skill.id] ?? emptyWork;
  const questions = [...skill.book, ...(work.tries > work.streak ? skill.more : [])];
  const [proving, setProving] = useState(false);
  const [result, setResult] = useState<{ right: boolean; question: CheckQuestion; finished: boolean; given: string[]; puzzle?: Puzzle; tries: number }>();
  const [saving, setSaving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const drills = !questions.length;
  const total = puzzles ? puzzles.ladder.length : drills ? drillGoal : questions.length;
  const marked = puzzles ? ladderProgress(puzzles.ladder, work.marks).solved : drills ? Math.min(drillGoal, Object.values(work.marks).filter(Boolean).length) : questions.filter(({ id }) => work.marks[id] !== undefined).length;
  const missed = drills ? 0 : questions.filter(({ id }) => work.marks[id] === false).length;
  const puzzle = puzzles?.prove[(work.tries + round) % 4];
  const question = puzzle ?? skill.ask(variant(progress, work.tries + 1 + (drills ? drillGoal : 0)));
  const locked = marked < total && (!!puzzles || !again);
  // Kept with the answer, because finishing the last topic moves the lesson on to its practice round.
  const finished = result?.finished ?? false;
  useEffect(() => { heading.current?.focus(); }, [skill.id, proving, result]);

  if (proving) return <section className={puzzles ? 'lesson-task puzzle-panel' : 'lesson-task'}>
    <button className="text-button" disabled={saving} onClick={() => { setProving(false); setResult(undefined); }}>Back to the problems</button>
    <h2 ref={heading} tabIndex={-1}>{result ? result.right ? 'Right' : 'Not yet' : 'Prove it'}</h2>
    {result ? <>{result.puzzle ? <PuzzleFeedback puzzle={result.puzzle} given={result.given} /> : <>
      <div className="problem"><MathText text={result.question.prompt} /></div>
      <div className="worked-answer" role="status"><h3>Worked answer</h3><p><MathText text={result.question.solution} /></p></div></>}
      <p>{result.right ? finished ? `That’s ${provesNeeded} right in a row.` : 'One more like this and the topic is done.' : `Find the first line where yours is different. ${drills ? '' : 'I added a few more textbook problems for this topic.'}`}</p>
      <div className="actions">{result.right && finished && <button className="primary" onClick={onBack}>All topics</button>}{(!puzzles || !finished) && <button className={result.right && finished ? 'secondary' : 'primary'} disabled={!!puzzles && work.tries === result.tries} onClick={() => { setResult(undefined); if (!result.right && !puzzles) setProving(false); }}>{result.right || puzzles ? 'Next question' : 'Do more problems'}</button>}</div></>
      : <><p>{puzzles ? 'No notes, new situations' : drills ? 'Close your notes' : 'Close the book'}. Get {provesNeeded} right in a row to finish this topic. You have {Math.min(work.streak, provesNeeded)}.</p>
        <AnswerForm key={work.tries} question={question} problem={puzzle && <PuzzleProblem puzzle={puzzle} />} onAnswer={async (given) => {
          if (saving) return;
          const right = isRight(question, given);
          const feedback = { right, question, given, puzzle, finished: right && work.streak + 1 >= provesNeeded, tries: work.tries };
          const action = { kind: 'prove', skill: skill.id, right } as const;
          if (puzzles) {
            setSaving(true);
            if (await act({ ...action, round, tries: work.tries })) setResult(feedback);
            setSaving(false);
          } else {
            setResult(feedback);
            void act(action);
          }
        }}>
          {() => <button className="primary" disabled={saving}>Check my answer</button>}</AnswerForm></>}
  </section>;

  return <div className="skill-study">
    <section className="lesson-task skill-watch">
      <button className="text-button" onClick={onBack}>All topics</button>
      <h2 ref={heading} tabIndex={-1}>{skill.title}</h2>
      {puzzles ? <details className="key-idea"><summary>Stuck? Show the key idea</summary>
        <p className="remember"><MathText text={skill.remember} /></p>
        {skill.note && <p className="quiet"><MathText text={skill.note} /></p>}
      </details> : <p className="remember"><MathText text={skill.remember} /></p>}
      <h3>1. Watch {clock(watchSeconds(skill))}</h3>
      {skillVideos(skill).map((video) => <div key={video.id}>{video.look && <p><strong>Watch for:</strong> {video.look}</p>}<Videos videos={[video]} /></div>)}
      {!puzzles && skill.note && <p className="quiet"><MathText text={skill.note} /></p>}
    </section>
    <section className={puzzles ? 'lesson-task skill-questions puzzle-panel' : 'lesson-task skill-questions'}>
      {puzzles ? <><h3>2. Think these through on paper</h3><p className="quiet">Each one needs a different idea. Supplies and meters are perfect unless a problem says otherwise.</p></>
        : <h3>2. Work these out on paper <span className="quiet">{marked} of {total} {drills ? 'right' : 'done'}</span></h3>}
      {puzzles ? <Ladder key={round} puzzles={puzzles} marks={work.marks} onMark={(question, right) => act({ kind: 'mark', skill: skill.id, question, right, round })} />
        : drills ? <Drills skill={skill} done={marked >= total && !again} first={5 * (progress.round ?? 0)} marks={work.marks} onMark={(question, right) => void act({ kind: 'mark', skill: skill.id, question, right })} />
        : <BookQuestions questions={questions} check={check as Required<LessonCheck>} marks={work.marks} onMark={(question, right) => void act({ kind: 'mark', skill: skill.id, question, right })} />}
    </section>
    {!practiceOnly && <section className="lesson-task skill-prove">
      <h3>3. Prove it</h3>
      <p className="quiet">{locked ? puzzles ? `Solve all ${total} to unlock this.` : drills ? `Get ${total} right to unlock this.` : `Mark all ${total} to unlock this.` : missed ? `You missed ${missed}. Redo ${missed === 1 ? 'it' : 'them'} without looking first.` : puzzles ? 'No notes, new situations.' : drills ? 'New questions, no notes.' : 'New questions, no book.'}</p>
      <button className="primary" disabled={locked} onClick={() => setProving(true)}>Prove it</button>
    </section>}
  </div>;
}

function Results({ check, progress, again, onOpen }: { check: LessonCheck; progress: CheckState; again: boolean; onOpen: (id: string) => void }) {
  const left = skillsToFix(progress);
  const skill = (id: string) => check.skills.find((item) => item.id === id)!;
  const right = progress.answers.filter((answer) => answer.right).length;
  const sure = progress.answers.filter((answer) => answer.sure);
  const sureRight = sure.filter((answer) => answer.right).length;
  const done = progress.answers.filter(({ skill: id }) => !left.includes(id));
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  return <section className="lesson-task check-results">
    <h2 ref={heading} tabIndex={-1}>You got {right} of {progress.answers.length}</h2>
    {sure.length > 0 && <p>{sureRight === sure.length ? `You felt sure on ${sure.length} and got ${sure.length === 1 ? 'it' : 'all of them'} right.` : `You felt sure on ${sure.length}, but got ${sureRight} of those right. The ones you were wrong about come first.`}</p>}
    {left.length > 0 && <><h3>Your plan <span className="quiet">about {left.reduce((sum, id) => sum + skillMinutes(skill(id)), 0)} min</span></h3>
    <ol className="plan-list">{left.map((id, i) => <li key={id}><button className={i ? 'plan-topic' : 'plan-topic is-next'} onClick={() => onOpen(id)}>
      <span><strong>{skill(id).title}</strong><small>{clock(watchSeconds(skill(id)))} video, {workCount(skill(id))}, about {skillMinutes(skill(id))} min{progress.answers.find((answer) => answer.skill === id)?.sure ? '. You felt sure about this one' : ''}</small></span><span className="plan-go">{i ? 'Open' : 'Start'}</span></button></li>)}</ol></>}
    {done.length > 0 && <><h3>Done</h3><ul className="done-list">{done.map(({ skill: id }) => <li key={id}><Icon name="check" />{skill(id).title}
      {!again && skill(id).puzzles && <button className="text-button" aria-label={`Try the new problems for ${skill(id).title}`} onClick={() => onOpen(id)}>Try the new problems</button>}
    </li>)}</ul></>}
  </section>;
}

export function CheckLesson({ lesson, check, state }: { lesson: LessonContent; check: LessonCheck; state: StudyState }) {
  const status = lessonStatus(state, lesson.id);
  const again = status.kind === 'return' || status.kind === 'learned';
  const saved = state.checks?.[again ? againKey(lesson.id) : lesson.id];
  const progress: CheckState | undefined = saved ?? (again ? { answers: [], work: {}, round: 1 } : undefined);
  const [checking, setChecking] = useState(false);
  const subject = subjectById[lesson.subject];
  const [open, setOpen] = useState<string>();
  const [error, setError] = useState('');
  const [skipping, setSkipping] = useState(false);
  const busy = useRef(false);
  const act: Act = async (action) => {
    const puzzles = 'skill' in action ? check.skills.find(({ id }) => id === action.skill)?.puzzles : undefined;
    const save = () => updateCheck(lesson.id, check.skills.map(({ id }) => id), action, new Date(), puzzles);
    // Marks and proofs name their topic, so quick taps can all be saved. A double tap on a check answer must not answer the next question.
    if (action.kind === 'mark' || action.kind === 'prove') {
      try {
        const saved = await save();
        setError(puzzles && !saved ? 'Your progress changed. Try again.' : '');
        return saved;
      } catch {
        setError('Your progress couldn’t be saved. Try again.');
        return false;
      }
    }
    if (busy.current) return false;
    busy.current = true;
    setError('');
    try { return await save(); }
    catch { setError('Your progress couldn’t be saved. Try again.'); return false; }
    finally { busy.current = false; setSkipping(false); }
  };
  const at = progress?.answers.length ?? 0;
  const asking = again && !checking ? undefined : check.skills[at];
  const question = progress && asking?.ask(variant(progress, 0));
  const studying = progress && !asking && open ? check.skills.find(({ id }) => id === open) : undefined;
  return <main className="screen inner-screen lesson-screen" id="main-content" tabIndex={-1} style={{ '--subject': subject.tint } as CSSProperties}>
    <a className="back-link" href={`#/learn/${subject.id}`}><Icon name="back" />{subject.name}</a>
    <header className="page-heading lesson-heading"><h1>{lesson.title}</h1></header>
    {!progress ? <section className="lesson-task">
      <h2>Find out what you really know</h2>
      <p>{check.skills.length} questions, about {Math.ceil(check.skills.length * 2 / 5) * 5} minutes. Use paper, but no notes, videos or AI. The app marks your answers, then builds today’s plan from the ones you miss.</p>
      <p>A low score is fine. It just means the plan will be useful.</p>
      <button className="primary" onClick={() => void act({ kind: 'begin' })}>Start the check</button>
    </section> : asking && question ? <section className="lesson-task">
      <p className="subject-name">Question {at + 1} of {check.skills.length}</p>
      <div className="lesson-step-bar check-bar" aria-hidden="true">{check.skills.map(({ id }, i) => <span key={id} className={i <= at ? 'step-reached' : undefined} />)}</div>
      <AnswerForm key={asking.id} question={question} onAnswer={(given, button) => void act({ kind: 'answer', right: isRight(question, given), sure: button === 'sure' })}>
        {() => <><p className="how-sure">How sure are you?</p><div className="actions"><button className="primary" value="sure">I’m sure</button><button className="secondary" value="unsure">Not sure</button>
          <button className="text-button" type="button" disabled={skipping} onClick={() => { setSkipping(true); void act({ kind: 'answer', right: false, sure: false }); }}>I don’t know this</button></div></>}
      </AnswerForm>
    </section> : studying ? <SkillStudy key={studying.id} skill={studying} check={check} progress={progress} act={act} again={again} onBack={() => setOpen(undefined)} />
      : <>
        {again && <section className="lesson-task again-panel">
          <p className="again-done"><Icon name="check" /><strong>Done</strong>{status.kind === 'return' ? ` Review on ${formatDay(status.due, { weekday: 'long', month: 'long', day: 'numeric' })}.` : ' You passed every review.'}</p>
          <p>Practise as much as you like. It stays done, whatever you score.</p>
          <div className="actions"><button className="primary" onClick={() => { void act({ kind: 'begin' }).then(() => setChecking(true)); }}>Take the check again</button>
            {at > 0 && at < check.skills.length && <button className="secondary" onClick={() => setChecking(true)}>Continue at question {at + 1}</button>}
            <a className="secondary" href="#/today">Back to Today</a></div>
        </section>}
        {(!again || at === check.skills.length) && <Results check={check} progress={progress} again={again} onOpen={setOpen} />}
        {again && <section className="lesson-task check-results"><h3>Practise any topic</h3><ul className="plan-list">{check.skills.map((skill) => <li key={skill.id}><button className="plan-topic" onClick={() => setOpen(skill.id)}>
          <span><strong>{skill.title}</strong><small>{clock(watchSeconds(skill))} video, {workCount(skill)}</small></span><span className="plan-go">Open</span></button></li>)}</ul></section>}
        {lesson.worksheet && <p className="lesson-pdfs"><a className="text-link" href={asset(lesson.worksheet)} target="_blank" rel="noreferrer">Lesson notes (PDF)</a>{lesson.solutions && <a className="text-link" href={asset(lesson.solutions)} target="_blank" rel="noreferrer">Solutions</a>}</p>}
      </>}
    {error && <p className="error" role="alert">{error}</p>}
  </main>;
}
