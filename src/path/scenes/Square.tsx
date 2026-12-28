import { useState } from 'react';
import { clamp, Model, num, say, Slider, type SceneProps } from './kit';

/** x² + bx + c as tiles: the second strip slides and turns until both hug the square. */
export default function Square({ scene, onSeen }: SceneProps) {
  const b = num(scene.b, 6), c = num(scene.c, 5);
  const [move, setMove] = useState(0);
  const half = Math.abs(b) / 2;
  const side = 150, unit = Math.min(30, 110 / Math.max(half, 1)), w = half * unit;
  const t = move / 100;
  const left = c - half * half;
  const sign = b < 0 ? '−' : '+';
  const signed = (value: number) => value < 0 ? `− ${say(-value)}` : `+ ${say(value)}`;
  function set(value: number) {
    const next = clamp(Math.round(value), 0, 100);
    setMove(next);
    if (next === 100) onSeen();
  }
  const cx = (side + 1.5 * w + 8) * (1 - t) + side / 2 * t;
  const cy = side / 2 * (1 - t) + (side + w / 2) * t;
  const done = move === 100;
  const result = `(x ${sign} ${say(half)})² ${signed(left)}`;
  return <Model height={360} onDrag={(px) => set((420 - px) / 250 * 100)}
    says={done ? `The strips hug the square. x squared ${sign} ${say(Math.abs(b))} x ${signed(c)} equals ${result}.` : 'Slide the second strip around to the bottom of the square.'}
    controls={<Slider label="Slide and turn the strip" value={move} min={0} max={100} show={done ? 'in place' : ''} onChange={set} />}>
    <g transform="translate(110 14)">
      <rect className="tile-square" width={side} height={side} />
      <text className="big" x={side / 2} y={side / 2 + 8} textAnchor="middle">x²</text>
      <rect className="tile-strip" x={side} width={w} height={side} />
      <text x={side + w / 2} y={side / 2} textAnchor="middle">{say(half)}x</text>
      <g transform={`translate(${cx} ${cy}) rotate(${90 * t})`}>
        <rect className="tile-strip" x={-w / 2} y={-side / 2} width={w} height={side} />
        <text transform={`rotate(${-90 * t})`} y="6" textAnchor="middle">{say(half)}x</text>
      </g>
      {done && <g>
        <rect className="tile-missing" x={side} y={side} width={w} height={w} />
        <text x={side + w / 2} y={side + w / 2 + 6} textAnchor="middle">{say(half * half)}</text>
      </g>}
    </g>
    <text className="big" x="240" y="318" textAnchor="middle">x² {sign} {say(Math.abs(b))}x {signed(c)}</text>
    {done && <text className="big accent" x="240" y="350" textAnchor="middle">= {result}</text>}
  </Model>;
}
