import type { Problem } from './content';

// A second kind of question for each calculation lesson, so a review can't be passed by remembering the pattern.
const math = (parts: TemplateStringsArray, ...values: unknown[]) => `$${String.raw(parts, ...values)}$`;
const tidy = (value: number) => Number(value.toFixed(4));
export const near = (value: number) => `${Math.abs(tidy(value) - value) < 1e-9 ? '=' : '\\approx '}${tidy(value)}`;
/** "An 8 V source", but "a 9 V source". */
export const article = (value: number, capital = true) => {
  const an = /^8|^1[18]$/.test(String(value));
  return capital ? (an ? 'An' : 'A') : an ? 'an' : 'a';
};
const make = (prompt: string, ...lines: string[]): Problem => ({ prompt, solution: lines.join('\n') });

export const shift = (word: string, by: number) => Array.from(word, (letter) => String.fromCharCode((letter.charCodeAt(0) - 65 + by) % 26 + 65)).join('');
export const fullAdder = (inputs: number) => {
  const total = (inputs >> 2) + ((inputs >> 1) & 1) + (inputs & 1);
  return { total, sum: total & 1, carry: total >> 1 };
};
export const ledResistor = (supply: number) => {
  const exact = (supply - 2) / .01;
  return { exact, chosen: [220, 330, 470, 680, 1000, 2200].find((value) => value >= exact)! };
};
export const mapped = (reading: number) => Math.floor(reading * 255 / 1023);

const deMorgan = [
  ['\\overline{A\\cdot B}', '\\overline{A}+\\overline{B}'], ['\\overline{A+\\overline{B}}', '\\overline{A}\\cdot B'],
  ['\\overline{\\overline{A}\\cdot B}', 'A+\\overline{B}'], ['\\overline{\\overline{A}+\\overline{B}}', 'A\\cdot B'],
] as const;

export const engineeringMore: Record<string, (n: number) => Problem> = {
  'tej-01-electricity-ohms-law': (n) => {
    const r = 100 * (n + 2), milliamps = 10 * (n + 1), i = milliamps / 1000, v = tidy(r * i);
    return make(`A resistor has ${v} V across it and carries ${milliamps} mA. Find its resistance and the power it turns into heat.`,
      'Change milliamps to amps first.', math`I=${milliamps}\div1000=${i}\,\mathrm A`, math`R=\frac{V}{I}=\frac{${v}}{${i}}=${r}\,\Omega`, math`P=VI=${v}\times${i}${near(v * i)}\,\mathrm W`);
  },
  'tej-03-resistor-calculation': (n) => {
    const supply = 5 + n % 8, { exact, chosen } = ledResistor(supply);
    return make(`A red LED drops 2 V and should carry 10 mA from ${article(supply, false)} ${supply} V supply. Find the series resistor it needs, then choose from 220, 330, 470, 680, 1000 and 2200 Ω.`,
      'The resistor takes the voltage the LED does not.', math`V_R=${supply}-2=${supply - 2}\,\mathrm V`, math`R=\frac{${supply - 2}}{0.01}=${exact}\,\Omega`,
      chosen === exact ? `${chosen} Ω is available, so use it.` : `Go up to the next value, ${chosen} Ω. A larger resistor keeps the current under 10 mA.`);
  },
  'tej-05-pot-ldr-transistor': (n) => {
    const dark = 20 + n % 6 * 10, out = (ldr: number) => 5 * ldr / (10 + ldr);
    return make(`A 5 V supply feeds a 10 kΩ resistor, then an LDR to ground. The LDR is 2 kΩ in bright light and ${dark} kΩ in the dark. Find the voltage across the LDR in each case. Does it rise or fall when it gets dark?`,
      'The LDR is the lower part of a voltage divider.', math`V_{\mathrm{bright}}=5\times\frac{2}{10+2}${near(out(2))}\,\mathrm V`, math`V_{\mathrm{dark}}=5\times\frac{${dark}}{10+${dark}}${near(out(dark))}\,\mathrm V`, 'It rises in the dark, because the LDR’s resistance goes up.');
  },
  'tej-06-capacitors-555': (n) => {
    const k = n + 1, a = 6 * k, b = 3 * k;
    return make(`Find the total capacitance of ${a} μF and ${b} μF, first in parallel and then in series.`,
      'Capacitors do the opposite of resistors.', math`C_{\mathrm{parallel}}=${a}+${b}=${a + b}\,\mu\mathrm F`, math`C_{\mathrm{series}}=\frac{${a}\times${b}}{${a}+${b}}=${a * b / (a + b)}\,\mu\mathrm F`);
  },
  'tej-07-number-systems': (n) => {
    const value = 60 + 11 * n, hex = value.toString(16).toUpperCase(), bits = value.toString(2), octal = value.toString(8);
    return make(`Convert ${math`\mathtt{${hex}}_{16}`} to binary, then to octal and decimal.`,
      'Each hex digit becomes four bits.', math`\mathtt{${hex}}_{16}=${bits}_2`, 'Group the bits in threes from the right for octal.', math`${bits}_2=${octal}_8`, math`\mathtt{${hex}}_{16}=${value >> 4}\times16+${value & 15}=${value}_{10}`);
  },
  'tej-09-logic-gates-adders': (n) => {
    const inputs = [6, 7, 3, 5, 1][(n >> 1) % 5], { total, sum, carry } = fullAdder(inputs);
    const [a, b, c] = [inputs >> 2, (inputs >> 1) & 1, inputs & 1];
    return make(`A full adder gets A = ${a}, B = ${b} and carry in = ${c}. Find the sum and the carry out. Which gate makes the sum?`,
      `Add the three bits: ${a} + ${b} + ${c} = ${total}, which is ${math`${carry}${sum}_2`}.`, `Sum = ${sum} and carry out = ${carry}.`, 'XOR gates make the sum. It is 1 when an odd number of inputs are 1.');
  },
  'tej-10-boolean-algebra': (n) => {
    const [before, after] = deMorgan[(n >> 1) % deMorgan.length];
    return make(`Use De Morgan’s laws to rewrite ${math`F=${before}`} with no bar over more than one input.`,
      'Break the long bar, swap AND with OR, and put a bar on each part.', 'Two bars over the same input cancel.', math`F=${after}`);
  },
  'tej-15-cryptography': (n) => {
    const word = ['CIRCUIT', 'ROUTER', 'SENSOR', 'BINARY'][(n >> 1) % 4], by = 3 + (n >> 1) % 5;
    return make(`Use a Caesar cipher with a shift of ${by} to encrypt ${word}. How does the other person decrypt it, and why is this cipher weak?`,
      `Move every letter ${by} places forward, wrapping from Z to A.`, `${word} becomes ${shift(word, by)}.`, `To decrypt, move every letter ${by} places back.`, 'There are only 25 useful shifts to try, and common letters still stand out.');
  },
  'tej-17-arduino': (n) => {
    const reading = 200 + n % 16 * 50;
    return make(`On a 5 V Arduino, analogRead(A0) returns ${reading}. About what voltage is on the pin? What does map(${reading}, 0, 1023, 0, 255) return?`,
      math`V=\frac{${reading}}{1023}\times5${near(reading / 1023 * 5)}\,\mathrm V`, math`\frac{${reading}\times255}{1023}${near(reading * 255 / 1023)}`, `map() works in whole numbers and drops the decimal part, so it returns ${mapped(reading)}.`);
  },
};
