import { useEffect, useRef, useState, type Ref } from 'react';
import { isRight } from '../data/checks';
import type { Puzzle, PuzzleSet } from '../data/puzzles-sensors';
import { ladderProgress, type SkillWork } from '../domain/check';
import { CircuitFigure } from '../ui/CircuitFigure';
import { AnswerForm } from './AnswerForm';
import { MathText } from './Lesson';

export function PuzzleProblem({ puzzle, heading }: { puzzle: Puzzle; heading?: Ref<HTMLHeadingElement> }) {
  return <>
    {heading ? <h4 ref={heading} className="quiet puzzle-kind" tabIndex={-1}>{puzzle.kind}</h4> : <small className="quiet">{puzzle.kind}</small>}
    <div className="problem"><MathText text={puzzle.prompt} /></div>
    {puzzle.figure && <CircuitFigure figure={puzzle.figure} />}
  </>;
}

export function PuzzleFeedback({ puzzle, given }: { puzzle: Puzzle; given: readonly string[] }) {
  const matches = (part: Puzzle['parts'][number], answer: string) => isRight({ ...puzzle, parts: [part], anyOrder: false }, [answer]);
  const remaining = [...puzzle.parts];
  const expected = puzzle.anyOrder ? given.map((answer) => {
    const at = remaining.findIndex((part) => matches(part, answer));
    return at < 0 ? undefined : remaining.splice(at, 1)[0];
  }).map((part) => part ?? remaining.shift()!) : puzzle.parts;
  return <>
    <PuzzleProblem puzzle={puzzle} />
    <ul className="puzzle-comparison">{expected.map((part, i) => <li key={i}>
      <strong>{matches(part, given[i]) ? 'Right' : 'Not yet'}</strong>{' '}
      <MathText text={puzzle.parts[i].label} />
      <div>Your answer <span>{given[i]}</span></div>
      <div>Correct answer <span><MathText text={String(part.value)} /></span></div>
    </li>)}</ul>
    <div className="worked-answer"><h3>Worked answer</h3><p><MathText text={puzzle.solution} /></p></div>
  </>;
}

export function Ladder({ puzzles, marks, onMark }: { puzzles: PuzzleSet; marks: SkillWork['marks']; onMark: (key: string, right: boolean) => Promise<boolean> }) {
  const { solved, next } = ladderProgress(puzzles.ladder, marks);
  const [result, setResult] = useState<{ key: string; right: boolean; puzzle: Puzzle; given: string[] }>();
  const [saving, setSaving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [result]);
  return <>
    <p className="quiet">{solved} of {puzzles.ladder.length} solved</p>
    {result ? <>
      <h4 ref={heading} tabIndex={-1}>{result.right ? 'Right' : 'Not yet'}</h4>
      <PuzzleFeedback puzzle={result.puzzle} given={result.given} />
      {!result.right && <p>Find the first line where your thinking was different. This idea comes back later in a new form.</p>}
      <div className="actions"><button className="primary" disabled={marks[result.key] === undefined} onClick={() => setResult(undefined)}>{next ? 'Next problem' : 'Finish practice'}</button></div>
    </> : next ? <AnswerForm key={next.key} question={next.puzzle} problem={<PuzzleProblem puzzle={next.puzzle} heading={heading} />} onAnswer={async (given) => {
        if (saving) return;
        setSaving(true);
        const right = isRight(next.puzzle, given);
        if (await onMark(next.key, right)) setResult({ ...next, right, given });
        setSaving(false);
      }}>{() => <button className="primary" disabled={saving}>Check my answer</button>}</AnswerForm>
    : <h4 ref={heading} tabIndex={-1}>Practice complete</h4>}
  </>;
}
