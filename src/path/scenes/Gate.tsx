import { useState } from 'react';
import { Model, spot, type SceneProps } from './kit';

const rules: Record<string, (a: boolean, b: boolean) => boolean> = {
  AND: (a, b) => a && b, OR: (a, b) => a || b, NOT: (a) => !a, NAND: (a, b) => !(a && b), NOR: (a, b) => !(a || b), XOR: (a, b) => a !== b,
};
const shapes: Record<string, string> = {
  AND: 'M180 60H240A80 80 0 0 1 240 220H180Z', NAND: 'M180 60H236A80 80 0 0 1 236 220H180Z',
  OR: 'M170 60C260 60 300 100 320 140C300 180 260 220 170 220C200 170 200 110 170 60Z', NOR: 'M170 60C254 60 292 100 310 140C292 180 254 220 170 220C200 170 200 110 170 60Z',
  XOR: 'M186 60C270 60 300 100 320 140C300 180 270 220 186 220C216 170 216 110 186 60ZM164 60C194 110 194 170 164 220', NOT: 'M180 70L300 140L180 210Z',
};

export default function Gate({ scene, onSeen }: SceneProps) {
  const gate = typeof scene.gate === 'string' && scene.gate in rules ? scene.gate : 'AND';
  const one = gate === 'NOT';
  const names = [typeof scene.a === 'string' ? scene.a : 'A', typeof scene.b === 'string' ? scene.b : 'B'];
  const [inputs, setInputs] = useState([false, false]);
  const out = rules[gate](inputs[0], inputs[1]);
  const rows = one ? [[false, false], [true, false]] : [[false, false], [false, true], [true, false], [true, true]];
  const flip = (i: number) => { setInputs(inputs.map((on, at) => at === i ? !on : on)); onSeen(); };
  const wires = one ? [140] : [100, 180];
  const bubble = gate === 'NAND' ? 327 : gate === 'NOR' ? 321 : gate === 'NOT' ? 311 : 0;
  return <Model height={280}
    over={wires.map((y, i) => <button key={y} type="button" role="switch" className="spot" style={spot(60, y, 280)} aria-checked={inputs[i]} aria-label={names[i]} onClick={() => flip(i)} />)}
    says={`${names[0]} ${inputs[0] ? 1 : 0}${one ? '' : `, ${names[1]} ${inputs[1] ? 1 : 0}`}. ${gate} gives ${out ? 1 : 0}.`}
    controls={<>
      <table className="truth"><thead><tr><th>{names[0]}</th>{!one && <th>{names[1]}</th>}<th>Out</th></tr></thead>
        <tbody>{rows.map(([a, b]) => {
          const current = a === inputs[0] && (one || b === inputs[1]);
          return <tr key={`${a}${b}`} aria-current={current || undefined}><td>{a ? 1 : 0}</td>{!one && <td>{b ? 1 : 0}</td>}<td>{rules[gate](a, b) ? 1 : 0}</td></tr>;
        })}</tbody></table>
    </>}>
    {wires.map((y, i) => <g key={y}>
      <path className={inputs[i] ? 'wire live' : 'wire'} d={`M70 ${y}H${gate === 'AND' || gate === 'NAND' || one ? 180 : 190}`} />
      <circle className={inputs[i] ? 'ball-fill' : 'no-cell'} cx="60" cy={y} r="20" />
      <text x="60" y={y - 28} textAnchor="middle">{names[i]}</text>
      <text className="big" x="60" y={y + 8} textAnchor="middle">{inputs[i] ? 1 : 0}</text>
    </g>)}
    <path className="gate" d={shapes[gate]} />
    {bubble > 0 && <circle className="gate" cx={bubble} cy="140" r="10" />}
    <path className={out ? 'wire live' : 'wire'} d={`M${bubble ? bubble + 10 : 320} 140H390`} />
    <circle className="lamp" cx="420" cy="140" r="30" style={{ fillOpacity: out ? 1 : 0 }} />
    <text className="big" x="420" y="148" textAnchor="middle">{out ? 1 : 0}</text>
    <text x="250" y="260" textAnchor="middle">{gate}</text>
  </Model>;
}
