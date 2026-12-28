import { useEffect, useRef, useState } from 'react';
import { updatePath } from '../data/db';
import type { PaperRecord, StudyState } from '../domain/study';
import { localDate } from '../domain/time';
import { MathText } from '../screens/Lesson';
import { allSteps } from './all';
import { Columns, Compare, Sheet, Worked } from './Ask';
import { boxes, builtParts, fixDay } from './engine';
import { Keeper } from './Keeper';
import { boxNames, byBox, handIn, notLearned, savePaper, worstMiss } from './marking';
import { Paper as ExamSheet } from './Paper';
import { papers, type Paper } from './papers';

export function PaperScreen({ id, state, now }: { id: string; state: StudyState; now: Date }) {
  const paper = papers.find((item) => item.id === id);
  if (!paper) return <Sheet view="missing"><div className="column-one"><h1 tabIndex={-1}>That paper doesn’t exist.</h1><a className="ball-button foot" href="#/today">Back to the table</a></div></Sheet>;
  return <Sitting key={paper.id} paper={paper} state={state} now={now} />;
}

function Sitting({ paper, state, now }: { paper: Paper; state: StudyState; now: Date }) {
  const saved = state.path?.papers?.[paper.id];
  // The copy on screen leads. It is written to storage as it changes.
  const [record, setRecord] = useState<PaperRecord | undefined>(saved);
  const [clock, setClock] = useState(true);
  const [asking, setAsking] = useState(false);
  const [fixing, setFixing] = useState(false);
  const [error, setError] = useState('');
  const latest = useRef(record);
  latest.current = record;

  const write = (next: PaperRecord) => updatePath((current) => savePaper(current, paper.id, next))
    .then(() => setError(''), () => setError('That couldn’t be saved. Keep this page open and try again.'));
  function change(next: PaperRecord) {
    latest.current = next;
    setRecord(next);
    void write(next);
  }

  const running = !!record && !record.doneOn && !saved?.doneOn;
  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const tick = () => {
      const at = Date.now();
      const current = latest.current!;
      // A closed or sleeping laptop doesn't eat the time.
      const seconds = current.seconds + (document.hidden ? 0 : Math.min(2, (at - last) / 1000));
      last = at;
      latest.current = { ...current, seconds };
      setRecord(latest.current);
    };
    const keep = () => { if (latest.current && !latest.current.doneOn) void write(latest.current); };
    const second = window.setInterval(tick, 1000);
    const often = window.setInterval(keep, 5000);
    document.addEventListener('visibilitychange', keep);
    window.addEventListener('pagehide', keep);
    return () => {
      window.clearInterval(second);
      window.clearInterval(often);
      document.removeEventListener('visibilitychange', keep);
      window.removeEventListener('pagehide', keep);
      keep();
    };
  }, [running]);

  if (saved?.doneOn) return <Marked paper={paper} record={saved} state={state} now={now} fixing={fixing} onFix={() => setFixing(true)} />;

  const late = paper.id === 'paper3' && localDate(now) === fixDay;
  const world = paper.id === 'epaper' ? 'eng' : 'math';
  if (!record) return <Sheet view="cover" world={world}><div className="column-one cover">
    <h1 tabIndex={-1}>{paper.title}</h1>
    <p className="cover-time">{late ? 'Do any five questions, 30 minutes' : `${paper.minutes} minutes, ${paper.questions.length} questions`}</p>
    <p className="prompt">Phone away. Paper and pencil. No notes.</p>
    <p>Nothing is marked until you hand it in. You can skip a question, flag it and come back.</p>
    <button className="ball-button foot" type="button" onClick={() => change({ answers: {}, seconds: 0, startedOn: localDate(new Date()), at: 0, flagged: [], ...(late ? { short: true } : {}) })}>Start the clock</button>
  </div></Sheet>;

  const at = Math.min(record.at ?? 0, paper.questions.length - 1);
  const question = paper.questions[at];
  const given = record.answers[question.id] ?? [];
  const flagged = record.flagged ?? [];
  const answered = (qid: string) => !!record.answers[qid]?.some((value) => value.trim() !== '');
  const blanks = paper.questions.filter(({ id }) => !answered(id)).length;
  const left = Math.ceil(((record.short ? 30 : paper.minutes) * 60 - record.seconds) / 60);
  const go = (next: number) => { setAsking(false); change({ ...latest.current!, at: next }); };
  const set = (i: number, value: string) => change({ ...latest.current!, answers: { ...latest.current!.answers, [question.id]: question.parts.map((_, part) => part === i ? value : given[part] ?? '') } });
  const flag = () => change({ ...latest.current!, flagged: flagged.includes(question.id) ? flagged.filter((item) => item !== question.id) : [...flagged, question.id] });
  async function finish() {
    // Five is all the short sitting asks for.
    if (blanks > 0 && !asking && !(record!.short && paper.questions.length - blanks >= 5)) { setAsking(true); return; }
    const final = latest.current!;
    try { await updatePath((current) => handIn(current, paper, final, new Date())); }
    catch { setError('The paper couldn’t be handed in. Try again.'); }
  }

  return <Sheet view={question.id} world={world}>
    <div className="column-one paper-page">
      <div className="paper-head">
        <nav className="strip" aria-label="Questions">{paper.questions.map((item, i) => <button key={item.id} type="button" onClick={() => go(i)} aria-current={i === at ? 'step' : undefined}
          className={`${answered(item.id) ? 'answered' : ''}${flagged.includes(item.id) ? ' flagged' : ''}`}
          aria-label={`Question ${i + 1}, ${answered(item.id) ? 'answered' : 'blank'}${flagged.includes(item.id) ? ', flagged' : ''}`}>{i + 1}</button>)}</nav>
        <p className="paper-clock">
          {clock && <span role="timer">{left > 0 ? `${left} min left` : 'Time’s up. Finish your line, then hand it in.'}</span>}
          <button type="button" onClick={() => setClock(!clock)}>{clock ? 'Hide clock' : 'Show clock'}</button>
        </p>
      </div>
      <h1 tabIndex={-1}>Question {at + 1}<small>{question.marks} marks</small></h1>
      {notLearned(state, question) && <p className="slip">You haven’t done this one yet. Try it or skip it.</p>}
      <p className="prompt"><MathText text={question.prompt} /></p>
      <div className="answer-form" key={question.id}><div className="answer-parts">{question.parts.map((part, i) => <label key={i}>
        <span><MathText text={part.label} /></span>
        {'options' in part ? <select value={given[i] ?? ''} onChange={(event) => set(i, event.target.value)}><option value="">?</option>{part.options.map((option) => <option key={option}>{option}</option>)}</select>
          : <input autoComplete="off" maxLength={200} className={'text' in part ? 'letters' : undefined} value={given[i] ?? ''} onChange={(event) => set(i, event.target.value)} />}
      </label>)}</div>
        {question.parts.some((part) => !('options' in part) && !('text' in part)) && <p className="quiet">Type numbers such as -3, 0.5 or 1/2.</p>}
      </div>
      {asking && <p className="slip" role="alert">{blanks} {blanks === 1 ? 'question is' : 'questions are'} blank. Press hand it in again if that’s all right.</p>}
      {error && <p className="slip" role="alert">{error}</p>}
      <div className="paper-moves">
        <button type="button" className="plain-button" onClick={() => go(at - 1)} disabled={at === 0}>Back</button>
        <button type="button" className="plain-button" aria-pressed={flagged.includes(question.id)} onClick={flag}>{flagged.includes(question.id) ? 'Flagged' : 'Flag it'}</button>
        {at < paper.questions.length - 1 ? <>
          <button type="button" className="plain-button hand-in" onClick={() => void finish()}>Hand it in</button>
          <button type="button" className="ball-button" onClick={() => go(at + 1)}>Next</button>
        </> : <button type="button" className="ball-button hand-in" onClick={() => void finish()}>Hand it in</button>}
      </div>
    </div>
  </Sheet>;
}

function Marked({ paper, record, state, now, fixing, onFix }: { paper: Paper; record: PaperRecord; state: StudyState; now: Date; fixing: boolean; onFix: () => void }) {
  const miss = worstMiss(paper, record);
  const world = paper.id === 'epaper' ? 'eng' : 'math';
  if (fixing && miss) return <Sheet view="fix" world={world}><div className="column-one">
    <h1 tabIndex={-1}>Fix one</h1>
    <p className="prompt"><MathText text={miss.prompt} /></p>
    <Compare question={miss} given={miss.parts.map((_, i) => record.answers[miss.id]?.[i] ?? '')} />
    <Worked text={miss.solution} />
    <a className="ball-button foot" href="#/today">Done</a>
  </div></Sheet>;
  const side = paper.id === 'epaper' ? <div className="done-table"><Keeper built={builtParts(state, now)} compact /></div> : <div className="filling-sheet"><ExamSheet boxes={boxes(allSteps, state)} /></div>;
  return <Sheet view="marked" world={world}><Columns side={side}>
    <h1 tabIndex={-1}>Handed in.</h1>
    <p>Marks by box. Each one tells you where to look next.</p>
    {!!record.unseen?.length && <p className="hint">Questions on steps you haven’t done only count if you got them right.</p>}
    <table className="marks"><tbody>{byBox(paper, record).map(({ box, got, of }) => <tr key={box}><th scope="row">{boxNames[box] ?? box}</th><td>{got} of {of}</td></tr>)}</tbody></table>
    {miss ? <button className="ball-button foot" type="button" onClick={onFix}>Fix one</button> : <a className="ball-button foot" href="#/today">Done</a>}
  </Columns></Sheet>;
}
