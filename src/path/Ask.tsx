/** The pieces every question screen shares: the paper itself, the verdict and one typed question. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { isRight, type CheckQuestion } from '../data/checks';
import { AnswerForm } from '../screens/AnswerForm';
import { MathText } from '../screens/Lesson';
import { CircuitFigure } from '../ui/CircuitFigure';
import type { Figure } from '../data/puzzles-sensors';

/** The sheet on the table. The ball rolls along its bottom line and crosses the net halfway. */
export function Sheet({ progress, view, world = 'math', children }: { progress?: number; /** Changes when a new screen starts. */ view: string; /** Which colours: the Math table or the scorekeeper's. */ world?: 'math' | 'eng'; children: ReactNode }) {
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sheet = body.current;
    if (!sheet) return;
    sheet.scrollTo(0, 0);
    sheet.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
    // On a phone a miss starts at the verdict, not at the drawing above it.
    const miss = sheet.querySelector('.verdict.notyet');
    if (miss && window.matchMedia('(max-width: 650px)').matches) sheet.scrollTop = miss.getBoundingClientRect().top - sheet.getBoundingClientRect().top - 56;
  }, [view]);
  // A slider shows its ring for the keyboard, not after a mouse or a finger.
  const touched = (target: EventTarget) => { if (target instanceof HTMLInputElement && target.type === 'range') target.dataset.pointer = ''; };
  const keyed = (target: EventTarget) => { if (target instanceof HTMLElement) delete target.dataset.pointer; };
  return <div className="go" data-world={world} onPointerDownCapture={(event) => touched(event.target)} onKeyDownCapture={(event) => keyed(event.target)}>
    <main className="sheet" id="main-content" tabIndex={-1}>
      <a className="close" href="#/today" aria-label="Close. Your place is saved."><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></a>
      <div className="sheet-body" ref={body}>{children}</div>
      {progress !== undefined && <div className="rally" role="progressbar" aria-label="How far through tonight’s step" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
        <span className="rally-net" /><span className="rally-ball" style={{ left: `calc(8px + (100% - 38px) * ${progress})` }} />
      </div>}
    </main>
  </div>;
}

export function Columns({ side, children }: { side?: ReactNode; children: ReactNode }) {
  return side ? <div className="columns"><div className="column-side">{side}</div><div className="column-ask">{children}</div></div>
    : <div className="column-one">{children}</div>;
}

export const figureOf = (figure?: Figure) => figure && <CircuitFigure figure={figure} />;

export function Verdict({ right }: { right: boolean }) {
  return <p className={right ? 'verdict right' : 'verdict notyet'} role="status">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={right ? 'M4 13l5 5L20 7' : 'M12 5v9M12 18v1'} /></svg>
    {right ? 'Right' : 'Not yet'}
  </p>;
}

export function Worked({ text }: { text: string }) {
  return <div className="worked"><h2>Worked answer</h2><p><MathText text={text} /></p></div>;
}

/** What was typed, beside what was expected, for the parts that missed. */
export function Compare({ question, given }: { question: CheckQuestion; given?: readonly string[] }) {
  if (!given || question.anyOrder) return null;
  if (given.every((value) => !value.trim())) return <div className="compare">
    <p>You left these blank.</p>
    <ul>{question.parts.map((part, i) => <li key={i}><MathText text={part.label} />: <strong><MathText text={String(part.value)} /></strong></li>)}</ul>
  </div>;
  const missed = question.parts.flatMap((part, i) => isRight({ ...question, parts: [part] }, [given[i]]) ? [] : [{ part, given: given[i] }]);
  if (!missed.length) return null;
  return <ul className="compare">{missed.map(({ part, given: said }, i) => <li key={i}>
    <MathText text={part.label} />: {said.trim() ? <>you put <s>{said}</s></> : 'you left it blank'}, it’s <strong><MathText text={String(part.value)} /></strong>
  </li>)}</ul>;
}

/** One question with typed answers. */
export function Typed({ question, onAnswer, before }: { question: CheckQuestion; before?: ReactNode; onAnswer: (right: boolean, given: string[]) => void }) {
  return <AnswerForm question={question} problem={<>{before}<p className="prompt"><MathText text={question.prompt} /></p></>} onAnswer={(given) => onAnswer(isRight(question, given), given)}>
    {() => <button className="ball-button foot" type="submit">Check</button>}
  </AnswerForm>;
}

export function useGiven() {
  const [given, setGiven] = useState<Record<string, string[]>>({});
  return [given, (key: string, value: string[]) => setGiven((old) => ({ ...old, [key]: value }))] as const;
}
