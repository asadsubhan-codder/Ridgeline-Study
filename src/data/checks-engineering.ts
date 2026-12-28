// Computer engineering has no textbook, so every question here is written and marked by the app.
import { lines, m, type CheckQuestion, type LessonCheck, type Skill } from './check-kit';
import { sensorPuzzles } from './puzzles-sensors';

const to = (places: number) => (value: number) => Number(value.toFixed(places));
const round1 = to(1), round2 = to(2);
const bits = (value: number, width = 0) => value.toString(2).padStart(width, '0');
const hex = (value: number) => value.toString(16).toUpperCase();
const an = (value: number) => /^8|^1[18]$/.test(String(value)) ? 'An' : 'A';
const video = (id: string, title: string, author: string, seconds: number): Skill['video'] => ({ id, title, author, seconds });
const clip = (id: string, title: string, author: string, start: number, end: number, look?: string): Skill['video'] => ({ id, title, author, start, end, seconds: end - start, look });
const drill = (id: string, title: string, remember: string, watch: Skill['video'], ask: Skill['ask'], note?: string, also?: Skill['video']): Skill => ({ id, title, remember, note, video: watch, also, book: [], more: [], ask });

type Fact = [statement: string, answer: string, why: string];
/** Two facts at a time, so one lucky guess is not enough. */
const facts = (options: readonly string[], items: readonly Fact[], task = 'Choose the best match for each.') => (n: number): CheckQuestion => {
  const two = [items[n % items.length], items[(n + 5) % items.length]];
  return {
    prompt: lines(task, ...two.map(([statement], i) => `${i + 1}) ${statement}`)),
    parts: two.map(([, value], i) => ({ label: `${i + 1})`, options, value })),
    solution: lines(...two.map(([, answer, why], i) => `${i + 1}) ${answer}. ${why}`)),
  };
};

const mindset = 'The Engineering Mindset', simply = 'Simply Electronics', tutor = 'The Organic Chemistry Tutor';

const ohmsLaw: LessonCheck = { skills: [
  drill('ohm-solve', 'Ohm’s law', '$V=IR$. Change milliamps to amps before you use it: $20\\text{ mA}=0.02\\text{ A}$.', clip('HsLLq6Rm5tU', 'Ohm’s law with voltage, current and resistance', mindset, 97, 474), (n) => {
    const r = [100, 220, 330, 470, 150, 680][n % 6], mA = 10 + 5 * (n % 7), v = round2(r * mA / 1000), kind = n % 3;
    return kind === 0 ? { prompt: `${v} V is across a ${r} Ω resistor. What current flows, in milliamps?`, parts: [{ label: 'Current (mA)', value: mA }], solution: lines(m`I=\frac{V}{R}=\frac{${v}}{${r}}=${mA / 1000}\text{ A}`, `Multiply by 1000: ${mA} mA.`) }
      : kind === 1 ? { prompt: `${mA} mA flows through a part with ${v} V across it. What is its resistance?`, parts: [{ label: 'Resistance (Ω)', value: r }], solution: lines(`${mA} mA is ${mA / 1000} A.`, m`R=\frac{V}{I}=\frac{${v}}{${mA / 1000}}=${r}\ \Omega`) }
        : { prompt: `${mA} mA flows through a ${r} Ω resistor. What voltage is across it?`, parts: [{ label: 'Voltage (V)', value: v }], solution: lines(`${mA} mA is ${mA / 1000} A.`, m`V=IR=${mA / 1000}\times ${r}=${v}\text{ V}`) };
  }),
  drill('ohm-power', 'Power', '$P=VI$, in watts. If you know $R$ instead, use $P=I^2R$ or $P=\\frac{V^2}{R}$.', clip('NxxNu9Cek1E', 'Power and energy', tutor, 415, 657), (n) => {
    const v = [5, 6, 9, 12][n % 4], i = [.5, 2, 1.5][n % 3], r = [10, 20, 30, 40][(n + 1) % 4], volts = 10 * (1 + n % 5);
    return {
      prompt: `A motor runs on ${v} V and draws ${i} A. A separate ${r} Ω heater has ${volts} V across it. Find the power of each, to two decimal places.`,
      parts: [{ label: 'Motor (W)', value: v * i }, { label: 'Heater (W)', value: round2(volts * volts / r) }],
      solution: lines(m`P=VI=${v}\times ${i}=${v * i}\text{ W}`, m`P=\frac{V^2}{R}=\frac{${volts}^2}{${r}}\approx ${round2(volts * volts / r)}\text{ W}`),
    };
  }),
  drill('ohm-words', 'What each word means', 'Voltage is the push, current is the flow, resistance fights the flow, and power is how fast energy is used.', clip('HsLLq6Rm5tU', 'Voltage, current and resistance', mindset, 0, 169),
    facts(['voltage', 'current', 'resistance', 'power', 'conductor', 'insulator', 'semiconductor', 'DC', 'AC'], [
      ['The push from a battery', 'voltage', 'It is measured in volts.'],
      ['How much charge flows each second', 'current', 'It is measured in amps.'],
      ['How hard a part fights the flow', 'resistance', 'It is measured in ohms.'],
      ['How fast energy is used', 'power', 'It is measured in watts.'],
      ['Copper is an example of this', 'conductor', 'Its electrons move freely.'],
      ['Rubber is an example of this', 'insulator', 'Its electrons can’t move freely.'],
      ['Silicon is an example of this', 'semiconductor', 'It sits between a conductor and an insulator.'],
      ['The kind of current a battery gives', 'DC', 'It flows one way only.'],
      ['The kind of current a wall outlet gives', 'AC', 'It keeps changing direction.'],
      ['Measured in amps', 'current', 'One amp is one coulomb each second.'],
      ['Measured in ohms', 'resistance', 'The symbol is Ω.'],
      ['Measured in watts', 'power', 'It equals volts times amps.'],
    ])),
] };

const circuits: LessonCheck = { skills: [
  drill('circuit-series', 'Series circuits', 'One path means one current everywhere. Add the resistances. The voltage drops add up to the supply.', clip('8Z0jhQeYDUE', 'Series and parallel rules', 'FuseSchool', 0, 215), (n) => {
    const a = 100 + 20 * (n % 5), b = 200 + 10 * n, c = 300, total = a + b + c, mA = 10 + n % 4 * 5, v = round2(total * mA / 1000);
    return {
      prompt: `${v} V is connected to ${a} Ω, ${b} Ω and ${c} Ω in series. Find the total resistance, the current in milliamps, and the voltage across the ${c} Ω resistor.`,
      parts: [{ label: 'Total (Ω)', value: total }, { label: 'Current (mA)', value: mA }, { label: `Across ${c} Ω (V)`, value: c * mA / 1000 }],
      solution: lines(m`R_T=${a}+${b}+${c}=${total}\ \Omega`, m`I=\frac{${v}}{${total}}=${mA / 1000}\text{ A}=${mA}\text{ mA}`, m`V=${mA / 1000}\times ${c}=${c * mA / 1000}\text{ V}`),
    };
  }),
  drill('circuit-parallel', 'Parallel circuits', 'Every branch gets the full voltage. The branch currents add up to the total. The total resistance is always smaller than the smallest branch.', clip('8Z0jhQeYDUE', 'Calculating a parallel circuit', 'FuseSchool', 171, 296), (n) => {
    const [a, b] = [[3, 6], [6, 12], [4, 12], [10, 15], [20, 30], [12, 24]][n % 6], v = (n < 6 ? 12 : 24), both = a * b / (a + b);
    return {
      prompt: `${a} Ω and ${b} Ω are in parallel across ${v} V. Find the total resistance, the current in the ${a} Ω branch, and the total current.`,
      parts: [{ label: 'Total (Ω)', value: both }, { label: `In ${a} Ω (A)`, value: v / a }, { label: 'Total (A)', value: v / a + v / b }],
      solution: lines(m`R_T=\frac{${a}\times ${b}}{${a}+${b}}=${both}\ \Omega`, m`I=\frac{${v}}{${a}}=${round2(v / a)}\text{ A}`, m`I_T=\frac{${v}}{${both}}=${round2(v / a + v / b)}\text{ A}`),
    };
  }),
  drill('circuit-mixed', 'Mixed circuits', 'Shrink the parallel part to one resistor first. Then it’s a series circuit: find the total current, then the voltage left for the branches.', clip('-PiB2Xd3P94', 'Breaking a mixed circuit down', 'Jesse Mason', 92, 456), (n) => {
    const branch = 6 + 3 * (n % 4), pair = 2 * branch / 3, series = 4 + n, amps = 2 + n % 3, v = (series + pair) * amps, left = pair * amps;
    return {
      prompt: `${an(v)} ${v} V battery feeds a ${series} Ω resistor. After it, the wire splits into two branches of ${branch} Ω and ${2 * branch} Ω. Find the total resistance, the battery current, and the current in the ${branch} Ω branch, to two decimal places.`,
      parts: [{ label: 'Total (Ω)', value: series + pair }, { label: 'Battery (A)', value: amps }, { label: `In ${branch} Ω (A)`, value: round2(left / branch) }],
      solution: lines(m`R_p=\frac{${branch}\times ${2 * branch}}{${3 * branch}}=${pair}\ \Omega`, m`R_T=${series}+${pair}=${series + pair}\ \Omega`, m`I=\frac{${v}}{${series + pair}}=${amps}\text{ A}`, m`\text{The branches get }${amps}\times ${pair}=${left}\text{ V}`, m`\frac{${left}}{${branch}}\approx ${round2(left / branch)}\text{ A}`),
    };
  }),
] };

const colours = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'];
const code = (n: number) => { const a = 1 + n % 9, b = (n * 3 + 2) % 10, zeros = 1 + n % 4; return { a, b, zeros, r: (10 * a + b) * 10 ** zeros }; };
const resistors: LessonCheck = { skills: [
  drill('res-read', 'Reading the colour bands', 'Band 1 and band 2 are digits. Band 3 is how many zeros to add. Black 0, brown 1, red 2, orange 3, yellow 4, green 5, blue 6, violet 7, grey 8, white 9.', video('GLD7AgAYqwA', 'Reading 4-band resistor colours', 'Engineering Technology Simulation Learning Videos', 166), (n) => {
    const { a, b, zeros, r } = code(n);
    return { prompt: `The bands are ${colours[a]}, ${colours[b]}, ${colours[zeros]}, gold. What is the resistance in ohms?`, parts: [{ label: 'Resistance (Ω)', value: r }], solution: lines(`${colours[a]} is ${a}, ${colours[b]} is ${b}, and ${colours[zeros]} adds ${zeros} zero${zeros > 1 ? 's' : ''}.`, `${r} Ω`) };
  }),
  drill('res-tolerance', 'Tolerance', 'Gold is 5%, silver is 10% and brown is 1%. The real value can be that far above or below the label.', clip('GLD7AgAYqwA', 'Two worked examples with tolerance', 'Engineering Technology Simulation Learning Videos', 25, 166), (n) => {
    const r = [1000, 2200, 4700, 330, 680, 10000][n % 6], [band, percent] = ([['gold', 5], ['silver', 10], ['brown', 1]] as const)[(n + Math.floor(n / 6)) % 3], off = r * percent / 100;
    return { prompt: `A ${r} Ω resistor has a ${band} tolerance band. What are the lowest and highest values it can really have?`, parts: [{ label: 'Lowest (Ω)', value: round2(r - off) }, { label: 'Highest (Ω)', value: round2(r + off) }], solution: lines(`${band} means ${percent}%.`, m`${r}\times ${percent / 100}=${round2(off)}`, `${round2(r - off)} Ω to ${round2(r + off)} Ω`) };
  }),
  drill('res-led', 'Choosing a resistor for an LED', '$R=\\frac{V_S-V_F}{I}$. Take the LED’s drop away from the supply first. If your exact value isn’t made, go up to the next one, never down.', video('UWx2BEx7xyI', 'Choosing a resistor for an LED', 'DigiKey', 201), (n) => {
    const supply = [5, 9, 12, 6][n % 4], drop = 2, two = n % 3 === 2 && supply > 5, used = two ? 2 * drop : drop, mA = [10, 20, 15][Math.floor(n / 4)], exact = round1((supply - used) / mA * 1000), chosen = [100, 150, 220, 330, 470, 560, 680, 1000, 1500].find((value) => value >= exact)!;
    return {
      prompt: `${two ? 'Two LEDs in series each drop' : 'One LED drops'} ${drop} V and should carry ${mA} mA from ${supply} V. Find the exact resistor, to one decimal place. Then choose from 100, 150, 220, 330, 470, 560, 680, 1000 and 1500 Ω.`,
      parts: [{ label: 'Exact (Ω)', value: exact }, { label: 'Choose (Ω)', value: chosen }],
      solution: lines(m`V_R=${supply}-${used}=${supply - used}\text{ V}`, m`R=\frac{${supply - used}}{${mA / 1000}}\approx ${exact}\ \Omega`, chosen === exact ? `${chosen} Ω is made, so use it.` : `Go up to ${chosen} Ω. A smaller one would let too much current through.`),
    };
  }),
] };

const meterModes = ['DC volts', 'AC volts', 'resistance', 'continuity', 'current'];
const yes = ['yes', 'no'];
const tools: LessonCheck = { skills: [
  drill('meter-mode', 'Choosing the meter setting', 'Voltage: probes across the part. Current: meter in the path. Resistance: part taken out, power off. Continuity: it beeps when two points are joined.', clip('TdUK6RPdIrA', 'Each multimeter setting in turn', 'Ratchets And Wrenches', 0, 353),
    facts(meterModes, [
      ['Is this battery flat?', 'DC volts', 'A battery gives DC. Put the probes across it.'],
      ['Is this wire broken inside?', 'continuity', 'A good wire beeps.'],
      ['Is this wall adapter getting power from the outlet?', 'AC volts', 'Outlets give AC, shown by a wavy line. Leave outlets to an adult who knows how.'],
      ['Does this loose resistor match its label?', 'resistance', 'Take it out of the circuit first.'],
      ['How many milliamps does this LED use?', 'current', 'Break the path and put the meter in it.'],
      ['Which breadboard holes are joined?', 'continuity', 'Joined holes beep.'],
      ['What is the drop across this LED while it’s on?', 'DC volts', 'Probe across the LED, + to +.'],
      ['How bright does an LDR have to be to reach 500 Ω?', 'resistance', 'An LDR changes its resistance with light.'],
      ['The setting where the meter becomes part of the path', 'current', 'All the current has to pass through the meter.'],
      ['The setting with a V and a wavy line', 'AC volts', 'The wave shows the direction flipping.'],
      ['The setting with a V and a straight line', 'DC volts', 'Straight means one direction.'],
      ['Does this switch really close when I press it?', 'continuity', 'It beeps only while the switch is closed.'],
    ], 'Which meter setting answers each question?')),
  drill('board-joined', 'How a breadboard is joined inside', 'Holes a to e in the same row are joined. So are f to j. The gap down the middle separates them, and different rows are never joined.', video('W6mixXsn-Vc', 'How a breadboard works', 'LeftyMaker', 256), (n) => {
    const row = 4 + 2 * n, cases = [[`a${row}`, `d${row}`, 'yes', 'Same row and same side'], [`c${row}`, `g${row}`, 'no', 'The middle gap separates them'], [`b${row}`, `b${row + 1}`, 'no', 'Different rows'], [`f${row}`, `j${row}`, 'yes', 'Same row and same side'], [`e${row}`, `f${row}`, 'no', 'The middle gap separates them']];
    const three = [cases[n % 5], cases[(n + 1) % 5], cases[(n + 3) % 5]];
    return { prompt: lines('Rows are numbered and columns are a to j. Are these holes joined inside the board?', ...three.map(([a, b], i) => `${i + 1}) ${a} and ${b}`)), parts: three.map(([, , value], i) => ({ label: `${i + 1})`, options: yes, value })), solution: lines(...three.map(([a, b, answer, why], i) => `${i + 1}) ${a} and ${b}: ${answer}. ${why}.`)) };
  }),
  drill('meter-range', 'Ranges and safe building', 'Pick the smallest range that is still bigger than what you expect. Never join + straight to −, and unplug if anything is hot or smells.', clip('TdUK6RPdIrA', 'Setting up for DC voltage', 'Ratchets And Wrenches', 0, 200), (n) => {
    const v = [1.5, 6, 9, 12, 24, .1, 3, 5, 48, .15, 18, 1.2][n], ranges = [['200m', .2], ['2000m', 2], ['20', 20], ['200', 200]] as const, best = ranges.find(([, top]) => top > v)!;
    const [act, safe, why] = ([['Join + to − with only a wire', 'no', 'That is a short circuit. The wire and battery get very hot'], ['Change the circuit while the power is off', 'yes', 'Always unplug before you move parts'], ['Tape the battery leads apart when you pack up', 'yes', 'They can’t touch by accident'], ['Mix old and new batteries in one pack', 'no', 'Use matching cells'], ['Keep going when you smell burning', 'no', 'Unplug right away and tell the teacher']] as const)[n % 5];
    return { prompt: lines('Two quick ones:', `1) You expect about ${v} V DC. Which range is best?`, `2) Safe or not? ${act}.`), parts: [{ label: '1)', options: ranges.map(([name]) => name), value: best[0] }, { label: '2) Safe?', options: yes, value: safe }], solution: lines(`1) ${best[0]}. It reads up to ${best[1]} V, which is the smallest range above ${v} V.`, `2) ${safe}. ${why}.`) };
  }),
] };

const sensors: LessonCheck = { skills: [
  drill('divider', 'Voltage dividers', '$V_{out}=V_S\\times\\frac{R_2}{R_1+R_2}$, where $R_2$ is the part next to ground. The bigger resistor gets the bigger share of the voltage.', clip('EQtwsWJuUPs', 'Why the voltage splits', 'AddOhms', 36, 245, 'why both resistors carry the same current, and what happens to the split when one gets 10 times bigger.'), (n) => {
    const supply = [5, 9, 12][n % 3], top = 1 + n % 4, bottom = 2 + n % 5 + Math.floor(n / 6), out = round2(supply * bottom / (top + bottom));
    return { prompt: `${supply} V feeds a ${top} kΩ resistor, then a ${bottom} kΩ resistor that goes to ground. What is the voltage at the point where they join, to two decimal places?`, parts: [{ label: 'Output (V)', value: out }], solution: lines(m`V_{out}=${supply}\times\frac{${bottom}}{${top}+${bottom}}\approx ${out}\text{ V}`, 'Use the resistor next to ground on top of the fraction.') };
  }, 'A gap stops the current, so the parts still connected have no voltage across them. A plain wire can carry current with no voltage across it.', clip('DM9nlukKl1M', 'What happens when you plug something in', 'Voltverse', 300, 358, 'how the new part sits beside the bottom resistor. In your problems the thing you plug in acts like a plain resistor.')),
  drill('ldr', 'Light sensors', 'More light means less resistance. In a divider, whichever part has more resistance gets more of the voltage.', clip('8W1Tq0n--Ok', 'An LDR that switches on a light', 'Kit Betts-Masters', 34, 257, 'why covering the LDR turns the LED on, then what changes when the LDR and resistor swap places. It uses a MOSFET, which switches at about 2 V here. Your NPN switches at about 0.7 V.'), (n) => {
    const fixed = 10, light = 1 + n % 5, dark = 30 + 10 * n, below = n % 2 === 0, out = (ldr: number) => round2(5 * (below ? ldr : fixed) / (ldr + fixed));
    const bands = ['band gap', 'conduction band', 'valence band'], [ask, options, answer, why] = ([
      ['What does light help electrons cross?', bands, 'band gap', 'Then they can move and carry current, so the resistance drops.'],
      ['An LED is in series with an LDR. Does it still need a regular resistor?', yes, 'yes', 'In bright light the LDR can drop to a few hundred ohms, which may not protect the LED.'],
      ['Where can electrons move freely?', bands, 'conduction band', 'More electrons there means less resistance.'],
      ['Where are electrons held tightly?', bands, 'valence band', 'They need energy, such as light, to leave it.'],
    ] as const)[n % 4];
    return {
      prompt: lines(`5 V feeds a divider made of a ${fixed} kΩ resistor and an LDR, with the ${below ? 'LDR' : 'resistor'} next to ground. The LDR is ${light} kΩ in bright light and ${dark} kΩ in the dark. The output is where they join. Find it in each case, to two decimal places.`, `Last box: ${ask}`),
      parts: [{ label: 'Bright (V)', value: out(light) }, { label: 'Dark (V)', value: out(dark) }, { label: 'When it gets dark it', options: ['rises', 'falls'], value: below ? 'rises' : 'falls' }, { label: 'Last box', options, value: answer }],
      solution: lines(below ? m`\text{Bright: }5\times\frac{${light}}{${light}+${fixed}}\approx ${out(light)}\text{ V}` : m`\text{Bright: }5\times\frac{${fixed}}{${light}+${fixed}}\approx ${out(light)}\text{ V}`, below ? m`\text{Dark: }5\times\frac{${dark}}{${dark}+${fixed}}\approx ${out(dark)}\text{ V}` : m`\text{Dark: }5\times\frac{${fixed}}{${dark}+${fixed}}\approx ${out(dark)}\text{ V}`, `Last box: ${answer}. ${why}`),
    };
  }, 'Why it works: electrons are held tightly in the valence band and move freely in the conduction band. The space between them is the band gap. An LDR is a semiconductor, so its gap is small. Light gives electrons enough energy to cross it, and more moving electrons means less resistance. With an LED you still need a regular resistor, because an LDR can drop to a few hundred ohms in bright light.', clip('J4oO7PT_nzQ', 'Why light frees electrons', mindset, 614, 699, 'the jump an electron has to make in a semiconductor. In an LDR, light gives it that energy, and each photon has to be strong enough alone.')),
  drill('transistor', 'Transistors as switches', 'A small current into the base lets a big current flow from collector to emitter: $I_C=\\text{gain}\\times I_B$. The base uses up about 0.7 V, so $I_B=\\frac{V_{in}-0.7}{R_B}$.', clip('J4oO7PT_nzQ', 'A tiny current controls a big one', mindset, 153, 313, 'how bright the LED is at 0.5, 0.6, 0.7 and 0.8 volts, and how gain links the two currents.'), (n) => {
    const kind = n % 4, turn = Math.floor(n / 4), onOff = ['on', 'off'];
    if (kind === 1) {
      const base = [.2, .1, .3][turn], gain = [100, 150, 200][turn], load = round1(base * gain);
      return { prompt: `${base} mA flows into the base of a transistor with a gain of ${gain}. What is the most current that can flow into the collector, in milliamps? Then say what can happen if you swap the base resistor for a plain wire.`, parts: [{ label: 'Collector (mA)', value: load }, { label: 'With a plain wire', options: ['it can burn out', 'it switches off', 'nothing changes'], value: 'it can burn out' }], solution: lines(m`I_C=${gain}\times ${base}=${load}\text{ mA}`, 'With almost no resistance, Ohm’s law gives a huge base current, and that can destroy the transistor.') };
    }
    if (kind === 2) {
      const light = 1 + turn, dark = [100, 200, 400][turn], low = round2(5 * light / (20 + light));
      return { prompt: `A night light: 5 V feeds a 20 kΩ resistor, then an LDR to ground. The point where they join goes to the base of an NPN transistor that switches an LED. The LDR is ${light} kΩ in bright light and ${dark} kΩ in the dark. What voltage does the divider make in bright light, to two decimal places? Is the LED on or off in each case?`, parts: [{ label: 'Bright (V)', value: low }, { label: 'LED in bright light', options: onOff, value: 'off' }, { label: 'LED in the dark', options: onOff, value: 'on' }], solution: lines(m`\text{Bright: }5\times\frac{${light}}{20+${light}}\approx ${low}\text{ V}`, 'That is below 0.7 V, so no base current flows and the LED is off.', 'In the dark the LDR’s resistance is huge, so current goes into the base instead and the LED turns on.') };
    }
    if (kind === 3) {
      const volts = [4, 3, 5][turn];
      return { prompt: `An LED goes from + to the collector. A button feeds the base through a 14 kΩ resistor, and a 1 kΩ resistor joins the emitter to ground. With the button pressed, the 1 kΩ resistor has ${volts} V across it. What current flows through it, in milliamps? Then say what happens, with the button still pressed, if you pull that resistor out and leave a gap, or swap it for a plain wire.`, parts: [{ label: 'Current (mA)', value: volts }, { label: 'With a gap, the LED is', options: onOff, value: 'off' }, { label: 'With a wire, the LED current', options: ['rises', 'falls'], value: 'rises' }], solution: lines(m`I=\frac{V}{R}=\frac{${volts}}{1000}=${volts / 1000}\text{ A}=${volts}\text{ mA}`, 'With a gap, the current has no path to ground, so the LED is off.', 'With a plain wire, there is less resistance in the way, so more current flows. It could be too much for the LED.') };
    }
    const v = turn % 2 ? 3.3 : 5, r = [1, 4.7, 10][turn], i = round2((v - .7) / r), [q, value, why] = ([['Which leg takes the small control current?', 'base', 'It is the control leg.'], ['On an NPN, which leg usually goes to ground?', 'emitter', 'Current leaves there.'], ['On an NPN, which leg connects to the load?', 'collector', 'The big current enters there.']] as const)[turn];
    return { prompt: `A ${v} V pin drives an NPN transistor through a ${r} kΩ base resistor. Its emitter is on ground. Find the base current in milliamps, to two decimal places. ${q}`, parts: [{ label: 'Base current (mA)', value: i }, { label: 'Leg', options: ['base', 'collector', 'emitter'], value }], solution: lines(m`I_B=\frac{${v}-0.7}{${r}\text{ k}\Omega}\approx ${i}\text{ mA}`, 'Volts divided by kilohms gives milliamps.', `${value}. ${why}`) };
  }, 'NPN means a thin P layer between two N layers. Measure the base from the emitter: it sits about 0.7 V above it, even when the emitter is not at ground.', clip('Tv90-yhs0vI', 'Choosing the base resistor', 'Lars Explains', 8, 245, 'how the load decides the biggest current you can get, then gain and 0.7 V work backwards to the resistor. Fully saturated means fully on, like a closed switch.')),
  drill('part-kinds', 'Active, passive, analog, digital', 'Active parts control or boost current, or put power in. Passive parts only use or store it. Analog can be any value. Digital is only 0 or 1.', clip('WxJKXGugfh8', 'When does a voltage mean 0 or 1?', 'AddOhms', 78, 235, 'the ranges that count as 0 and 1, and the gap between them that means nothing.'),
    facts(['active', 'passive', 'analog', 'digital'], [
      ['A resistor', 'passive', 'It only uses energy.'], ['A transistor', 'active', 'A small current controls a big one.'], ['A signal that is only 0 or 1', 'digital', 'There is nothing in between.'], ['The voltage from an LDR divider', 'analog', 'It changes smoothly with light.'],
      ['A capacitor', 'passive', 'It stores and gives back energy.'], ['A battery', 'active', 'It puts power into the circuit.'], ['A temperature that changes smoothly', 'analog', 'It can be any value.'], ['The state of a pressed button', 'digital', 'It is pressed or not.'],
      ['An LDR', 'passive', 'It only changes its resistance.'], ['A 555 timer chip', 'active', 'It is an integrated circuit with transistors.'], ['The position of a turning knob', 'analog', 'It can stop anywhere.'], ['One bit in memory', 'digital', 'A bit is 0 or 1.'],
    ]), undefined, clip('K9IfR-LGml8', 'What makes a part active', 'Something about Electronics', 151, 181, 'the one thing active parts can do that passive parts never can.')),
  // Last on purpose: saved checks go by position, so a check already under way only gets this one extra question.
  drill('pot', 'Potentiometers', 'A potentiometer has 3 pins. The outside pins, VCC and GND, are the two ends of one track. The middle pin is the output: a wiper that slides along the track when you turn the knob. The two sides always add up to the full value.', clip('Xb-MZMoUtcQ', 'Two ways to use a potentiometer', mindset, 772, 1053, 'how the voltage drops step by step along the track, why plugging something in lowers the output, and why the LED still needs its own resistor.'), (n) => {
    const kind = n % 3, turn = Math.floor(n / 3);
    if (kind === 0) {
      const full = [10, 50, 100, 20][turn], side = [3, 15, 35, 12][turn];
      return { prompt: `You measure a ${full} kΩ potentiometer. Between the VCC pin and the middle pin you read ${side} kΩ. What would you read between the middle pin and GND? What would you read between the two outside pins? As you turn the knob, what is the lowest reading you can get between VCC and the middle pin?`, parts: [{ label: 'Middle to GND (kΩ)', value: full - side }, { label: 'Outside pins (kΩ)', value: full }, { label: 'Lowest (kΩ)', value: 0 }], solution: lines(`The two sides add up to the full value: ${full} − ${side} = ${full - side} kΩ.`, `The outside pins are the ends of the whole track, so they always read ${full} kΩ.`, 'With the wiper right at the VCC end there is no track between them, so the reading is about 0 Ω.') };
    }
    if (kind === 1) {
      const supply = [6, 5, 9, 12][turn], fixed = (supply - 2) / .02, times = [1, 3, 4, 1][turn], pot = fixed * times, mA = 20 / (times + 1);
      return { prompt: `An LED dimmer has a ${supply} V supply, a fixed resistor, a potentiometer used as a variable resistor, and an LED, all in series. The LED uses 2 V and can take 20 mA at most. What is the smallest fixed resistor that keeps it safe when the potentiometer is at 0 Ω? With that resistor, what current flows when the potentiometer is at ${pot} Ω? Is the LED brighter or dimmer than at 0 Ω?`, parts: [{ label: 'Fixed resistor (Ω)', value: fixed }, { label: 'Current (mA)', value: mA }, { label: 'The LED is', options: ['brighter', 'dimmer'], value: 'dimmer' }], solution: lines(m`R=\frac{${supply}-2}{0.02}=${fixed}\ \Omega`, m`I=\frac{${supply}-2}{${fixed}+${pot}}=${mA / 1000}\text{ A}=${mA}\text{ mA}`, 'More resistance means less current, so the LED is dimmer. Without the fixed resistor, turning it to 0 Ω would burn out the LED.') };
    }
    const supply = [5, 9, 12, 5][turn], part = [30, 60, 25, 80][turn], out = round2(supply * part / 100);
    return { prompt: `All 3 pins of a potentiometer are used as a voltage divider. VCC is ${supply} V and GND is 0 V. The wiper is ${part}% of the way along the track from GND to VCC. What voltage does it give? Which pin do you take it from? If you turn the knob so the wiper moves closer to VCC, does the voltage rise or fall?`, parts: [{ label: 'Output (V)', value: out }, { label: 'Pin', options: ['VCC', 'middle', 'GND'], value: 'middle' }, { label: 'The voltage', options: ['rises', 'falls'], value: 'rises' }], solution: lines(m`V_{out}=${supply}\times ${part / 100}=${out}\text{ V}`, 'The output is always the middle pin, because it is joined to the wiper.', 'Closer to VCC means more of the track is below the wiper, so the voltage rises.') };
  }, 'Use the middle pin and one outside pin for a variable resistor, such as an LED dimmer. Use all 3 pins for a voltage divider. An LED always needs its own fixed resistor too, because a potentiometer turned all the way gives about 0 Ω.'),
].map((skill) => ({ ...skill, puzzles: sensorPuzzles[skill.id as keyof typeof sensorPuzzles] })) };

const timers: LessonCheck = { skills: [
  drill('cap-units', 'Farads and smaller units', '$1\\ \\mu\\text{F}=1000\\text{ nF}$ and $1\\text{ nF}=1000\\text{ pF}$. A bigger capacitor stores more charge, so an LED fades more slowly.', video('V7ePv0mzFf4', 'What is a farad?', 'Step by Step Science', 221), (n) => {
    const nano = [100, 220, 470, 330, 680, 47, 22, 10, 150, 1500, 2200, 4700][n];
    return { prompt: `A capacitor is ${nano} nF. Write it in microfarads (μF) and in picofarads (pF).`, parts: [{ label: 'μF', value: nano / 1000 }, { label: 'pF', value: nano * 1000 }], solution: lines(m`${nano}\div 1000=${nano / 1000}\ \mu\text{F}`, m`${nano}\times 1000=${nano * 1000}\text{ pF}`) };
  }),
  drill('cap-combine', 'Capacitors in series and parallel', 'It’s the opposite of resistors. In parallel, add them. In series, the total is smaller than the smallest one.', video('z-Mrzw_QVNE', 'Capacitors in series and parallel', simply, 284), (n) => {
    const [a, b] = [[3, 6], [6, 12], [4, 12], [10, 15], [20, 30], [12, 24], [10, 40], [30, 60], [5, 20], [20, 80], [9, 18], [15, 30]][n];
    return { prompt: `Find the total of ${a} μF and ${b} μF in parallel, then in series.`, parts: [{ label: 'Parallel (μF)', value: a + b }, { label: 'Series (μF)', value: a * b / (a + b) }], solution: lines(m`\text{Parallel: }${a}+${b}=${a + b}`, m`\text{Series: }\frac{${a}\times ${b}}{${a}+${b}}=${a * b / (a + b)}`) };
  }),
  drill('timer-astable', 'Timing a blinking 555', '$f=\\frac{1.44}{(R_1+2R_2)C}$ and time on $=0.693(R_1+R_2)C$. Use ohms and farads: $10\\ \\mu\\text{F}=0.00001\\text{ F}$.', video('FzqJFHFc2z0', 'Working out a 555’s frequency', 'STEMSHERPA GCSE ELECTRONICS', 245), (n) => {
    const a = 1 + n % 3, b = 10 + 2 * n, C = [10, 1][n % 2], f = round2(1.44 / ((a + 2 * b) * 1000 * C * 1e-6)), on = round1(.693 * (a + b) * C);
    return { prompt: `A 555 blinks with ${m`R_1=${a}\text{ k}\Omega`}, ${m`R_2=${b}\text{ k}\Omega`} and ${m`C=${C}\ \mu\text{F}`}. Find the frequency to two decimal places, and how long the light stays on each time, in milliseconds to one decimal place.`, parts: [{ label: 'Frequency (Hz)', value: f }, { label: 'On (ms)', value: on }], solution: lines(m`f=\frac{1.44}{(${a * 1000}+2\times ${b * 1000})\times ${C === 10 ? '0.00001' : '0.000001'}}\approx ${f}\text{ Hz}`, m`T_h=0.693\times ${(a + b) * 1000}\times ${C === 10 ? '0.00001' : '0.000001'}\text{ s}\approx ${on}\text{ ms}`) };
  }),
  drill('timer-modes', 'The three 555 modes and the latch', 'Bistable stays where you put it. Monostable gives one timed pulse. Astable never stops flipping. A latch remembers one bit.', clip('qfWIjb48mjE', 'The three 555 modes', 'element14 presents', 12, 182),
    facts(['bistable', 'monostable', 'astable', 'set', 'reset', 'hold'], [
      ['A light that blinks forever', 'astable', 'Neither state is stable, so it keeps flipping.'], ['A hallway light that stays on 30 s after one press', 'monostable', 'One press gives one timed pulse.'], ['One button turns it on and another turns it off', 'bistable', 'Both states are stable.'],
      ['SR latch with S = 1 and R = 0', 'set', 'Q becomes 1.'], ['SR latch with S = 0 and R = 1', 'reset', 'Q becomes 0.'], ['SR latch with S = 0 and R = 0', 'hold', 'Q keeps its last value.'],
      ['The mode that remembers 1 bit', 'bistable', 'It stays high or low until you change it.'], ['The mode that makes a clock signal', 'astable', 'A clock is a steady on and off.'], ['The mode with one pulse per trigger', 'monostable', 'Then it waits for the next trigger.'],
      ['A buzzer that beeps once for 2 s when a door opens', 'monostable', 'One event, one timed pulse.'], ['An alarm that stays on until you press reset', 'bistable', 'It remembers until you change it.'], ['A metronome', 'astable', 'It ticks by itself forever.'],
    ])),
] };

const column = (value: number) => bits(value).split('').map((bit, i, all) => bit === '1' ? 2 ** (all.length - 1 - i) : 0).filter(Boolean).join('+');
const numbers: LessonCheck = { skills: [
  drill('base-to-decimal', 'Binary to decimal', 'The columns are 128, 64, 32, 16, 8, 4, 2, 1. Add up the columns that have a 1.', clip('FFDMzbrEXaE', 'What binary, octal and hex mean', tutor, 76, 216), (n) => {
    const value = [77, 90, 106, 147, 178, 201, 45, 58, 113, 164, 219, 230][n];
    return { prompt: `Write ${m`${bits(value)}_2`} in decimal.`, parts: [{ label: 'Decimal', value }], solution: m`${column(value)}=${value}` };
  }),
  drill('base-to-binary', 'Decimal to binary', 'Take away the biggest column that fits, and repeat. Write 1 for each column you used and 0 for the rest.', clip('FFDMzbrEXaE', 'Decimal to binary', tutor, 216, 389), (n) => {
    const value = [53, 86, 109, 75, 142, 170, 197, 38, 211, 99, 157, 236][n];
    return { prompt: `Write ${value} in binary.`, parts: [{ label: 'Binary', value: Number(bits(value)) }], solution: lines(m`${value}=${column(value)}`, m`${bits(value)}_2`) };
  }),
  drill('base-hex', 'Hexadecimal', 'Each hex digit is exactly 4 bits. A is 10, B is 11, C is 12, D is 13, E is 14 and F is 15.', clip('FFDMzbrEXaE', 'Decimal to hex', tutor, 522, 657), (n) => {
    const value = [0x3B, 0x7E, 0xA4, 0x5D, 0xC9, 0xF2, 0x1F, 0x8C, 0xB6, 0x6A, 0xE3, 0x9D][n], next = [0x2C, 0x4F, 0x9A, 0xD5, 0x6E, 0x3D, 0xB1, 0x5A, 0x7C, 0xE8, 0xAF, 0x1B][n];
    return { prompt: `Write ${m`${bits(value, 8)}_2`} in hex. Then write ${m`\text{${hex(next)}}_{16}`} in decimal.`, parts: [{ label: 'Hex', text: true, value: hex(value) }, { label: 'Decimal', value: next }], solution: lines(`Split it into fours: ${bits(value, 8).slice(0, 4)} is ${hex(value >> 4)} and ${bits(value, 8).slice(4)} is ${hex(value & 15)}, so ${hex(value)}.`, m`${next >> 4}\times 16+${next & 15}=${next}`) };
  }),
  drill('base-octal', 'Octal', 'Each octal digit is exactly 3 bits. Group from the right, and add zeros on the left if you need them.', video('JxmarqiqUdM', 'Binary to octal', tutor, 327), (n) => {
    const value = [83, 117, 62, 150, 203, 94, 181, 46, 229, 139, 71, 250][n], octal = value.toString(8), groups = bits(value, octal.length * 3).match(/.{3}/g)!.join('\\ ');
    return { prompt: `Write ${m`${bits(value)}_2`} in octal.`, parts: [{ label: 'Octal', value: Number(octal) }], solution: lines(m`${groups}`, m`${octal}_8`) };
  }),
] };

const arithmetic: LessonCheck = { skills: [
  drill('bin-add', 'Adding', '$1+1=10_2$, so write 0 and carry 1. $1+1+1=11_2$, so write 1 and carry 1.', clip('C5EkxfNEMjE', 'Adding in binary', tutor, 0, 216), (n) => {
    const a = 11 + 3 * n, b = 7 + 5 * (n % 7);
    return { prompt: `Add ${m`${bits(a)}_2+${bits(b)}_2`}. Answer in binary.`, parts: [{ label: 'Sum', value: Number(bits(a + b)) }], solution: lines(m`${bits(a)}_2+${bits(b)}_2=${bits(a + b)}_2`, `Check: ${a} + ${b} = ${a + b}.`) };
  }),
  drill('bin-subtract', 'Subtracting', 'A borrow brings 2 into the column, not 10. So $10_2-1=1$.', clip('C5EkxfNEMjE', 'Subtracting in binary', tutor, 619, 822), (n) => {
    const a = 34 + 3 * n, b = 9 + 2 * (n % 8);
    return { prompt: `Subtract ${m`${bits(a)}_2-${bits(b)}_2`}. Answer in binary.`, parts: [{ label: 'Answer', value: Number(bits(a - b)) }], solution: lines(m`${bits(a)}_2-${bits(b)}_2=${bits(a - b)}_2`, `Check: ${a} − ${b} = ${a - b}.`) };
  }),
  drill('bin-multiply', 'Multiplying', 'Each row is all zeros or a shifted copy of the top number. Then add the rows in binary.', video('pMhnNDWh8s0', 'Multiplying in binary', 'Andy Math', 77), (n) => {
    const a = 5 + n, b = [3, 5, 6, 7][n % 4], rows = bits(b).split('').map((bit, i, all) => bit === '1' ? bits(a << (all.length - 1 - i)) : '').filter(Boolean);
    return { prompt: `Multiply ${m`${bits(a)}_2\times ${bits(b)}_2`}. Answer in binary.`, parts: [{ label: 'Product', value: Number(bits(a * b)) }], solution: lines(`Shifted copies to add: ${rows.reverse().join(', ')}.`, m`${bits(a * b)}_2`, `Check: ${a} × ${b} = ${a * b}.`) };
  }),
  drill('bin-negative', 'Negative numbers', 'For two’s complement, write the positive number in 8 bits, flip every bit, then add 1.', video('87f_WQr1QzQ', 'Two’s complement', 'Mr Mohammad', 127), (n) => {
    const value = [84, 37, 50, 19, 66, 101, 12, 73, 40, 95, 28, 113][n], flipped = 255 - value;
    return { prompt: `Write −${value} in 8-bit two’s complement. Show the one’s complement first.`, parts: [{ label: 'One’s complement', value: Number(bits(flipped, 8)) }, { label: 'Two’s complement', value: Number(bits(flipped + 1, 8)) }], solution: lines(m`${value}=${bits(value, 8)}_2`, `Flip every bit: ${bits(flipped, 8)}.`, `Add 1: ${bits(flipped + 1, 8)}.`) };
  }),
] };

const gate: Record<string, (a: number, b: number) => number> = { AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XNOR: (a, b) => 1 - (a ^ b) };
const gateNames = Object.keys(gate), pairsOf = [[0, 0], [0, 1], [1, 0], [1, 1]];
const gatesCheck: LessonCheck = { skills: [
  drill('gate-table', 'Truth tables', 'AND needs both. OR needs at least one. XOR needs them different. Put N in front and every output flips.', clip('INEtYZqtjTo', 'NOT, AND, OR, NAND, NOR and XOR', 'Spanning Tree', 81, 447), (n) => {
    const name = gateNames[n % 6], flip = n > 5, out = pairsOf.map(([a, b]) => gate[name](flip ? 1 - a : a, b));
    return { prompt: flip ? `Input A goes through a NOT gate, then into ${/^[AOX]/.test(name) ? 'an' : 'a'} ${name} gate with B. Give the output for each AB.` : `Give the output of ${/^[AOX]/.test(name) ? 'an' : 'a'} ${name} gate for each AB.`, parts: pairsOf.map(([a, b], i) => ({ label: `${a}${b}`, value: out[i] })), solution: lines(...(flip ? ['Flip A first, then use the gate.'] : []), ...pairsOf.map(([a, b], i) => `${a}${b} gives ${out[i]}`)) };
  }),
  drill('gate-adder', 'Half and full adders', 'Add the bits as normal numbers, then write the total in binary: the right digit is the sum and the left digit is the carry. XOR makes the sum.', clip('hExfiB_UFzA', 'Half and full adder circuits', 'Computer Tech at Hutch Tech', 62, 343), (n) => {
    const half = n > 7, a = half ? (n >> 1) & 1 : n >> 2, b = half ? n & 1 : (n >> 1) & 1, c = half ? 0 : n & 1, total = a + b + c;
    return { prompt: half ? `A half adder gets A = ${a} and B = ${b}. What are the sum and the carry?` : `A full adder gets A = ${a}, B = ${b} and carry in = ${c}. What are the sum and the carry out?`, parts: [{ label: 'Sum', value: total & 1 }, { label: half ? 'Carry' : 'Carry out', value: total >> 1 }], solution: lines(half ? `${a} + ${b} = ${total}` : `${a} + ${b} + ${c} = ${total}`, m`${total}=${total >> 1}${total & 1}_2`, `Sum ${total & 1}, carry ${total >> 1}.`) };
  }),
  drill('gate-which', 'Which gate is it?', '7400 NAND, 7402 NOR, 7404 NOT, 7408 AND, 7432 OR, 7486 XOR.', clip('RbmFEa6w4zk', 'NAND, NOR, XOR and XNOR', 'Brain Station Advanced', 470, 746),
    facts(['NOT', 'AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'], [
      ['Its output is 1 only when both inputs are 1', 'AND', 'Both are needed.'], ['The 7400 chip', 'NAND', 'It holds four NAND gates.'], ['Its output is 1 when the inputs are different', 'XOR', 'Same inputs give 0.'], ['Its output is 1 only when both inputs are 0', 'NOR', 'Any 1 makes OR true, and NOR flips it.'],
      ['The 7404 chip', 'NOT', 'It is called a hex inverter because it holds six.'], ['Its output is 0 only when both inputs are 0', 'OR', 'One 1 is enough.'], ['Its output is 1 when the inputs match', 'XNOR', 'It is XOR flipped.'], ['The 7408 chip', 'AND', 'It holds four AND gates.'],
      ['Its output is 0 only when both inputs are 1', 'NAND', 'It is AND flipped.'], ['The 7432 chip', 'OR', 'It holds four OR gates.'], ['The 7486 chip', 'XOR', 'It holds four XOR gates.'], ['It has one input', 'NOT', 'It flips that input.'],
    ])),
] };

const expressions: [string, (a: number, b: number, c: number) => number, string][] = [
  ['A+B\\cdot C', (a, b, c) => a | (b & c), 'B AND C first, then OR A'], ['\\overline{A}\\cdot B+C', (a, b, c) => ((1 - a) & b) | c, 'NOT A, then AND B, then OR C'], ['(A+B)\\cdot C', (a, b, c) => (a | b) & c, 'The bracket first, then AND C'],
  ['\\overline{A\\cdot B}+C', (a, b, c) => (1 - (a & b)) | c, 'A AND B, flip it, then OR C'], ['A\\cdot\\overline{B}+\\overline{A}\\cdot C', (a, b, c) => (a & (1 - b)) | ((1 - a) & c), 'The two ANDs first, then OR'], ['\\overline{A+B}\\cdot C', (a, b, c) => (1 - (a | b)) & c, 'A OR B, flip it, then AND C'],
];
const inputs = [0, 1, 2, 3, 4, 5, 6, 7].map((row) => [row >> 2, (row >> 1) & 1, row & 1]);
const laws: [string, string, (a: number, b: number) => number][] = [
  ['\\overline{A\\cdot B}', 'NOT A OR NOT B', (a, b) => 1 - (a & b)], ['\\overline{A+B}', 'NOT A AND NOT B', (a, b) => 1 - (a | b)], ['\\overline{\\overline{A}\\cdot B}', 'A OR NOT B', (a, b) => 1 - ((1 - a) & b)], ['\\overline{A+\\overline{B}}', 'NOT A AND B', (a, b) => 1 - (a | (1 - b))],
  ['\\overline{\\overline{A}+\\overline{B}}', 'A AND B', (a, b) => a & b], ['\\overline{A\\cdot\\overline{B}}', 'NOT A OR B', (a, b) => 1 - (a & (1 - b))], ['\\overline{\\overline{A}\\cdot\\overline{B}}', 'A OR B', (a, b) => a | b], ['\\overline{\\overline{A}+B}', 'A AND NOT B', (a, b) => a & (1 - b)],
  ['A\\cdot B+A\\cdot\\overline{B}', 'A', (a) => a], ['B+B\\cdot A', 'B', (_, b) => b], ['A+\\overline{A}\\cdot B', 'A OR B', (a, b) => a | b], ['B\\cdot(\\overline{A}+B)', 'B', (_, b) => b],
];
const booleanCheck: LessonCheck = { skills: [
  drill('bool-evaluate', 'Working out an expression', 'Brackets first, then NOT, then AND, then OR. A bar over a whole group means work out the group, then flip it.', clip('cElozbxsaGo', 'Filling in the truth table', 'Stephen Mendes', 120, 381), (n) => {
    const [tex, f, order] = expressions[n % 6], rows = [inputs[(n + 1) % 8], inputs[(n + 4) % 8], inputs[(n + 6) % 8]];
    return { prompt: `For ${m`F=${tex}`}, find the output when ABC is ${rows.map((row) => row.join('')).join(', ')}.`, parts: rows.map(([a, b, c]) => ({ label: `${a}${b}${c}`, value: f(a, b, c) })), solution: lines(`${order}.`, ...rows.map(([a, b, c]) => `${a}${b}${c} gives ${f(a, b, c)}`)) };
  }),
  drill('bool-circuit', 'From gates to an output', 'Write each gate’s output before you move to the next gate. For the expression, start at the last gate and work back.', clip('cElozbxsaGo', 'From a gate diagram to an expression', 'Stephen Mendes', 0, 256), (n) => {
    const one = gateNames[n % 6], two = gateNames[(n * 5 + 1) % 6], rows = [inputs[(n + 2) % 8], inputs[(n + 5) % 8]], f = (a: number, b: number, c: number) => gate[two](gate[one](a, b), c);
    return { prompt: `A and B go into ${/^[AOX]/.test(one) ? 'an' : 'a'} ${one} gate. Its output and C go into ${/^[AOX]/.test(two) ? 'an' : 'a'} ${two} gate. Find the final output when ABC is ${rows[0].join('')} and when it’s ${rows[1].join('')}.`, parts: rows.map((row) => ({ label: row.join(''), value: f(row[0], row[1], row[2]) })), solution: lines(...rows.map(([a, b, c]) => `${a}${b}${c}: ${one} gives ${gate[one](a, b)}, then ${two} with ${c} gives ${f(a, b, c)}.`)) };
  }),
  drill('bool-simplify', 'De Morgan and simplifying', 'Break the long bar, swap AND with OR, and put a bar on each part. Two bars cancel. If you’re stuck, compare truth tables.', clip('W7YTfLaPWRY', 'De Morgan examples', 'ALL ABOUT ELECTRONICS', 464, 662), (n) => {
    const [tex, value] = laws[n];
    return { prompt: `Which expression always gives the same output as ${m`${tex}`}?`, parts: [{ label: 'Same as', options: ['A', 'B', 'A AND B', 'A OR B', 'NOT A AND B', 'A AND NOT B', 'NOT A OR B', 'A OR NOT B', 'NOT A AND NOT B', 'NOT A OR NOT B'], value }], solution: lines(n < 8 ? 'Break the bar, swap the sign, and put a bar on each part.' : 'Try each value of A and B, or take out what the parts share.', `It equals ${value}.`) };
  }),
] };

const cell = (value: number, width: number) => bits(value, width);
/** The cells one step away on a K-map: exactly one input is different. */
const neighbours = (value: number, width: number) => Array.from({ length: width }, (_, i) => value ^ (1 << (width - 1 - i)));
const group = (width: number, mask: number, value: number) => Array.from({ length: 2 ** width }, (_, i) => i).filter((i) => (i & mask) === (value & mask));
const states = ['must be 1', 'must be 0', 'drops out'];
const groupQuestion = (width: number, mask: number, value: number): CheckQuestion => {
  const cells = group(width, mask, value), names = 'ABCD'.slice(0, width).split(''), kept = names.map((_, i) => mask & (1 << (width - 1 - i)) ? value & (1 << (width - 1 - i)) ? states[0] : states[1] : states[2]);
  const term = names.map((name, i) => kept[i] === states[0] ? name : kept[i] === states[1] ? `\\overline{${name}}` : '').join('');
  return {
    prompt: `A ${width}-input K-map has 1s only at ${names.join('')} = ${cells.map((i) => cell(i, width)).join(', ')}. Group them all together. What happens to each input?`,
    parts: names.map((label, i) => ({ label, options: states, value: kept[i] })),
    solution: lines('Keep an input only if it is the same in every cell.', ...names.map((name, i) => `${name}: ${kept[i]}`), m`F=${term}`),
  };
};
const aae = 'ALL ABOUT ELECTRONICS';
const smallMaps: LessonCheck = { skills: [
  drill('map-neighbours', 'Which cells touch', 'Label the edges 00, 01, 11, 10. Two cells touch when exactly one input is different, and that includes wrapping around the edges.', clip('lw1STgKUpW0', 'Building 2 and 3-input K-maps', aae, 120, 410), (n) => {
    const width = n < 8 ? 3 : 2, value = n % 8 & (2 ** width - 1), near = neighbours(value, width);
    return { prompt: `On a ${width}-input K-map, which ${width} cells touch ${'ABC'.slice(0, width)} = ${cell(value, width)}? Type each one in binary.`, parts: near.map((v, i) => ({ label: `Cell ${i + 1}`, value: Number(cell(v, width)) })), anyOrder: true, solution: lines('Change one input at a time.', near.map((v) => cell(v, width)).join(', ')) };
  }),
  drill('map-two', '2-input maps', 'A pair of 1s removes the input that changes. A single cell keeps both inputs.', clip('lw1STgKUpW0', 'Solving 2-input K-maps', aae, 410, 680), (n) => {
    const terms: [number, number][] = [[2, 2], [2, 0], [1, 1], [1, 0], [3, 3], [3, 0], [3, 1], [3, 2]], [mask, value] = terms[n % 8];
    if (n < 8) return groupQuestion(2, mask, value);
    const zero = n - 8, ones = [0, 1, 2, 3].filter((i) => i !== zero), a = zero >> 1 ? 'NOT A' : 'A', b = zero & 1 ? 'NOT B' : 'B';
    return { prompt: `A 2-input K-map has 1s at AB = ${ones.map((i) => cell(i, 2)).join(', ')} and one 0. Two pairs cover the 1s. Which two terms do you join with OR?`, parts: [{ label: 'From A', options: ['A', 'NOT A'], value: a }, { label: 'From B', options: ['B', 'NOT B'], value: b }], solution: lines(`The 0 is at ${cell(zero, 2)}. Each pair keeps the input value that the 0 doesn’t have.`, `${a} OR ${b}`) };
  }),
  drill('map-three', '3-input maps', 'Circle groups of 1, 2, 4 or 8, as big as you can. A pair leaves 2 inputs, and a group of 4 leaves 1.', clip('lw1STgKUpW0', 'Solving 3-input K-maps', aae, 680, 1060), (n) => {
    const terms: [number, number][] = [[6, 6], [4, 4], [5, 0], [2, 0], [3, 3], [1, 1], [6, 2], [5, 5], [4, 0], [3, 2], [1, 0], [5, 4]], [mask, value] = terms[n];
    return groupQuestion(3, mask, value);
  }),
] };
const bigMaps: LessonCheck = { skills: [
  drill('map-wrap', 'Neighbours on a 4-input map', 'Every cell touches exactly 4 others. The left edge touches the right edge, and the top touches the bottom.', clip('YJSqf_Z024w', 'Wrapping around the edges', 'Computer Science Lessons', 45, 298), (n) => {
    const value = [0, 5, 10, 15, 2, 8, 7, 12, 1, 14, 9, 4][n], near = neighbours(value, 4);
    return { prompt: `On a 4-input K-map, which 4 cells touch ABCD = ${cell(value, 4)}? Type each one in binary.`, parts: near.map((v, i) => ({ label: `Cell ${i + 1}`, value: Number(cell(v, 4)) })), anyOrder: true, solution: lines('Change one input at a time.', near.map((v) => cell(v, 4)).join(', ')) };
  }),
  drill('map-four', 'Groups of 4 and 8', 'A group of 8 leaves 1 input. A group of 4 leaves 2. The four corners make one group of 4.', video('YJSqf_Z024w', '4-input K-maps', 'Computer Science Lessons', 298), (n) => {
    const terms: [number, number][] = [[5, 0], [1, 1], [12, 12], [3, 1], [10, 8], [8, 0], [6, 6], [5, 5], [9, 1], [4, 4], [3, 2], [12, 4]], [mask, value] = terms[n];
    return groupQuestion(4, mask, value);
  }),
  drill('map-pairs', 'Pairs and group sizes', 'A pair leaves 3 inputs, and a single cell keeps all 4. Always look for a bigger group first.', clip('QNq6gfaWoNM', 'A full 4-input example', 'Learn Electronics Online', 0, 360), (n) => {
    if (n % 3 === 2) { const size = [8, 4, 2, 1][(n - 2) / 3], width = 4, left = width - Math.log2(size); return { prompt: `On a 4-input K-map you circle a group of ${size}. How many inputs are left in its term, and how many drop out?`, parts: [{ label: 'Left', value: left }, { label: 'Drop out', value: 4 - left }], solution: lines('Each time a group doubles, one more input drops out.', `${size} cell${size > 1 ? 's' : ''}: ${left} left and ${4 - left} dropped.`) }; }
    const terms: [number, number][] = [[14, 14], [13, 0], [0, 0], [11, 9], [7, 7], [0, 0], [14, 4], [13, 12], [0, 0], [11, 2], [7, 0]], [mask, value] = terms[n];
    return groupQuestion(4, mask, value);
  }),
] };

const segments = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
const decoders: LessonCheck = { skills: [
  drill('decode-lines', 'Binary decoders', '$n$ input bits choose one of $2^n$ outputs, and only that one turns on. Outputs are counted from 0.', video('e5JHiHOsUlE', 'What a binary decoder does', 'Electrical4U', 292), (n) => {
    const width = 2 + n % 3, value = (n * 5 + 1) % 2 ** width;
    return { prompt: `A decoder has ${width} inputs, set to ${bits(value, width)}. How many outputs does it have, and which output number turns on? Count from 0.`, parts: [{ label: 'Outputs', value: 2 ** width }, { label: 'Output on', value }], solution: lines(m`2^${width}=${2 ** width}\text{ outputs}`, m`${bits(value, width)}_2=${value}`) };
  }),
  drill('decode-bcd', 'BCD', 'Write each decimal digit as its own 4 bits. Codes 1010 to 1111 are not used.', video('K04MLv8AIYQ', 'Binary-coded decimal', 'CodeLucky', 300), (n) => {
    const value = [95, 37, 48, 62, 81, 16, 74, 29, 53, 90, 67, 85][n], tens = Math.floor(value / 10), ones = value % 10, odd = (n * 7 + 3) % 16;
    return { prompt: `What decimal number is the BCD code ${bits(tens, 4)} ${bits(ones, 4)}? Is ${bits(odd, 4)} a real BCD digit?`, parts: [{ label: 'Number', value }, { label: 'Real digit?', options: yes, value: odd < 10 ? 'yes' : 'no' }], solution: lines(`${bits(tens, 4)} is ${tens} and ${bits(ones, 4)} is ${ones}, so ${value}.`, `${bits(odd, 4)} is ${odd}, which is ${odd < 10 ? 'a single digit, so yes' : 'more than 9, so no'}.`) };
  }),
  drill('decode-segments', '7-segment digits', 'a is the top. b and c go down the right side, d is the bottom, e and f go up the left side, and g is the middle.', clip('smeUN1Bxj3M', 'The 7-segment truth table', 'Neso Academy', 0, 354), (n) => {
    if (n > 9) { const digit = n === 10 ? 1 : 7; return { prompt: `Only segments ${segments[digit].split('').join(', ')} are lit. Which digit is showing?`, parts: [{ label: 'Digit', value: digit }], solution: `${segments[digit].split('').join(', ')} make a ${digit}.` }; }
    return { prompt: `A 7-segment display shows ${n}. For each segment, type 1 if it’s lit and 0 if it isn’t.`, parts: 'abcdefg'.split('').map((label) => ({ label, value: segments[n].includes(label) ? 1 : 0 })), solution: lines(`Lit: ${segments[n].split('').sort().join(', ')}.`, n === 6 || n === 9 ? 'Some displays leave the tail off this digit. Your class chart is the one to follow.' : 'Draw the digit and trace it if you’re not sure.') };
  }),
  drill('decode-resistors', 'Resistors for a display', 'Every segment is its own LED, so every segment needs its own resistor. The total current is one segment’s current times the number lit.', clip('XCJqoae4hgY', 'Wiring a 7-segment display', 'element14 presents', 0, 323), (n) => {
    const digit = n % 10, lit = segments[digit].length, supply = n % 2 ? 5 : 6, mA = [10, 20, 15][n % 3], r = round1((supply - 2) / mA * 1000);
    return { prompt: `Each segment drops 2 V and uses ${mA} mA from a ${supply} V supply. Find the resistor for each segment, to one decimal place, and the total current when the display shows ${digit}.`, parts: [{ label: 'Resistor (Ω)', value: r }, { label: 'Total (mA)', value: lit * mA }], solution: lines(m`R=\frac{${supply}-2}{${mA / 1000}}\approx ${r}\ \Omega`, `${digit} lights ${lit} segments: ${lit} × ${mA} = ${lit * mA} mA.`) };
  }),
] };

const network: LessonCheck = { skills: [
  drill('ip-binary', 'Reading an address in binary', 'An IPv4 address is 4 chunks of 8 bits. Change each chunk to decimal, from 0 to 255.', clip('s_Ntt6eTn94', 'The binary behind an address', 'PowerCert', 91, 446), (n) => {
    const last = [23, 77, 130, 201, 54, 99, 166, 240, 12, 188, 145, 63][n], third = [14, 1, 50, 7, 32, 100, 5, 20, 64, 3, 10, 200][n], all = [192, 168, third, last];
    return { prompt: `Write this address in decimal: ${all.map((v) => bits(v, 8)).join('.')}`, parts: all.map((value, i) => ({ label: `Part ${i + 1}`, value })), solution: lines(...all.map((v) => `${bits(v, 8)} is ${v}`), all.join('.')) };
  }),
  drill('ip-same', 'Same network or not?', 'With mask 255.255.255.0, the first three numbers name the network. If they match, the devices can talk directly. If not, a router passes the data on.', video('eHV1aOnu7oM', 'Network and host parts', 'NETWORKING WITH H', 227), (n) => {
    const a = 1 + n, short = n % 3 === 0, mask = short ? '255.255.0.0' : '255.255.255.0', c = n % 2 ? a : a + 1, same = short || c === a, host = 20 + 7 * n;
    return { prompt: `Two devices are 10.4.${a}.${host} and 10.4.${c}.${host + 5}, with mask ${mask}. Are they on the same network? How many bits name the network?`, parts: [{ label: 'Same network?', options: yes, value: same ? 'yes' : 'no' }, { label: 'Network bits', value: short ? 16 : 24 }], solution: lines(`${mask} covers the first ${short ? 'two' : 'three'} numbers, which is ${short ? 16 : 24} bits.`, short ? '10.4 matches, so yes.' : same ? `10.4.${a} matches, so yes.` : `10.4.${a} and 10.4.${c} are different, so no. They need a router.`) };
  }),
  drill('ip-subnet', 'Network, broadcast and hosts', 'Block size is $2^{32-\\text{prefix}}$. The network address starts the block, the broadcast address ends it, and the usable hosts are the block size minus 2.', video('hb2yTNT2rBU', 'Finding network, broadcast and hosts', 'ciscoKim', 263), (n) => {
    const prefix = 26 + n % 4, host = 70 + 13 * n, size = 2 ** (32 - prefix), start = host - host % size;
    return { prompt: `For 192.168.1.${host}/${prefix}, find the last number of the network address, the last number of the broadcast address, and how many usable hosts there are.`, parts: [{ label: 'Network', value: start }, { label: 'Broadcast', value: start + size - 1 }, { label: 'Hosts', value: size - 2 }], solution: lines(m`2^{32-${prefix}}=${size}`, `Blocks start at multiples of ${size}. The one holding ${host} starts at ${start} and ends at ${start + size - 1}.`, m`${size}-2=${size - 2}`) };
  }),
  drill('ip-facts', 'IPv4, IPv6 and who does what', 'IPv4 is 32 bits in decimal. IPv6 is 128 bits in hex. A router joins networks, and DHCP hands out addresses.', video('B_8v4sbitKM', 'IPv4 and IPv6', 'Packetbrew', 221),
    facts(['IPv4', 'IPv6', 'MAC address', 'router', 'DHCP', 'subnet mask'], [
      ['32 bits long', 'IPv4', 'That is 4 chunks of 8 bits.'], ['128 bits long', 'IPv6', 'It was made because IPv4 is running out.'], ['Hands out an address when you join the Wi-Fi', 'DHCP', 'You don’t have to type one in.'], ['Passes data between two networks', 'router', 'Devices on one network don’t need it.'],
      ['Built into the network hardware', 'MAC address', 'The IP address changes with the network, but this normally stays.'], ['Shows which bits name the network', 'subnet mask', 'Its 1s mark the network part.'], ['Written like 192.168.0.5', 'IPv4', 'Four decimal numbers with dots.'], ['Written in hex with colons, in 8 groups', 'IPv6', 'Each group is 4 hex digits.'],
      ['255.255.255.0 is one of these', 'subnet mask', 'The first three numbers are all 1s in binary.'], ['Has about 4.3 billion addresses', 'IPv4', 'That is 2 to the power 32.'], ['Lends you an address for a set time', 'DHCP', 'This is called a lease.'], ['Your home’s way out to the internet', 'router', 'It connects your network to your provider’s.'],
    ])),
] };

const shift = (word: string, by: number) => Array.from(word, (letter) => String.fromCharCode((letter.charCodeAt(0) - 65 + by + 26) % 26 + 65)).join('');
const secrets: LessonCheck = { skills: [
  drill('caesar', 'The Caesar cipher', 'Move every letter forward by the shift. To decrypt, move back. After Z comes A.', video('sMOZf4GN3oc', 'The Caesar cipher', 'Khan Academy', 156), (n) => {
    const word = ['ROUTER', 'SENSOR', 'BINARY', 'PIXEL', 'CIRCUIT', 'LOGIC', 'SWITCH', 'VOLTAGE', 'SIGNAL', 'NETWORK', 'BUFFER', 'KERNEL'][n], other = ['GATE', 'CHIP', 'WIRE', 'BYTE', 'CODE', 'DATA', 'DISK', 'PORT', 'NODE', 'LOOP', 'HASH', 'ZERO'][n], by = 2 + n % 7;
    return { prompt: `The shift is ${by}. Encrypt ${word}, then decrypt ${shift(other, by)}.`, parts: [{ label: 'Encrypted', text: true, value: shift(word, by) }, { label: 'Decrypted', text: true, value: other }], solution: lines(`Move ${word} forward ${by}: ${shift(word, by)}.`, `Move ${shift(other, by)} back ${by}: ${other}.`) };
  }),
  drill('keys', 'Which key?', 'Anyone may have your public key. Never share your private key. To send you a secret, people lock it with your public key.', video('AQDCe585Lnc', 'Asymmetric encryption', 'Simply Explained', 280),
    facts(['public key', 'private key', 'shared secret key'], [
      ['Sam wants to send you a secret. Which of your keys does Sam use?', 'public key', 'Anyone can lock a message for you.'], ['Which of your keys opens that message?', 'private key', 'Only you have it.'], ['Symmetric encryption uses this to lock and unlock', 'shared secret key', 'Both people need the same one.'], ['The one you can post online', 'public key', 'It can only lock, not unlock.'],
      ['If this one leaks, people can read messages meant for you', 'private key', 'Keep it on your own device.'], ['The hard part is getting it to the other person safely', 'shared secret key', 'That is why public keys were invented.'], ['Like a mailbox slot that anyone can use', 'public key', 'Anyone can drop a letter in.'], ['Like the only key to the mailbox', 'private key', 'Only the owner opens it.'],
      ['You sign a file. Which of your keys makes the signature?', 'private key', 'Nobody else could have made it.'], ['A friend checks your signature. Which of your keys do they use?', 'public key', 'Everyone can check it.'], ['Diffie-Hellman lets two people agree on this in public', 'shared secret key', 'They never send the key itself.'], ['A Caesar cipher’s shift is this kind of key', 'shared secret key', 'The same shift encrypts and decrypts.'],
    ])),
  drill('hashes', 'Encryption, hashing and https', 'Encryption can be undone with a key. A hash can’t be undone. The padlock means the connection is encrypted, not that the site is honest.', video('2BldESGZKB8', 'Hashing', 'Lisk', 156),
    facts(['encryption', 'hashing', 'certificate', 'neither'], [
      ['How a website should store your password', 'hashing', 'Then a leak doesn’t give away the passwords.'], ['Hiding a message so a friend with the key can read it', 'encryption', 'It can be undone with the key.'], ['Checking that a download wasn’t changed', 'hashing', 'Any change gives a different hash.'], ['Shows that a site really owns its name', 'certificate', 'A certificate authority vouches for it.'],
      ['Always gives a result of the same length', 'hashing', 'A word and a whole book give the same size.'], ['Can be reversed with the right key', 'encryption', 'That is the point of it.'], ['Can’t be worked backwards', 'hashing', 'It is one-way.'], ['Proves that everything on a site is true', 'neither', 'The padlock only protects the connection.'],
      ['Keeps your card number private while it travels', 'encryption', 'This is what https does.'], ['Signed by a certificate authority', 'certificate', 'Your browser checks that signature.'], ['Stops you from choosing a weak password', 'neither', 'That is still up to you.'], ['Turns ciphertext back into plaintext', 'encryption', 'Decrypting is the other half of encryption.'],
    ])),
] };

const pseudocode: LessonCheck = { skills: [
  drill('code-if', 'Tracing IF and ELSE IF', 'Go from the top. Only the first true branch runs, and the rest are skipped. Test the exact edge values.', video('9U6lsT8f-hI', 'If and else in pseudocode', 'Access 2 Learn', 169), (n) => {
    const low = 200 + 50 * (n % 3), high = low + 300, tries = [low, high + n, low - 1 - n], run = (v: number) => v < low ? 'red' : v < high ? 'yellow' : 'green';
    return { prompt: lines(`IF light < ${low} THEN show red`, `ELSE IF light < ${high} THEN show yellow`, 'ELSE show green', `What shows when light is ${tries[0]}, ${tries[1]} and ${tries[2]}?`), parts: tries.map((v) => ({ label: `${v}`, options: ['red', 'yellow', 'green'], value: run(v) })), solution: lines(...tries.map((v) => `${v}: ${v < low ? `less than ${low}, so red` : v < high ? `not less than ${low}, but less than ${high}, so yellow` : 'both tests are false, so green'}.`)) };
  }),
  drill('code-loop', 'Tracing a loop', 'Make a table with one column per variable. Fill in one row each time around, and check the loop test before every turn.', video('dzYlncc72O0', 'Trace tables with loops', 'Revise Computer Science', 227), (n) => {
    const step = 2 + n % 3, stop = 10 + n; let x = 1 + n % 2, total = 0; const first = x, rows: string[] = [];
    while (x < stop) { total += x; x += step; rows.push(`total = ${total}, x = ${x}`); }
    return { prompt: lines(`SET x = ${first}, total = 0`, `WHILE x < ${stop}`, '   total = total + x', `   x = x + ${step}`, 'END WHILE', 'What are total and x at the end, and how many times did the loop run?'), parts: [{ label: 'total', value: total }, { label: 'x', value: x }, { label: 'Times', value: rows.length }], solution: lines(...rows.map((row, i) => `${i + 1}) ${row}`), `${x} is not less than ${stop}, so it stops.`) };
  }),
  drill('code-blocks', 'The building blocks', 'Sequence is steps in order. Selection chooses. Repetition loops. A variable remembers a value.', clip('qfckDdsEIq8', 'Writing pseudocode', 'Learn with Whiteboard', 12, 243),
    facts(['sequence', 'selection', 'repetition', 'variable'], [
      ['IF the button is pressed, turn on the LED', 'selection', 'It chooses whether to act.'], ['WHILE it is dark, keep the light on', 'repetition', 'WHILE is a loop.'], ['Turn on the red LED, wait, then turn it off', 'sequence', 'The steps just follow each other.'], ['brightness, which starts at 0 and goes up by 5', 'variable', 'It remembers a value that can change.'],
      ['REPEAT 10 times', 'repetition', 'It runs the same steps again.'], ['ELSE show “try again”', 'selection', 'ELSE is the other choice.'], ['A counter that stores how many presses there were', 'variable', 'The count has to be remembered.'], ['Read the sensor, then show the value', 'sequence', 'One step after the other.'],
      ['The forever loop in a microcontroller', 'repetition', 'It reads, decides, acts and starts again.'], ['Checking which of two buttons is pressed', 'selection', 'Each button leads to a different action.'], ['lastState, which is compared with the new reading', 'variable', 'It remembers the old reading.'], ['Set the pins, then start the screen', 'sequence', 'Order is all that matters.'],
    ])),
] };

const arduino: LessonCheck = { skills: [
  drill('ino-pwm', 'PWM and analogWrite', 'analogWrite takes 0 to 255. Divide by 255 for the percent of time the pin is on.', video('jvDCoyFLYGs', 'Pulse width modulation', 'Arduino Expert', 356), (n) => {
    const value = [51, 102, 127, 153, 204, 64, 191, 230, 26, 77, 179, 240][n], percent = [40, 20, 60, 80, 12, 72, 33, 88, 25, 52, 75, 35][n];
    return { prompt: `What percent of the time is the pin on after analogWrite(9, ${value})? Round to one decimal place. What number gives ${percent}%? Round to the nearest whole number.`, parts: [{ label: 'Percent', value: round1(value / 255 * 100) }, { label: 'Number', value: Math.round(percent * 2.55) }], solution: lines(m`\frac{${value}}{255}\times 100\approx ${round1(value / 255 * 100)}`, m`${percent / 100}\times 255\approx ${Math.round(percent * 2.55)}`) };
  }),
  drill('ino-read', 'analogRead and map()', 'analogRead gives 0 to 1023 for 0 to 5 V. map() moves a number from one range to another and drops the decimals.', clip('wUabmQXiF8k', 'How map() works', 'Circuit Crush', 0, 323), (n) => {
    const reading = 150 + 70 * n, top = n % 2 ? 180 : 255, volts = round2(reading / 1023 * 5), mapped = Math.floor(reading * top / 1023);
    return { prompt: `On a 5 V Arduino, analogRead(A0) returns ${reading}. What voltage is on the pin, to two decimal places? What does map(${reading}, 0, 1023, 0, ${top}) return?`, parts: [{ label: 'Voltage (V)', value: volts }, { label: 'map()', value: mapped }], solution: lines(m`\frac{${reading}}{1023}\times 5\approx ${volts}\text{ V}`, m`\frac{${reading}\times ${top}}{1023}\approx ${round2(reading * top / 1023)}`, `Drop the decimals: ${mapped}.`) };
  }),
  drill('ino-pullup', 'Buttons and pull-ups', 'With INPUT_PULLUP the button goes to ground, so everything is backwards: pressed is LOW, and not pressed is HIGH.', video('JRt3oGPeOWA', 'INPUT and INPUT_PULLUP', 'Brad Henson', 214),
    facts(['HIGH', 'LOW', 'could be either'], [
      ['INPUT_PULLUP, button to GND, not pressed', 'HIGH', 'The built-in resistor pulls the pin up.'], ['INPUT_PULLUP, button to GND, pressed', 'LOW', 'The button joins the pin to ground.'], ['INPUT, resistor to GND, button to 5 V, pressed', 'HIGH', 'The button joins the pin to 5 V.'], ['INPUT, resistor to GND, button to 5 V, not pressed', 'LOW', 'The resistor pulls the pin down.'],
      ['INPUT with nothing connected', 'could be either', 'The pin is floating.'], ['INPUT, resistor to 5 V, button to GND, pressed', 'LOW', 'The button joins the pin to ground.'], ['INPUT, resistor to 5 V, button to GND, not pressed', 'HIGH', 'The resistor pulls the pin up.'], ['INPUT, button to 5 V, no resistor, not pressed', 'could be either', 'Nothing holds the pin at a value.'],
      ['INPUT_PULLUP with nothing connected', 'HIGH', 'The built-in resistor holds it up.'], ['INPUT_PULLUP, pin joined to GND with a wire', 'LOW', 'The wire is stronger than the built-in resistor.'], ['INPUT, pin joined to 5 V with a wire', 'HIGH', 'It is tied straight to 5 V.'], ['INPUT, button to GND, no resistor, not pressed', 'could be either', 'It needs a pull-up resistor.'],
    ], 'What does digitalRead give?')),
  drill('ino-functions', 'Which function?', 'setup() runs once and loop() runs forever. digital means on or off. analog means in between.', video('PC15jBx2UxI', 'Reading a button', 'Tinkercad', 334),
    facts(['setup()', 'loop()', 'pinMode()', 'digitalWrite()', 'digitalRead()', 'analogRead()', 'analogWrite()'], [
      ['Runs once when the board starts', 'setup()', 'Put pinMode and Serial.begin here.'], ['Turns an LED fully on', 'digitalWrite()', 'Use HIGH or LOW.'], ['Reads a potentiometer', 'analogRead()', 'It gives 0 to 1023.'], ['Dims an LED to half brightness', 'analogWrite()', 'It needs a PWM pin, marked ~.'],
      ['Runs again and again forever', 'loop()', 'The main program goes here.'], ['Checks whether a button is pressed', 'digitalRead()', 'It gives HIGH or LOW.'], ['Makes pin 7 an output', 'pinMode()', 'pinMode(7, OUTPUT)'], ['Reads a light sensor on A0', 'analogRead()', 'A light sensor gives in-between values.'],
      ['Mixes colours on an RGB LED', 'analogWrite()', 'Each colour gets 0 to 255.'], ['Turns on the built-in pull-up resistor', 'pinMode()', 'pinMode(2, INPUT_PULLUP)'], ['Where Serial.begin(9600) belongs', 'setup()', 'It only has to run once.'], ['Turns a relay off', 'digitalWrite()', 'A relay is only on or off.'],
    ])),
] };

const design: LessonCheck = { skills: [
  drill('design-stages', 'The Double Diamond', 'Discover the users, define the real problem, develop lots of ideas, then deliver one that is tested. Loop back when a test fails.', video('fYOPjWWDZHk', 'The Double Diamond', 'uxtoast', 169),
    facts(['Discover', 'Define', 'Develop', 'Deliver'], [
      ['Interview students about how they plan homework', 'Discover', 'You are learning about the users.'], ['Write one sentence that says the real problem', 'Define', 'You are narrowing down.'], ['Sketch eight different layouts', 'Develop', 'You want lots of ideas.'], ['Test a working prototype and fix it', 'Deliver', 'You are finishing one solution.'],
      ['Watch someone use the old app', 'Discover', 'Watching shows what people really do.'], ['Sort your notes and pick the biggest pain point', 'Define', 'You choose what to solve.'], ['Brainstorm with your team without judging', 'Develop', 'Judging comes later.'], ['Choose the final version after user tests', 'Deliver', 'The tests decide.'],
      ['Send a survey to find out who the users are', 'Discover', 'You don’t know the users yet.'], ['Turn “the app is bad” into “users can’t find Submit”', 'Define', 'Now the problem is clear.'], ['Try three ways to solve the same problem', 'Develop', 'You are still opening up options.'], ['Release it and check it meets the success criteria', 'Deliver', 'You are proving it works.'],
    ], 'Which stage is each one?')),
  drill('design-research', 'Qualitative or quantitative', 'Qualitative tells you why, in words. Quantitative tells you how many, in numbers.', video('qvpitkHcIGk', 'Comparing the two kinds of research', 'NNgroup', 160),
    facts(['qualitative', 'quantitative'], [
      ['An interview about why someone quit', 'qualitative', 'It explains why.'], ['82% of testers finished the task', 'quantitative', 'It is a number.'], ['Notes from watching three people', 'qualitative', 'It describes what happened.'], ['Average time to find a button: 14 s', 'quantitative', 'It is measured.'],
      ['A focus group talks about how the app feels', 'qualitative', 'Feelings and reasons are words.'], ['A 1 to 5 rating from 200 users', 'quantitative', 'Ratings can be counted and averaged.'], ['“I didn’t know that was a button”', 'qualitative', 'A quote explains the problem.'], ['A count of clicks on each page', 'quantitative', 'It is a count.'],
      ['A user story written after a visit', 'qualitative', 'It describes a person’s need.'], ['A poll: 60 yes, 40 no', 'quantitative', 'It tells you how many.'], ['Open answers to “what confused you?”', 'qualitative', 'They explain why.'], ['The number of errors per user', 'quantitative', 'It is a count.'],
    ])),
  drill('design-testing', 'Testing fairly', 'Decide what success means before you test. Use a wide group, not just friends, and more than one method.', video('n8MnoJyl3W4', 'Usability testing', 'NNgroup', 105),
    facts(['A/B test', 'moderated test', 'think-aloud test', 'bias', 'success criterion', 'privacy'], [
      ['Two groups each get a different version', 'A/B test', 'Then you compare the results.'], ['The user says what they’re thinking as they go', 'think-aloud test', 'You hear where they get confused.'], ['You sit with the user and guide the session', 'moderated test', 'You can ask questions as you go.'], ['You only test your friends', 'bias', 'Friends are kinder and more alike than real users.'],
      ['“Finds an item in 15 seconds or less”', 'success criterion', 'You can measure it.'], ['You remove names before sharing the results', 'privacy', 'Nobody can be identified.'], ['A red button against a green button, with sales counted', 'A/B test', 'Only one thing is different.'], ['You ask “You liked that, right?”', 'bias', 'The question pushes people to say yes.'],
      ['“9 out of 10 users submit without help”', 'success criterion', 'You set it before the test.'], ['Asking permission before you record someone', 'privacy', 'People decide what you keep.'], ['“Hmm, I expected the menu to be here…”', 'think-aloud test', 'The user is speaking their thoughts.'], ['A tester gives tasks in person and takes notes', 'moderated test', 'Someone is running the session.'],
    ])),
] };

export const engineeringChecks: Record<string, LessonCheck> = {
  'tej-01-electricity-ohms-law': ohmsLaw, 'series-parallel': circuits, 'tej-03-resistor-calculation': resistors, 'tej-04-multimeters-breadboards': tools,
  'tej-05-pot-ldr-transistor': sensors, 'tej-06-capacitors-555': timers, 'tej-07-number-systems': numbers, 'tej-08-binary-arithmetic': arithmetic,
  'tej-09-logic-gates-adders': gatesCheck, 'tej-10-boolean-algebra': booleanCheck, 'tej-11-kmaps-basics': smallMaps, 'tej-12-kmaps-4-input': bigMaps,
  'tej-13-decoders-7-segment': decoders, 'tej-14-ip-addresses': network, 'tej-15-cryptography': secrets, 'tej-16-pseudocode': pseudocode, 'tej-17-arduino': arduino, 'tej-18-design-thinking': design,
};
