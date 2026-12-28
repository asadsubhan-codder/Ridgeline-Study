import type { Step } from '../types';

export const e11: Step = {
  id: 'e11', subject: 'engineering', fills: ['brain'], minutes: 34,
  title: 'Roll a die in code',
  idea: 'A function is a job with a name: you hand it numbers, and it hands one back.',
  guess: {
    prompt: 'Your game needs a die, so you write random(1, 6). How often does it roll a 6?',
    options: ['One time in six', 'Never', 'Every sixth roll'], answer: 'Never',
    reveal: 'random(1, 6) starts at 1 and stops just before 6, so you get 1 to 5. For a real die, write random(1, 7).',
  },
  scene: { type: 'dice', low: 1, high: 6 },
  touch: {
    ask: 'Roll 60 times. Then change the second number until it rolls like a real die.',
    saw: 'The first number can come up. The second number never does. random(1, 7) gives 1, 2, 3, 4, 5 or 6.',
  },
  problems: [
    {
      first: {
        id: 'e11-range', kind: 'What can come out?',
        prompt: 'random(low, high) can give low, but never high. What are the smallest and the largest numbers random(5, 11) can give? How many different numbers is that?',
        start: ['Try a small one first: random(1, 3) gives 1 or 2.'],
        parts: [{ label: 'Smallest', value: 5 }, { label: 'Largest', value: 10 }, { label: 'How many different numbers', value: 6 }],
        slip: 'Count them on your fingers, starting from 5 itself.',
        solution: 'It gives 5, 6, 7, 8, 9 or 10. It stops just before 11.\nThat is 6 numbers, the same as 11 − 5.',
      },
      again: {
        id: 'e11-range-b', kind: 'Match a knob',
        prompt: 'With only one number in the brackets, random starts from 0 and stops just before that number. A knob on analogRead gives 0 to 1023, and you want a random target anywhere the knob can reach. What goes in the brackets? And what is the largest number random(100) can give?',
        parts: [{ label: 'random( ? ) for the target', value: 1024 }, { label: 'Largest from random(100)', value: 99 }],
        slip: 'The number in the brackets never comes up. So it has to be one past the largest you want.',
        solution: 'It has to stop just before 1024 to reach 1023, so random(1024).\nrandom(100) gives 0 to 99.',
      },
    },
    {
      first: {
        id: 'e11-twice', kind: 'One roll or two?',
        prompt: 'int rollDie() { return random(1, 7); }\nEach time you write rollDie(), the job runs again. The loop says:\nif (rollDie() == 6) {\n  lcd.print(rollDie());\n}\nThe if came out true. What does the screen show? How many times was the die rolled? What fixes it?',
        parts: [
          { label: 'The screen shows', options: ['always 6', 'any number from 1 to 6', 'nothing'], value: 'any number from 1 to 6' }, { label: 'Rolls', value: 2 },
          { label: 'Fix', options: ['store the roll in a variable first', 'use random(6, 7)', 'print it twice'], value: 'store the roll in a variable first' },
        ],
        slip: 'Count how many times rollDie() is written in the lines that ran.',
        solution: 'The first rollDie() gave 6, and the test passed. The second one rolls again, so any number can be printed.\nThat is 2 rolls.\nint roll = rollDie(); rolls once and keeps the number. Then test roll and print roll.',
      },
      again: {
        id: 'e11-lead', kind: 'Hand it numbers in order',
        prompt: 'int lead(int a, int b) { return a - b; }\nThe first number you hand in is a and the second is b. What do lead(11, 9) and lead(9, 11) give back? And lead(lead(10, 4), 5)?',
        parts: [{ label: 'lead(11, 9)', value: 2 }, { label: 'lead(9, 11)', value: -2 }, { label: 'lead(lead(10, 4), 5)', value: 1 }],
        slip: 'Do the inside one first. Its answer becomes the first number of the outside one.',
        solution: '11 − 9 = 2, and 9 − 11 = −2. The order matters.\nlead(10, 4) gives 6, and lead(6, 5) gives 1.',
      },
    },
  ],
  bench: {
    title: 'Build a game of 21', minutes: 15,
    intro: 'Use the screen you built last time in TinkerCAD, or print to the Serial Monitor. Every job below gets its own function.',
    jobs: [
      'Write int rollDie(), which hands back 1 to 6. Print a roll every second.',
      'Keep a total. Print the roll and the total.',
      'Write bool isBust(int total), which is true when the total is more than 21.',
      'On a bust, print BUST and start again from 0.',
    ],
    stuck: 'int rollDie() {\n  return random(1, 7);\n}\n\n// in setup(), so each game is different:\nrandomSeed(analogRead(A5));\n\n// in loop():\nint roll = rollDie();\ntotal = total + roll;',
    know: 'Your own functions go outside setup() and loop(). int in front means it hands back a number, bool means true or false, and void means it hands back nothing. Leave A5 empty, so that randomSeed starts from a stray reading. In TinkerCAD the numbers can still repeat.',
  },
  say: {
    prompt: 'A classmate asks: “Why write rollDie() when I could write random(1, 7) everywhere?” Pick the best answer.',
    options: ['Functions run faster than single lines', 'The Arduino allows random only once', 'You fix or change it in one place'],
    answer: 'You fix or change it in one place',
    model: 'If the game needs a 10-sided die later, you change one line inside rollDie() and every roll follows. The name also says what the line is for. That makes your code easier to explain to somebody else.',
  },
  done: 'Your code can surprise people, and its jobs have names.',
  next: 'Next for the scorekeeper: buttons, and a light that can be any colour.',
  later: [
    {
      id: 'e11-later-1', kind: 'The same game every time',
      prompt: 'Each time the power comes on, a game rolls 3, 1, 5, 5, 2 in that order. What fixes it? In another game you add two rolls of random(1, 7). What is the largest total?',
      parts: [{ label: 'Fix', options: ['a longer delay between rolls', 'randomSeed with a reading that changes', 'random(1, 7) written twice'], value: 'randomSeed with a reading that changes' }, { label: 'Largest total', value: 12 }],
      slip: 'random follows a fixed list. Something has to choose a different place to start on it.',
      solution: 'randomSeed picks the starting place. Hand it a stray reading, like analogRead on an empty pin, and each game starts somewhere else.\nThe largest roll is 6, so the largest total is 12.',
    },
    {
      id: 'e11-later-2', kind: 'The first return wins',
      prompt: 'int points(int reading) {\n  if (reading < 200) return 3;\n  if (reading < 500) return 1;\n  return 0;\n}\nWhat do points(150), points(499) and points(700) give back?',
      parts: [{ label: 'points(150)', value: 3 }, { label: 'points(499)', value: 1 }, { label: 'points(700)', value: 0 }],
      slip: 'return ends the job. Nothing below it runs.',
      solution: '150 is below 200, so it gives 3 and stops. It never gets to the second test.\n499 is not below 200, but it is below 500: 1.\n700 passes neither test: 0.',
    },
    {
      id: 'e11-later-3', kind: 'It hands nothing back',
      prompt: 'void addPoints(int n) { score = score + n; }\nscore is 4 when addPoints(3); runs, and then addPoints(2); runs. What is score? What happens if you write int x = addPoints(3);?',
      parts: [{ label: 'score', value: 9 }, { label: 'int x = addPoints(3);', options: ['x becomes 3', 'x becomes the new score', 'it is an error'], value: 'it is an error' }],
      slip: 'void means that the job is done and nothing comes back.',
      solution: '4 + 3 + 2 = 9.\nA void function changes things but hands back nothing, so there is nothing to put in x. The Arduino won’t accept that line.',
    },
  ],
  from: ['tej-16-pseudocode', 'tej-17-arduino'],
};
