import type { Step } from '../types';

export const e3: Step = {
  id: 'e3', subject: 'engineering', fills: ['brain'], minutes: 28,
  title: 'Teach the Arduino to answer yes or no',
  idea: 'The Arduino turns the voltage into a number from 0 to 1023, and one line you choose turns that number into yes or no.',
  guess: {
    prompt: 'In bright light the Eye reads 818. Under your hand it reads 205. You tell the Arduino: “Below 800 means a hand.” Then a cloud goes by and the reading dips to 780. What does the Arduino say?',
    options: ['No hand', 'It waits until it’s sure', 'There is a hand'], answer: 'There is a hand',
    reveal: 'It doesn’t know what a hand is. It only compares two numbers, and 780 is below 800. A line that sits too close to one side gets fooled.',
  },
  scene: { type: 'threshold', light: 818, covered: 205, start: 900 },
  touch: {
    ask: 'A hand keeps waving past. Drag the line down until the yes and the no match the hand, with room to spare on both sides.',
    saw: 'The Eye’s 4 V reads as 818 and its 1 V reads as 205, because 0 to 5 V is cut into 1023 steps. Near 500 the line is far from both, so a cloud can’t cross it. In code, if (reading < 500) says what to do for yes, and else says what to do for no. With several tests, it starts at the top and the first yes wins.',
  },
  problems: [
    {
      first: {
        id: 'e3-number', kind: 'From volts to a number',
        prompt: 'A new Eye gives 3.5 V in light and 1.5 V under a hand. What does analogRead give for the hand? Then choose the best line.',
        start: ['1023 steps for 5 V, so each volt is worth $1023\\div5=204.6$ steps.', 'In light: $3.5\\times204.6=716$'],
        parts: [{ label: 'Under a hand (whole number)', value: 307 }, { label: 'Best line', options: ['300', '500', '700'], value: '500' }],
        slip: 'Find the hand’s number the same way. Then pick the line with the most room above and below it.',
        solution: '$1.5\\times204.6=306.9$, which reads as 307.\nA line at 300 is below 307, so it would never see the hand.\nA line at 700 is only 16 away from the light, so a small shadow would set it off.\n500 has about 200 of room on each side.',
      },
      again: {
        id: 'e3-number-b', kind: 'From the number back to volts',
        prompt: 'The Arduino reads 409 and the line is at 500. A hand reads low. How many volts is the Eye giving, and what does the Arduino decide?',
        parts: [{ label: 'Volts (1 decimal)', value: 2 }, { label: 'It decides', options: ['hand', 'no hand'], value: 'hand' }],
        slip: 'Ask what share of 1023 the reading is. The voltage is the same share of 5 V.',
        solution: '$409\\div1023=0.4$, so it is 0.4 of the way up.\n$0.4\\times5=2.0$ V\n409 is below 500, so it decides there is a hand.',
      },
    },
    {
      first: {
        id: 'e3-room', kind: 'Put the line in the right place',
        prompt: 'You test for a whole day. With no hand, the readings wander from 560 to 900 as the light changes. With a hand, they wander from 120 to 200. Where is the line that leaves the same room on both sides, and how much room is that?',
        parts: [{ label: 'The line', value: 380 }, { label: 'Room on each side', value: 180 }],
        slip: 'Only two of those four readings can cause trouble: the darkest one with no hand, and the brightest one with a hand.',
        solution: 'The risky readings are 560 (no hand, but dark) and 200 (hand, but bright).\nHalfway: $(560+200)\\div2=380$\n$560-380=180$ and $380-200=180$\n900 and 120 don’t matter. They are already far from the line.',
      },
      again: {
        id: 'e3-room-b', kind: 'Count the mistakes',
        prompt: 'With no hand you record 610, 905, 580 and 590. With a hand you record 220, 90 and 140. A friend puts the line at 600, and below it means a hand. How many of the seven come out wrong? Then find the line halfway between the highest hand reading and the lowest no-hand reading.',
        parts: [{ label: 'Wrong with the line at 600', value: 2 }, { label: 'Halfway line', value: 400 }],
        slip: 'Go through all seven, one at a time: is it below 600, and was there really a hand?',
        solution: '580 and 590 are below 600, so it says “hand” when nobody is there. That is 2 wrong.\nThe highest reading with a hand is 220. The lowest without one is 580.\n$(580+220)\\div2=400$\nAt 400 all seven come out right.',
      },
    },
    {
      first: {
        id: 'e3-order', kind: 'The order matters',
        prompt: 'You want 1 for a hand (below 250), 2 for a shadow (250 to 599) and 3 for clear light (600 and up). Someone writes:\nLine 1: if (reading < 600) show = 2;\nLine 2: else if (reading < 250) show = 1;\nLine 3: else show = 3;\nThe Arduino starts at the top and stops at the first test that is true.',
        parts: [
          { label: 'Reading 205 shows', value: 2 }, { label: 'Reading 600 shows', value: 3 }, { label: 'It can never show', value: 1 },
          { label: 'The test that must go first', options: ['reading < 600', 'reading < 250', 'reading > 599'], value: 'reading < 250' },
        ],
        slip: 'Follow 205 from the top. Line 1 asks if it is below 600. If that is true, the lines under it never get a turn.',
        solution: '205 is below 600, so line 1 shows 2 and the rest is skipped.\n600 is not below 600 or 250, so it falls to line 3 and shows 3.\nAnything below 250 is also below 600, so line 2 never gets a turn. 1 never shows.\nTest the smaller number first: below 250, then below 600, then everything else.',
      },
      again: {
        id: 'e3-order-b', kind: 'Readings that fall through',
        prompt: 'Someone uses three separate tests. The sign && means both must be true, and >= means this number or more.\nLine 1: if (reading < 250) show = 1;\nLine 2: if (reading > 250 && reading < 600) show = 2;\nLine 3: if (reading > 600) show = 3;\nTwo readings match no line at all. Which two? And what should line 2 say?',
        parts: [
          { label: 'Smaller missed reading', value: 250 }, { label: 'Larger missed reading', value: 600 },
          { label: 'Line 2 should test', options: ['reading > 251 && reading < 599', 'reading >= 250 && reading < 600', 'reading >= 250 && reading > 600'], value: 'reading >= 250 && reading < 600' },
        ],
        slip: 'Try the edges themselves. Is 250 below 250? Is 250 above 250?',
        solution: '250 is not below 250 and not above 250. 600 is not below 600 and not above 600.\nBoth fall through the gaps, so the display keeps its old number.\nUse reading >= 250 in line 2 and reading >= 600 in line 3, and nothing is missed.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “Why not put the line right under the bright reading, so it catches every hand?” Pick the best answer.',
    options: ['A small dip from a cloud would count as a hand too', 'analogRead stops working when a number gets near 1023', 'The Arduino would need more time to notice the hand'],
    answer: 'A small dip from a cloud would count as a hand too',
    model: 'The Arduino only compares a number with the line. Right under the bright reading, any small dip crosses it, and a cloud looks like a hand. Halfway between the darkest no-hand reading and the brightest hand reading, both sides have room to drift.',
  },
  done: 'The Brain works. The scorekeeper turns light into a yes or a no.',
  next: 'Next for the scorekeeper: it gives you one point for each wave.',
  later: [
    {
      id: 'e3-later-1', kind: 'The Eye, upside down', figure: { type: 'divider', supply: '5 V', top: '10 kΩ', bottom: 'LDR', out: 'A0' },
      prompt: 'This Eye has its sensor on the bottom, so it reads 205 in light and 818 under a hand. How many volts is 818? Which test means “hand”?',
      parts: [{ label: 'Volts (1 decimal)', value: 4 }, { label: 'Hand means', options: ['reading < 500', 'reading == 818', 'reading > 500'], value: 'reading > 500' }],
      slip: 'Here a hand pushes the reading up, so ask for the high side of the line.',
      solution: '$818\\div1023\\times5=4.0$ V\nA hand reads high here, so the test is reading > 500.\nTesting for exactly 818 would miss a hand that reads 815.',
    },
    {
      id: 'e3-later-2', kind: 'A darker room',
      prompt: 'You carry the scorekeeper into a darker room. Now the Eye gives 2.25 V with no hand and 0.75 V with one. The line is still at 500, and below it means a hand. What happens?',
      parts: [{ label: 'Reading with no hand (whole number)', value: 460 }, { label: 'It says', options: ['a hand, all the time', 'no hand, all the time', 'the right thing, as before'], value: 'a hand, all the time' }],
      slip: 'Turn 2.25 V into a number first, then compare it with 500.',
      solution: '$2.25\\times204.6=460$\n460 is below 500, so it says “hand” even when nobody is there.\nIn this room a line near 300 would work. The line belongs to the room, so measure first.',
    },
    {
      id: 'e3-later-3', kind: 'Both ends count',
      prompt: 'The sign && means both must be true, and || means at least one must be true. A lamp should be on from 200 up to 450, and 200 and 450 both count. Which test is right? Out of the readings 199, 200, 450 and 451, how many turn it on?',
      parts: [{ label: 'Test', options: ['v > 200 && v < 450', 'v > 199 && v < 451', 'v > 200 || v < 450'], value: 'v > 199 && v < 451' }, { label: 'How many turn it on', value: 2 }],
      slip: 'Put 200 into each test, then 450. Both have to come out true.',
      solution: '200 is not above 200, so the first test misses it. It is above 199, so the second one works. 450 is below 451.\nThe third needs only one of its two to be true, so every reading would pass.\nOnly 200 and 450 turn the lamp on. That is 2.',
    },
  ],
  from: ['tej-05-pot-ldr-transistor', 'tej-17-arduino'],
};

export const e3Code = {
  task: 'Make score 1 while a hand covers the Eye, and 0 when it doesn’t. A hand is there when the reading is below 500.',
  given: `int score = 0;

void setup() {
}

void loop() {
  int reading = analogRead(A0);

  // Your lines go here.

}
`,
  blankHint: 'Say what to do when the reading is below 500. Then say what to do when it isn’t. The pattern is: if (test) this; else that; And lamp = 2; stores 2 in lamp.',
  tests: [
    {
      name: 'A hand covers the Eye', readings: [818, 205, 210], expect: [0, 1, 1],
      say: 'While the hand is there, score should be 1 and stay 1. Yours didn’t. Check which way the < points, and use score = 1 instead of adding to it.',
    },
    {
      name: 'The hand goes away', readings: [205, 205, 818, 900], expect: [1, 1, 0, 0],
      say: 'Your score didn’t go back to 0 when the hand left. An if only says what to do for yes. Add an else to say what to do for no.',
    },
    {
      name: 'A cloud goes by', readings: [818, 640, 520, 700], expect: [0, 0, 0, 0],
      say: 'The cloud only brought the reading down to 520, but your score changed. Look at the number in your test.',
    },
    {
      name: 'A very dark hand', readings: [818, 120, 40, 0], expect: [0, 1, 1, 1],
      say: 'Any reading below 500 is a hand, even 0. Your code missed a very low one. You only need one limit.',
    },
    {
      name: 'Right on the line', readings: [499, 500, 501], expect: [1, 0, 0],
      say: 'Your score is wrong right at the line. 499 is below 500, so it is a hand. 500 isn’t below 500. Check whether you used < or <=.',
    },
  ],
};
