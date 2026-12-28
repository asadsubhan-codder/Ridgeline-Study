import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { CodeTask, CodeTest } from './all';
import { Columns } from './Ask';
import { runCode } from './code';

interface Row { test: CodeTest; got: (number | undefined)[]; want: readonly number[]; name: string; wrong: number }
type Note = { line: number; message: string };
type Result = { error: Note } | { rows: Row[]; warning?: Note };

/** Runs every test and lines the score up under each reading. */
export function check(source: string, tests: readonly CodeTest[]): Result {
  const rows: Row[] = [];
  let warning: Note | undefined;
  for (const test of tests) {
    const run = runCode(source, test.readings.map((reading, i) => ({ analog: { A0: reading, ...(test.readingsB ? { A1: test.readingsB[i] } : {}) } })));
    if (!run.ok) return { error: run };
    warning ??= run.warning;
    const wanted = (Array.isArray(test.expect) ? { score: test.expect } : test.expect) as Record<string, readonly number[]>;
    for (const [name, want] of Object.entries(wanted)) {
      const got = run.trace.map((values) => values[name]);
      rows.push({ test, name, got, want, wrong: want.findIndex((value, i) => got[i] !== value) });
    }
  }
  return { rows, ...(warning ? { warning } : {}) };
}

export function CodeBox({ task, saved, onSave, onDone, onStop }: { task: CodeTask; saved?: string; onSave: (text: string) => void; onDone?: () => void; onStop?: () => void }) {
  const [text, setText] = useState(saved ?? task.given);
  const [result, setResult] = useState<Result>();
  const [fails, setFails] = useState(0);
  const gutter = useRef<HTMLPreElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const results = useRef<HTMLDivElement>(null);
  // Start reading at the top of the results. On a phone they are below the editor.
  useEffect(() => { if (result) results.current?.scrollIntoView({ block: 'start' }); }, [result]);
  const passed = !!result && 'rows' in result && result.rows.every((row) => row.wrong < 0);
  // One row only: the first that fails, or once everything passes, the shortest as an example.
  const shown = result && 'rows' in result ? result.rows.find((row) => row.wrong >= 0) ?? [...result.rows].sort((a, b) => a.want.length - b.want.length)[0] : undefined;

  function run() {
    onSave(text);
    const next = check(text, task.tests);
    setResult(next);
    if ('error' in next || next.rows.some((row) => row.wrong >= 0)) setFails(fails + 1);
  }
  function keys(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Escape') { event.preventDefault(); button.current?.focus(); }
    if (event.key === 'Tab' && !event.shiftKey) {
      event.preventDefault();
      const box = event.currentTarget, from = box.selectionStart;
      box.setRangeText('  ', from, box.selectionEnd, 'end');
      setText(box.value);
    }
  }

  return <Columns side={<div className="code-box">
    <div className="code-lines">
      <pre ref={gutter} aria-hidden="true">{text.split('\n').map((_, i) => <span key={i} className={result && 'error' in result && result.error.line === i + 1 ? 'bad-line' : undefined}>{i + 1}{'\n'}</span>)}</pre>
      <textarea aria-label="Your code" aria-describedby="code-keys" value={text} spellCheck={false} autoCapitalize="off" autoComplete="off" wrap="off"
        onChange={(event) => setText(event.target.value)} onBlur={() => onSave(text)} onKeyDown={keys}
        onScroll={(event) => { if (gutter.current) gutter.current.scrollTop = event.currentTarget.scrollTop; }} />
    </div>
    <p className="hint" id="code-keys">Tab indents. Press Esc to leave the box.</p>
  </div>}>
    <h1 tabIndex={-1}>Your code</h1>
    <p className="prompt">{task.task}</p>
    <p className="hint">{task.blankHint}</p>
    <div role="status" ref={results}>
      {result && 'error' in result && <p className="slip">Line {result.error.line}: {result.error.message}</p>}
      {passed && <p className="verdict right">It works.</p>}
      {result && !passed && 'rows' in result && <p className="pass-count">{task.tests.filter((test) => result.rows.every((row) => row.test !== test || row.wrong < 0)).length} of {task.tests.length} pass</p>}
      {result && !passed && 'rows' in result && result.warning && <p className="slip">Line {result.warning.line}: {result.warning.message}</p>}
      {shown && <div className="test">
        <h2>{shown.test.name}{shown.name !== 'score' && `: ${shown.name}`}<span>{shown.wrong < 0 ? 'right' : 'not yet'}</span></h2>
        <div className="test-row" tabIndex={0}><table><tbody>
          <tr><th scope="row">Reads</th>{shown.test.readings.map((value, at) => <td key={at}>{value}</td>)}</tr>
          <tr><th scope="row">Yours</th>{shown.got.map((value, at) => <td key={at} className={at === shown.wrong ? 'first-wrong' : undefined}>{value ?? '?'}</td>)}</tr>
          {shown.wrong >= 0 && <tr><th scope="row">Should be</th>{shown.want.map((value, at) => <td key={at}>{value}</td>)}</tr>}
        </tbody></table></div>
        {shown.wrong >= 0 && <p>{shown.got[shown.wrong] === undefined ? `Keep a variable called ${shown.name} at the top. ` : ''}{shown.test.say}</p>}
      </div>}
    </div>
    <p className="code-outs">
      {result && !passed && onDone && <button type="button" className="plain-button" onClick={onDone}>Go on without passing</button>}
      {fails >= 3 && !passed && onStop && <button type="button" className="plain-button" onClick={onStop}>Save and come back</button>}
    </p>
    {passed && onDone ? <button className="ball-button foot" type="button" onClick={onDone}>Next</button>
      : <button ref={button} className="ball-button foot" type="button" onClick={run}>Run it</button>}
  </Columns>;
}
