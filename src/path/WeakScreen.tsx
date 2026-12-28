import { useState } from 'react';
import { updatePath } from '../data/db';
import type { StudyState } from '../domain/study';
import { MathText } from '../screens/Lesson';
import { allSteps } from './all';
import { Columns, Compare, figureOf, Sheet, Typed, Verdict, Worked } from './Ask';
import { applyPath } from './engine';
import { boxNames } from './marking';
import { weakSet } from './weak';

export function WeakScreen({ state }: { state: StudyState }) {
  // Picked once, when the screen opens. A reload carries on at the first one not answered today.
  const [set] = useState(() => weakSet(allSteps, state, new Date()));
  const [at, setAt] = useState(() => {
    const today = new Date().toLocaleDateString('en-CA');
    const open = set?.questions.findIndex(({ problem }) => !state.path?.cold[problem.id]?.some((entry) => entry.day === today)) ?? -1;
    return open < 0 ? set?.questions.length ?? 0 : open;
  });
  const [answer, setAnswer] = useState<{ right: boolean; given: string[] }>();
  const [error, setError] = useState('');
  const item = set?.questions[at];
  if (!set || !item) return <Sheet view="end"><div className="column-one">
    <h1 tabIndex={-1}>{set ? 'That’s both of them.' : 'Every box is solid.'}</h1>
    <p className="prompt">{set ? 'You can stop here.' : 'Day off. Nothing is waiting.'}</p>
    <a className="ball-button foot" href="#/today">Back to the table</a>
  </div></Sheet>;
  const problem = item.problem;

  async function answered(right: boolean, given: string[]) {
    try {
      await updatePath((current) => applyPath(current, { kind: 'cold', question: problem.id, right }, new Date()));
      setAnswer({ right, given });
      setError('');
    } catch { setError('That couldn’t be saved. Try again.'); }
  }

  return <Sheet view={`${at}:${!!answer}`} world={item.box.startsWith('e') ? 'eng' : 'math'} progress={(at + (answer ? 1 : 0)) / set.questions.length}><Columns side={figureOf(problem.figure)}>
    <h1 tabIndex={-1}>{boxNames[item.box]}</h1>
    <p className="hint">Question {at + 1} of {set.questions.length}</p>
    {answer ? <>
      <p className="prompt"><MathText text={problem.prompt} /></p>
      <Verdict right={answer.right} />
      {!answer.right && <><Compare question={problem} given={answer.given} />{problem.slip && <p className="slip">{problem.slip}</p>}</>}
      <Worked text={problem.solution} />
      <button className="ball-button foot" type="button" onClick={() => { setAnswer(undefined); setAt(at + 1); }}>Next</button>
    </> : <Typed key={problem.id} question={problem} onAnswer={(right, given) => void answered(right, given)} />}
    {error && <p className="problem-note" role="alert">{error}</p>}
  </Columns></Sheet>;
}
