import { useState } from 'react';
import { Model, num, nums, Slider, type SceneProps } from './kit';

export default function Wave({ scene, onSeen }: SceneProps) {
  const readings = nums(scene.readings, [800, 790, 240, 200, 190, 230, 800, 810]);
  const threshold = num(scene.threshold, 500);
  const [at, setAt] = useState(0);
  const low = readings.map((value) => value < threshold);
  const every = low.slice(0, at + 1).filter(Boolean).length;
  const change = low.slice(0, at + 1).filter((value, i) => value && !(i && low[i - 1])).length;
  const width = 440 / readings.length, top = Math.max(1023, ...readings);
  const x = (i: number) => 20 + i * width, y = (value: number) => 210 - value / top * 190;
  function move(next: number) {
    setAt(next);
    if (next >= readings.length - 1) onSeen();
  }
  return <Model onDrag={(px) => move(Math.max(0, Math.min(readings.length - 1, Math.floor((px - 20) / width))))}
    says={`Look ${at + 1} of ${readings.length}: ${readings[at]}. Counting every look: ${every}. Counting only the change: ${change}.`}
    controls={<>
      <Slider label="Step through time" value={at} min={0} max={readings.length - 1} show={`look ${at + 1}`} onChange={move} />
      <button type="button" className="step-button" onClick={() => move((at + 1) % readings.length)}>{at === readings.length - 1 ? 'Start again' : 'Next look'}</button>
    </>}>
    {readings.map((value, i) => <g key={i} className={i > at ? 'unseen' : undefined}>
      <rect className={low[i] ? 'yes-cell' : 'no-cell'} x={x(i) + 2} y={y(value)} width={width - 4} height={210 - y(value)} />
      {i === at && <path className="cursor" d={`M${x(i) + width / 2} 216l-7 12h14Z`} />}
    </g>)}
    <path className="limit" d={`M20 ${y(threshold)}H460`} />
    <text className="quiet-text" x="460" y={y(threshold) - 8} textAnchor="end">{threshold}</text>
    <text x="130" y="262" textAnchor="middle">Every look</text><text className="huge" x="130" y="322" textAnchor="middle">{every}</text>
    <text x="350" y="262" textAnchor="middle">Only the change</text><text className="huge accent" x="350" y="322" textAnchor="middle">{change}</text>
    <path className="rule" d="M240 250V326" />
  </Model>;
}
