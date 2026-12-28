import { useState } from 'react';
import { clamp, curve, frame, Grid, Model, num, say, Slider, type SceneProps } from './kit';

/** A line moves up and down across a parabola. The discriminant counts where they meet. */
export default function Crossing({ scene, onSeen }: SceneProps) {
  const a = num(scene.a, 1), b = num(scene.b, -2), c = num(scene.c, -3), m = num(scene.m, 1);
  const [lift, setLift] = useState(num(scene.start, 2));
  const peak = -b / (2 * a), low = a * peak * peak + b * peak + c;
  // The height at which the line only just touches.
  const touch = c - (b - m) ** 2 / (4 * a);
  const across = Math.max(6, Math.ceil(Math.abs(peak) + 5));
  const y0 = Math.floor(Math.min(low, touch, lift) - 5), y1 = Math.ceil(Math.max(low, touch, num(scene.start, 2)) + 10);
  const view = frame(-across, across, y0, y1);
  const d = (b - m) ** 2 - 4 * a * (c - lift);
  const roots = Math.abs(d) < 1e-9 ? [-(b - m) / (2 * a)] : d < 0 ? [] : [(-(b - m) - Math.sqrt(d)) / (2 * a), (-(b - m) + Math.sqrt(d)) / (2 * a)];
  const count = `${roots.length === 1 ? 'They touch once' : roots.length ? 'They meet twice' : 'They never meet'}`;
  function move(value: number) {
    const next = Math.abs(value - touch) < .4 ? touch : clamp(Math.round(value * 2) / 2, y0, y1);
    setLift(next);
    onSeen();
  }
  const line = `y = ${m === 0 ? '' : `${m === 1 ? '' : m === -1 ? '−' : say(m)}x `}${lift < 0 ? '−' : '+'} ${say(Math.abs(lift))}`;
  return <Model onDrag={(px, py) => move(view.backY(py) - m * view.backX(px))}
    says={`Line ${line}. Discriminant ${say(d)}. ${count}.`}
    controls={<>
      <p className="readout">{line}<span>b² − 4ac = {say(d)}</span></p>
      <Slider label="Move the line" value={lift} min={y0} max={y1} step={0.25} show={say(lift)} onChange={move} />
      <p className="readout good">{count}</p>
    </>}>
    <Grid view={view} x0={-across} x1={across} y0={y0} y1={y1} />
    <path className="plot" d={curve(view, (x) => a * x * x + b * x + c, -across, across, y0, y1)} />
    <path className="plot second" d={curve(view, (x) => m * x + lift, -across, across, y0, y1)} />
    {roots.map((x) => <circle key={x} className="handle" cx={view.x(x)} cy={view.y(m * x + lift)} r="8" />)}
  </Model>;
}
