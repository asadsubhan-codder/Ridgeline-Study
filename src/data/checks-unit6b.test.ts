import { expect, it } from 'vitest';
import { lessonChecks } from './checks';

const skill = (id: string) => Object.values(lessonChecks).flatMap(({ skills }) => skills).find((item) => item.id === id)!;
const rad = Math.PI / 180;
/** Reads a sine or cosine rule out of a question and returns it as a function, without using the generator. */
function rule(text: string) {
  const [, a, fn, inside, c] = /=(-?\d*)\\(sin|cos)(.*?)(?:\^\\circ)?([+-]\d+)?\$/.exec(text)!;
  const plain = inside.replace(/\\bigl|\\bigr|\^\\circ|\s/g, '').replace(/(\d)([(tx])/g, '$1*$2').replace(/[tx]/g, 'v');
  const at = new Function('v', `return ${plain}`) as (v: number) => number;
  const size = a === '' ? 1 : a === '-' ? -1 : Number(a);
  const f = (v: number) => size * Math[fn as 'sin' | 'cos'](at(v) * rad) + Number(c ?? 0);
  return { f, period: 360 / (at(1) - at(0)) };
}
const each = (id: string, check: (prompt: string, values: number[], raw: (string | number)[]) => void) => {
  for (let n = 0; n < 12; n++) { const { prompt, parts } = skill(id).ask(n); const raw = parts.map(({ value }) => value); check(prompt, raw.map(Number), raw); }
};
const numbers = (text: string) => (text.replace(/(\d)-(\d)/g, '$1 $2').match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
const close = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(.0051);
const extremes = (f: (v: number) => number, period: number) => { const all = Array.from({ length: 7201 }, (_, i) => f(i * period / 7200)); return [Math.min(...all), Math.max(...all)]; };

it('values, limits and periods match the rule in the question', () => {
  each('sin-key', (p, [value, next]) => { const at = numbers(p)[0], f = p.includes('sin') ? Math.sin : Math.cos; close(value, f(at * rad)); close(f(next * rad), 1); expect(next > at && next - at <= 360).toBe(true); });
  each('sin-evaluate', (p, [value]) => close(value, rule(p).f(Number(/Find \$f\((\d+)/.exec(p)![1]))));
  each('sin-read', (p, [a, period, c]) => { const r = rule(p), [low, high] = extremes(r.f, r.period); expect(r.period).toBe(period); close(high - c, a); close(c - low, a); });
  each('sin-rotate', (p, [x, y]) => { const [r, , t] = numbers(p); close(Math.hypot(x, y), r); close(((Math.atan2(y, x) / rad) + 360) % 360 * .01, t * .01); });
  each('model-read', (p, [r, turn, top]) => { const g = rule(p), [low, high] = extremes(g.f, g.period); close(g.period, turn); close(high, top); close((high - low) / 2, r); });
  each('trig-range', (p, [from, to]) => { const g = rule(p), [low, high] = extremes(g.f, g.period); close(low, from); close(high, to); });
  each('trig-period', (p, [period, end]) => { close(rule(p).period, period); expect(end / period).toBe(Number(/makes (\d)/.exec(p)![1])); });
  each('five-points', (p, [step, x, y]) => { const g = rule(p), [low] = extremes(g.f, g.period); close(g.period, 4 * step); close(g.f(x), y); close(low, y); expect(x).toBeLessThan(g.period); });
  each('start-point', (p, [x, y]) => { const g = rule(p), [, high] = extremes(g.f, g.period), d = Number(/ge (\d+)/.exec(p)![1]); close(g.f(x), y); close(high, y); expect(x >= d && x < d + g.period).toBe(true); });
  each('model-value', (p, [h]) => close(h, rule(p).f(Number(/at \$t=(\d+)/.exec(p)![1]))));
  each('model-time', (p, times) => { const g = rule(p), goal = Number(/height is (\d+) m/.exec(p)![1]); for (const t of times) { expect(Math.abs(g.f(t) - goal)).toBeLessThan(.02); expect(t > 0 && t < g.period).toBe(true); } expect(Math.abs(times[0] - times[1])).toBeGreaterThan(1); });
  each('model-limits', (p, [end, low, high]) => { const g = rule(p); close(end / g.period, Number(/lasts (\d+)/.exec(p)![1])); const [a, b] = extremes(g.f, g.period); close(a, low); close(b, high); });
});

it('equations that are built go through the points in the question', () => {
  each('find-akc', (p, [a, k, c]) => {
    const [period] = numbers(p), start = Number(/0\^\\circ,(-?\d+)/.exec(p)![1]), other = Number(/value of (-?\d+)/.exec(p)![1]);
    close(a + c, start); close(c - a, other); close(360 / k, period);
  });
  each('eq-graph', (p, [a, k, c]) => { const [x1, y1, x2, , low] = numbers(p); close(a + c, y1); close(c - a, low); close(360 / k, x2 - x1); });
  each('eq-table', (p, [a, k, d, c]) => { for (const [, x, y] of p.matchAll(/\((\d+)\^\\circ,(-?\d+)\)/g)) close(a * Math.cos(k * (Number(x) - d) * rad) + c, Number(y)); });
  each('build-wheel', (p, [a, k, c]) => { const [r, turn, low] = numbers(p); close(a + c, low); close(c - a, low + 2 * r); close(360 / k, turn); });
  each('build-times', (p, [a, k, d, c]) => { const [top, t1, low, t2] = numbers(p), f = (t: number) => a * Math.cos(k * (t - d) * rad) + c; close(f(t1), top); close(f(t2), low); expect(k * (t2 - t1)).toBeCloseTo(180); });
  each('model-data', (p, [a, k, c]) => { const [low, high] = numbers(p); close(a + c, low); close(a * Math.cos(6 * k * rad) + c, high); });
});

it('real graphs, sketches, shifts and names are read correctly', () => {
  each('real-graph', (p, [rest, amp, full]) => { const [far, t1, near, t2] = numbers(p); expect([rest + amp, rest - amp, full]).toEqual([far, near, 2 * (t2 - t1)]); });
  each('wheel-speed', (p, [r, speed]) => { const [low, high, period] = numbers(p); expect(2 * r).toBe(high - low); close(speed * period / 100, 2 * Math.PI * r / 100); });
  each('sketch-facts', (p, values) => {
    const [period, amp] = numbers(p), axis = Number(/axis \$y=(-?\d+)/.exec(p)![1]), xs = [...p.slice(p.indexOf('Find')).matchAll(/x=(\d+)/g)].map((x) => Number(x[1]));
    xs.forEach((x, i) => close(values[i], axis - amp * Math.cos(360 * x / period * rad)));
  });
  each('trig-shift', (p, _, [d, way]) => { const [, k, sign, b] = /cos\((\d)x([+-])(\d+)/.exec(p)!; expect([d, way]).toEqual([Number(b) / Number(k), sign === '-' ? 'right' : 'left']); });
  each('trig-name', (p, _, [a, flip, factor, d, way, up]) => {
    const [, A, , k, sign, D, C] = /y=-(\d)\\(sin|cos)\\bigl\((\d)\(x([+-])(\d+)\^\\circ\)\\bigr\)([+-]\d+)/.exec(p)!;
    expect([a, flip, factor, d, way, up]).toEqual([Number(A), 'x-axis', 1 / Number(k), Number(D), sign === '-' ? 'right' : 'left', Number(C) > 0 ? 'up' : 'down']);
  });
});

it('every clip is short and matches its length', () => {
  for (const { skills } of Object.values(lessonChecks)) for (const { id, video } of skills) {
    expect(video.seconds, id).toBeLessThanOrEqual(380);
    if (video.end) expect(video.end - (video.start ?? 0), id).toBe(video.seconds);
  }
  // Mixed reviews reuse a skill, but two different skills may never share an id.
  const titles = new Set(Object.values(lessonChecks).flatMap(({ skills }) => skills.map(({ id, title }) => `${id}|${title}`)));
  expect(new Set([...titles].map((name) => name.split('|')[0])).size).toBe(titles.size);
});
