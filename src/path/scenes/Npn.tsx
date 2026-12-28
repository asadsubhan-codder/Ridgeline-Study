import { useState } from 'react';
import { clamp, Model, num, say, Slider, type SceneProps } from './kit';

export default function Npn({ scene, onSeen }: SceneProps) {
  const supply = num(scene.supply, 5), gain = num(scene.gain, 100), baseR = num(scene.baseR, 10), loadR = num(scene.loadR, 220);
  const [input, setInput] = useState(0);
  const base = Math.max(0, (input - .7) / baseR);
  const most = (supply - .2) / loadR * 1000;
  const collector = Math.min(gain * base, most);
  const glow = collector / most;
  const full = gain * base >= most;
  function move(value: number) {
    setInput(Math.round(clamp(value, 0, 5) * 10) / 10);
    if (value >= 3) onSeen();
  }
  const flow = (current: number, biggest: number, thick: number) => current > 0 ? 2 + thick * current / biggest : 0;
  return <Model onDrag={(x, y) => { if (x < 110) move((300 - y) / 250 * 5); }}
    says={`Input ${say(input, 1)} volts. Base current ${say(base, 3)} milliamps, collector current ${say(collector, 1)} milliamps.${full ? ' The load is now the limit.' : ''}`}
    controls={<Slider label="Input voltage" value={input} min={0} max={5} step={0.1} show={`${say(input, 1)} V`} onChange={move} />}>
    {/* input gauge */}
    <rect className="track" x="28" y="50" width="26" height="250" />
    <rect className="ball-fill" x="28" y={300 - input * 50} width="26" height={input * 50} />
    <path className="limit" d="M18 265H66" /><text x="72" y="270">0.7 V</text>
    <text className="big" x="41" y="330" textAnchor="middle">{say(input, 1)} V</text>
    <path className="wire" d="M54 190H120M168 190H232" />
    <rect className="resistor" x="120" y="178" width="48" height="24" /><text className="quiet-text" x="144" y="222" textAnchor="middle">{say(baseR)} kΩ</text>
    {/* transistor */}
    <circle className="ring" cx="256" cy="190" r="44" />
    <path className="wire thick" d="M232 160V220" />
    <path className="wire" d="M232 176L276 148V108M232 204L276 232V300M262 300H290M267 308H285" />
    <path className="arrow" d="M274 231L255 227L263 216Z" />
    {/* load: a lamp to the supply */}
    <circle className="glow" cx="276" cy="82" r={26 + glow * 26} style={{ opacity: glow * .75 }} />
    <circle className="lamp" cx="276" cy="82" r="26" style={{ fillOpacity: .15 + glow * .85 }} />
    <path className="wire" d="M265 71L287 93M287 71L265 93M276 56V30" />
    <text x="276" y="22" textAnchor="middle">{say(supply)} V</text>
    {/* how much is flowing */}
    <path className="flow" d="M180 190H224" style={{ strokeWidth: flow(base, Math.max(base, (5 - .7) / baseR), 6) }} />
    <path className="flow" d="M276 114V142" style={{ strokeWidth: flow(collector, most, 20) }} />
    <text x="336" y="140">Collector</text><text className="big" x="336" y="168">{say(collector, 1)} mA</text>
    <text x="336" y="226">Base</text><text className="big" x="336" y="254">{say(base, 2)} mA</text>
    {full && <text className="note" x="336" y="92"><tspan x="336">As much as</tspan><tspan x="336" dy="19">the lamp allows</tspan></text>}
  </Model>;
}
