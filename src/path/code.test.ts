import { describe, expect, it } from 'vitest';
import { runCode } from './code';

const light = (...values: number[]) => values.map((A0) => ({ analog: { A0 } }));
const scores = (source: string, ...values: number[]) => { const run = runCode(source, light(...values)); return run.ok ? run.trace.map(({ score }) => score) : run; };
const top = 'const int eye = A0;\nint score = 0;\nbool wasCovered = false;\nvoid setup() { Serial.begin(9600); }\n';

describe('the learner’s Arduino code', () => {
  it('counts one wave as one point, however long the hand stays', () => {
    const code = `${top}void loop() {\n  int light = analogRead(eye);\n  bool covered = light < 500;\n  if (covered && !wasCovered) { score++; }\n  wasCovered = covered;\n}`;
    expect(scores(code, 800, 200, 210, 190, 800, 100, 900)).toEqual([0, 1, 1, 1, 1, 2, 2]);
  });
  it('shows what happens when every look is counted', () => {
    expect(scores(`${top}void loop() { if (analogRead(eye) < 500) score = score + 1; }`, 200, 200, 800, 200)).toEqual([1, 2, 2, 3]);
  });
  it('follows else if, precedence, whole-number division and local names', () => {
    const code = 'int score = 0;\nvoid loop() {\n  int r = analogRead(A0);\n  if (r < 100 || r > 900 && r != 1000) score = 1;\n  else if (r >= 500) { int half = r / 2; score = half; }\n  else score = -(r % 7) + 2 * 3;\n}';
    expect(scores(code, 50, 1000, 951, 501, 200)).toEqual([1, 500, 1, 250, 2]);
  });
  it('reads buttons and remembers what was written to pins', () => {
    const run = runCode('void loop() { digitalWrite(13, digitalRead(2) == LOW); }', [{ digital: { 2: 0 } }, { digital: { 2: 1 } }]);
    expect(run.ok && run.pins).toEqual([{ 13: 1 }, { 13: 0 }]);
  });
  it('stops a pass at return', () => {
    expect(scores('int score = 0; void loop() { if (analogRead(A0) > 500) return; score += 2; }', 800, 100, 100)).toEqual([0, 2, 4]);
  });
  it.each([
    ['int score = 0\nvoid loop() { }', 1, '; at the end'],
    ['int score = 0;\nvoid loop() {\n  score = 1\n  score = 2;\n}', 3, '; at the end'],
    ['int score = 0;\nvoid loop() {\n  if (score = 1) score = 2;\n}', 3, 'use =='],
    ['int score = 0;\nvoid loop() {\n  Score++;\n}', 3, 'You made score'],
    ['int score = 0;\nvoid loop() {\n  points++;\n}', 3, 'hasn’t been made'],
    ['int score = 0;\nvoid loop() {\n  if (score > 1 {\n  }\n}', 3, 'missing its )'],
    ['int score = 0;\nvoid loop() {\n  if (score > 1); { score = 1; }\n}', 3, 'Take away the ;'],
    ['int score = 0;\nvoid loop() {\n  score = 1;\n', 2, 'missing its }'],
    ['int score = 0;\nvoid loop() {\n  while (true) { score++; }\n}', 3, 'loop() already repeats'],
    ['int score = 0;\nvoid loop() {\n  score = analogread(A0);\n}', 3, 'Write analogRead'],
    ['const int score = 0;\nvoid loop() {\n  score++;\n}', 3, 'const'],
    ['int score = 0;\nvoid loop() {\n  if (score > 1 & score < 3) score = 1;\n}', 3, 'two of them'],
    ['int score = 0;\nvoid loop() {\n  score = analogRead(A3);\n}', 3, 'Nothing is connected to A3'],
    ['int score = 0;', 1, 'void loop()'],
  ])('explains the mistake in %j', (source, line, words) => {
    const run = runCode(source, light(500));
    expect(run.ok).toBe(false);
    if (!run.ok) { expect(run.message).toContain(words); expect(run.line).toBe(line); }
  });
  it('warns when a line makes a second copy of a name instead of changing it', () => {
    const run = runCode('int score = 0;\nvoid loop() {\n  if (analogRead(A0) < 500) int score = 1;\n}', light(200));
    expect(run.ok && run.trace).toEqual([{ score: 0 }]);
    expect(run.ok && run.warning).toEqual({ line: 3, message: expect.stringContaining('second score') });
    expect(runCode('int score = 0;\nvoid loop() {\n  score = analogRead(A0) < 500 ? 1 : 0;\n}', light(200))).toEqual({ ok: false, line: 3, message: expect.stringContaining('if and else') });
  });
  it('never hangs or throws on nonsense', () => {
    for (const text of ['', '((((', 'void', 'void loop(', 'int', '}', 'if', 'void loop(){ ' + '('.repeat(500), '"', '/*', 'void loop(){++}', 'void loop(){--;}']) expect(runCode(text, light(1)).ok).toBe(false);
  });
});
