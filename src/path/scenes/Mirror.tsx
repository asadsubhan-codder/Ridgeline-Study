import { useState } from 'react';
import { frame, Grid, Model, num, say, Slider, type SceneProps } from './kit';

/** Fold the graph over y = x. Cut away enough first, or the fold is not a function. */
export default function Mirror({ scene, onSeen }: SceneProps) {
  const a = num(scene.a, 1), h = num(scene.h, 2), k = num(scene.k, -1);
  const right = scene.side !== 'left';
  const [fold, setFold] = useState(0);
  const [cut, setCut] = useState(right ? h - 3 : h + 3);
  const limit = Math.max(8, Math.abs(h) + 6, Math.abs(k) + 6);
  const view = frame(-limit, limit, -limit, limit);
  const whole = right ? cut >= h : cut <= h;
  const t = fold / 100;
  const points = Array.from({ length: 161 }, (_, i) => {
    const x = right ? cut + i / 160 * 2 * limit : cut - i / 160 * 2 * limit;
    return [x, a * (x - h) ** 2 + k] as const;
  }).filter(([x, y]) => Math.abs(x) <= limit && Math.abs(y) <= limit);
  const path = (mix: number) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${view.x(x + (y - x) * mix).toFixed(1)} ${view.y(y + (x - y) * mix).toFixed(1)}`).join('');
  const folded = fold === 100;
  const result = !folded ? 'Fold it over the dashed line.' : whole ? 'A function: one answer for every x.' : 'Not a function: one x has two answers. Move the cut.';
  return <Model onDrag={(px) => setCut(Math.round(view.backX(px) * 2) / 2)}
    says={`Kept part: x ${right ? 'from' : 'up to'} ${say(cut)}. ${result}`}
    controls={<>
      <Slider label="The cut" value={cut} min={h - 4} max={h + 4} step={0.5} show={`x ${right ? '≥' : '≤'} ${say(cut)}`} onChange={setCut} />
      <Slider label="Fold" value={fold} min={0} max={100} show={folded ? 'folded' : ''} onChange={(value) => { setFold(value); if (value === 100) onSeen(); }} />
      <p className={folded && whole ? 'readout good' : 'readout'}>{result}</p>
    </>}>
    <Grid view={view} x0={-limit} x1={limit} y0={-limit} y1={limit} />
    <path className="ghost" d={`M${view.x(-limit)} ${view.y(-limit)}L${view.x(limit)} ${view.y(limit)}`} />
    <path className="limit" d={`M${view.x(cut)} ${view.y(-limit)}V${view.y(limit)}`} />
    <path className="plot faint" d={path(0)} />
    <path className="plot" d={path(t)} />
  </Model>;
}
