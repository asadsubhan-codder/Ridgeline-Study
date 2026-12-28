import { useState } from 'react';
import { Model, num, say, Slider, type SceneProps } from './kit';

export default function Decay({ scene, onSeen }: SceneProps) {
  const start = Math.max(2, Math.round(num(scene.start, 64))), half = num(scene.half, 2);
  const unit = typeof scene.unit === 'string' ? scene.unit : 'hours';
  const [time, setTime] = useState(0);
  const amount = start * .5 ** (time / half);
  // Big samples are drawn as 64 dots standing for equal shares.
  const dots = Math.min(start, 64), left = Math.round(dots * .5 ** (time / half));
  const columns = Math.ceil(Math.sqrt(dots * 1.6));
  const gap = Math.min(440 / columns, 230 / Math.ceil(dots / columns));
  return <Model says={`After ${say(time)} ${unit}, ${say(amount, 1)} of ${start} are left, after ${say(time / half)} half-lives.`}
    onDrag={(px) => { const next = Math.round(Math.min(1, Math.max(0, (px - 20) / 440)) * 16) / 4 * half; setTime(next); if (next >= half) onSeen(); }}
    controls={<Slider label="Time" value={time} min={0} max={half * 4} step={half / 4} show={`${say(time)} ${unit}`} onChange={(value) => { setTime(value); if (value >= half) onSeen(); }} />}>
    {Array.from({ length: dots }, (_, i) => <circle key={i} className={i < left ? 'ball-fill' : 'gone'} cx={240 - columns * gap / 2 + (i % columns + .5) * gap} cy={16 + (Math.floor(i / columns) + .5) * gap} r={gap * .34} />)}
    <text className="huge" x="140" y="316" textAnchor="middle">{say(amount, 1)}</text>
    <text className="quiet-text" x="140" y="336" textAnchor="middle">left of {start}</text>
    <text className="huge accent" x="340" y="316" textAnchor="middle">{say(time / half)}</text>
    <text className="quiet-text" x="340" y="336" textAnchor="middle">half-lives of {say(half)} {unit}</text>
  </Model>;
}
