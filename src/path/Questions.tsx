import { useState } from 'react';
import { updatePath } from '../data/db';
import type { StudyState } from '../domain/study';
import { MathText } from '../screens/Lesson';
import { allSteps } from './all';
import { Columns, Compare, figureOf, Sheet, Typed, Verdict, Worked } from './Ask';
import { applyPath, unit1Waiting, warmups } from './engine';
import { localDate } from '../domain/time';
import { answeredToday, fixSet } from './weak';

/** One question, or three, asked cold. The list is picked once, when the screen opens. */
export function Questions({ count, state, fix = false, first = false }: { count: number; state: StudyState; fix?: boolean; /** The Unit 1 questions of the break. */ first?: boolean }) {
  const [list] = useState(() => first ? unit1Waiting(state, localDate(new Date())) : fix ? fixSet(allSteps, state, new Date()) : warmups(allSteps, state, new Date(), undefined, count));
  // Fixing misses carries on after a reload at the first one not answered today.
  const [at, setAt] = useState(() => fix ? answeredToday(list, state, new Date()) : 0);
  const [answer, setAnswer] = useState<{ right: boolean; given: string[] }>();
  const [error, setError] = useState('');
  const item = list[at];
  const table = <a className="ball-button foot" href="#/today">Back to the table</a>;
  if (!item) return <Sheet view="end"><Columns>
    <h1 tabIndex={-1}>{list.length ? 'That counts.' : 'Nothing to ask yet.'}</h1>
    <p className="prompt">{list.length ? 'You can stop here.' : 'Questions show up here once you’ve finished something.'}</p>{table}
  </Columns></Sheet>;

  async function answered(right: boolean, given: string[]) {
    try {
      await updatePath((current) => applyPath(current, { kind: 'cold', question: item.id, right }, new Date()));
      setAnswer({ right, given });
      setError('');
    } catch { setError('That couldn’t be saved. Try again.'); }
  }

  // Scorekeeper questions are asked on the green table.
  const world = /^(e\d|old:(?!mcr))/.test(item.id) ? 'eng' : 'math';

  return <Sheet view={`${at}:${!!answer}`} world={world} progress={(at + (answer ? 1 : 0)) / list.length}><Columns side={figureOf(item.figure)}>
    <h1 tabIndex={-1}>{count === 1 ? 'Just one question' : `Question ${at + 1} of ${list.length}`}</h1>
    {fix && !answer && <p className="slip">Write your first line before you touch the boxes.</p>}
    {answer ? <>
      <p className="prompt"><MathText text={item.question.prompt} /></p>
      <Verdict right={answer.right} />
      <Compare question={item.question} given={answer.given} />
      {!answer.right && item.slip && <p className="slip">{item.slip}</p>}
      <Worked text={item.question.solution} />
      <button className="ball-button foot" type="button" onClick={() => { setAnswer(undefined); setAt(at + 1); }}>Next</button>
    </> : <Typed key={item.id} question={item.question} before={item.start && <div className="started"><p>Already done for you:</p><ul>{item.start.map((line) => <li key={line}><MathText text={line} /></li>)}</ul></div>} onAnswer={(right, given) => void answered(right, given)} />}
    {error && <p className="problem-note" role="alert">{error}</p>}
  </Columns></Sheet>;
}
