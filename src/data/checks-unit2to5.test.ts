import { expect, it } from 'vitest';
import { lessonChecks } from './checks';

// Every answer is worked out again from the words of the question, without using the generator.
const skill = (id: string) => Object.values(lessonChecks).flatMap(({ skills }) => skills).find((item) => item.id === id)!;
const rad = Math.PI / 180;
const each = (id: string, check: (prompt: string, v: number[], raw: (string | number)[]) => void) => {
  for (let n = 0; n < 12; n++) { const { prompt, parts } = skill(id).ask(n); const raw = parts.map(({ value }) => value); check(prompt, raw.map(Number), raw); }
};
/** Turns a piece of LaTeX algebra into a function of x. */
const rule = (tex: string) => {
  let js = tex.replace(/\s/g, '').replace(/\\left|\\right|\\bigl|\\bigr/g, '').replace(/\\sqrt\{(\d+)\}/g, 'S($1)').replace(/\\div/g, '/').replace(/\\times/g, '*');
  while (js.includes('\\frac{')) js = js.replace(/\\frac\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/, '(($1)/($2))');
  js = js.replace(/\^\{([^{}]*)\}/g, '**($1)').replace(/\^(\d)/g, '**$1').replace(/([\dxy)])(?=[xyS(])/g, '$1*').replace(/(^|[(=/*])-(?=[\d(x])/g, '$1-1*').replace(/(?<=[^\d*])S\*\(/g, 'S(').replace(/^S\*\(/, 'S(');
  return new Function('x', 'y', 'S', `return ${js}`) as (x: number, y?: number, S?: (v: number) => number) => number;
};
const f = (tex: string) => { const g = rule(tex); return (x: number, y = 1) => g(x, y, Math.sqrt); };
const math = (text: string) => [...text.matchAll(/\$([^$]+)\$/g)].map((piece) => piece[1]);
const near = (a: number, b: number, by = .0051) => expect(Math.abs(a - b), `${a} ${b}`).toBeLessThan(by);
const same = (a: (x: number) => number, b: (x: number) => number) => [.37, 1.91, -2.63, 11.3].forEach((x) => expect(a(x) / b(x)).toBeCloseTo(1, 8));
const num = (text: string) => (text.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

it('polynomials and factoring', () => {
  each('poly-expand', (p, [a, b, c]) => same(f(math(p)[0]), (x) => a * x * x + b * x + c));
  each('factor-one', (p, [k, a, b]) => { same(f(math(p)[0]), (x) => k * (x + a) * (x + b)); expect(a).toBeLessThan(b); });
  each('factor-two', (p, [a, b]) => { const lead = Number(/\((\d)x\+p/.exec(p)![1]); same(f(math(p)[0]), (x) => (lead * x + a) * (x + b)); });
  each('factor-square', (p, [a, b]) => same(f(math(p)[0]), p.includes('^2$ with') ? (x) => (a * x - b) ** 2 : (x) => (a * x - b) * (a * x + b)));
  each('factor-group', (p, [a, b]) => same(f(math(p)[0]), (x) => (x + a) * (x - b) * (x + b)));
});

it('rational expressions', () => {
  each('rational-simplify', (p, [a, b, r, s]) => { const [, top, bottom] = /\\frac\{(.*?)\}\{(.*?)\}\$/.exec(p)!; same((x) => f(top)(x) / f(bottom)(x), (x) => (x + a) / (x + b)); near(f(bottom)(r), 0); near(f(bottom)(s), 0); expect(r).toBeLessThan(s); });
  each('rational-multiply', (p, [a, b, bad]) => { const g = f(math(p)[0].replace('\\div', '/(') + ')'); same(g, (x) => a * (x - b) / x); expect(bad + Number(/\\frac\{x\+(\d+)\}/.exec(p)![1])).toBe(0); });
  each('rational-add', (p, [M, N]) => { const [left, right] = math(p), bottom = /\}\{(\(x\+.*\))\}$/.exec(right)![1]; same(f(left), (x) => (M * x + N) / f(bottom)(x)); });
});

it('quadratics', () => {
  each('quad-vertex', (p, [h, k], [, , kind]) => { const g = f(math(p)[0].split('=')[1]); near(g(h), k); near(g(h - 1), g(h + 1)); expect(kind).toBe(g(h + 1) > k ? 'minimum' : 'maximum'); });
  each('quad-solve', (p, xs) => { const [a, b] = math(p)[0].split('='); xs.forEach((x) => near(f(a)(x), f(b)(x))); expect(xs[0]).not.toBe(xs[1]); });
  each('quad-formula', (p, xs) => { const g = f(math(p)[0].split('=')[0]); xs.forEach((x) => expect(g(x - .006) * g(x + .006)).toBeLessThan(0)); expect(Math.abs(xs[0] - xs[1])).toBeGreaterThan(.1); });
  each('quad-zeros', (p, [D, count]) => { const g = f(math(p)[0].split('=')[1]), c = g(0), a = (g(1) + g(-1)) / 2 - c, b = g(1) - a - c; near(D, b * b - 4 * a * c); expect(count).toBe(Math.sign(b * b - 4 * a * c) + 1); });
  each('quad-word', (p, [t, h]) => { const [, a, b, c] = /=(-5)t\^2\+(\d+)t\+(\d+)/.exec(p)!.map(Number), g = (v: number) => a * v * v + b * v + c; near(g(t), h); near(g(t - 1), g(t + 1)); });
  each('line-parabola', (p, xs) => { const [, one, two] = math(p).map((piece) => piece.split('=')[1]); xs.forEach((x) => near(f(one)(x), f(two)(x))); expect(xs[0]).not.toBe(xs[1]); });
});

it('radicals and inverses', () => {
  const squareFree = (v: number) => [4, 9, 25, 49].every((s) => v % s);
  each('radical-simplify', (p, [a, b]) => { near(f(math(p)[0])(1), a * Math.sqrt(b), 1e-9); expect(squareFree(b)).toBe(true); });
  each('radical-add', (p, [a]) => { const r = Number(/a\\sqrt\{(\d+)\}/.exec(p)![1]); near(f(math(p)[0])(1), a * Math.sqrt(r), 1e-9); });
  each('radical-multiply', (p, [a, b]) => { const r = Number(/p\+q\\sqrt\{(\d+)\}/.exec(p)![1]); near(f(math(p)[0])(1), a + b * Math.sqrt(r), 1e-9); });
  each('quad-inverse', (p, [x, least]) => { const g = f(math(p)[0].split('=')[1]), h = Number(/ge (\d+)/.exec(p)![1]), out = Number(/\^\{-1\}\((\d+)\)/.exec(p)![1]); near(g(x), out); expect(x).toBeGreaterThanOrEqual(h); near(g(h), least); });
});

it('exponents', () => {
  each('exp-negative', (p, [a, b]) => { const [one, two] = math(p); near(f(one)(1), a, 1e-9); near(f(two)(1), b, 1e-9); });
  each('exp-rational', (p, [a, b]) => { const [one, two] = math(p); near(f(one)(1), a, 1e-9); near(f(two)(1), b, 1e-9); });
  each('exp-simplify', (p, [A, a, b]) => { const g = f(math(p)[0]); for (const [x, y] of [[1.3, .7], [.8, 1.9]]) expect(g(x, y) / (A * x ** a / y ** b)).toBeCloseTo(1, 8); expect(Math.min(a, b)).toBeGreaterThan(0); });
  each('exp-graph', (p, [start, line, , edge], raw) => { const g = f(math(p)[0].split('=')[1]); near(g(0), start); near(g(-60), line); expect(edge).toBe(line); expect(raw[2]).toBe(g(0) > line ? '>' : '<'); });
  each('exp-equation', (p, [x]) => { const [a, b] = math(p)[0].split('='); expect(f(a)(x) / f(b)(x)).toBeCloseTo(1, 8); });
  each('exp-parts', (p, [start, , percent, value], raw) => { const [, a, b, t] = /=(\d+)\(([\d.]+)\)\^t.*after (\d+) years/.exec(p)!.map(Number); expect(start).toBe(a); near(raw[1] === 'up' ? percent : -percent, (b - 1) * 100); near(value, a * b ** t, .5); });
  each('exp-build', (p, [a, b, value]) => { const [start, percent, t] = num(p.replace(/\$[^$]*\$/g, '')); expect(a).toBe(start); near(b, 1 + (p.includes('grows') ? percent : -percent) / 100, 1e-9); near(value, a * b ** t, .5); });
  each('exp-double', (p, [amount, time]) => { const v = num(p), half = p.includes('half-life'), [start, H, t] = v, end = v.at(-1)!, g = (x: number) => start * (half ? .5 : 2) ** (x / H); near(amount, g(t), .0501); near(g(time), end); });
});

it('trig ratios', () => {
  each('trig-reciprocal', (p, [csc, sec, cot, angle]) => { const [o, a, h] = num(p); near(Math.hypot(o, a), h); near(csc, h / o); near(sec, h / a); near(cot, a / o); near(Math.atan2(o, a) / rad, angle, .5); });
  each('trig-exact', (p, [value]) => { const [, a, A, b, B, T] = /(\d+)\\sin\^2 (\d+)\^\\circ\+(\d+)\\cos\^2 (\d+)\^\\circ-\\tan\^2 (\d+)/.exec(p)!.map(Number); near(value, a * Math.sin(A * rad) ** 2 + b * Math.cos(B * rad) ** 2 - Math.tan(T * rad) ** 2, 1e-9); });
  each('trig-point', (p, [quadrant, sin, cos, angle]) => { const [x, y] = num(p), r = Math.hypot(x, y); near(sin, y / r); near(cos, x / r); near(Math.cos(angle * rad), cos, .02); near(Math.sin(angle * rad), sin, .02); expect(Math.ceil(angle / 90)).toBe(quadrant); });
  each('trig-two', (p, angles) => { const [, fn, value] = /\\(sin|cos|tan)\s*\\theta=(-?[\d.]+)/.exec(p)!, all = Array.from({ length: 360 }, (_, i) => i).filter((i) => Math.abs(Math[fn as 'sin'](i * rad) - Number(value)) < .0001); expect([...angles].sort((a, b) => a - b)).toEqual(all); });
  const at = 40 * rad, values: Record<string, number> = { '1': 1, 'sin θ': Math.sin(at), 'cos θ': Math.cos(at), 'tan θ': Math.tan(at), 'sec θ': 1 / Math.cos(at), 'sin² θ': Math.sin(at) ** 2, 'cos² θ': Math.cos(at) ** 2 };
  const named = (tex: string) => tex.replace(/\\(sin|cos|tan|sec|csc|cot)(\^2)?\\theta/g, (_, fn: string, square?: string) => { const v = { sin: Math.sin(at), cos: Math.cos(at), tan: Math.tan(at), sec: 1 / Math.cos(at), csc: 1 / Math.sin(at), cot: 1 / Math.tan(at) }[fn]!; return `(${square ? v * v : v})`; });
  each('trig-identity', (p, _, [answer]) => near(f(named(math(p)[0]).replace(/\)\(/g, ')*('))(1), values[answer], 1e-9));
});

it('triangles', () => {
  const side = (p: string, name: string) => Number(new RegExp(`\\$${name}=(\\d+(?:\\.\\d+)?)`).exec(p)?.[1]);
  each('sine-law', (p, [answer]) => { const A = side(p, 'A'), a = side(p, 'a'), b = side(p, 'b'), B = side(p, 'B'); if (b) { near(Math.asin(b * Math.sin(A * rad) / a) / rad, answer, .5); expect(a).toBeGreaterThan(b); } else near(a / Math.sin(A * rad) * Math.sin(B * rad), answer, .0501); });
  each('cosine-side', (p, [a]) => { const A = side(p, 'A') * rad, b = side(p, 'b'), c = side(p, 'c'); near(Math.hypot(b - c * Math.cos(A), c * Math.sin(A)), a, .0501); });
  each('cosine-angle', (p, [A]) => { const a = side(p, 'a'), b = side(p, 'b'), c = side(p, 'c'), g = (v: number) => Math.hypot(b - c * Math.cos(v * rad), c * Math.sin(v * rad)); expect((g(A - .501) - a) * (g(A + .501) - a)).toBeLessThan(0); });
  // Swing side a around and count where it really lands on the base line.
  each('sine-ambiguous', (p, [h, count]) => { const A = side(p, 'A') * rad, a = side(p, 'a'), b = side(p, 'b'); near(h, b * Math.sin(A), .0501); const gap = a * a - (b * Math.sin(A)) ** 2; const bases = gap < 0 ? [] : [b * Math.cos(A) - Math.sqrt(gap), b * Math.cos(A) + Math.sqrt(gap)].filter((x) => x > 0); expect(count).toBe(bases.length); });
});
