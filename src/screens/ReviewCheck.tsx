import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { LessonContent } from '../data/content';
import { isRight, type CheckQuestion, type LessonCheck } from '../data/checks';
import { updateStudy } from '../data/db';
import { reviewSkills } from '../domain/check';
import { initialDraft, type Round, type StudyAction, type StudyState } from '../domain/study';
import { subjectById } from '../domain/subjects';
import { Icon } from '../ui/icons';
import { AnswerForm } from './AnswerForm';
import { PuzzleFeedback, PuzzleProblem } from './Ladder';
import type { Puzzle } from '../data/puzzles-sensors';
import { MathText } from './Lesson';

/** A due review of a test-first lesson: a few typed questions that the app marks. */
export function ReviewCheck({ lesson, check, state, revision, round }: { lesson: LessonContent; check: LessonCheck; state: StudyState; revision: number; round: Exclude<Round, 'fresh'> }) {
  const { attempt } = state.drafts[lesson.id] ?? initialDraft;
  const ids = reviewSkills(check.skills.map(({ id }) => id), state.checks?.[lesson.id], round);
  const [results, setResults] = useState<boolean[]>([]);
  const [answered, setAnswered] = useState<{ right: boolean; question: CheckQuestion; puzzle?: Puzzle; given: string[] }>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const at = results.length - (answered ? 1 : 0);
  const skill = check.skills.find(({ id }) => id === ids[at])!;
  const puzzle = skill.puzzles?.prove[((round === 'return2' ? 2 : 3) + attempt) % 4];
  const question = puzzle ?? skill.ask(((round === 'return2' ? 7 : 10) + attempt) % 12);
  const last = results.length === ids.length;
  const missed = results.filter((right) => !right).length;
  useEffect(() => { heading.current?.focus(); }, [at, answered]);

  async function save(action: StudyAction) {
    setError('');
    try { await updateStudy(lesson.id, action, new Date(), revision); }
    catch { setError('Your progress couldn’t be saved. Try again.'); }
  }
  async function finish() {
    setBusy(true);
    await save({ kind: missed ? 'retry' : 'pass' });
    setBusy(false);
  }
  return <main className="screen inner-screen lesson-screen" id="main-content" tabIndex={-1} style={{ '--subject': subjectById[lesson.subject].tint } as CSSProperties}>
    <a className="back-link" href={`#/learn/${lesson.subject}`}><Icon name="back" />{subjectById[lesson.subject].name}</a>
    <header className="page-heading lesson-heading"><h1>{lesson.title}</h1></header>
    <section className={puzzle ? 'lesson-task puzzle-panel' : 'lesson-task'}>
      <p className="subject-name">Review question {at + 1} of {ids.length}</p>
      <h2 ref={heading} tabIndex={-1}>{answered ? answered.right ? 'Right' : 'Not yet' : skill.title}</h2>
      {answered ? <>
        {answered.puzzle ? <PuzzleFeedback puzzle={answered.puzzle} given={answered.given} /> : <>
          <div className="problem"><MathText text={answered.question.prompt} /></div>
          <div className="worked-answer" role="status"><h3>Worked answer</h3><p><MathText text={answered.question.solution} /></p></div>
        </>}
        {last && <p>{missed ? `You missed ${missed} of ${ids.length}, so this review comes back tomorrow with ${puzzle ? 'different problems' : 'new numbers'}.` : 'All right. This review is done.'}</p>}
        <div className="actions">{last ? <button className="primary" disabled={busy} onClick={() => void finish()}>{missed ? 'Come back tomorrow' : 'Finish the review'}</button>
          : <button className="primary" onClick={() => setAnswered(undefined)}>Next question</button>}</div>
      </> : <><p>Use paper, but no notes. Get all {ids.length} right to pass.</p>
        <AnswerForm key={at} question={question} problem={puzzle && <PuzzleProblem puzzle={puzzle} />} onAnswer={(given) => {
          const right = isRight(question, given);
          setResults([...results, right]); setAnswered({ right, question, puzzle, given });
          if (!results.length) void save({ kind: 'reveal' });
        }}>{() => <button className="primary">Check my answer</button>}</AnswerForm></>}
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  </main>;
}
