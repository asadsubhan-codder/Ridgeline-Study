import { useState } from 'react';
import { Model, num, type SceneProps } from './kit';

export const segmentsFor = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
const paths: Record<string, string> = { a: 'M12 6h56', b: 'M74 12v52', c: 'M74 76v52', d: 'M12 134h56', e: 'M6 76v52', f: 'M6 12v52', g: 'M12 70h56' };
const places: Record<string, [number, number]> = { a: [40, -8], b: [92, 44], c: [92, 108], d: [40, 164], e: [-12, 108], f: [-12, 44], g: [40, 60] };

export default function Digit({ scene, onSeen }: SceneProps) {
  const [value, setValue] = useState(Math.min(9, Math.max(0, Math.round(num(scene.start, 0)))));
  const bits = value.toString(2).padStart(4, '0');
  const lit = segmentsFor[value];
  const set = (next: number) => { setValue((next + 10) % 10); onSeen(); };
  return <Model height={280} says={`${value}: bits ${bits}, segments ${lit.split('').join(' ')} are on.`}
    controls={<div className="stepper">
      <button type="button" className="step-button" onClick={() => set(value - 1)}>One less</button>
      <b>{value}</b>
      <button type="button" className="step-button" onClick={() => set(value + 1)}>One more</button>
    </div>}>
    {bits.split('').map((bit, i) => <g key={i}>
      <circle className={bit === '1' ? 'ball-fill' : 'no-cell'} cx="40" cy={54 + i * 58} r="20" />
      <text className="big" x="40" y={62 + i * 58} textAnchor="middle">{bit}</text>
      <text className="quiet-text" x="74" y={60 + i * 58}>{[8, 4, 2, 1][i]}s</text>
    </g>)}
    <path className="ghost" d="M130 140H228m-14-10 14 10-14 10" />
    <rect className="keeper-face" x="262" y="28" width="164" height="224" rx="12" />
    <g transform="translate(304 70)">
      {Object.entries(paths).map(([name, d]) => <path key={name} className={lit.includes(name) ? 'seg on' : 'seg'} d={d} />)}
      {Object.entries(places).map(([name, [x, y]]) => <text key={name} className={lit.includes(name) ? 'seg-name on' : 'seg-name'} x={x} y={y + 6} textAnchor="middle">{name}</text>)}
    </g>
  </Model>;
}
