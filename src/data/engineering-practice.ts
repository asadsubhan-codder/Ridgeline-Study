import type { Problem } from './content';
import { article, engineeringMore, near } from './engineering-more';

type Exercise = (n: number) => Problem;
type NumericExercise = (n: number) => { problem: Problem; inputs: number[]; answers: number[] };
const math = (parts: TemplateStringsArray, ...values: unknown[]) => `$${String.raw(parts, ...values)}$`;
const result = (inputs: number[], answers: number[], prompt: string, ...lines: string[]) => ({
  inputs, answers, problem: { prompt, solution: lines.join('\n') },
});
const rounded = (value: number) => Number(value.toFixed(4));
const binary = (value: number) => value.toString(2);

const ohms: NumericExercise = (n) => {
  const v = n + 6, r = 30, i = v / r, p = v * i;
  return result([v, r], [i, p], `${article(v)} ${v} V source drives one ${r} Ω resistor. Find the current and the power dissipated.`,
    math`I=\frac{V}{R}=\frac{${v}}{${r}}${near(i)}\,\mathrm{A}`, math`P=VI${near(p)}\,\mathrm W`);
};

export const mixedCircuit: NumericExercise = (n) => {
  const series = 4 + n, branch = 6 + 3 * n, total = series + 2 * branch / 3;
  const supply = total + n * (n + 2), current = supply / total, drop = supply - current * series;
  const a = drop / branch, b = drop / (2 * branch);
  return result([supply, series, branch, branch * 2], [total, current, drop, a, b],
    `${article(supply)} ${supply} V battery feeds ${article(series, false)} ${series} Ω resistor before the wire splits. The branches contain ${branch} Ω and ${2 * branch} Ω. Draw the circuit. Find total resistance, source current and both branch currents. Round to four decimal places if needed.`,
    'The branches share both junctions.', math`R_p=\left(\frac1{${branch}}+\frac1{${2 * branch}}\right)^{-1}=${rounded(total - series)}\,\Omega`,
    math`R_T=${series}+R_p=${total}\,\Omega`, math`I_T=\frac{${supply}}{${total}}${near(current)}\,\mathrm A`,
    math`V_p=${supply}-I_T(${series})${near(drop)}\,\mathrm V`,
    math`I_1=\frac{V_p}{${branch}}${near(a)}\,\mathrm A`, math`I_2=\frac{V_p}{${2 * branch}}${near(b)}\,\mathrm A`);
};

const colours = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'];
const resistor: NumericExercise = (n) => {
  const a = n % 9 + 1, b = (n + 3) % 10, power = n % 3 + 1, tolerance = 5;
  const r = (10 * a + b) * 10 ** power;
  return result([a, b, power, tolerance], [r, r * .95, r * 1.05], `A resistor has these bands in order: ${colours[a]}, ${colours[b]}, ${colours[power]}, gold. Find its marked resistance and the acceptable range.`,
    math`R=${10 * a + b}\times 10^{${power}}=${r}\,\Omega`, 'Gold means a tolerance of 5%.',
    math`R_{\min}=${r}\times 0.95=${rounded(r * .95)}\,\Omega`, math`R_{\max}=${r}\times 1.05=${rounded(r * 1.05)}\,\Omega`);
};

const divider: NumericExercise = (n) => {
  const supply = 5 + n, top = 1000, bottom = (n % 5 + 2) * 1000, output = supply * bottom / (top + bottom);
  return result([supply, top, bottom], [output], `An unloaded potentiometer is wired between ${supply} V and ground. The wiper is ${top} Ω from the supply and ${bottom} Ω from ground. What voltage does it output?`,
    'Find the current through the full track.', math`I=\frac{${supply}}{${top}+${bottom}}`, 'The lower section sets the wiper voltage relative to ground.',
    math`V_{\mathrm{out}}=I(${bottom})${near(output)}\,\mathrm V`);
};

const timer: NumericExercise = (n) => {
  const r = 10_000 + n * 1000, c = 10 + n % 5 * 5, t = 1.1 * r * c * 1e-6;
  return result([r, c], [t], `A monostable 555 makes one pulse per trigger. Estimate its pulse length for ${r / 1000} kΩ and ${c} μF, using ${math`t\approx 1.1RC`}.`,
    math`R=${r}\,\Omega`, math`C=${c}\times10^{-6}\,\mathrm F`, math`t\approx1.1(${r})(${c}\times10^{-6})=${rounded(t)}\,\mathrm s`);
};

const bases: NumericExercise = (n) => {
  const value = 37 + n * 7, bits = binary(value), hex = value.toString(16).toUpperCase();
  return result([value], [Number(bits), Number.parseInt(hex, 16)], `Convert ${value} from decimal to binary and hexadecimal. Show the place values.`,
    math`${value}_{10}=${bits}_2`, 'Group bits into fours from the right, adding leading zeros if necessary.', math`${bits}_2=\mathtt{${hex}}_{16}`);
};

const arithmetic: NumericExercise = (n) => {
  const a = 15 + n * 3, b = 9 + n * 2, sum = a + b, difference = a - b;
  return result([a, b], [sum, difference], `Add ${math`${binary(a)}_2`} and ${math`${binary(b)}_2`}. Then subtract the second from the first. Show the carries and borrows.`,
    math`${binary(a)}_2+${binary(b)}_2=${binary(sum)}_2`, math`${binary(a)}_2-${binary(b)}_2=${binary(difference)}_2`,
    `Check in decimal: ${a} plus ${b} is ${sum}, and ${a} minus ${b} is ${difference}.`);
};

const gateNames = ['AND', 'OR', 'XOR', 'NAND', 'NOR', 'XNOR'] as const;
const evaluateGate = (gate: number, a: number, b: number) => [a & b, a | b, a ^ b, 1 - (a & b), 1 - (a | b), 1 - (a ^ b)][gate];
const gates: NumericExercise = (n) => {
  const gate = n % gateNames.length;
  const outputs = [0, 1, 2, 3].map((row) => evaluateGate(gate, row >> 1, row & 1));
  return result([gate], outputs, `Write the truth table for ${gateNames[gate]}. List the outputs for 00, 01, 10 and 11 in that order.`,
    ...outputs.map((value, row) => math`${(row >> 1)}${row & 1}\longmapsto ${value}`));
};

const boolean: NumericExercise = (n) => {
  const invert = n % 8, orLast = n % 2;
  const names = ['A', 'B', 'C'].map((name, i) => invert & (4 >> i) ? `\\overline{${name}}` : name);
  const first = `${names[0]}${orLast ? '\\cdot ' : '+'}${names[1]}`;
  const outputs = Array.from({ length: 8 }, (_, row) => {
    const bits = row ^ invert;
    const a = bits >> 2, b = (bits >> 1) & 1, c = bits & 1;
    return orLast ? (a & b) | c : (a | b) & c;
  });
  return result([invert, orLast], outputs, `Write the truth table for ${math`F=(${first})${orLast ? '+' : '\\cdot '}${names[2]}`}. Use the rows 000 through 111.`,
    'Apply each negation first. Evaluate the parenthesized expression before the final operation.',
    ...outputs.map((value, row) => math`\mathtt{${binary(row).padStart(3, '0')}}\longmapsto ${value}`));
};

function kmap(n: number, bits: number) {
  const fixed = n % (bits === 3 ? 3 : 6);
  const masks = bits === 3 ? [6, 5, 3] : [12, 10, 9, 6, 5, 3];
  const mask = masks[fixed];
  const value = mask & (n % 2 ? 15 : 0);
  const rows = Array.from({ length: 2 ** bits }, (_, i) => i).filter((row) => (row & mask) === value);
  const term = Array.from({ length: bits }, (_, i) => ({ bit: 1 << (bits - i - 1), name: 'ABCD'[i] }))
    .filter(({ bit }) => mask & bit).map(({ bit, name }) => value & bit ? name : `\\overline{${name}}`).join('');
  return result([bits, mask, value], rows, `Use a ${bits}-input Karnaugh map for a function with 1s at minterms ${rows.join(', ')}. All other cells are 0. Group the 1s and write the simplified term.`,
    `The ${rows.length} cells form one group, including wrapping edges when adjacent. Keep only the inputs with the same value across the group.`,
    math`F=${term}`);
}

const segmentMasks = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];
const decoder: NumericExercise = (n) => {
  const digit = (n + 3) % 10, mask = segmentMasks[digit];
  const lit = Array.from('abcdefg').filter((_, i) => mask & (1 << i));
  return result([digit], [digit, mask], `A BCD decoder gets ${math`\mathtt{${binary(digit).padStart(4, '0')}}`}. Which digit appears, and which segments light? Standard labels run a (top), then b–f clockwise, with g in the middle.`,
    `Convert the four-bit input to the decimal digit ${digit}.`, `Trace that shape on the display: ${lit.join(', ')} light up.`);
};

const subnet: NumericExercise = (n) => {
  const prefix = 26 + n % 5, host = 129 + n % 60;
  const size = 2 ** (32 - prefix), network = host - host % size, broadcast = network + size - 1;
  return result([prefix, host], [network, broadcast, size - 2], `For the example address 192.0.2.${host}/${prefix}, find the network address, broadcast address and number of usable host addresses.`,
    math`\text{Block size}=2^{32-${prefix}}=${size}`, `The containing block begins at 192.0.2.${network}.`,
    `Its last address is 192.0.2.${broadcast}, the broadcast address.`, math`\text{Usable hosts}=${size}-2=${size - 2}`);
};

const arduino: NumericExercise = (n) => {
  const value = 32 + (n % 32) * 7, percent = value * 100 / 255;
  return result([value], [percent], `On a PWM-capable Arduino pin, a sketch calls analogWrite(9, ${value}). With the standard 0–255 scale, about what percentage of each cycle is the pin on?`,
    'The value sets the duty cycle.', math`\frac{${value}}{255}\times100\%${near(percent)}\%`);
};

export const engineeringNumeric: Record<string, NumericExercise> = {
  'tej-01-electricity-ohms-law': ohms, 'tej-03-resistor-calculation': resistor,
  'tej-05-pot-ldr-transistor': divider, 'tej-06-capacitors-555': timer,
  'tej-07-number-systems': bases, 'tej-08-binary-arithmetic': arithmetic,
  'tej-09-logic-gates-adders': gates, 'tej-10-boolean-algebra': boolean,
  'tej-11-kmaps-basics': (n) => kmap(n, 3), 'tej-12-kmaps-4-input': (n) => kmap(n, 4),
  'tej-13-decoders-7-segment': decoder, 'tej-14-ip-addresses': subnet, 'tej-17-arduino': arduino,
};

const written = (questions: readonly (readonly [string, string])[]): Exercise => (n) => {
  const [prompt, solution] = questions[n % questions.length];
  return { prompt, solution };
};

const writtenPractice: Record<string, Exercise> = {
  'tej-04-multimeters-breadboards': written([
    ['How would you check an unpowered breadboard to learn whether two holes on opposite sides of the centre gap are connected?', 'Disconnect power.\nSet the meter to continuity and touch one probe to each hole.\nA beep indicates a connection; no beep is expected across the centre gap.'],
    ['A battery-powered LED should light but does not. Where should a DC voltmeter go to check the battery?', 'Put the black lead in COM and the red lead in the voltage socket.\nUse a DC voltage range above the expected reading.\nPlace the probes across the battery terminals.'],
    ['Two LEDs use opposite ends of the same breadboard power rail, but only one lights. What connection would you check?', 'Some power rails are split halfway along.\nRemove power and test continuity across the split.\nIf the design requires a shared supply, reconnect matching sections of the rail with a jumper.'],
    ['An LED and a resistor are in series. Where do you put the meter to measure their current?', 'Power off first. Break the wire path so the meter can sit in series.\nUse the current input and a suitable range, then restore power for the reading.\nDo not put the current meter straight across the battery.'],
    ['A resistor reads lower in a circuit than its label suggests. How do you check the resistor itself?', 'Disconnect the power.\nLift one lead of the resistor to isolate it from parallel paths.\nMeasure across the resistor in resistance mode and compare with its tolerance.'],
  ]),
  'tej-15-cryptography': written([
    ['Two approved devices already share a secret key. Which kind of encryption uses this arrangement?', 'Symmetric encryption uses the same secret key to encrypt and decrypt.\nKeep the shared key private and use an established implementation.'],
    ['A friend wants to send you an encrypted file. Which of your keys may you share?', 'Share your public encryption key.\nKeep the paired private decryption key under your control.'],
    ['A download site publishes a digest beside a file. What can checking the digest tell you?', 'Hash the downloaded file and compare with a digest from a trusted source.\nA match checks the file contents against that digest. A digest alone does not identify the publisher.'],
    ['A software publisher signs an update. Which key creates the signature and which one checks it?', 'The publisher signs with its private signing key.\nThe verifier checks the signature with the publisher’s trusted public key.'],
    ['What does a valid HTTPS connection tell you about the site and its connection?', 'TLS encrypts the connection and authenticates the hostname using a certificate.\nIt does not guarantee that the site or its claims are trustworthy.'],
  ]),
  'tej-16-pseudocode': written([
    ['Write pseudocode for two buttons: A makes the screen brighter, B dims it, and both reset brightness.', 'Read both buttons first.\nIF both are pressed: reset brightness.\nELSE IF A is pressed: increase within the limit.\nELSE IF B is pressed: decrease within the limit.\nUpdate the screen and repeat.'],
    ['Write a loop that lights an LED when a light sensor reads below a threshold.', 'REPEAT: read the sensor.\nIF reading is below the threshold: turn the LED on.\nELSE: turn it off.'],
    ['Write pseudocode for a counter that advances once per button press, even if the button is held.', 'Start with count zero and previous pressed false.\nRead the button.\nIF it is pressed and was not pressed last time: add one.\nSave the current state as the previous state and repeat.'],
    ['Write pseudocode for a status indicator that is red on error, yellow when busy and green otherwise.', 'Read both status flags.\nIF error: show red.\nELSE IF busy: show yellow.\nELSE: show green.'],
    ['Write pseudocode to count how many of five readings exceed a limit.', 'Set total to zero.\nREPEAT five times: read a value; IF it exceeds the limit, add one to total.\nReport total after the loop.'],
  ]),
  'tej-18-design-thinking': written([
    ['Students say a study timer is confusing. What would you do in Discover before changing it?', 'Watch several students start and stop the timer.\nAsk where they expected each control to be.\nRecord the points where they hesitate.'],
    ['Students in a test can see the question but cannot find where to submit it. Write a Define problem statement.', 'Students need to find and identify the submit control after answering.\nDefine the need without prescribing a button position or colour.'],
    ['Your team has one idea for simplifying navigation. What would you do in Develop?', 'Sketch several alternatives.\nUse the same tasks to compare them.\nKeep the options that make common actions easier to find.'],
    ['A prototype of a colour-only status display is ready. What would you test before release?', 'Ask users to identify each state without relying on colour.\nAdd a readable label or distinct icon when a state is ambiguous.\nTest again at the sizes people actually use.'],
    ['You want to learn how often students miss a worksheet and why. Propose one quantitative and one qualitative measure.', 'Count missed worksheets across a defined period for the quantitative measure.\nInterview students about the last time they missed one for the qualitative measure.'],
  ]),
};

const usual: Record<string, Exercise> = {
  ...Object.fromEntries(Object.entries(engineeringNumeric).map(([id, exercise]) => [id, (n: number) => exercise(n).problem])),
  ...writtenPractice,
};

// Odd turns ask the other kind of question: practice and the first return.
export const engineeringExercises: Record<string, Exercise> = Object.fromEntries(Object.entries(usual).map(([id, exercise]) =>
  [id, (n: number) => n % 2 && engineeringMore[id] ? engineeringMore[id](n) : exercise(n)]));
