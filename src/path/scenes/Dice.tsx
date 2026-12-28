import { useState } from 'react';
import { Model, num, Slider, type SceneProps } from './kit';

/** random(low, high): bars for what came up in 60 rolls, and an empty place where high would be. */
export default function Dice({ scene, onSeen }: SceneProps) {
  const low = num(scene.low, 1);
  const [high, setHigh] = useState(num(scene.high, 6));
  const [rolls, setRolls] = useState<number[]>([]);
  const places = Array.from({ length: 9 }, (_, i) => low + i);
  const count = (value: number) => rolls.filter((roll) => roll === value).length;
  const most = Math.max(1, ...places.map(count));
  function roll() { setRolls(Array.from({ length: 60 }, () => low + Math.floor(Math.random() * (high - low)))); onSeen(); }
  return <Model height={270} says={rolls.length ? `60 rolls: ${places.slice(0, high - low + 1).map((value) => `${value} came up ${count(value)} times`).join(', ')}.` : 'Nothing rolled yet.'}
    controls={<>
      <p className="readout">random({low}, {high})</p>
      <Slider label="The second number" value={high} min={low + 1} max={low + 8} show={`${high}`} onChange={(next) => { setHigh(next); setRolls([]); }} />
      <button type="button" className="step-button" onClick={roll}>Roll 60 times</button>
    </>}>
    <path className="axis" d="M14 214H466" />
    {places.map((value, i) => {
      const x = 20 + i * 50, tall = count(value) / most * 160;
      return <g key={value} className={value > high ? 'unseen' : undefined}>
        {value < high && tall > 0 && <text className="halo" x={x + 20} y={206 - tall} textAnchor="middle">{count(value)}</text>}
        <text className="big" x={x + 20} y="244" textAnchor="middle">{value}</text>
        {value < high && tall > 0 && <rect className="tile-square" x={x} y={214 - tall} width="40" height={tall} />}
        {value === high && <rect className="tile-missing" x={x} y="164" width="40" height="50" />}
        {value === high && <text className="note" x={x + 20} y="264" textAnchor="middle">never</text>}
      </g>;
    })}
  </Model>;
}
