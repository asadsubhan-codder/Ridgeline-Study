/** Every live model with sample settings. Reachable only while developing, at #/models. */
import { useState } from 'react';
import { CodeBox } from './CodeBox';
import { Columns, Sheet } from './Ask';
import { scenes } from './scenes';
import type { Scene } from './types';

export const samples: readonly Scene[] = [
  { type: 'light', supply: 5, bright: 2.5, dark: 40, fixed: 10, sensor: 'top' },
  { type: 'npn', supply: 5, gain: 100, baseR: 10, loadR: 220 },
  { type: 'threshold', light: 820, covered: 210, start: 920 },
  { type: 'wave', readings: [800, 790, 240, 200, 190, 230, 800, 810, 180, 220, 790, 800], threshold: 500 },
  { type: 'square', b: 6, c: 5 }, { type: 'parabola', a: 1, h: 2, k: -4, drag: ['a', 'h', 'k'] },
  { type: 'circle', start: 150, show: ['sin', 'cos', 'pair'] }, { type: 'swing', angle: 35, side: 10, start: 7 },
  { type: 'map', names: ['A', 'B', 'C'], ones: [3, 5, 6, 7] }, { type: 'binary', bits: 4, start: 7 }, { type: 'gate', gate: 'NAND', a: 'Left', b: 'Right' },
  { type: 'digit', start: 5 }, { type: 'crossing', a: 1, b: -2, c: -3, m: 1, start: 2 }, { type: 'root', n: 72 },
  { type: 'mirror', a: 1, h: 2, k: -1, side: 'right' }, { type: 'powers', base: 2, from: -3, to: 4, half: false },
  { type: 'growth', a: 2, b: 2, c: -3 }, { type: 'decay', start: 80, half: 6, unit: 'hours' }, { type: 'hole', holeAt: 2, wallAt: -1 },
  { type: 'twosides', id: 'split' }, { type: 'triangle', known: 'SSA' },
  { type: 'machine', shift: 1, times: 2, add: -3 }, { type: 'unroll' }, { type: 'sinefit' }, { type: 'lcd', start: 11 }, { type: 'dice', low: 1, high: 6 }, { type: 'knobs', target: 428 },
];

const sampleCode = {
  task: 'Count one point each time the hand arrives.', blankHint: 'Change the if so a hand that stays only counts once.',
  given: 'int score = 0;\nbool wasCovered = false;\n\nvoid loop() {\n  int light = analogRead(A0);\n  bool covered = light < 500;\n  if (covered) {\n    score++;\n  }\n  wasCovered = covered;\n}\n',
  tests: [{ name: 'One slow wave', readings: [800, 200, 210, 190, 800], expect: [0, 1, 1, 1, 1], say: 'Your score goes up on every look. Count only when it changes.' }],
};

export default function Models() {
  const pick = () => window.location.hash.split('/')[2] ?? 'light';
  const [type, setType] = useState(pick);
  const sample = samples.find((item) => item.type === type);
  const Scene = sample && scenes[sample.type];
  return <Sheet view={type}>
    {type === 'code' ? <CodeBox task={sampleCode} onSave={() => {}} onDone={() => {}} />
      : <Columns side={Scene && <Scene key={type} scene={sample} onSeen={() => {}} />}>
        <h1 tabIndex={-1}>{type}</h1>
        <p className="prompt">Sample settings.</p>
        <select aria-label="Model" value={type} onChange={(event) => { setType(event.target.value); window.location.hash = `#/models/${event.target.value}`; }}>
          {[...samples.map((item) => item.type), 'code'].map((item) => <option key={item}>{item}</option>)}
        </select>
      </Columns>}
  </Sheet>;
}
