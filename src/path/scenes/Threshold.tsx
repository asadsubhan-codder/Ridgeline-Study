import { useState } from 'react';
import { clamp, Model, num, Slider, type SceneProps } from './kit';

/** Two waves of a hand, with the small jitter a real sensor has. */
const shade = [0, 0, 0, 0, .1, .5, .9, 1, 1, .9, .5, .1, 0, 0, 0, 0, 0, 0, .1, .4, .8, 1, 1, 1, .9, .6, .2, 0, 0, 0];

export default function Threshold({ scene, onSeen }: SceneProps) {
  const light = num(scene.light, 800), covered = num(scene.covered, 200);
  const [line, setLine] = useState(num(scene.start, 900));
  const [at, setAt] = useState(0);
  const readings = shade.map((amount, i) => Math.round(clamp(light + (covered - light) * amount + Math.sin(i * 2.3) * 22, 0, 1023)));
  // Covered means the reading moved past the line towards the covered value.
  const hidden = (value: number) => covered < light ? value < line : value > line;
  const counted = readings.filter((value, i) => hidden(value) && !(i && hidden(readings[i - 1]))).length;
  const x = (i: number) => 52 + i * 14, y = (value: number) => 250 - value / 1023 * 220;
  function move(value: number) {
    const next = Math.round(clamp(value, 0, 1023) / 5) * 5;
    setLine(next);
    if (next > Math.min(light, covered) + 60 && next < Math.max(light, covered) - 60) onSeen();
  }
  return <Model onDrag={(_, py) => move((250 - py) / 220 * 1023)}
    says={`Line at ${line}. Reading now ${readings[at]}: ${hidden(readings[at]) ? 'yes, covered' : 'no, not covered'}. The trace has ${counted} covered stretches.`}
    controls={<>
      <Slider label="Your line" value={line} min={0} max={1023} step={5} show={String(line)} onChange={move} />
      <Slider label="Wave your hand" value={at} min={0} max={readings.length - 1} show={`${readings[at]}: ${hidden(readings[at]) ? 'yes' : 'no'}`} onChange={setAt} />
    </>}>
    <path className="axis" d="M46 26V250H470" />
    <text className="quiet-text" x="42" y="36" textAnchor="end">1023</text><text className="quiet-text" x="42" y="252" textAnchor="end">0</text>
    <path className="trace" d={readings.map((value, i) => `${i ? 'L' : 'M'}${x(i)} ${y(value)}`).join('')} />
    <path className="limit" d={`M46 ${y(line)}H470`} />
    <circle className="handle" cx="462" cy={y(line)} r="11" />
    <circle className="dot" cx={x(at)} cy={y(readings[at])} r="8" />
    <text className="quiet-text" x="46" y="282">Covered?</text>
    {readings.map((value, i) => <rect key={i} className={hidden(value) ? 'yes-cell' : 'no-cell'} x={x(i) - 6} y="292" width="12" height="22" />)}
    <path className="cursor" d={`M${x(at)} 318l-7 12h14Z`} />
    <text className="big" x="468" y="282" textAnchor="end">{hidden(readings[at]) ? 'yes' : 'no'}</text>
  </Model>;
}
