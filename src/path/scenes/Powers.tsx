import { useState } from 'react';
import { Model, num, say, type SceneProps } from './kit';

const show = (base: number, power: number) => {
  const size = base ** Math.abs(power);
  if (Math.abs(size - Math.round(size)) < 1e-9) return power < 0 && size !== 1 ? `1/${Math.round(size)}` : String(Math.round(size));
  return say(base ** power, 3);
};
const written = (power: number) => Number.isInteger(power) ? say(power) : `${power < 0 ? '−' : ''}${Math.abs(power) * 2}/2`;

export default function Powers({ scene, onSeen }: SceneProps) {
  const base = num(scene.base, 2), from = num(scene.from, -3), to = num(scene.to, 4);
  const step = scene.half ? .5 : 1;
  const [power, setPower] = useState(to);
  const divide = step === 1 ? say(base) : `√${say(base)}`;
  const shown = [power - step, power, power + step].filter((item) => item >= from && item <= to);
  const move = (next: number) => { setPower(next); if (next <= 0) onSeen(); };
  return <Model height={220} says={`${say(base)} to the power ${written(power)} is ${show(base, power)}.`}
    onDrag={(px) => { const next = Math.round((from + (px - 30) / 420 * (to - from)) / step) * step; if (next >= from && next <= to) move(next); }}
    controls={<div className="stepper">
      <button type="button" className="step-button" disabled={power <= from} onClick={() => move(power - step)}>Step left, ÷ {divide}</button>
      <button type="button" className="step-button" disabled={power >= to} onClick={() => move(power + step)}>Step right, × {divide}</button>
    </div>}>
    {shown.map((item) => {
      const x = 240 + (item - power) / step * 160;
      return <g key={item} className={item === power ? undefined : 'beside'}>
        <rect className={item === power ? 'tile-strip' : 'tile-square'} x={x - 70} y="30" width="140" height="110" rx="6" />
        <text className="big" x={x} y="72" textAnchor="middle">{say(base)}<tspan className="sup" dy="-12">{written(item)}</tspan></text>
        <text className="huge" x={x} y="124" textAnchor="middle">{show(base, item)}</text>
      </g>;
    })}
    <path className="axis" d="M30 180H450" />
    {Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step).map((item) => <g key={item}>
      <circle className={item === power ? 'handle' : 'no-cell'} cx={30 + (item - from) / (to - from) * 420} cy="180" r={item === power ? 9 : 4} />
      {Number.isInteger(item) && <text className="quiet-text" x={30 + (item - from) / (to - from) * 420} y="208" textAnchor="middle">{say(item)}</text>}
    </g>)}
  </Model>;
}
