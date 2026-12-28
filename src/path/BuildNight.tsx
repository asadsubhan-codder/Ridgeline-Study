/** The finished scorekeeper, running on the learner's own lines. */
import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { StudyState } from '../domain/study';
import { codeTasks } from './all';
import { runCode, type Pass } from './code';
import { check } from './CodeBox';
import { builtParts, partIds } from './engine';
import { Keeper } from './Keeper';

const covered = 200, clear = 820;

export function BuildNight({ state, now, onPlay }: { state: StudyState; now: Date; onPlay?: () => void }) {
  const task = codeTasks.e9;
  const code = state.path?.code?.e9;
  const works = !!task && !!code && (() => { const result = check(code, task.tests); return 'rows' in result && result.rows.every((row) => row.wrong < 0); })();
  const first = task?.tests[0]?.expect;
  const names = first && !Array.isArray(first) ? Object.keys(first) : [];
  const theirs = works && names.length === 2;
  // Which sensors were covered on each look so far.
  const [looks, setLooks] = useState<readonly (readonly [boolean, boolean])[]>([]);
  const [held, setHeld] = useState<readonly [boolean, boolean]>([false, false]);

  const points = [0, 1].map((side) => looks.filter((look, i) => look[side] && !(i && looks[i - 1][side])).length);
  let score: [number, number] = [points[0], points[1]];
  if (theirs && looks.length) {
    const passes: Pass[] = looks.map(([a, b]) => ({ analog: { A0: a ? covered : clear, A1: b ? covered : clear } }));
    const run = runCode(code, passes);
    if (run.ok) { const values = run.trace[run.trace.length - 1]; score = [values[names[0]] ?? 0, values[names[1]] ?? 0]; }
  }
  const winner = Math.max(...score) >= 11 && Math.abs(score[0] - score[1]) >= 2 ? (score[0] > score[1] ? 'Left' : 'Right') : undefined;

  function press(side: 0 | 1, down: boolean) {
    if (held[side] === down || (down && winner)) return;
    const next: [boolean, boolean] = side ? [held[0], down] : [down, held[1]];
    setHeld(next);
    if (down) onPlay?.();
    setLooks((old) => [...old, next]);
  }
  const eye = (side: 0 | 1, name: string) => <button type="button" className="sensor-button" aria-pressed={held[side]} disabled={!!winner && !held[side]}
    onPointerDown={(event: PointerEvent<HTMLButtonElement>) => { event.currentTarget.setPointerCapture(event.pointerId); press(side, true); }}
    onPointerUp={() => press(side, false)} onPointerCancel={() => press(side, false)} onBlur={() => press(side, false)}
    onKeyDown={(event: KeyboardEvent) => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); press(side, true); } }}
    onKeyUp={(event: KeyboardEvent) => { if (event.key === ' ' || event.key === 'Enter') press(side, false); }}>{name}</button>;

  const built = builtParts(state, now);
  return <div className="build-night">
    <div className="done-table"><Keeper built={built} spare={partIds.filter((part) => !built.includes(part))} score={score} compact /></div>
    <p className="readout" role="status">{winner ? `${winner} side wins, ${Math.max(...score)} to ${Math.min(...score)}.` : `${score[0]} to ${score[1]}. First to 11, win by 2.`}</p>
    <div className="sensors">{eye(0, 'Cover left eye')}{eye(1, 'Cover right eye')}</div>
    <p className="hint">{theirs ? 'Running on your code.' : 'Running on a spare program until yours passes.'}{looks.length > 0 && <button type="button" className="plain-button" onClick={() => { setLooks([]); setHeld([false, false]); }}>New game</button>}</p>
  </div>;
}
