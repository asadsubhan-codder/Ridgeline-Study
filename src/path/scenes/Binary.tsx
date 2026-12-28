import { useState } from 'react';
import { Model, num, type SceneProps } from './kit';

export default function Binary({ scene, onSeen }: SceneProps) {
  const bits = Math.min(8, Math.max(2, num(scene.bits, 4)));
  const top = 2 ** bits;
  const [{ value, before }, set] = useState({ value: num(scene.start, 0) % top, before: num(scene.start, 0) % top });
  const columns = Array.from({ length: bits }, (_, i) => 2 ** (bits - 1 - i));
  const carried = before + 1 === value;
  function change(next: number) { set({ value: next % top, before: value }); onSeen(); }
  return <Model says={`${value.toString(2).padStart(bits, '0')} in binary is ${value}.`}
    controls={<>
      <div className="bits">{columns.map((column) => {
        const on = (value & column) !== 0, fell = carried && !on && (before & column) !== 0;
        return <button key={column} type="button" aria-pressed={on} onClick={() => change(value ^ column)} aria-label={`The ${column} column is ${on ? 1 : 0}`}>
          <small>{column}</small><b>{on ? 1 : 0}</b><i>{fell ? 'carry' : ''}</i>
        </button>;
      })}</div>
      <p className="readout">{columns.filter((column) => value & column).join(' + ') || '0'} = {value}</p>
      <button type="button" className="step-button" onClick={() => change(value + 1)}>+1</button>
    </>} />;
}
