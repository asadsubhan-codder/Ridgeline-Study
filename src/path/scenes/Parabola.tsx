import { useState } from 'react';
import { clamp, curve, frame, Grid, Model, num, say, Slider, type SceneProps } from './kit';

export default function Parabola({ scene, onSeen }: SceneProps) {
  const start = { a: num(scene.a, 1), h: num(scene.h, 2), k: num(scene.k, -4) };
  const drags = Array.isArray(scene.drag) ? scene.drag as string[] : ['h', 'k'];
  const [rule, setRule] = useState(start);
  const { a, h, k } = rule;
  const across = Math.max(8, Math.abs(start.h) + 5), up = Math.max(10, Math.abs(start.k) + 5);
  const view = frame(-across, across, -up, up);
  const half = -k / a;
  const zeros = half < 0 ? [] : half === 0 ? [h] : [h - Math.sqrt(half), h + Math.sqrt(half)];
  function change(next: Partial<typeof rule>) { setRule({ ...rule, ...next }); onSeen(); }
  const snap = (value: number, limit: number) => clamp(Math.round(value * 2) / 2, -limit, limit);
  const shift = h === 0 ? 'x²' : `(x ${h > 0 ? '−' : '+'} ${say(Math.abs(h))})²`;
  const equation = `y = ${a === 1 ? '' : a === -1 ? '−' : say(a)}${shift}${k === 0 ? '' : ` ${k > 0 ? '+' : '−'} ${say(Math.abs(k))}`}`;
  const zeroText = zeros.length ? `zero${zeros.length > 1 ? 's' : ''}: ${zeros.map((value) => say(value)).join(' and ')}` : 'no zeros';
  return <Model onDrag={drags.includes('h') || drags.includes('k') ? (px, py) => change({
    ...(drags.includes('h') ? { h: snap(view.backX(px), across - 1) } : {}), ...(drags.includes('k') ? { k: snap(view.backY(py), up - 1) } : {}),
  }) : drags.includes('a') ? (px, py) => {
    const value = snap((view.backY(py) - k) / ((view.backX(px) - h) ** 2 || 1), 4);
    if (value) change({ a: value });
  } : undefined}
    says={`${equation}. Vertex at ${say(h)}, ${say(k)}. ${zeroText}.`}
    controls={<>
      <p className="readout">{equation}<span>{zeroText}</span></p>
      {drags.includes('a') && <Slider label="a" value={a} min={-4} max={4} step={0.5} show={say(a)} onChange={(value) => change({ a: value || 0.5 })} />}
      {drags.includes('h') && <Slider label="h" value={h} min={-across + 1} max={across - 1} step={0.5} show={say(h)} onChange={(value) => change({ h: value })} />}
      {drags.includes('k') && <Slider label="k" value={k} min={-up + 1} max={up - 1} step={0.5} show={say(k)} onChange={(value) => change({ k: value })} />}
    </>}>
    <Grid view={view} x0={-across} x1={across} y0={-up} y1={up} />
    <path className="plot" d={curve(view, (x) => a * (x - h) ** 2 + k, -across, across, -up, up)} />
    {zeros.filter((value) => Math.abs(value) <= across).map((value) => <circle key={value} className="dot open" cx={view.x(value)} cy={view.y(0)} r="7" />)}
    <circle className="handle" cx={view.x(h)} cy={view.y(k)} r="10" />
    <text className="halo" x={view.x(h) + 14} y={view.y(k) + (a > 0 ? 22 : -12)}>({say(h)}, {say(k)})</text>
  </Model>;
}
