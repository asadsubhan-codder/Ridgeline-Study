import { useState } from 'react';
import { curve, frame, Model, say, Slider, type SceneProps } from './kit';

/** Sliders for y = a sin(k(x − d)) + c over a dashed wave: the plain one, or one to match. */
export default function SineFit({ scene, onSeen }: SceneProps) {
  const cos = scene.base === 'cos', goal = scene.target as { a: number; k: number; c: number } | undefined;
  const [a, setA] = useState(cos ? 1 : 2);
  const [k, setK] = useState(1);
  const [d, setD] = useState(0);
  const [c, setC] = useState(0);
  const wave = (degrees: number) => cos ? Math.cos(degrees * Math.PI / 180) : Math.sin(degrees * Math.PI / 180);
  const view = frame(0, 720, -6, 6, 300);
  const f = (x: number) => a * wave(k * (x - d)) + c;
  const dashed = (x: number) => goal ? goal.a * wave(goal.k * x) + goal.c : wave(x);
  const match = !!goal && a === goal.a && k === goal.k && c === goal.c;
  const slid = d ? `x − ${d}°` : 'x';
  const inside = k === 1 ? (d ? `(${slid})` : ' x') : d ? `(${k}(${slid}))` : `(${k}x)`;
  const equation = `y = ${a === 1 ? '' : a === -1 ? '−' : `${say(a)} `}${cos ? 'cos' : 'sin'}${inside}${c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}` : ''}`;
  const needed = goal?.k;
  return <Model height={300} says={`${equation}. Swing ${Math.abs(a)}, period ${360 / k} degrees, middle ${say(c)}.${match ? ' It covers the dashed wave.' : ''}`}
    controls={<>
      <p className={match ? 'readout good' : 'readout'}>{equation}<span>{match ? 'That covers it.' : `one wave: ${360 / k}°`}</span></p>
      <Slider label="a, the swing" value={a} min={-3} max={3} show={say(a)} onChange={setA} />
      <Slider label="k, how fast" value={k} min={1} max={4} show={`${k}`} onChange={(next) => { setK(next); if (needed ? next === needed : next > 1) onSeen(); }} />
      {!goal && <Slider label="d, the slide" value={d} min={0} max={180} step={30} show={`${d}°`} onChange={setD} />}
      <Slider label="c, the middle" value={c} min={-3} max={3} show={say(c)} onChange={setC} />
    </>}>
    <path className="grid" d={[-4, -2, 2, 4].map((v) => `M20 ${view.y(v)}H460`).join('') + [90, 180, 270, 360, 450, 540, 630, 720].map((v) => `M${view.x(v)} 16V284`).join('')} />
    <path className="axis" d={`M20 ${view.y(0)}H460M20 16V284`} />
    <path className="ghost" d={curve(view, dashed, 0, 720, -6, 6)} />
    <path className="limit" d={`M20 ${view.y(c)}H460`} />
    <path className="plot" d={curve(view, f, 0, 720, -6, 6)} />
    <path className="width" d={`M${view.x(d)} ${view.y(-5.4)}H${view.x(d + 360 / k)}`} />
    {[180, 360, 540].map((v) => <text key={v} className="halo quiet-text" x={view.x(v)} y={view.y(0) + 20} textAnchor="middle">{v}°</text>)}
  </Model>;
}
