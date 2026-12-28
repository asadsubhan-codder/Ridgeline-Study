import { useState } from 'react';
import { Model, num, type SceneProps } from './kit';

const row = 'Score: ';
/** Prints over what is already there, letter by letter, the way the real screen does. */
export const printOver = (old: string, text: string, from = 0) => (old.padEnd(16).slice(0, from) + text + old.padEnd(16).slice(from + text.length)).slice(0, 16);

/** A 16 by 2 screen that keeps every letter until another one lands on it. */
export default function Lcd({ scene, onSeen }: SceneProps) {
  const start = num(scene.start, 11);
  const [score, setScore] = useState(start);
  const [space, setSpace] = useState(false);
  const [shown, setShown] = useState(() => printOver('', `${row}${start}`));
  function lose() {
    const next = score - 1;
    setScore(next);
    setShown(printOver(shown, `${row}${next}${space ? ' ' : ''}`));
    if (next < 10) onSeen();
  }
  function flip() { setSpace(!space); setScore(start); setShown(printOver('', `${row}${start}`)); }
  const cell = (i: number) => 28 + i * 26.5;
  return <Model height={250} says={`score is ${score}. The screen shows ${shown.trim()}.`}
    controls={<>
      <button type="button" className="step-button" onClick={lose} disabled={score === 0}>Take a point away</button>
      <button type="button" className="step-button" onClick={flip} aria-pressed={space}>{space ? 'Leave out the space' : 'Print a space after it'}</button>
    </>}>
    <rect className="keeper-face" x="8" y="16" width="464" height="128" rx="10" />
    {[0, 1].map((line) => Array.from({ length: 16 }, (_, i) => <g key={`${line}${i}`}>
      <rect className={line === 0 && shown[i] !== ' ' ? 'lamp' : 'yes-cell'} x={cell(i)} y={32 + line * 50} width="24" height="44" rx="2" />
      {line === 0 && <text className="big" x={cell(i) + 12} y="63" textAnchor="middle">{shown[i]}</text>}
    </g>))}
    <text x="28" y="186">In the code</text><text className="big" x="28" y="218">score is {score}</text>
    <text x="452" y="186" textAnchor="end">People read</text><text className={Number(shown.slice(7)) === score ? 'big' : 'big height-text'} x="452" y="218" textAnchor="end">{shown.slice(7).trim()}</text>
  </Model>;
}
