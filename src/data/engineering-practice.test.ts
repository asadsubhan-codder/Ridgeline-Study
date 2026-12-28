import { describe, expect, it } from 'vitest';
import { engineeringNumeric, mixedCircuit } from './engineering-practice';

const oracles: Record<string, (values: number[]) => number[]> = {
  'tej-01-electricity-ohms-law': ([v, r]) => [v / r, v ** 2 / r],
  'tej-03-resistor-calculation': ([a, b, zeros, tolerance]) => {
    const value = Number(`${a}${b}${'0'.repeat(zeros)}`);
    const margin = value * tolerance / 100;
    return [value, value - margin, value + margin];
  },
  'tej-05-pot-ldr-transistor': ([supply, top, bottom]) => [supply / (1 + top / bottom)],
  'tej-06-capacitors-555': ([r, c]) => [((r / 1000) * c * 11) / 10_000],
  'tej-07-number-systems': ([value]) => {
    const digits: number[] = [];
    for (let remaining = value; remaining > 0; remaining = Math.floor(remaining / 2)) digits.unshift(remaining % 2);
    return [Number(digits.join('')), value];
  },
  'tej-08-binary-arithmetic': ([a, b]) => [((a | b) + (a & b)), -(b + ~a + 1)],
  'tej-09-logic-gates-adders': ([index]) => [[0, 0, 0, 1], [0, 1, 1, 1], [0, 1, 1, 0], [1, 1, 1, 0], [1, 0, 0, 0], [1, 0, 0, 1]][index],
  'tej-10-boolean-algebra': ([invert, last]) => Array.from({ length: 8 }, (_, row) => {
    const [a, b, c] = row.toString(2).padStart(3, '0').split('').map((bit, i) => Number(bit) !== Number(invert.toString(2).padStart(3, '0')[i]));
    return Number(last ? (a && b) || c : (a || b) && c);
  }),
  'tej-11-kmaps-basics': enumerateCells,
  'tej-12-kmaps-4-input': enumerateCells,
  'tej-13-decoders-7-segment': ([digit]) => {
    const knownSegments = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
    const mask = Array.from(knownSegments[digit]).reduce((sum, name) => sum + 2 ** 'abcdefg'.indexOf(name), 0);
    return [digit, mask];
  },
  'tej-14-ip-addresses': ([prefix, host]) => {
    const hostBits = 32 - prefix;
    const high = host & (255 << hostBits);
    const low = (1 << hostBits) - 1;
    return [high, high | low, low - 1];
  },
  'tej-17-arduino': ([value]) => [100 - (255 - value) * 100 / 255],
};

function enumerateCells([bits, mask, value]: number[]) {
  const pattern = Array.from({ length: bits }, (_, i) => {
    const weight = 2 ** (bits - 1 - i);
    return Math.floor(mask / weight) % 2 ? (Math.floor(value / weight) % 2).toString() : '[01]';
  }).join('');
  const regex = new RegExp(`^${pattern}$`);
  return Array.from({ length: 2 ** bits }, (_, i) => i).filter((i) => regex.test(i.toString(2).padStart(bits, '0')));
}

describe('engineering checks against independent calculations', () => {
  it.each(Object.entries(engineeringNumeric))('%s agrees with its oracle', (topic, generate) => {
    for (let n = 0; n < 12; n++) {
      const { inputs, answers } = generate(n);
      const expected = oracles[topic](inputs);
      expect(answers).toHaveLength(expected.length);
      answers.forEach((answer, index) => expect(answer).toBeCloseTo(expected[index], 8));
    }
  });

  it('solves the mixed circuit by junction current balance and varies the source current', () => {
    const currents = new Set<number>();
    for (let n = 1; n < 12; n++) {
      const { inputs: [supply, series, a, b], answers: [resistance, current, voltage, iA, iB] } = mixedCircuit(n);
      const junction = (supply / series) / (1 / series + 1 / a + 1 / b);
      const branchCurrent = junction / a + junction / b;
      expect(resistance).toBeCloseTo(supply / branchCurrent);
      expect(voltage).toBeCloseTo(junction);
      expect(current).toBeCloseTo(branchCurrent);
      expect(iA).toBeCloseTo(junction / a);
      expect(iB).toBeCloseTo(junction / b);
      currents.add(current);
    }
    expect(currents.size).toBe(11);
  });
});
