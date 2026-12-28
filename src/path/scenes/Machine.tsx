import { useState } from 'react';
import { curve, frame, Grid, Model, num, say, Slider, type SceneProps } from './kit';

/** One number going through y = times √(x − shift) + add, station by station, over its graph. */
export default function Machine({ scene, onSeen }: SceneProps) {
  const shift = num(scene.shift, 1), times = num(scene.times, 2), add = num(scene.add, -3);
  const [x, setX] = useState(5);
  const inside = x - shift, works = inside >= 0;
  const root = Math.sqrt(Math.max(0, inside)), y = times * root + add;
  const view = frame(-3, 11, -4, 5, 230);
  const f = (at: number) => at < shift ? NaN : times * Math.sqrt(at - shift) + add;
  const stations = [['x', say(x)], ['bracket', say(inside)], ['root', works ? say(root) : 'none'], ['y', works ? say(y) : 'none']] as const;
  function move(next: number) { setX(next); if (next < shift) onSeen(); }
  return <Model height={340} says={`x is ${say(x)}. The bracket is ${say(inside)}. ${works ? `The root is ${say(root)} and y is ${say(y)}.` : 'It is negative, so nothing comes out.'}`}
    controls={<>
      <p className="readout">y = {times}√(x − {shift}) {add < 0 ? '−' : '+'} {Math.abs(add)}</p>
      <Slider label="x" value={x} min={-3} max={10} show={say(x)} onChange={move} />
    </>}>
    {stations.map(([name, value], i) => <g key={name} className={!works && i > 1 ? 'unseen' : undefined}>
      <rect className={i === 0 ? 'lamp' : 'resistor'} x={12 + i * 120} y="8" width="96" height="62" rx="8" />
      <text x={60 + i * 120} y="29" textAnchor="middle">{name}</text>
      <text className="big" x={60 + i * 120} y="59" textAnchor="middle">{value}</text>
      {i < 3 && <path className="arrow" d={`M${112 + i * 120} 31l14 8-14 8Z`} />}
    </g>)}
    <g transform="translate(0 102)">
      <Grid view={view} x0={-3} x1={11} y0={-4} y1={5} />
      <path className="limit" d={`M${view.x(shift)} ${view.y(-4)}V${view.y(5)}`} />
      <path className="plot" d={curve(view, f, -3, 11, -4, 5)} />
      <path className="plot" d={`M${view.x(shift)} ${view.y(add)}L${view.x(shift + .02)} ${view.y(f(shift + .02))}`} />
      {works ? <circle className="handle" cx={view.x(x)} cy={view.y(y)} r="11" /> : <circle className="dot open" cx={view.x(x)} cy={view.y(0)} r="9" />}
    </g>
  </Model>;
}
