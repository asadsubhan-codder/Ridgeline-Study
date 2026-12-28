import { useState } from 'react';
import { Model, num, Slider, type SceneProps } from './kit';

/** 1 for A, 2 for B, 0 for nobody: closest to the target without going over. */
export function winnerOf(a: number, b: number, target: number): 0 | 1 | 2 {
  const inA = a <= target, inB = b <= target;
  if (inA && (!inB || a > b)) return 1;
  return inB && (!inA || b > a) ? 2 : 0;
}

/** Two knobs, a line nobody may cross, and a lamp for the winner. */
export default function Knobs({ scene, onSeen }: SceneProps) {
  const target = num(scene.target, 428);
  const [values, setValues] = useState<[number, number]>([300, 200]);
  const winner = winnerOf(values[0], values[1], target);
  const x = (value: number) => 60 + value / 1023 * 400;
  function move(player: 0 | 1, next: number) {
    setValues(player ? [values[0], next] : [next, values[1]]);
    if (next > target) onSeen();
  }
  return <Model height={250} says={`A has ${values[0]} and B has ${values[1]}. ${winner ? `${'AB'[winner - 1]} wins.` : 'Nobody wins.'}`}
    controls={(['A', 'B'] as const).map((name, i) => <Slider key={name} label={`Knob ${name}`} value={values[i]} min={0} max={1023} show={`${values[i]}`} onChange={(next) => move(i as 0 | 1, next)} />)}>
    {(['A', 'B'] as const).map((name, i) => {
      const y = 56 + i * 76, over = values[i] > target;
      return <g key={name}>
        <text className="big" x="12" y={y + 28}>{name}</text>
        <rect className="track" x="60" y={y} width="400" height="40" rx="4" />
        <rect className={over ? 'tile-missing' : 'tile-square'} x="60" y={y} width={Math.max(3, x(values[i]) - 60)} height="40" rx="4" />
        <circle className={winner === i + 1 ? 'lamp' : 'dot open'} cx="42" cy={y + 20} r="9" />
        {over && <text className="note" x="452" y={y + 27} textAnchor="end">out</text>}
      </g>;
    })}
    <path className="limit" d={`M${x(target)} 36V188`} />
    <text className="halo height-text" x={x(target)} y="26" textAnchor="middle">{target}</text>
    <text className="big" x="240" y="228" textAnchor="middle">{winner ? `${'AB'[winner - 1]} wins` : 'Nobody wins'}</text>
  </Model>;
}
