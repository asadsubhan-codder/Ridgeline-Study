import type { Step } from '../types';

export const e1: Step = {
  id: 'e1', subject: 'engineering', fills: ['eye'], minutes: 27,
  title: 'Make the scorekeeper see your hand',
  idea: 'An Arduino can’t feel resistance. It only reads voltage. The second resistor turns one into the other.',
  guess: {
    prompt: 'You know a light sensor’s resistance goes up in the dark. But an Arduino can’t measure resistance. It only reads the voltage at the join. The sensor is on top, next to 5 V, and a regular resistor is below it. You cover the sensor with your hand. What does that voltage do?',
    options: ['It goes up', 'It goes down', 'It stays the same'], answer: 'It goes down',
    reveal: 'Covered, the sensor takes most of the 5 volts for itself. Less is left at the join.',
  },
  scene: { type: 'light', supply: 5, bright: 2.5, dark: 40, fixed: 10, sensor: 'top' },
  touch: {
    ask: 'Slide your hand over the sensor. The two parts always share 5 V, and the bigger resistance takes the bigger share.',
    saw: 'In bright light the join reads 4 V. Covered, it reads 1 V. The Arduino can tell your hand is there.',
  },
  clip: { id: 'K6lprHFFcj4', title: 'The same circuit, for real', author: 'electronzap', start: 63, end: 182, look: 'which part is on the bottom. Halfway through they swap, and the voltage moves the other way.' },
  problems: [
    {
      first: {
        id: 'e1-flip', kind: 'Turn it over', figure: { type: 'divider', supply: '5 V', top: '4 kΩ', bottom: 'LDR', out: 'Output' },
        prompt: 'Now the sensor is on the bottom. In light it is 1 kΩ, and the output is 1 V. A ball covers it and it becomes 16 kΩ. What is the output now?',
        start: ['Total resistance: 4 + 16 = 20 kΩ', 'The bottom part’s share: 16 out of 20'],
        parts: [{ label: 'Output, covered (V)', value: 4 }],
        slip: 'The output is the bottom part’s share, not the top part’s.',
        solution: '16 out of 20 is 0.8 of the supply.\n0.8 × 5 = 4 V.\nThe sensor is on the bottom now, so dark makes the output go up.',
      },
      again: {
        id: 'e1-flip-b', kind: 'Turn it over again', figure: { type: 'divider', supply: '10 V', top: '3 kΩ', bottom: 'LDR', out: 'Output' },
        prompt: 'In light this sensor is 2 kΩ. In the dark it is 12 kΩ. Find both outputs.',
        parts: [{ label: 'In light (V)', value: 4 }, { label: 'In the dark (V)', value: 8 }],
        slip: 'Add the two resistances first. Then ask what share the bottom part is.',
        solution: 'In light: 2 out of 5 shares of 10 V is 4 V.\nIn the dark: 12 out of 15 shares of 10 V is 8 V.',
      },
    },
    {
      first: {
        id: 'e1-wire', kind: 'Take a part away', figure: { type: 'divider', supply: '5 V', top: 'Wire', bottom: 'LDR', out: 'Output' },
        prompt: 'Someone says the fixed resistor does nothing and puts a plain wire in its place. The supply stays at 5 V. What does the output read in light, and in the dark?',
        parts: [{ label: 'In light (V)', value: 5 }, { label: 'In the dark (V)', value: 5 }, { label: 'So the Arduino', options: ['can’t tell light from dark', 'reads light better than before', 'reads 0 V all the time'], value: 'can’t tell light from dark' }],
        slip: 'A wire has no resistance, so it takes no share of the voltage.',
        solution: 'The wire joins the output straight to 5 V, whatever the sensor does.\nThe resistance still changes, but the voltage doesn’t. The Arduino sees nothing.',
      },
      again: {
        id: 'e1-wire-b', kind: 'Take the other one away', figure: { type: 'divider', supply: '5 V', top: 'LDR', bottom: 'Wire', out: 'Output' },
        prompt: 'This time the bottom resistor is swapped for a plain wire to ground. What does the output read in light, and in the dark?',
        parts: [{ label: 'In light (V)', value: 0 }, { label: 'In the dark (V)', value: 0 }],
        slip: 'Follow the wire from the output. Where does it lead?',
        solution: 'The wire joins the output straight to ground, so it stays at 0 V.\nYou need two resistances to share the voltage.',
      },
    },
    {
      first: {
        id: 'e1-choose', kind: 'Build the Eye', figure: { type: 'divider', supply: '5 V', top: 'LDR', bottom: '?', out: 'Output' },
        prompt: 'Your sensor is 1 kΩ in room light and 9 kΩ under a hand. You have a 100 Ω, a 3 kΩ and a 1 MΩ resistor for the bottom. Which one gives the biggest gap between the two readings, and how big is it?',
        parts: [{ label: 'Use the', options: ['100 Ω', '3 kΩ', '1 MΩ'], value: '3 kΩ' }, { label: 'Gap (V)', value: 2.5 }],
        slip: 'Work out both readings for each resistor. A very small one keeps the output near 0 V, and a very big one keeps it near 5 V.',
        solution: '3 kΩ: in light 3 out of 4 shares is 3.75 V. Covered, 3 out of 12 is 1.25 V. The gap is 2.5 V.\n100 Ω: about 0.45 V and 0.05 V.\n1 MΩ: about 5.00 V and 4.96 V.\nThe best partner sits between the sensor’s two values.',
      },
      again: {
        id: 'e1-choose-b', kind: 'Build it for a brighter room', figure: { type: 'divider', supply: '6 V', top: 'LDR', bottom: '?', out: 'Output' },
        prompt: 'This sensor is 2 kΩ in light and 8 kΩ covered. The supply is 6 V. Compare a 4 kΩ and a 40 kΩ bottom resistor. Find the gap for 4 kΩ, then pick the better one.',
        parts: [{ label: 'Gap with 4 kΩ (V)', value: 2 }, { label: 'Use the', options: ['4 kΩ', '40 kΩ'], value: '4 kΩ' }],
        slip: 'Find the light reading and the covered reading, then subtract.',
        solution: '4 kΩ: in light 4 out of 6 shares is 4 V. Covered, 4 out of 12 is 2 V. The gap is 2 V.\n40 kΩ: about 5.71 V and 5 V, a gap of about 0.71 V.\nThe 4 kΩ is better.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “Why do we need a regular resistor when we already have the light sensor?” Pick the best answer.',
    options: ['It protects the sensor from too much light', 'Without it, the voltage at the join never changes', 'It makes the sensor’s resistance change more'],
    answer: 'Without it, the voltage at the join never changes',
    model: 'The Arduino only reads voltage. The sensor and the resistor share the supply, so when the sensor’s resistance changes, its share changes, and the voltage at the join moves. With no second resistor there is nothing to share with.',
  },
  done: 'The Eye works. The scorekeeper can tell when your hand is there.',
  next: 'Next for the scorekeeper: a quick check of the circuit basics.',
  later: [
    {
      id: 'e1-later-1', kind: 'The Eye, cold', figure: { type: 'divider', supply: '5 V', top: 'LDR', bottom: '6 kΩ', out: 'Output' },
      prompt: 'In light this sensor is 2 kΩ. Covered, it is 24 kΩ. An alarm must go off when the output drops below 2 V. Find the covered output. Does the alarm work?',
      parts: [{ label: 'Covered (V)', value: 1 }, { label: 'Does it work?', options: ['Yes', 'No'], value: 'Yes' }],
      solution: '6 out of 30 shares of 5 V is 1 V, which is below 2 V.\nIn light it is 6 out of 8, or 3.75 V, so it stays quiet. It works.',
    },
    {
      id: 'e1-later-2', kind: 'The Eye, backwards', figure: { type: 'divider', supply: '5 V', top: 'LDR', bottom: '10 kΩ', out: 'Output' },
      prompt: 'The output reads 2 V. What is the sensor’s resistance right now?',
      parts: [{ label: 'Sensor (kΩ)', value: 15 }],
      solution: 'The bottom gets 2 V, so the sensor gets the other 3 V.\nThe same current flows through both, so the resistances match the voltages: 10 × 3 ÷ 2 = 15 kΩ.',
    },
  ],
  from: ['tej-05-pot-ldr-transistor'],
};
