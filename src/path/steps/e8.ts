import type { Step } from '../types';

export const e8: Step = {
  id: 'e8', subject: 'engineering', fills: ['face'], minutes: 25,
  title: 'Light up a digit people can read',
  idea: 'A digit is seven small lamps, and the decoder’s only job is knowing which ones each number needs.',
  guess: {
    prompt: 'A digit is made of seven LED segments. To save parts, you join all seven to one shared resistor. You show a 1, and then an 8. What do you notice?',
    options: ['The 8 is dimmer', 'The 8 is brighter', 'They look the same'], answer: 'The 8 is dimmer',
    reveal: 'A 1 lights two segments and an 8 lights all seven. One resistor lets through about the same total current each time, so seven segments have to share what two had. That is why every segment gets its own.',
  },
  scene: { type: 'digit', start: 4 },
  touch: {
    ask: 'Change the number. The segments are named a at the top, then b to f clockwise, with g in the middle. Which number lights the most, and which lights the fewest?',
    saw: '8 lights all seven and 1 lights only two. The Memory sends four bits, such as 0100 for a 4. The decoder turns them into seven yes-or-no answers, one for each segment.',
  },
  clip: { id: 'HHQFI8R1iZc', title: 'Four wires in, seven segments out', author: 'Engineer2009Ali', start: 0, end: 82, look: 'which wires turn on for each number.' },
  problems: [
    {
      first: {
        id: 'e8-draw', kind: 'Four bits in, seven lamps out',
        prompt: 'The decoder gets 0010. Segment a is at the top, then b to f go clockwise, and g is in the middle. How many segments light up, and which two stay dark?',
        start: ['0010 is 2, so the decoder has to draw a 2.', 'Going round from the top: a is on, and b (upper right) is on.'],
        parts: [{ label: 'Segments that are on', value: 5 }, { label: 'The dark pair', options: ['b and e', 'c and f', 'a and d'], value: 'c and f' }],
        slip: 'Draw a 2 and trace it: across the top, down the right, across the middle, down the left, across the bottom.',
        solution: 'A 2 goes across the top (a), down the upper right (b), across the middle (g), down the lower left (e) and across the bottom (d).\nThat is five segments.\nThe lower right (c) and the upper left (f) stay dark.',
      },
      again: {
        id: 'e8-draw-b', kind: 'Read it backwards',
        prompt: 'Segments a, b, c, d and g are on. e and f are dark. Which digit is it, and which four bits went into the decoder?',
        parts: [{ label: 'Digit', value: 3 }, { label: 'Bits', text: true, value: '0011' }],
        slip: 'e and f are the whole left side. Which digit has nothing on its left?',
        solution: 'With the left side dark and the top, middle and bottom on, it is a 3.\n$3=2+1$, so the bits are 0011.',
      },
    },
    {
      first: {
        id: 'e8-wire', kind: 'Wire it up',
        prompt: 'In a common anode display, one end of every segment is joined to +5 V. The other end of each goes through its own resistor to a decoder output. Each lit segment drops 2 V and should get 12 mA. Which output level lights a segment? How big is each resistor? What is the total current while the display shows 0?',
        parts: [{ label: 'Output that lights it', options: ['HIGH', 'LOW'], value: 'LOW' }, { label: 'Each resistor (Ω)', value: 250 }, { label: 'Total while it shows 0 (mA)', value: 72 }],
        slip: 'Current needs a difference in voltage, and one end is already at 5 V. For the total, count how many segments a 0 lights.',
        solution: 'If the output is HIGH, both ends are at 5 V and nothing flows. LOW gives the current somewhere to go, so LOW lights it.\nEach resistor gets $5-2=3$ V, and $3\\div0.012=250$ Ω.\nA 0 lights every segment but g. That is 6, and $6\\times12=72$ mA.',
      },
      again: {
        id: 'e8-wire-b', kind: 'The other kind of display',
        prompt: 'In a common cathode display, one end of every segment is joined to ground instead. Which output level lights a segment now? A lit segment drops 2 V and has a 150 Ω resistor. The decoder gives 5 V when it is HIGH. What current flows?',
        parts: [{ label: 'Output that lights it', options: ['HIGH', 'LOW'], value: 'HIGH' }, { label: 'Volts across the resistor', value: 3 }, { label: 'Current (mA)', value: 20 }],
        slip: 'One end sits at 0 V now, so the other end has to be pushed up. The LED keeps 2 V of the 5.',
        solution: 'With one end at ground, a HIGH output pushes current through the segment.\nThe resistor gets $5-2=3$ V.\n$3\\div150=0.02$ A, which is 20 mA.\nPut this display on a decoder made for the other kind, and every segment does the opposite of what it should.',
      },
    },
    {
      first: {
        id: 'e8-dead', kind: 'One segment dies',
        prompt: 'The middle segment, g, burns out. How many of the digits 0 to 9 still look right? What does an 8 look like now?',
        parts: [{ label: 'Digits that still look right', value: 3 }, { label: 'An 8 looks like a', value: 0 }],
        slip: 'Look for the digits that never use the middle bar. Go through all ten.',
        solution: '0, 1 and 7 don’t use the middle, so those three still look right.\nThe other seven all need g.\nAn 8 without its middle is a 0. On a scoreboard, that is a bad fault.',
      },
      again: {
        id: 'e8-dead-b', kind: 'A different segment dies',
        prompt: 'This time only c, the lower right segment, is dead. One digit from 0 to 9 still looks right. Which one? How many segments does a 1 have left?',
        parts: [{ label: 'The digit that still looks right', value: 2 }, { label: 'Segments a 1 has left', value: 1 }],
        slip: 'Nearly every digit has something on its lower right. Which one goes to the lower left there?',
        solution: 'A 2 comes down on the lower left, so it never uses c. Every other digit does.\nA 1 is b and c, so only b is left.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “Why buy seven resistors when one could do it?” Pick the best answer.',
    options: ['One resistor would burn out with seven LEDs joined to it', 'The decoder uses the resistors to tell the segments apart', 'They would share one current, so each digit would look different'],
    answer: 'They would share one current, so each digit would look different',
    model: 'One resistor sets the total current. A 1 splits it between two segments and an 8 splits it between seven, so the 8 looks dim. Give each segment its own resistor and it gets the same current whatever the digit is.',
  },
  done: 'The Face works. A number in the Memory shows up as a digit.',
  next: 'Next for the scorekeeper: use everything so far in a small game for two.',
  later: [
    {
      id: 'e8-later-1', kind: 'Showing 11',
      prompt: 'The score is 11. One decoder only knows the digits 0 to 9, so the score is split into a tens digit and a ones digit, with four bits each. What goes to each decoder? And how many of the 16 four-bit codes are not digits at all?',
      parts: [{ label: 'Tens decoder', text: true, value: '0001' }, { label: 'Ones decoder', text: true, value: '0001' }, { label: 'Codes that aren’t digits', value: 6 }],
      slip: 'Write each digit of 11 on its own. For the last part, the codes run from 0 to 15.',
      solution: 'The tens digit is 1: 0001. The ones digit is 1: 0001.\nWriting each decimal digit in its own four bits is called BCD. It is not the same as 1011, which is 11 in plain binary.\nThe codes for 10 to 15 aren’t digits. That is 6.',
    },
    {
      id: 'e8-later-2', kind: 'What does segment e know?',
      prompt: 'Segment e, the lower left, is on for 0, 2, 6 and 8 and for no other digit. Write those four in bits. Which bit is 0 in all of them? Which even digit leaves e dark?',
      parts: [{ label: 'Always 0', options: ['the 1s bit', 'the 2s bit', 'the 4s bit'], value: 'the 1s bit' }, { label: 'Even digit that leaves e dark', value: 4 }],
      slip: '0000, 0010, 0110, 1000. Compare them column by column.',
      solution: '0 is 0000, 2 is 0010, 6 is 0110 and 8 is 1000. The 1s bit is 0 in all four, because they are even.\n4 is even too, but a 4 has nothing on its lower left.\nA decoder is seven small rules like this, one for each segment.',
    },
    {
      id: 'e8-later-3', kind: 'One resistor for all',
      prompt: 'All seven segments share one 300 Ω resistor and a 5 V supply. A lit segment drops 2 V. What is the total current? How much does each segment get when the display shows a 1? When it shows a 2?',
      parts: [{ label: 'Total (mA)', value: 10 }, { label: 'Each segment of a 1 (mA)', value: 5 }, { label: 'Each segment of a 2 (mA)', value: 2 }],
      slip: 'The resistor sets the total. Then split it between the segments that are on.',
      solution: '$(5-2)\\div300=0.01$ A, or 10 mA in total.\nA 1 has 2 segments: 5 mA each.\nA 2 has 5 segments: 2 mA each.\nThe 2 looks much dimmer than the 1.',
    },
  ],
  from: ['tej-13-decoders-7-segment'],
};
