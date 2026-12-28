import type { Step } from '../types';

export const e2: Step = {
  id: 'e2', subject: 'engineering', fills: ['switch'], minutes: 26,
  title: 'Make a tiny signal switch on a bright lamp',
  idea: 'The tiny current never lights the lamp; it opens the door, and the supply pushes the big current through.',
  guess: {
    prompt: 'The Eye is too weak to run a bright lamp, so you put a transistor between them. A tiny current into its base lets a big current through the lamp. Right now the Eye sends 0.5 volts to the base. How bright is the lamp?',
    options: ['Completely off', 'About a tenth as bright as it gets', 'As bright as it gets'], answer: 'Completely off',
    reveal: 'The base needs about 0.7 volts before any current gets in. At 0.5 volts the door is still shut, so the lamp gets nothing at all.',
  },
  scene: { type: 'npn', supply: 5, gain: 100, baseR: 2, loadR: 50 },
  touch: {
    ask: 'Drag the input up from 0 V. Watch the base current first, then the lamp.',
    saw: 'Nothing moves until 0.7 V. After that, every bit of base current lets through 100 times as much from the supply. Past 2.7 V the lamp stops getting brighter. 5 V across a 50 Ω lamp is 100 mA, and no more can get through.',
  },
  clip: { id: 'J4oO7PT_nzQ', title: 'A tiny current controls a big one', author: 'The Engineering Mindset', start: 153, end: 313, look: 'how bright the LED is at 0.5, 0.6, 0.7 and 0.8 volts, and how gain links the two currents.' },
  problems: [
    {
      first: {
        id: 'e2-follow', kind: 'Follow both currents', figure: { type: 'npn', supply: '5 V', base: '4.3 kΩ', load: 'Lamp', input: '5 V' },
        prompt: 'An Arduino pin sends 5 V to the base through 4.3 kΩ. The gain is 100. The lamp could take up to 150 mA. Find both currents.',
        start: ['The base keeps 0.7 V for itself. The resistor gets the other 5 − 0.7 = 4.3 V.', 'Volts ÷ kΩ gives milliamps, so no zeros to juggle.', 'Both currents leave through the emitter, the leg that goes to ground.'],
        parts: [{ label: 'Base current (mA)', value: 1 }, { label: 'Lamp current (mA)', value: 100 }],
        slip: 'Use the 4.3 V across the resistor, not the full 5 V. Then the lamp gets 100 times the base current.',
        solution: '4.3 V ÷ 4.3 kΩ = 1 mA into the base.\nThe gain is 100, so up to 100 × 1 = 100 mA can flow through the lamp.\nThe lamp could take 150 mA, so 100 mA is what it gets.\nThat 100 mA comes from the supply, not from the pin.',
      },
      again: {
        id: 'e2-follow-b', kind: 'Work back to the gain', figure: { type: 'npn', supply: '9 V', base: '1.5 kΩ', load: 'Lamp', input: '3.7 V' },
        prompt: 'A meter shows 3 V across the 1.5 kΩ base resistor and 160 mA through the lamp. The lamp could take more. Find the base current and the gain.',
        parts: [{ label: 'Base current (mA)', value: 2 }, { label: 'Gain', value: 80 }],
        slip: 'Gain is how many times bigger the lamp current is than the base current.',
        solution: '3 V ÷ 1.5 kΩ = 2 mA into the base.\n160 ÷ 2 = 80.\nEach milliamp into the base lets 80 mA through the lamp.',
      },
    },
    {
      first: {
        id: 'e2-fault', kind: 'Find the fault', figure: { type: 'npn', supply: '5 V', base: '4.3 kΩ', load: 'Lamp', input: '5 V' },
        prompt: 'This is the plan. You build it, the pin gives 5 V, and the lamp stays off. Your meter, from the base to ground, reads 5 V. Which fault explains that 5 V?',
        parts: [
          { label: 'Volts across the base resistor', value: 0 }, { label: 'Base current (mA)', value: 0 },
          { label: 'The fault', options: ['The lamp has burnt out', 'The base resistor is too big', 'The emitter isn’t joined to ground'], value: 'The emitter isn’t joined to ground' },
        ],
        slip: 'A working base sits near 0.7 V. If it reads 5 V, no current is getting into it. Ask where that current should leave.',
        solution: 'Both ends of the resistor are at 5 V, so it has 0 V across it and 0 mA through it.\nBase current leaves through the emitter to ground. None is flowing, so that way out is broken.\nA burnt-out lamp or a bigger resistor would still leave the base near 0.7 V.',
      },
      again: {
        id: 'e2-fault-b', kind: 'Same lamp, new fault', figure: { type: 'npn', supply: '5 V', base: '4.3 kΩ', load: 'Lamp', input: '5 V' },
        prompt: 'You fix that. Now the pin gives 5 V, the base reads 0.7 V, and the lamp is still off. Find the base current. Then find the fault.',
        parts: [
          { label: 'Base current (mA)', value: 1 },
          { label: 'The fault', options: ['The path through the lamp is broken', 'The emitter isn’t joined to ground', 'The pin is still switched off'], value: 'The path through the lamp is broken' },
        ],
        slip: 'A base at 0.7 V is doing its job. So look at the other path, from the supply down through the lamp.',
        solution: '5 − 0.7 = 4.3 V across 4.3 kΩ is 1 mA. Current is going in, so the base side works.\nThe door is open but nothing comes through it.\nThe break is between the supply, the lamp and the collector.',
      },
    },
    {
      first: {
        id: 'e2-choose', kind: 'Choose the base resistor', figure: { type: 'npn', supply: '5 V', base: '?', load: '25 Ω lamp', input: '5 V' },
        prompt: 'You want this lamp as bright as it can go. The gain is 100 and the pin gives 5 V. You have a 1.5 kΩ, a 3.3 kΩ and a 10 kΩ. Which one goes on the base? (Ignore the small voltage the transistor keeps.)',
        parts: [
          { label: 'Lamp current when fully on (mA)', value: 200 }, { label: 'Base current it needs (mA)', value: 2 },
          { label: 'Biggest resistor that works (kΩ)', value: 2.15 }, { label: 'Use the', options: ['1.5 kΩ', '3.3 kΩ', '10 kΩ'], value: '1.5 kΩ' },
        ],
        slip: 'Start at the lamp and work backwards: lamp current, then base current, then the resistor. A bigger resistor lets in less.',
        solution: 'Fully on, the lamp gets 5 V: 5 ÷ 25 = 0.2 A, or 200 mA.\nWith a gain of 100, the base needs 200 ÷ 100 = 2 mA.\nThe resistor gets 5 − 0.7 = 4.3 V, and 4.3 ÷ 2 = 2.15 kΩ at most.\nOnly the 1.5 kΩ is below that. It lets in about 2.9 mA, a bit extra. The lamp still takes only 200 mA.',
      },
      again: {
        id: 'e2-choose-b', kind: 'Choose the transistor', figure: { type: 'npn', supply: '5 V', base: '8.6 kΩ', load: 'Motor', input: '5 V' },
        prompt: 'This time the 8.6 kΩ has to stay. The motor needs 60 mA. You have transistors with a gain of 50, 100 and 200. Which one runs it?',
        parts: [{ label: 'Base current (mA)', value: 0.5 }, { label: 'Smallest gain that works', value: 120 }, { label: 'Use the gain of', options: ['50', '100', '200'], value: '200' }],
        slip: 'Find the base current first. Then ask how many times bigger 60 mA is.',
        solution: '5 − 0.7 = 4.3 V, and 4.3 ÷ 8.6 = 0.5 mA.\n60 ÷ 0.5 = 120, so the gain must be at least 120.\nOnly the 200 is enough. The motor takes the 60 mA it needs.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “Why not join the lamp straight to the Arduino pin?” Pick the best answer.',
    options: ['The transistor turns the pin’s small energy into a lot of energy', 'The pin’s voltage is too high and would burn the lamp out', 'The pin can’t give enough current, so it lets the supply do the work'],
    answer: 'The pin can’t give enough current, so it lets the supply do the work',
    model: 'A pin can safely give about 20 mA, and a bright lamp needs more. So the pin sends a small current into the base. That lets a much larger current flow from the supply, through the lamp, to ground. The transistor makes no energy of its own. It only controls the supply’s.',
  },
  done: 'The Switch works. A signal too weak to light anything can now turn on a bright lamp.',
  next: 'If you have time: shrink a rule with a K-map, so it needs fewer gates.',
  later: [
    {
      id: 'e2-later-1', kind: 'More push than the lamp can use', figure: { type: 'npn', supply: '6 V', base: '1 kΩ', load: '60 Ω lamp', input: '3.7 V' },
      prompt: 'The gain is 100. How much lamp current would the base current allow? How much really flows? (Ignore the small voltage the transistor keeps.)',
      parts: [{ label: 'What the gain allows (mA)', value: 300 }, { label: 'What really flows (mA)', value: 100 }],
      slip: 'Gain opens the door. Ohm’s law on the lamp says how much can come through it.',
      solution: '3.7 − 0.7 = 3 V across 1 kΩ is 3 mA into the base. The gain allows 300 mA.\nBut 6 V across 60 Ω can only push 0.1 A, or 100 mA.\nThe smaller one wins: 100 mA. The lamp is fully on.',
    },
    {
      id: 'e2-later-2', kind: 'Protect the pin', figure: { type: 'npn', supply: '5 V', base: '?', load: 'Lamp', input: '5 V' },
      prompt: 'An Arduino pin should give no more than 20 mA. The base still keeps 0.7 V. What is the smallest base resistor that keeps it safe? What happens if someone uses a plain wire instead?',
      parts: [{ label: 'Smallest resistor (Ω)', value: 215 }, { label: 'With a wire', options: ['the lamp stays off', 'the pin is overloaded', 'nothing changes'], value: 'the pin is overloaded' }],
      slip: 'Take the 0.7 V off the 5 V first. The resistor has to drop the rest, at 20 mA.',
      solution: '5 − 0.7 = 4.3 V.\n4.3 V ÷ 0.02 A = 215 Ω.\nA wire can’t hold back 4.3 V, so far too much current rushes out of the pin and into the base.',
    },
    {
      id: 'e2-later-3', kind: 'Two in a row',
      prompt: 'Two transistors sit one below the other, so the lamp’s current has to pass through both to reach ground. Input A sends 5 V to the first base. Input B sends 0.3 V to the second. Is the lamp on? And out of the four ways A and B can be high or low, how many light it?',
      parts: [{ label: 'The lamp is', options: ['on', 'dim', 'off'], value: 'off' }, { label: 'Ways that light it', value: 1 }],
      slip: '0.3 V is below 0.7 V, so that door is shut. The current needs every door on its path open.',
      solution: '0.3 V is not enough for the second base, so that door is shut and no current gets to ground.\nOnly one way works: A high and B high.\nYou built something that means “both”. The Referee will need it.',
    },
  ],
  from: ['tej-05-pot-ldr-transistor'],
};
