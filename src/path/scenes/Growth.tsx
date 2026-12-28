import { useState } from 'react';
import { curve, frame, Grid, Model, num, say, Slider, type SceneProps } from './kit';

export default function Growth({ scene, onSeen }: SceneProps) {
  const a = num(scene.a, 2), startB = num(scene.b, 2), startC = num(scene.c, 1);
  const [b, setB] = useState(startB);
  const [c, setC] = useState(startC);
  const top = Math.ceil(Math.max(12, Math.abs(a) * 8 + Math.abs(startC)));
  const bottom = -Math.max(6, Math.ceil(Math.abs(startC)) + 3);
  const view = frame(-4, 4, bottom, top);
  const f = (x: number) => a * b ** x + c;
  const equation = `y = ${say(a)}(${say(b)})ˣ ${c < 0 ? '−' : '+'} ${say(Math.abs(c))}`;
  return <Model onDrag={(_, py) => { const next = Math.round(Math.min(5, Math.max(-5, view.backY(py)))); setC(next); onSeen(); }}
    says={`${equation}. Floor at y = ${say(c)}. Each step right multiplies the height above the floor by ${say(b)}.`}
    controls={<>
      <p className="readout">{equation}<span>above the floor: × {say(b)} each step</span></p>
      <Slider label="b" value={b} min={0.25} max={4} step={0.25} show={say(b)} onChange={(value) => { setB(value); onSeen(); }} />
      <Slider label="c" value={c} min={-5} max={5} show={say(c)} onChange={(value) => { setC(value); onSeen(); }} />
    </>}>
    <Grid view={view} x0={-4} x1={4} y0={bottom} y1={top} />
    <path className="limit" d={`M${view.x(-4)} ${view.y(c)}H${view.x(4)}`} />
    <text className="halo quiet-text" x={view.x(b > 1 ? -4 : 4)} y={view.y(c) - 8} textAnchor={b > 1 ? 'start' : 'end'}>floor {say(c)}</text>
    <path className="plot" d={curve(view, f, -4, 4, bottom, top)} />
    {[0, 1, 2].filter((x) => f(x) <= top && f(x) >= bottom).map((x) => <g key={x}>
      <path className="height" d={`M${view.x(x)} ${view.y(c)}V${view.y(f(x))}`} />
      <circle className="dot" cx={view.x(x)} cy={view.y(f(x))} r="6" />
      <text className="halo" x={view.x(x) - 8} y={view.y(f(x)) - 8} textAnchor="end">{say(f(x) - c)}</text>
    </g>)}
  </Model>;
}
