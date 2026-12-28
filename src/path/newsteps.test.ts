/** Solves every question added on Dec 24 again from its story, without looking at the key's working. */
import { describe, expect, it } from 'vitest';
import { allSteps } from './all';
import { papers } from './papers';

const rad = Math.PI / 180, sin = (d: number) => Math.sin(d * rad), cos = (d: number) => Math.cos(d * rad), tan = (d: number) => Math.tan(d * rad);
const f = Math.sqrt;
const every = [...papers.flatMap((paper) => paper.questions), ...allSteps.flatMap((step) => [...step.later, ...step.problems.flatMap(({ first, again }) => [first, again])])];
const key = (id: string) => every.find((item) => item.id === id)!.parts.map((part) => part.value);
/** First x in a range, by trying small steps, where a test holds. */
const find = (test: (x: number) => boolean, from: number, to: number, by = .5) => { for (let x = from; x <= to + 1e-9; x += by) if (test(x)) return x; return NaN; };
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const range = (y: (x: number) => number, to: number, by = .5) => { const all = Array.from({ length: to / by + 1 }, (_, i) => y(i * by)); return [Math.min(...all), Math.max(...all)]; };
/** The shortest shift after which a function repeats. */
const period = (y: (x: number) => number, to = 1440) => find((p) => [0, 7, 31, 88, 123].every((x) => near(y(x), y(x + p))), 1, to, 1);
const axis = (low: number, high: number) => (low + high) / 2;
const rolls = (low: number, high: number) => Array.from({ length: high - low }, (_, i) => low + i);
const game = (a: number, b: number) => { const inside = [a, b].filter((v) => v <= 428); return !inside.length || a === b ? 'nobody' : Math.max(...inside) === a ? 'A' : 'B'; };
const over = (old: string, text: string) => text + old.slice(text.length);

const answers: Record<string, () => readonly unknown[]> = {
  'm17-ends': () => { const y = (x: number) => 3 * f(x - 2) + 1, x = find((v) => !Number.isNaN(y(v)), -20, 20); return [x, y(x), y(11)]; },
  'm17-ends-b': () => { const y = (x: number) => 1 / (x - 5) + 2; return [find((v) => !Number.isFinite(y(v)), -20, 20), Math.round(y(1e9)), y(6)]; },
  'm17-move': () => [4, find((x) => 2 * (x + 3) === 4, -20, 20), -10 + 1],
  'm17-move-b': () => ['g(x) = f(x − 5) + 2', 4 + 2],
  'm17-back': () => [find((n) => 3 * n + 2 === 20, 0, 20), 'photos', 3 * 4 + 2 - 5],
  'm17-back-b': () => { const twice = (pairs: number[][]) => pairs.map(([x]) => x).find((x, i, all) => all.indexOf(x) !== i); const a = [[1, 3], [2, 3], [4, 5]], b = a.map(([x, y]) => [y, x]); return [twice(a) ? 'No' : 'Yes', twice(b) ? 'No' : 'Yes', twice(b)]; },
  'm17-later-1': () => { const x = find((v) => v + 5 === -2, -20, 20); return ['x + 5 = −2', x, 7 - 4]; },
  'm17-later-2': () => { const y = (x: number) => -2 * Math.abs(x + 1) + 6; const top = Math.max(...Array.from({ length: 81 }, (_, i) => y(-20 + i / 2))); return [top, find((x) => y(x) === top, -20, 20), find((x) => y(x) === 0, 0, 20)]; },
  'm17-later-3': () => { const a = (x: number) => x * x - 1, b = (x: number) => 2 * x + 3; return [a(b(-2)), b(a(-2))]; },
  'm15-space': () => { const h = 40 * tan(35), dc = h / tan(50); return [Math.round(h), Number(dc.toFixed(1)), Number(Math.hypot(40 - dc * cos(120), dc * sin(120)).toFixed(1))]; },
  'm15-space-b': () => [Math.hypot(3, 4), Math.hypot(3, 4, 12), Math.round(Math.atan2(12, 5) / rad)],
  'm18-read': () => [axis(-1, 7), (7 + 1) / 2, 150 - 30],
  'm18-read-b': () => [2 * (17 - 5), axis(2, 18), (18 - 2) / 2],
  'm18-repeat': () => { const d = (h: number) => axis(1, 5) + 2 * cos((h - 2) / 12 * 360); expect(d(8)).toBeCloseTo(1); return [12, Math.round(d(11)), Math.round(d(32))]; },
  'm18-repeat-b': () => { const known: Record<number, number> = { 3: 11, 6: -2 }, at = (x: number) => known[((x % 8) + 8) % 8]; return [at(27), at(-2)]; },
  'm18-cos': () => [find((x) => near(cos(x), 0), 0, 360), find((x) => near(cos(x), -1), 0, 360), find((s) => [0, 20, 77].every((x) => near(cos(x), sin(x + s))), 0, 360)],
  'm18-cos-b': () => { const all = Array.from({ length: 721 }, (_, x) => x).filter((x) => near(sin(x), cos(x))); return [all[0], all[1], all.length]; },
  'm18-later-1': () => ['(12 + (−4)) ÷ 2', axis(-4, 12), 12 - axis(-4, 12)],
  'm18-later-2': () => [...range((x) => 5 * sin(4 * x) - 2, 360), 360 / 90],
  'm18-later-3': () => ['the light', find((t) => (t - 30) % 50 === 0, 201, 400, 1)],
  'm19-read': () => { const y = (x: number) => 3 * sin(2 * (x - 30)) + 1; const [low, high] = range(y, 360); return [(high - low) / 2, period(y), high, find((x) => near(y(x), axis(low, high)) && y(x + 1) > y(x), 0, 360)]; },
  'm19-read-b': () => { const y = (x: number) => -2 * cos(3 * x) + 5; const [low] = range(y, 360); return [period(y), y(0), near(y(0), low) ? 'bottom' : 'top']; },
  'm19-factor': () => { const y = (x: number) => 4 * sin(3 * x + 60) - 1; return [find((s) => near(3 * s, 60), 0, 90), 'left', period(y), range(y, 360)[0]]; },
  'm19-factor-b': () => [find((s) => s / 2 === 45, 0, 360), period((x) => sin(x / 2 - 45))],
  'm19-point': () => { const y = (x: number) => -5 * sin(2 * (x + 10)) + 3, x = find((v) => 2 * (v + 10) === 90, 0, 90); return [x, y(x), near(y(x), range(y, 360)[0]) ? 'bottom' : 'other']; },
  'm19-point-b': () => { const a = (10 - 2) / 2, k = 360 / 60, c = axis(2, 10), y = (x: number) => a * sin(k * x) + c; expect(range(y, 360).map(Math.round)).toEqual([2, 10]); expect(period(y)).toBe(60); return [a, k, c]; },
  'm19-later-1': () => ['4(x − 20°)', find((s) => near(4 * s, 80), 0, 90), period((x) => 5 * cos(4 * x - 80))],
  'm19-later-2': () => { const y = (x: number) => 2 * sin(x - 50) + 7, x = find((v) => near(y(v), 9), 0, 360); return [x, y(x)]; },
  'm19-later-3': () => [find((s) => [0, 33, 90].every((x) => near(-sin(x), sin(x - s))), 0, 360), 'sin(x + 90°)'],
  'm20-wheel': () => { const h = (t: number) => -10 * cos(6 * t) + 11; expect(h(0)).toBe(1); expect(range(h, 60)).toEqual([1, 21]); expect(period(h)).toBe(60); return [-10, 6, 11, h(20)]; },
  'm20-wheel-b': () => { const h = (t: number) => 6 * sin(10 * t) + 8; expect(period(h)).toBe(36); return [10, h(3), h(21)]; },
  'm20-when': () => { const d = (t: number) => 3 * cos(30 * t) + 7, a = find((t) => near(d(t), 5.5), 0, 12); return [(5.5 - 7) / 3, a, find((t) => near(d(t), 5.5), a + .5, 12)]; },
  'm20-when-b': () => { const y = (x: number) => 4 * sin(2 * x) + 1, a = find((x) => near(y(x), 5), 0, 360); return [(5 - 1) / 4, a, find((x) => near(y(x), 5), a + 1, 360)]; },
  'm20-two': () => { const y = (x: number) => 4 * cos(2 * (x - 45)) + 5; expect([y(45), y(135)]).toEqual([9, 1]); expect(near(y(20), 4 * sin(40) + 5)).toBe(true); return [4, 2, 45, 5]; },
  'm20-two-b': () => [(25 + 5) / 2, axis(-5, 25), 200],
  'm20-later-1': () => ['k = 360 ÷ 90', 14 * cos(4 * 30) + 16],
  'm20-later-2': () => { const y = (t: number) => 5 * sin(180 * t); return [360 / 180, y(.5), Array.from({ length: 16 }, (_, i) => (i + 1) / 4).filter((t) => near(y(t), 0)).length]; },
  'm20-later-3': () => [range((x) => 15 * sin(3 * x) + 3, 360)[1], (15 - 3) / 2, axis(3, 15)],
  'e10-where': () => ['the bottom row', 5 + 'GAME'.indexOf('E'), (16 - 4) / 2],
  'e10-where-b': () => [16 - 13, 16 - 'WINNER'.length],
  'e10-quotes': () => { const row = 'A: 4'.padEnd(8) + 'B: 12'; return [row.indexOf('4'), row.lastIndexOf('2'), 'scoreA']; },
  'e10-quotes-b': () => [2, 'the score it printed last'],
  'e10-later-1': () => [Number(over('100', '99')), '100'.length - '9'.length],
  'e10-later-2': () => [3 - 1, 3],
  'e10-later-3': () => { const start = Math.floor((16 - 'YOU WIN'.length) / 2); return [start, start + 'YOU WIN'.lastIndexOf('N')]; },
  'e11-range': () => { const all = rolls(5, 11); return [all[0], all.at(-1), all.length]; },
  'e11-range-b': () => [find((n) => rolls(0, n).at(-1) === 1023, 1, 2000, 1), rolls(0, 100).at(-1)],
  'e11-twice': () => ['any number from 1 to 6', 2, 'store the roll in a variable first'],
  'e11-lead': () => { const lead = (a: number, b: number) => a - b; return [lead(11, 9), lead(9, 11), lead(lead(10, 4), 5)]; },
  'e11-later-1': () => ['randomSeed with a reading that changes', 2 * rolls(1, 7).at(-1)!],
  'e11-later-2': () => [150, 499, 700].map((r) => r < 200 ? 3 : r < 500 ? 1 : 0),
  'e11-later-3': () => [4 + 3 + 2, 'it is an error'],
  'e12-cases': () => [game(428, 427), game(500, 90), game(600, 700)],
  'e12-near': () => [Math.abs(460 - 500), Math.abs(530 - 500), 'B'],
  'e12-last': () => { const bad = (a: number, b: number) => { let w = 0; if (a > b) w = 1; if (b > a) w = 2; if (a > 428) w = 2; if (b > 428) w = 1; return w; }; return [bad(450, 100), bad(450, 500), game(450, 500) === 'nobody' ? 0 : -1]; },
  'e12-stale': () => [1, 'set winner to 0 at the start of each look'],
  'e12-later-1': () => { const wins = { A: 0, B: 0 }; let round = 0; for (const w of ['A', 'B', 'A', '', 'B', 'B', 'A'] as const) { round++; if (w && ++wins[w] === 3) return [w, round]; } return []; },
  'e12-later-2': () => { let mode = 0; const seen = ['press', 'press', 'win', 'press', 'press'].map((e) => mode = e === 'win' ? (mode === 1 ? 2 : mode) : mode === 0 ? 1 : mode === 2 ? 0 : mode); return [seen[2], seen[4]]; },
  'e12-later-3': () => [200 / 2, 1],
  'e13-led': () => { const v = 9 - 2, i = 20 / 1000; return [Math.round(v / i), v * i]; },
  'e13-led-b': () => [(9 - 2 * 2) / 250 * 1000, (9 - 2) / 250 * 1000],
  'e13-share': () => { const pair = 1 / (1 / 6000 + 1 / 6000), amps = 12 / (2000 + pair); expect(amps * 2000 + amps * pair).toBeCloseTo(12); return [amps * 1000, amps * pair]; },
  'e13-share-b': () => [0 * 200, 9 - 0 * 300, 9 / (100 + 200) * 200],
  'e13-band': () => { const r = Number('27') * 10 ** 1; return [r, r * 0.95]; },
  'e13-band-b': () => [Math.log10(4700 / 47), 'does nothing, the row skips it'],
  'e13-later-1': () => [3 * 15, Math.floor(40 / 15)],
  'e13-later-2': () => [6 ** 2 / 120, 6 ** 2 / 120 <= 0.25 ? 'yes' : 'no'],
  'e13-later-3': () => ['in the loop, so the current goes through it', 'side by side with the LED'],
  'e14-press': () => { let red = 0, presses = 0, last = 1; for (const pin of [1, 0, 0, 0, 1]) { if (pin === 0) red += 51; if (pin === 0 && last === 1) presses++; last = pin; } return [red, presses]; },
  'e14-press-b': () => { let red = 0; for (const pin of [1, 1, 1, 1]) if (pin === 1) red += 51; return [red, 'HIGH to LOW']; },
  'e14-both': () => { let red = 102, blue = 51; const a = true, b = true; if (a) red += 51; else if (b) blue += 51; else if (a && b) { red = 0; blue = 0; } return [red, blue, 'test a && b first']; },
  'e14-both-b': () => { let red = 204; return [1, 2, 3].map(() => { red += 51; if (red > 255) red = 0; return red; }); },
  'e14-mix': () => [51 / 255 * 100, 0.6 * 255, 'purple'],
  'e14-mix-b': () => [600, 1023].map((reading) => Math.trunc(reading / 4)),
  'e14-later-1': () => ['it jumps around', 'LOW'],
  'e14-later-2': () => { let v = 0, up = true, first = 0; for (let look = 1; look <= 60; look++) { v += up ? 5 : -5; if (v === 255) { up = false; first ||= look; } } return [first, v]; },
  'e14-later-3': () => ['digitalRead', 'analogRead', 'analogWrite'],
  'paper3-20': () => { const p = 2 * (95 - 20); return [axis(-6, 10), (10 + 6) / 2, p, 20 + p]; },
  'paper3-21': () => { const y = (x: number) => -4 * sin(3 * x - 45) + 2, [low, high] = range(y, 360); return [45 / 3, period(y), low, high, find((x) => near(y(x), low), .5, 360)]; },
  'paper3-22': () => { const h = (t: number) => -9 * cos(8 * t) + 11; expect(near(h(0), 11 - 9)).toBe(true); expect(period(h)).toBe(45); return [-9, 8, 11, h(15), find((t) => near(h(t), h(15)), 15.5, 60)]; },
  'epaper-12': () => ['Score: '.length, Number(over('10', '9')), 'print a space after the score'],
  'epaper-13': () => [...[200, 500].map((r) => r < 200 ? 3 : r < 500 ? 1 : 0), rolls(1, 7)[0], rolls(1, 7).at(-1)],
  'epaper-14': () => { const rounds = [[300, 429], [428, 427], [450, 400], [500, 600]], right = rounds.map(([a, b]) => game(a, b)); return [...right, rounds.filter(([a, b], i) => (a > b ? 'A' : 'B') !== right[i]).length]; },
  'epaper-15': () => [4 * 8, 3 * 8, 2 ** 8 - 2, (23).toString(2).padStart(8, '0'), 'no'],
  'epaper-16': () => { const pair = 1 / (1 / 6 + 1 / 12), amps = 12 / (4 + pair); return [Math.round(pair), amps, amps * pair, amps * pair / 12]; },
  'epaper-17': () => ['charge', 'longer', 'an oscillator', 3],
  'epaper-18': () => [parseInt('2F', 16), parseInt('11001010', 2).toString(16).toUpperCase(), 47 * 10 ** 2, 5],
  'epaper-19': () => ['HIGH', '50', Math.trunc(512 * 255 / 1023), 255],
  'epaper-20': () => ['discover', 'define', 'develop', 'report it and hold the launch'],
};

describe('questions added on Dec 24 and 25', () => {
  for (const [id, solve] of Object.entries(answers)) it(id, () => {
    const got = solve(), want = key(id);
    expect(got).toHaveLength(want.length);
    got.forEach((value, i) => typeof value === 'number' ? expect(value, `part ${i + 1}`).toBeCloseTo(want[i] as number, 6) : expect(value, `part ${i + 1}`).toBe(want[i]));
  });

  it('leaves none of the new ones out', () => {
    const fresh = every.map(({ id }) => id).filter((id) => /^(m1[7-9]|m20|e1[0-4])-|^m15-space|^paper3-2\d|^epaper-(1[2-9]|20)$/.test(id));
    expect(fresh.filter((id) => !answers[id])).toEqual([]);
    expect(fresh.length).toBe(Object.keys(answers).length);
  });

  it('offers the right answer in every list, and says what went wrong in every new one', () => {
    for (const item of every) for (const part of item.parts) if ('options' in part) expect(part.options, item.id).toContain(part.value);
    for (const step of allSteps) {
      expect(step.guess.options, step.id).toContain(step.guess.answer);
      expect(step.say.options, step.id).toContain(step.say.answer);
      for (const item of [...step.later, ...step.problems.flatMap(({ first, again }) => [first, again])]) if (answers[item.id]) expect(item.slip, item.id).toBeTruthy();
    }
  });
});
