import type { Step } from '../types';

export const e13: Step = {
  id: 'e13', subject: 'engineering', fills: [], minutes: 26,
  title: 'Check that the circuit basics still hold',
  idea: 'In one loop the current is the same everywhere, and the parts share the voltage.',
  guess: {
    prompt: 'A battery, a 100 Ω resistor and a 300 Ω resistor are joined in one loop. Which resistor has more current in it?',
    options: ['The 100 Ω one', 'The 300 Ω one', 'Neither, it is the same'], answer: 'Neither, it is the same',
    reveal: 'There is only one path, so whatever goes through one has to go through the other. The 300 Ω one takes more of the voltage instead.',
  },
  touch: {
    ask: '',
    saw: 'One loop: the same current in every part, and the voltages add up to the battery. Side by side: the same voltage on every branch, and the currents add up. After that it is all V = I × R, with the current in amps. 20 mA is 0.02 A.',
  },
  problems: [
    {
      first: {
        id: 'e13-led', kind: 'Keep an LED alive',
        prompt: 'An LED needs 20 mA and takes 2 V for itself. The battery is 9 V. What resistor goes in the loop with it? And how many watts does that resistor turn into heat?',
        parts: [{ label: 'Resistor (Ω)', value: 350 }, { label: 'Power in the resistor (W, 2 decimals)', value: 0.14 }],
        slip: 'The resistor doesn’t get all 9 V. Take away what the LED uses first, and turn 20 mA into amps.',
        solution: 'The resistor gets $9-2=7$ V.\n$R=\\frac{7}{0.02}=350\\ \\Omega$\n$P=VI=7\\times0.02=0.14$ W',
      },
      again: {
        id: 'e13-led-b', kind: 'One LED gets skipped',
        prompt: 'Two LEDs that take 2 V each are in one loop with a 250 Ω resistor and a 9 V battery. How much current flows? Then a loose wire joins the two legs of one LED, so the current skips it. How much flows now?',
        parts: [{ label: 'Before (mA)', value: 20 }, { label: 'After (mA)', value: 28 }],
        slip: 'Work out what is left for the resistor each time. With one LED skipped, only one of them takes its 2 V.',
        solution: 'Before: the resistor gets $9-4=5$ V, and $\\frac{5}{250}=0.02$ A, so 20 mA.\nAfter: it gets $9-2=7$ V, and $\\frac{7}{250}=0.028$ A, so 28 mA.\nThe LED that is left now gets more current than before.',
      },
    },
    {
      first: {
        id: 'e13-share', kind: 'Two shapes in one circuit',
        prompt: 'A 12 V battery feeds a 2 kΩ resistor. After it, the path splits into two 6 kΩ resistors side by side, then joins again and goes back to the battery. How much current leaves the battery? What is the voltage across the pair?',
        start: ['Turn the pair into one resistor first.', 'Then it is one loop.'],
        parts: [{ label: 'Current (mA, 1 decimal)', value: 2.4 }, { label: 'Across the pair (V, 1 decimal)', value: 7.2 }],
        slip: 'Two equal resistors side by side act like one with half the resistance. There are two paths, so it is easier to get through.',
        solution: 'The pair acts like $6\\div2=3$ kΩ.\nThe whole loop is $2+3=5$ kΩ, so $I=\\frac{12}{5000}=0.0024$ A, or 2.4 mA.\nAcross the pair: $0.0024\\times3000=7.2$ V. The 2 kΩ resistor takes the other 4.8 V.',
      },
      again: {
        id: 'e13-share-b', kind: 'Where did the voltage go?',
        prompt: 'A 9 V battery, a switch, a 100 Ω resistor and a 200 Ω resistor are in one loop. The switch is open. What does a voltmeter show across the 200 Ω resistor? And across the open switch? Then you close the switch. What does it show across the 200 Ω resistor now?',
        parts: [{ label: 'Open: 200 Ω resistor (V)', value: 0 }, { label: 'Open: the switch (V)', value: 9 }, { label: 'Closed: 200 Ω resistor (V)', value: 6 }],
        slip: 'With the switch open there is no current. What does V = I × R give for a resistor with no current in it?',
        solution: 'Open: no current, so each resistor has $0\\times R=0$ V. The whole 9 V sits across the gap.\nClosed: $I=\\frac{9}{300}=0.03$ A, and $0.03\\times200=6$ V.',
      },
    },
    {
      first: {
        id: 'e13-band', kind: 'Is this one good?',
        prompt: 'A resistor has the bands red, violet, brown, gold. What should it be? What is the lowest value it can have and still be fine? Red is 2, violet is 7, brown is 1, and gold at the end means 5% either way.',
        parts: [{ label: 'Value (Ω)', value: 270 }, { label: 'Lowest that is fine (Ω, 1 decimal)', value: 256.5 }],
        slip: 'The third band isn’t a digit. It says how many zeros to add.',
        solution: 'Digits 2 and 7, then one zero: 270 Ω.\n5% of 270 is 13.5.\n$270-13.5=256.5\\ \\Omega$',
      },
      again: {
        id: 'e13-band-b', kind: 'The other way round',
        prompt: 'You need 4700 Ω. Yellow is 4 and violet is 7. How many zeros does the third band have to add? Then you push both legs of the resistor into the same row of five holes on a breadboard. What does the resistor do for the circuit?',
        parts: [{ label: 'Zeros', value: 2 }, { label: 'The resistor', options: ['works as usual', 'does nothing, the row skips it', 'counts double'], value: 'does nothing, the row skips it' }],
        slip: 'All five holes in a short row are one piece of metal. Which way is easier for the current?',
        solution: '47 with two zeros is 4700. Two is red.\nThe row already joins both legs, so the current goes through the metal and skips the resistor.',
      },
    },
  ],
  say: {
    prompt: 'A classmate says: “The resistor has to come before the LED, or the current hits the LED first.” Pick the best answer.',
    options: ['It works on either side, because the current is the same all around the loop', 'It has to come first, because it uses up the extra current', 'It has to come after, because electrons flow from minus to plus'],
    answer: 'It works on either side, because the current is the same all around the loop',
    model: 'The resistor doesn’t clean the current on its way past. It adds resistance to the whole loop, so less current flows everywhere, in front of it and behind it.',
  },
  done: 'The basics hold. You can work out any simple circuit from one loop.',
  next: 'Missed one? Redo that lesson from the Library, under Electronics. Next for the scorekeeper: one line that turns light into yes or no.',
  later: [
    {
      id: 'e13-later-1', kind: 'Too many lamps on one pin',
      prompt: 'One Arduino pin feeds three LEDs side by side. Each has its own resistor and takes 15 mA. The most a pin should ever give is 40 mA. How much does this pin have to give? How many of these LEDs would be safe?',
      parts: [{ label: 'Current (mA)', value: 45 }, { label: 'Safe number of LEDs', value: 2 }],
      slip: 'Side by side, the currents add up.',
      solution: '$3\\times15=45$ mA, which is over 40.\nTwo LEDs take 30 mA, so 2 is the most.',
    },
    {
      id: 'e13-later-2', kind: 'Will it get too hot?',
      prompt: 'A 120 Ω resistor has 6 V across it. How much power does it turn into heat? The packet says it can take 0.25 W. Is that enough?',
      parts: [{ label: 'Power (W, 1 decimal)', value: 0.3 }, { label: 'Is it enough?', options: ['yes', 'no'], value: 'no' }],
      slip: 'Find the current first. Then power is voltage times current.',
      solution: '$I=\\frac{6}{120}=0.05$ A\n$P=6\\times0.05=0.3$ W\nThat is more than 0.25 W, so it would get too hot.',
    },
    {
      id: 'e13-later-3', kind: 'Where the meter goes',
      prompt: 'You want to know the current through an LED, and then the voltage across it. Where does the meter go each time?',
      parts: [
        { label: 'For current', options: ['in the loop, so the current goes through it', 'side by side with the LED'], value: 'in the loop, so the current goes through it' },
        { label: 'For voltage', options: ['in the loop, so the current goes through it', 'side by side with the LED'], value: 'side by side with the LED' },
      ],
      slip: 'Current goes through things. Voltage is a difference between two points.',
      solution: 'For current, break the loop and put the meter in the gap, so it counts what passes.\nFor voltage, touch one probe to each leg of the LED.',
    },
  ],
  from: ['tej-01-electricity-ohms-law', 'tej-03-resistor-calculation', 'tej-04-multimeters-breadboards'],
};
