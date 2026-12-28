import { useState } from 'react';
import { Model, num, say, Slider, type SceneProps } from './kit';

/** A square of area n cut into equal squares: a side of √n is a few sides of a smaller root. */
export default function Root({ scene, onSeen }: SceneProps) {
  const n = Math.max(2, num(scene.n, 12));
  const [cuts, setCuts] = useState(1);
  const most = Math.max(2, Math.min(8, Math.floor(Math.sqrt(n))));
  const piece = n / (cuts * cuts);
  const whole = Number.isInteger(piece);
  const size = 240, cell = size / cuts;
  const answer = whole ? `√${n} = ${cuts === 1 ? `√${n}` : piece === 1 ? cuts : `${cuts}√${piece}`}` : `Each small square is ${say(piece)}, not a whole number.`;
  function move(value: number) {
    setCuts(value);
    if (value > 1 && Number.isInteger(n / (value * value))) onSeen();
  }
  return <Model height={330} says={`Area ${n}, cut into ${cuts * cuts} squares of area ${say(piece)}. ${answer}`}
    controls={<>
      <Slider label="Cut each side into" value={cuts} min={1} max={most} show={`${cuts}`} onChange={move} />
      <p className={whole && cuts > 1 ? 'readout good' : 'readout'}>{answer}</p>
    </>}>
    <g transform="translate(120 46)">
      {Array.from({ length: cuts * cuts }, (_, i) => <g key={i}>
        <rect className={i === cuts * (cuts - 1) ? 'tile-missing' : 'tile-square'} x={(i % cuts) * cell} y={Math.floor(i / cuts) * cell} width={cell} height={cell} />
        {cuts < 5 && <text x={(i % cuts) * cell + cell / 2} y={Math.floor(i / cuts) * cell + cell / 2 + 7} textAnchor="middle">{say(piece)}</text>}
      </g>)}
      <path className="radius" d={`M0 -14H${size}M0 -20v12M${size} -20v12`} />
      <text className="big" x={size / 2} y="-22" textAnchor="middle">side √{n}</text>
      <path className="width" d={`M0 ${size + 14}h${cell}M0 ${size + 8}v12M${cell} ${size + 8}v12`} />
      <text className="width-text" x={cell / 2} y={size + 38} textAnchor="middle">√{say(piece)}</text>
    </g>
  </Model>;
}
