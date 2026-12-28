import { useState } from 'react';
import { clamp, Model, num, say, Slider, type SceneProps } from './kit';

export default function Swing({ scene, onSeen }: SceneProps) {
  const angle = num(scene.angle, 30), side = num(scene.side, 10), start = num(scene.start, side * .8);
  const [swing, setSwing] = useState(start);
  const rad = angle * Math.PI / 180;
  const height = side * Math.sin(rad), across = side * Math.cos(rad);
  const low = Math.round(height * .6 * 10) / 10, high = Math.round(side * 1.4 * 10) / 10;
  const gap = swing * swing - height * height;
  const touching = Math.abs(swing - height) < .05;
  const feet = touching ? [across] : gap < 0 ? [] : [across - Math.sqrt(gap), across + Math.sqrt(gap)].filter((foot) => foot > .001);
  // Fit the whole swing into the picture.
  const least = Math.min(0, across - high), most = across + high;
  const scale = Math.min(440 / (most - least), 250 / Math.max(height, 1));
  const x = (value: number) => 20 + (value - least) * scale, y = (value: number) => 290 - value * scale;
  const count = `${feet.length} triangle${feet.length === 1 ? '' : 's'}`;
  function move(value: number) {
    let next = clamp(Math.round(value * 10) / 10, low, high);
    if (Math.abs(next - height) < .15) next = Math.round(height * 10) / 10;
    setSwing(next);
    onSeen();
  }
  return <Model boxed onDrag={(px, py) => move(Math.hypot((px - x(across)) / scale, (py - y(height)) / scale))}
    says={`Swinging side ${say(swing, 1)}, height ${say(height, 1)}, fixed side ${say(side, 1)}. ${count}.`}
    controls={<Slider label="Length of the swinging side" value={swing} min={low} max={high} step={0.1} show={say(swing, 1)} onChange={move} />}>
    {feet.map((foot, i) => <path key={i} className={i ? 'tri second' : 'tri'} d={`M${x(0)} ${y(0)}L${x(across)} ${y(height)}L${x(foot)} ${y(0)}Z`} />)}
    <path className="axis" d={`M${x(0)} ${y(0)}H470`} />
    <clipPath id="swing-box"><rect width="480" height="306" /></clipPath>
    <circle className="ghost" clipPath="url(#swing-box)" cx={x(across)} cy={y(height)} r={swing * scale} />
    <path className="limit" d={`M${x(across)} ${y(height)}V${y(0)}`} />
    <path className="radius" d={`M${x(0)} ${y(0)}L${x(across)} ${y(height)}`} />
    {(feet.length ? feet : [across]).map((foot, i) => <path key={i} className="width" d={`M${x(across)} ${y(height)}L${x(feet.length ? foot : across - swing * .5)} ${y(feet.length ? 0 : height - swing * .866)}`} />)}
    <text className="halo" x={x(0) + 34} y={y(0) - 8}>{say(angle)}°</text>
    <text className="halo" x={x(across / 2) - 14} y={y(height / 2) - 8} textAnchor="end">{say(side, 1)}</text>
    <text className="halo" x={x(across) + 6} y={y(height / 2)}>h = {say(height, 1)}</text>
    <circle className="handle" cx={x(across)} cy={y(height)} r="8" />
    <text className="big accent" x="240" y="330" textAnchor="middle">{count}</text>
  </Model>;
}
