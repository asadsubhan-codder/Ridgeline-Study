import { useState } from 'react';
import { Columns } from './Ask';
import type { Bench as Build } from './types';

/** A small build in TinkerCAD. The ticks stay on this device, so coming back from the other tab loses nothing. */
export function Bench({ id, bench, onDone }: { id: string; bench: Build; onDone: () => void }) {
  const key = `ridgeline-general-bench-${id}`;
  const [ticked, setTicked] = useState<number[]>(() => JSON.parse(localStorage.getItem(key) ?? '[]') as number[]);
  function toggle(at: number) {
    const next = ticked.includes(at) ? ticked.filter((item) => item !== at) : [...ticked, at];
    localStorage.setItem(key, JSON.stringify(next));
    setTicked(next);
  }
  return <Columns side={<ol className="ask-list bench-jobs">{bench.jobs.map((job, i) => <li key={job}><label>
    <input type="checkbox" checked={ticked.includes(i)} onChange={() => toggle(i)} /><span>{job}</span>
  </label></li>)}</ol>}>
    <h1 tabIndex={-1}>{bench.title}</h1>
    <p className="prompt">{bench.intro}</p>
    <p className="hint">About {bench.minutes} minutes. Type every line yourself. Get one job working before you start the next.</p>
    <details className="bench-stuck"><summary>Stuck? See the lines that matter</summary><pre>{bench.stuck}</pre><p>{bench.know}</p></details>
    <button className="ball-button foot" type="button" onClick={onDone}>{ticked.length === bench.jobs.length ? 'It works' : 'Enough for tonight'}</button>
  </Columns>;
}
