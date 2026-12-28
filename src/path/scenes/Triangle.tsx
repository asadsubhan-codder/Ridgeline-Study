import { useState } from 'react';
import { Model, spot, type SceneProps } from './kit';

const given: Record<string, string[]> = { SSS: ['a', 'b', 'c'], SAS: ['b', 'c', 'A'], ASA: ['A', 'B', 'c'], SSA: ['a', 'b', 'A'] };
const spots: Record<string, [number, number]> = { A: [70, 236], B: [414, 236], C: [300, 54], a: [384, 132], b: [160, 132], c: [240, 272] };
const names: Record<string, string> = { A: 'angle A', B: 'angle B', C: 'angle C', a: 'side a', b: 'side b', c: 'side c' };

/** Tap what you know. A side and the angle facing it make a pair, and a pair means the sine law. */
export default function Triangle({ scene, onSeen }: SceneProps) {
  const [known, setKnown] = useState<string[]>(given[scene.known as string] ?? given.SAS);
  const angles = ['A', 'B', 'C'].filter((angle) => known.includes(angle));
  const sides = ['a', 'b', 'c'].filter((side) => known.includes(side));
  const pair = ['A', 'B', 'C'].find((angle) => known.includes(angle) && known.includes(angle.toLowerCase()));
  // Two angles hand you the third for free.
  const later = !pair && angles.length === 2 ? ['A', 'B', 'C'].find((angle) => !known.includes(angle) && known.includes(angle.toLowerCase())) : undefined;
  const result = pair ? `${names[pair]} faces ${names[pair.toLowerCase()]}: a pair. Sine law.`
    : later ? `Two angles give you angle ${later}. It faces side ${later.toLowerCase()}: now you have a pair.`
    : sides.length === 3 || (sides.length === 2 && angles.length === 1) ? 'No pair. Cosine law.' : 'Not enough yet.';
  const toggle = (part: string) => { setKnown(known.includes(part) ? known.filter((item) => item !== part) : [...known, part]); onSeen(); };
  return <Model height={300} says={`You know ${known.map((part) => names[part]).join(', ') || 'nothing'}. ${result}`}
    over={Object.entries(spots).map(([part, [x, y]]) => <button key={part} type="button" className="spot" style={spot(x, y, 300)} aria-label={names[part]} aria-pressed={known.includes(part)} onClick={() => toggle(part)} />)}
    controls={<p className={pair || later ? 'readout good' : 'readout'}>{result}</p>}>
    <path className="tri" d="M70 236H414L300 54Z" />
    {(pair ?? later) && <path className="height" d={`M${spots[(pair ?? later)!].join(' ')}L${spots[(pair ?? later)!.toLowerCase()].join(' ')}`} />}
    {Object.entries(spots).map(([part, [x, y]]) => <g key={part}>
      <circle className={known.includes(part) ? 'ball-fill' : 'no-cell'} cx={x} cy={y} r="21" />
      <text className="big" x={x} y={y + 8} textAnchor="middle">{part}</text>
    </g>)}
  </Model>;
}
