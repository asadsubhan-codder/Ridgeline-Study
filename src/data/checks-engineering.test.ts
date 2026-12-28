import { expect, it } from 'vitest';
import { isRight } from './checks';
import { engineeringChecks } from './checks-engineering';

// Answers are worked out again from the words of each question, not from the generator.
const all = Object.values(engineeringChecks).flatMap(({ skills }) => skills);
const seen = new Set<string>();
const each = (id: string, check: (nums: number[], v: number[], raw: (string | number)[], prompt: string) => void) => {
  seen.add(id);
  for (let n = 0; n < 12; n++) {
    const { prompt, parts } = all.find((skill) => skill.id === id)!.ask(n), raw = parts.map(({ value }) => value);
    check((prompt.replace(/_\{?(10|16|2|1)\}?/g, ' ').match(/\d+(\.\d+)?/g) ?? []).map(Number), raw.map(Number), raw, prompt);
  }
};
const near = (a: number, b: number, by = .0051) => expect(Math.abs(a - b), `${a} ${b}`).toBeLessThan(by);
const bin = (text: string | number) => Number.parseInt(String(text), 2);
const binaries = (text: string) => (text.match(/\b[01]{2,}\b/g) ?? []).map(bin);

it('electronics', () => {
  each('ohm-solve', ([a, b], [x], _, p) => { if (p.includes('current flows')) near(x * b / 1000, a); else if (p.includes('its resistance')) near(x * a / 1000, b); else near(x, a * b / 1000); });
  each('ohm-power', ([v, i, r, volts], [motor, heater]) => { near(motor, v * i); near(heater, volts ** 2 / r); });
  each('circuit-series', ([v, a, b, c], [total, mA, drop]) => { near(total, a + b + c); near(mA, v / total * 1000); near(drop, v * c / total); });
  each('circuit-parallel', ([a, b, v], [total, one, sum]) => { near(1 / total, 1 / a + 1 / b); near(one, v / a); near(sum, v / total); });
  each('circuit-mixed', ([v, s, a, b], [total, amps, branch]) => { near(total, s + 1 / (1 / a + 1 / b)); near(amps, v / total); near(branch, (v - amps * s) / a); near(v, amps * s + a * (v - amps * s) / a); });
  const bands = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'];
  each('res-read', (_, [r], __, p) => { const [a, b, c] = /are (\w+), (\w+), (\w+)/.exec(p)!.slice(1).map((name) => bands.indexOf(name)); expect(String(r)).toBe(`${a}${b}${'0'.repeat(c)}`); });
  each('res-tolerance', ([r], [low, high], _, p) => { const t = { gold: .05, silver: .1, brown: .01 }[/a (gold|silver|brown)/.exec(p)![1]]!; near(low, r * (1 - t)); near(high, r * (1 + t)); });
  each('res-led', (nums, [exact, chosen], _, p) => { const [drop, mA, supply, ...made] = nums, lit = p.startsWith('Two') ? 2 : 1; near(exact, (supply - lit * drop) / mA * 1000, .051); expect(chosen).toBe(Math.min(...made.filter((r) => r >= exact))); });
  each('divider', ([v, a, b], [out]) => near(out, v / (a + b) * b));
  each('ldr', ([v, fixed, light, dark], [bright, dim], raw, p) => { const out = (l: number) => v * (p.includes('the LDR next to ground') ? l : fixed) / (l + fixed); near(bright, out(light)); near(dim, out(dark)); expect(raw[2]).toBe(dim > bright ? 'rises' : 'falls'); });
  each('transistor', (nums, [first], raw, p) => {
    if (p.includes('gain of')) near(first / nums[0], nums[1]);
    else if (p.startsWith('A night light')) { const [v, r, light, dark] = nums, at = (l: number) => v - v * r / (r + l); near(first, at(light)); expect(raw.slice(1)).toEqual([at(light), at(dark)].map((x) => x > .7 ? 'on' : 'off')); }
    else if (p.startsWith('An LED goes')) near(first * nums[1], Number(/has (\d+) V/.exec(p)![1]));
    else near(first * nums[1] + .7, nums[0], .06);
  });
  each('pot', (nums, v, _, p) => {
    if (p.startsWith('You measure')) { const [, full, read] = /a (\d+) kΩ.*read (\d+) kΩ/.exec(p)!.map(Number); expect([v[0] + read, v[1], v[2]]).toEqual([full, full, 0]); }
    else if (p.startsWith('An LED dimmer')) { const supply = nums[0], pot = Number(/is at (\d+) Ω\? Is/.exec(p)![1]); near(v[0] * .02 + 2, supply); near(v[1] / 1000 * (v[0] + pot) + 2, supply); }
    else { const [, supply, part] = /VCC is (\d+) V.*is (\d+)% of/.exec(p)!.map(Number); near(v[0] / supply, part / 100); }
  });
  each('cap-units', ([nF], [micro, pico]) => { near(micro * 1000, nF); near(pico / 1000, nF); });
  each('cap-combine', ([a, b], [parallel, series]) => { near(parallel, a + b); near(1 / series, 1 / a + 1 / b); });
  each('timer-astable', (_, [f, on], __, p) => { const [r1, r2, c] = [/R_1=(\d+)/, /R_2=(\d+)/, /C=(\d+)/].map((x) => Number(x.exec(p)![1])); const high = .693 * (r1 + r2) * c, low = .693 * r2 * c; near(on, high, .051); near(f / (1000 / (high + low)), 1, .004); });
  each('meter-range', ([, v], _, raw) => { const top = { '200m': .2, '2000m': 2, '20': 20, '200': 200 } as Record<string, number>; expect(top[raw[0]] > v).toBe(true); Object.values(top).filter((t) => t > v).forEach((t) => expect(t).toBeGreaterThanOrEqual(top[raw[0]])); });
  each('board-joined', (_, __, raw, p) => [...p.matchAll(/([a-j])(\d+) and ([a-j])(\d+)/g)].forEach(([, a, r1, b, r2], i) => expect(raw[i]).toBe(r1 === r2 && (a < 'f') === (b < 'f') ? 'yes' : 'no')));
});

it('binary and hex', () => {
  each('base-to-decimal', (_, [v], __, p) => expect(v).toBe(bin(/\$(\d+)_2/.exec(p)![1])));
  each('base-to-binary', ([v], _, [answer]) => expect(bin(answer)).toBe(v));
  each('base-hex', (_, __, [hex, decimal], p) => { expect(Number.parseInt(String(hex), 16)).toBe(bin(/\$(\d+)_2/.exec(p)![1])); expect(decimal).toBe(Number.parseInt(/text\{(\w+)\}/.exec(p)![1], 16)); });
  each('base-octal', (_, __, [octal], p) => expect(Number.parseInt(String(octal), 8)).toBe(bin(/\$(\d+)_2/.exec(p)![1])));
  const two = (p: string) => [...p.matchAll(/(\d+)_2/g)].map((x) => bin(x[1]));
  each('bin-add', (_, __, [v], p) => { const [a, b] = two(p); expect(bin(v)).toBe(a + b); });
  each('bin-subtract', (_, __, [v], p) => { const [a, b] = two(p); expect(bin(v)).toBe(a - b); expect(a).toBeGreaterThan(b); });
  each('bin-multiply', (_, __, [v], p) => { const [a, b] = two(p); expect(bin(v)).toBe(a * b); });
  each('bin-negative', ([v], _, [one, twos]) => { expect((bin(one) + v)).toBe(255); expect(bin(twos) + v).toBe(256); });
});

it('gates, expressions and maps', () => {
  const gate = (name: string, a: number, b: number) => { const base = name.replace(/^XNOR$/, 'NXOR').replace(/^N/, ''), out = base === 'AND' ? a && b : base === 'OR' ? a || b : a !== b ? 1 : 0; return /^(N|XN)/.test(name) ? out ? 0 : 1 : out ? 1 : 0; };
  each('gate-table', (_, v, __, p) => { const name = /an? (X?N?(?:AND|OR)) gate/.exec(p)![1]; [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([a, b], i) => expect(v[i]).toBe(gate(name, p.includes('NOT gate') ? 1 - a : a, b))); });
  each('gate-adder', (nums, [sum, carry]) => expect(2 * carry + sum).toBe(nums.reduce((x, y) => x + y)));
  each('bool-circuit', (_, v, __, p) => { const [one, two] = [...p.matchAll(/an? (X?N?(?:AND|OR)) gate/g)].map((x) => x[1]); [...p.matchAll(/\b([01])([01])([01])\b/g)].forEach(([, a, b, c], i) => expect(v[i]).toBe(gate(two, gate(one, Number(a), Number(b)), Number(c)))); });
  const logic = (tex: string) => { let js = tex.replace(/\\cdot/g, '&&').replace(/\+/g, '||'); while (js.includes('\\overline{')) js = js.replace(/\\overline\{([^{}]*)\}/, '(!($1))'); return new Function('A', 'B', 'C', `return (${js}) ? 1 : 0`) as (a: number, b: number, c?: number) => number; };
  each('bool-evaluate', (_, v, __, p) => { const f = logic(/F=([^$]+)/.exec(p)![1]); [...p.split('ABC is')[1].matchAll(/([01])([01])([01])/g)].forEach(([, a, b, c], i) => expect(v[i]).toBe(f(Number(a), Number(b), Number(c)))); });
  each('bool-simplify', (_, __, [answer], p) => { const f = logic(/\$([^$]+)\$/.exec(p)![1]), g = logic(String(answer).replace(/NOT (\w)/g, '(!$1)').replace('AND', '&&').replace(/ OR /, ' || ')); [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([a, b]) => expect(f(a, b)).toBe(g(a, b))); });
  const touching = (_: number[], v: number[], __: unknown, p: string) => { const w = Number(/a (\d)-input/.exec(p)![1]), from = bin(/ = ([01]+)/.exec(p)![1]); expect(v.length).toBe(w); expect(new Set(v).size).toBe(w); v.forEach((x) => expect((bin(x) ^ from).toString(2).replace(/0/g, '')).toBe('1')); };
  each('map-neighbours', touching); each('map-wrap', touching);
  const grouped = (_: number[], v: number[], raw: (string | number)[], p: string) => {
    if (p.includes('circle a group')) { const size = Number(/group of (\d)/.exec(p)![1]); expect([v[0] + v[1], 2 ** v[1]]).toEqual([4, size]); return; }
    const width = Number(/A (\d)-input/.exec(p)![1]), cells = new Set(binaries(p.split(' = ')[1]));
    for (let i = 0; i < 2 ** width; i++) {
      const bit = (k: number) => (i >> (width - 1 - k)) & 1;
      const on = p.includes('Two pairs') ? (raw[0] === 'A' ? bit(0) === 1 : bit(0) === 0) || (raw[1] === 'B' ? bit(1) === 1 : bit(1) === 0) : raw.every((state, k) => state === 'drops out' || (state === 'must be 1') === (bit(k) === 1));
      expect(on, p).toBe(cells.has(i));
    }
  };
  each('map-two', grouped); each('map-three', grouped); each('map-four', grouped); each('map-pairs', grouped);
});

it('decoders, networks, code and Arduino', () => {
  each('decode-lines', ([width], [outputs, on], _, p) => { expect(outputs).toBe(2 ** width); expect(on).toBe(bin(/to ([01]+)/.exec(p)![1])); });
  each('decode-bcd', (_, [v], raw, p) => { const [t, o, odd] = [...p.matchAll(/\b[01]{4}\b/g)].map((x) => bin(x[0])); expect(v).toBe(10 * t + o); expect(raw[1]).toBe(odd <= 9 ? 'yes' : 'no'); });
  // The usual a-to-g table, copied from a common-cathode datasheet.
  const table = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011'];
  each('decode-segments', ([, digit], v, _, p) => { if (p.startsWith('Only')) expect(table[v[0]]).toBe('abcdefg'.split('').map((s) => new RegExp(`\\b${s}\\b`).test(p.split(' are ')[0]) ? 1 : 0).join('')); else expect(v.join('')).toBe(table[digit]); });
  each('decode-resistors', (_, [r, total], __, p) => { const [, mA, v, digit] = /uses (\d+) mA from an? (\d+) V.*shows (\d)/.exec(p)!.map(Number); near(r, (v - 2) / mA * 1000, .051); expect(total).toBe(mA * table[digit].replace(/0/g, '').length); });
  each('ip-binary', (_, v, __, p) => expect([...p.matchAll(/[01]{8}/g)].map((x) => bin(x[0]))).toEqual(v));
  each('ip-same', (_, v, raw, p) => { const ips = [...p.matchAll(/\d+\.\d+\.\d+\.\d+/g)].map((x) => x[0].split('.').map(Number)), [a, b, mask] = ips; expect(raw[0]).toBe(a.every((x, i) => (x & mask[i]) === (b[i] & mask[i])) ? 'yes' : 'no'); expect(v[1]).toBe(mask.map((x) => x.toString(2).replace(/0/g, '')).join('').length); });
  each('ip-subnet', (_, [start, end, hosts], __, p) => { const [, host, prefix] = /1\.(\d+)\/(\d+)/.exec(p)!.map(Number), mask = 256 - 2 ** (32 - prefix); expect([start, end, hosts]).toEqual([host & mask, (host & mask) | (255 - mask), end - start - 1]); });
  each('caesar', ([by], _, [a, b], p) => { const [word, other] = p.match(/\b[A-Z]{4,}\b/g)!, abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', move = (w: string) => w.replace(/./g, (l) => (abc + abc)[abc.indexOf(l) + by]); expect(a).toBe(move(word)); expect(other).toBe(move(String(b))); });
  each('code-if', ([low, high], _, raw, p) => { p.split('light is ')[1].match(/\d+/g)!.map(Number).forEach((x, i) => expect(raw[i]).toBe(x < low ? 'red' : x < high ? 'yellow' : 'green')); });
  each('code-loop', ([x0, , stop, step], [total, x, times]) => { const steps = Array.from({ length: 50 }, (_, i) => x0 + i * step).filter((v) => v < stop); expect([total, x, times]).toEqual([steps.reduce((a, b) => a + b), x0 + steps.length * step, steps.length]); });
  each('ino-pwm', (_, [percent, value], __, p) => { near(percent, Number(/9, (\d+)/.exec(p)![1]) / 2.55, .051); const exact = Number(/gives (\d+)%/.exec(p)![1]) * 2.55; near(value, exact, .5); });
  each('ino-read', (_, [v, mapped], __, p) => { const [, reading, top] = /map\((\d+), 0, 1023, 0, (\d+)/.exec(p)!.map(Number); near(v, reading * 5 / 1023); expect(mapped <= reading * top / 1023 && mapped + 1 > reading * top / 1023).toBe(true); });
});

it('matching questions use real choices, and everything else was worked out twice', () => {
  for (const skill of all) {
    if (seen.has(skill.id)) continue;
    for (let n = 0; n < 12; n++) for (const part of skill.ask(n).parts) expect('options' in part && part.options.includes(part.value), `${skill.id} has no second calculation`).toBe(true);
  }
});

it('letters can be typed in any case', () => {
  const question = all.find(({ id }) => id === 'base-hex')!.ask(0);
  const [hex, decimal] = question.parts.map(({ value }) => String(value));
  expect(isRight(question, [` ${hex.toLowerCase()} `, decimal])).toBe(true);
  expect(isRight(question, ['3A', decimal])).toBe(false);
});
