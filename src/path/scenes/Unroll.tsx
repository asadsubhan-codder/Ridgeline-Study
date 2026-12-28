import { useState } from 'react';
import { Model, say, Slider, type SceneProps } from './kit';

/** A wheel on the left. Its height is drawn on the right as it turns, for two full turns. */
export default function Unroll({ onSeen }: SceneProps) {
  const [turn, setTurn] = useState(60);
  const cx = 84, cy = 150, r = 70, left = 186, width = 276;
  const height = (degrees: number) => Math.sin(degrees * Math.PI / 180);
  const x = (degrees: number) => left + degrees / 720 * width, y = (value: number) => cy - value * r;
  const wave = (to: number) => Array.from({ length: Math.ceil(to / 6) + 1 }, (_, i) => Math.min(to, i * 6)).map((d, i) => `${i ? 'L' : 'M'}${x(d).toFixed(1)} ${y(height(d)).toFixed(1)}`).join('');
  const px = cx + r * Math.cos(turn * Math.PI / 180), py = y(height(turn));
  function move(next: number) { setTurn(next); if (next > 360) onSeen(); }
  return <Model height={300} says={`Turned ${turn} degrees. Height ${say(height(turn))}.`}
    controls={<Slider label="Turn the wheel" value={turn} min={0} max={720} step={15} show={`${turn}°`} onChange={move} />}>
    <path className="axis" d={`M8 ${cy}H466M${left} ${cy - r - 22}V${cy + r + 22}`} />
    <circle className="ring" cx={cx} cy={cy} r={r} />
    {[90, 180, 270, 360, 450, 540, 630, 720].map((d) => <path key={d} className="axis" d={`M${x(d)} ${cy - 5}v10`} />)}
    <text className="quiet-text" x={x(360)} y={cy + r + 34} textAnchor="middle">360°</text>
    <text className="quiet-text" x={x(720)} y={cy + r + 34} textAnchor="end">720°</text>
    <path className="ghost" d={wave(720)} />
    <path className="ghost" d={`M${px} ${py}H${x(turn)}`} />
    <path className="radius" d={`M${cx} ${cy}L${px} ${py}`} />
    <path className="height" d={`M${px} ${cy}V${py}M${x(turn)} ${cy}V${py}`} />
    <path className="plot" d={wave(turn)} />
    <circle className="handle" cx={px} cy={py} r="10" />
    <circle className="handle" cx={x(turn)} cy={py} r="10" />
    <text x="186" y="34">height</text><text className="big" x="250" y="35">{say(height(turn))}</text>
    {turn > 360 && <text className="note" x="462" y="34" textAnchor="end">the same again</text>}
  </Model>;
}
