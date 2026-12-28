import type { Step } from '../types';

export const e14: Step = {
  id: 'e14', subject: 'engineering', fills: ['brain'], minutes: 38,
  title: 'Use buttons and mix any colour',
  idea: 'A button is a question you ask on every look, and a colour is just three numbers from 0 to 255.',
  guess: {
    prompt: 'A button joins pin 2 to ground when you press it. The code says pinMode(2, INPUT_PULLUP). Nobody is pressing it. What does digitalRead(2) give?',
    options: ['HIGH', 'LOW', 'Nothing at all'], answer: 'HIGH',
    reveal: 'It feels backwards. The Arduino holds the pin HIGH by itself, and a press pulls it down to ground. So pressed is LOW.',
  },
  touch: {
    ask: '',
    saw: 'Without INPUT_PULLUP the pin is joined to nothing until you press, and it picks up random HIGHs and LOWs. For brightness, analogWrite takes 0 (off) to 255 (full), and only on the pins marked ~: 3, 5, 6, 9, 10 and 11. An RGB light is three lamps in one: red, green and blue.',
  },
  problems: [
    {
      first: {
        id: 'e14-press', kind: 'One press, how much red?',
        prompt: 'red starts at 0. The button uses INPUT_PULLUP, and loop() has this line:\nif (digitalRead(2) == LOW) red = red + 51;\nOn five looks the pin reads HIGH, LOW, LOW, LOW, HIGH. What is red at the end? How many times did the player press?',
        parts: [{ label: 'red', value: 153 }, { label: 'Presses', value: 1 }],
        slip: 'LOW means pressed. The line runs on every look where the button is down, not once for each press.',
        solution: 'Three looks read LOW, so red goes up three times: $3\\times51=153$.\nThe finger went down once and stayed there, so it was one press.\nTo add once for each press, remember the last look, like one wave for one point.',
      },
      again: {
        id: 'e14-press-b', kind: 'It runs away by itself',
        prompt: 'Same button, with INPUT_PULLUP. This time the line is:\nif (digitalRead(2) == HIGH) red = red + 51;\nred starts at 0 and nobody touches anything for 4 looks. What is red? What should you change?',
        parts: [{ label: 'red', value: 204 }, { label: 'Change', options: ['HIGH to LOW', '51 to a smaller number', 'pin 2 to pin 9'], value: 'HIGH to LOW' }],
        slip: 'With INPUT_PULLUP, what does the pin read when nobody is pressing?',
        solution: 'Not pressed reads HIGH, so the line runs on every look: $4\\times51=204$.\nPressed is LOW, so test for LOW.',
      },
    },
    {
      first: {
        id: 'e14-both', kind: 'The line that never runs',
        prompt: 'a is true while button A is down, and b while button B is down. Both down should set the colour back to 0.\nif (a) red = red + 51;\nelse if (b) blue = blue + 51;\nelse if (a && b) { red = 0; blue = 0; }\nred is 102 and blue is 51. Both buttons are down for one look. What are they after it? How do you fix it?',
        parts: [{ label: 'red', value: 153 }, { label: 'blue', value: 51 }, { label: 'Fix', options: ['test a && b first', 'use || in the last line', 'take away the word else everywhere'], value: 'test a && b first' }],
        slip: 'With else if, only the first true test runs. Go down the list and stop at the first yes.',
        solution: 'a is true, so the first line runs and the rest is skipped: red 153, blue 51.\nWhenever both are down, a alone is already true, so the last line can never run.\nPut the pickiest test first: a && b, then a, then b.',
      },
      again: {
        id: 'e14-both-b', kind: 'Past the top',
        prompt: 'Every press does this:\nred = red + 51;\nif (red > 255) red = 0;\nred is 204. What is it after one more press? After two? After three?',
        parts: [{ label: 'After one', value: 255 }, { label: 'After two', value: 0 }, { label: 'After three', value: 51 }],
        slip: 'Is 255 more than 255?',
        solution: 'One: $204+51=255$, and 255 is not more than 255, so it stays.\nTwo: $255+51=306$, which is over, so it goes to 0.\nThree: $0+51=51$.',
      },
    },
    {
      first: {
        id: 'e14-mix', kind: 'How bright is that?',
        prompt: 'analogWrite(9, 51) runs a lamp. What percent of the time is the pin on? Which number would give 60%? And an RGB light gets red 255, green 0, blue 255. What colour is it?',
        parts: [{ label: 'Percent', value: 20 }, { label: 'Number for 60%', value: 153 }, { label: 'Colour', options: ['purple', 'yellow', 'white'], value: 'purple' }],
        slip: 'Full is 255, not 100. What part of 255 is 51?',
        solution: '$51\\div255=0.2$, so 20%.\n$0.6\\times255=153$\nRed and blue light together make purple. All three at full make white.',
      },
      again: {
        id: 'e14-mix-b', kind: 'A knob for brightness',
        prompt: 'A knob gives a reading from 0 to 1023. You want it to set the brightness of a lamp, so you write analogWrite(9, reading / 4). The reading is 600. Which number does the lamp get? And at 1023? An int drops anything after the decimal point.',
        parts: [{ label: 'At 600', value: 150 }, { label: 'At 1023', value: 255 }],
        slip: 'Divide, then drop the decimals. Don’t round up.',
        solution: '$600\\div4=150$\n$1023\\div4=255.75$, and the int keeps 255.\nThat is why 4 works: it squeezes 0 to 1023 into 0 to 255.',
      },
    },
  ],
  bench: {
    title: 'Build a colour mixer', minutes: 15,
    intro: 'In TinkerCAD, put two buttons and an RGB light on a new Arduino. Join each button from its pin to ground. Give each colour its own resistor and a pin marked ~. Your class slides have a problem like this one, under Practice Problems.',
    jobs: [
      'Light red at full while button A is held, and off when it isn’t.',
      'Make each press of A add a bit of red, once for each press.',
      'Stop red from going past 255.',
      'Do the same for button B and blue.',
      'Press both to go back to dark.',
    ],
    stuck: 'pinMode(2, INPUT_PULLUP);            // in setup()\n\n// in loop():\nbool a = digitalRead(2) == LOW;      // LOW means pressed\nanalogWrite(9, red);                 // 0 to 255, on a ~ pin',
    know: 'Test for both buttons first. For one step for each press, remember a from the last look, the same way one wave was one point.',
  },
  say: {
    prompt: 'A classmate asks: “Why do you test both buttons before you test each one?” Pick the best answer.',
    options: ['When both are down, the test for one is true too and would win', 'The Arduino can only read one pin on each look', 'Buttons with INPUT_PULLUP have to be read in pairs'],
    answer: 'When both are down, the test for one is true too and would win',
    model: 'In a chain of else if, the first true test runs and the rest are skipped. Both down also means A is down. If A is asked first, the code never gets as far as both. So the pickiest test goes at the top.',
  },
  done: 'Your code can listen to buttons and make any colour.',
  next: 'Next for the scorekeeper: teach it the rules for winning, using and, or and not.',
  later: [
    {
      id: 'e14-later-1', kind: 'A button with a mind of its own',
      prompt: 'A button goes from pin 4 to ground, and there is no resistor anywhere. The code says pinMode(4, INPUT). Nobody is pressing. What does the pin read? You change INPUT to INPUT_PULLUP. What does a press read now?',
      parts: [{ label: 'Before', options: ['HIGH, always', 'LOW, always', 'it jumps around'], value: 'it jumps around' }, { label: 'A press now', options: ['HIGH', 'LOW'], value: 'LOW' }],
      slip: 'With the button up, what is pin 4 joined to?',
      solution: 'With the button up the pin is joined to nothing, so it picks up noise and jumps around.\nINPUT_PULLUP holds it HIGH, and a press joins it to ground: LOW.',
    },
    {
      id: 'e14-later-2', kind: 'Breathe in, breathe out',
      prompt: 'A lamp starts at 0 and gets 5 brighter on every look. At 255 it turns around and gets 5 darker on every look. After how many looks does it first reach 255? How bright is it after 60 looks?',
      parts: [{ label: 'Looks', value: 51 }, { label: 'After 60', value: 210 }],
      slip: 'How many looks are left after it turns around?',
      solution: '$255\\div5=51$ looks.\n$60-51=9$ looks on the way down: $255-9\\times5=210$.',
    },
    {
      id: 'e14-later-3', kind: 'Pick the right command',
      prompt: 'Match each job with its command: find out if a button is down, find out how far a knob is turned, run a lamp at a third of its brightness.',
      parts: [
        { label: 'Button', options: ['digitalRead', 'digitalWrite', 'analogRead', 'analogWrite'], value: 'digitalRead' },
        { label: 'Knob', options: ['digitalRead', 'digitalWrite', 'analogRead', 'analogWrite'], value: 'analogRead' },
        { label: 'Lamp', options: ['digitalRead', 'digitalWrite', 'analogRead', 'analogWrite'], value: 'analogWrite' },
      ],
      slip: 'Read brings something in and write sends something out. Digital has two values and analog has many.',
      solution: 'A button is in, with two values: digitalRead.\nA knob is in, with many values: analogRead, on a pin from A0 to A5.\nA third of full brightness is out, with many values: analogWrite, on a ~ pin.',
    },
  ],
  from: ['tej-17-arduino'],
};
