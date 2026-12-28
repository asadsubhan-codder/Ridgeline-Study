import { useState } from 'react';
import { clamp, curve, frame, Grid, Model, num, say, Slider, type SceneProps } from './kit';

/** (x − p) / ((x − p)(x − q)): one cancelled factor leaves a hole, the other a wall. */
export default function Hole({ scene, onSeen }: SceneProps) {
  const hole = num(scene.holeAt, 2), wall = num(scene.wallAt, -1);
  const [x, setX] = useState(() => Math.max(hole, wall) + 2);
  const across = Math.max(6, Math.abs(hole) + 3, Math.abs(wall) + 4);
  const view = frame(-across, across, -5, 5);
  const f = (at: number) => 1 / (at - wall);
  const atHole = Math.abs(x - hole) < .05, atWall = Math.abs(x - wall) < .05;
  const value = atHole ? 'no value: a missing dot' : atWall ? 'no value: a wall' : say(f(x));
  const factor = (p: number) => p === 0 ? 'x' : `(x ${p > 0 ? '−' : '+'} ${say(Math.abs(p))})`;
  function move(next: number) {
    const snapped = Math.abs(next - hole) < .15 ? hole : Math.abs(next - wall) < .15 ? wall : Math.round(clamp(next, -across, across) * 10) / 10;
    setX(snapped);
    if (snapped === hole || snapped === wall) onSeen();
  }
  const gap = .02;
  return <Model onDrag={(px) => move(view.backX(px))} says={`At x = ${say(x)}: ${value}.`}
    controls={<>
      <p className="readout">y = {factor(hole)} / ({factor(hole)}{factor(wall)})</p>
      <Slider label="Move along the curve" value={x} min={-across} max={across} step={0.1} show={`x = ${say(x)}`} onChange={move} />
      <p className="readout good">y is {value}</p>
    </>}>
    <Grid view={view} x0={-across} x1={across} y0={-5} y1={5} />
    <path className="limit" d={`M${view.x(wall)} ${view.y(-5)}V${view.y(5)}`} />
    <path className="plot" d={curve(view, f, -across, wall - gap, -5, 5)} />
    <path className="plot" d={curve(view, f, wall + gap, across, -5, 5)} />
    {Math.abs(f(hole)) <= 5 && <circle className="dot open" cx={view.x(hole)} cy={view.y(f(hole))} r="8" />}
    <path className="ghost" d={`M${view.x(x)} ${view.y(-5)}V${view.y(5)}`} />
    {!atHole && !atWall && Math.abs(f(x)) <= 5 && <circle className="handle" cx={view.x(x)} cy={view.y(f(x))} r="9" />}
  </Model>;
}
