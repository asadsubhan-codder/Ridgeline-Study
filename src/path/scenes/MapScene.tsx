import { useState } from 'react';
import { Model, nums, type SceneProps } from './kit';

const gray = [0, 1, 3, 2];

/** A three letter map. Tapping two or four neighbours shows which letter drops out. */
export default function MapScene({ scene, onSeen }: SceneProps) {
  const names = Array.isArray(scene.names) && scene.names.length === 3 ? scene.names as string[] : ['A', 'B', 'C'];
  const ones = nums(scene.ones, [3, 5, 6, 7]);
  const [picked, setPicked] = useState<number[]>([]);
  const varying = [4, 2, 1].filter((bit) => picked.some((cell) => (cell & bit) !== (picked[0] & bit)));
  const allOnes = picked.every((cell) => ones.includes(cell));
  const group = (picked.length === 2 || picked.length === 4) && allOnes && 2 ** varying.length === picked.length;
  const letter = (bit: number) => names[[4, 2, 1].indexOf(bit)];
  const kept = [4, 2, 1].filter((bit) => !varying.includes(bit)).map((bit) => `${letter(bit)}${picked[0] & bit ? '' : '′'}`);
  const gone = varying.map(letter);
  const result = group ? `${gone.join(' and ')} ${gone.length > 1 ? 'drop' : 'drops'} out. What’s left: ${kept.join(' ')}`
    : !picked.length ? 'Tap two or four 1s that touch.' : !allOnes ? 'A group can only hold 1s.' : picked.length === 2 || picked.length === 4 ? 'Those don’t all touch. A group is a 1×2, 2×2 or 1×4 block, and the edges wrap.' : 'Keep going: two or four.';
  function tap(cell: number) {
    const next = picked.includes(cell) ? picked.filter((item) => item !== cell) : picked.length === 4 ? [cell] : [...picked, cell];
    setPicked(next);
    if (next.length >= 2) onSeen();
  }
  return <Model says={result} controls={<>
    <table className="kmap"><thead><tr><th>{names[0]} / {names[1]}{names[2]}</th>{gray.map((column) => <th key={column}>{column.toString(2).padStart(2, '0')}</th>)}</tr></thead>
      <tbody>{[0, 1].map((row) => <tr key={row}><th>{row}</th>{gray.map((column) => {
        const cell = row * 4 + column, one = ones.includes(cell);
        return <td key={column}><button type="button" aria-pressed={picked.includes(cell)} onClick={() => tap(cell)}
          aria-label={`${names[0]} ${row}, ${names[1]}${names[2]} ${column.toString(2).padStart(2, '0')}: ${one ? 1 : 0}`}>{one ? 1 : 0}</button></td>;
      })}</tr>)}</tbody></table>
    <p className={group ? 'readout good' : 'readout'}>{result}</p>
  </>} />;
}
