import type { Step } from '../types';

export const e10: Step = {
  id: 'e10', subject: 'engineering', fills: ['face'], minutes: 34,
  title: 'Put the score on a screen',
  idea: 'The screen keeps every letter you print until something else is printed on top of it.',
  guess: {
    prompt: 'The screen says Score: 10. Someone loses a point, and your code prints Score: 9 in the same place. What does the screen say now?',
    options: ['Score: 9', 'Score: 90', 'Score: 109'], answer: 'Score: 90',
    reveal: 'The 9 landed on top of the 1. Nothing landed on the 0, so it is still there. The screen never tidies up by itself.',
  },
  scene: { type: 'lcd', start: 11 },
  touch: {
    ask: 'Take points away and watch what happens after 10. Then print a space after the number and do it again.',
    saw: 'Going from 10 to 9 left the old 0 behind. A space after the number covers it. lcd.clear() wipes the whole screen instead, but if you do that on every look the screen flickers.',
  },
  problems: [
    {
      first: {
        id: 'e10-where', kind: 'Where do the letters land?',
        prompt: 'The screen has 16 columns and 2 rows, and both are counted from 0.\nlcd.setCursor(5, 1);\nlcd.print("GAME");\nWhich row is it in? Which column does the E land in? And which column should a 4-letter word start in, to sit exactly in the middle of a row?',
        start: ['lcd.setCursor takes the column first, then the row.', 'Row 0 is the top row. Column 0 is at the far left.'],
        parts: [{ label: 'Row', options: ['the top row', 'the bottom row'], value: 'the bottom row' }, { label: 'Column of the E', value: 8 }, { label: 'Start column for the middle', value: 6 }],
        slip: 'G is in column 5 itself, so count on from there: G 5, A 6. For the middle, leave the same number of empty columns on each side.',
        solution: 'Row 1 is the second row, the bottom one.\nG 5, A 6, M 7, E 8.\n16 − 4 = 12 empty columns, so 6 on each side. The word starts in column 6.',
      },
      again: {
        id: 'e10-where-b', kind: 'It runs off the edge',
        prompt: 'A row has columns 0 to 15. You print WINNER starting in column 13. How many of its letters can you see? Which column should it start in to end exactly at the right edge?',
        parts: [{ label: 'Letters you can see', value: 3 }, { label: 'Start column', value: 10 }],
        slip: 'Columns 13, 14 and 15 are left. Then count back from 15.',
        solution: 'W, I and N land in 13, 14 and 15. The rest falls off the edge.\nSix letters that end in column 15 use columns 10 to 15, so start in column 10.',
      },
    },
    {
      first: {
        id: 'e10-quotes', kind: 'The name or the number?',
        prompt: 'scoreA is 4 and scoreB is 12.\nlcd.setCursor(0, 0);\nlcd.print("A: ");\nlcd.print(scoreA);\nlcd.setCursor(8, 0);\nlcd.print("B: ");\nlcd.print(scoreB);\nWhich column does the 4 land in? Which column does the 2 of the 12 land in? And what comes after A: if someone writes lcd.print("scoreA") instead?',
        parts: [{ label: 'Column of the 4', value: 3 }, { label: 'Column of the 2', value: 12 }, { label: 'With the quotes it shows', options: ['4', 'scoreA', 'nothing'], value: 'scoreA' }],
        slip: 'The space inside "A: " takes a column too. And anything in quotes is printed letter for letter.',
        solution: 'A, the colon and the space use columns 0, 1 and 2. The next print goes on from there, so the 4 is in column 3.\nB, the colon and the space use 8, 9 and 10. The 1 is in 11 and the 2 is in 12.\nIn quotes it is just letters. Without quotes the Arduino looks up the number.',
      },
      again: {
        id: 'e10-quotes-b', kind: 'Stop the flicker',
        prompt: 'loop() clears the screen and prints the score about 500 times a second, so the screen flickers. The first score is already on the screen. In the next minute the score changes twice. How many times did it really need to print? What does the code have to remember to know that?',
        parts: [{ label: 'Prints needed', value: 2 }, { label: 'It has to remember', options: ['the score it printed last', 'how long the game has run', 'where the cursor is'], value: 'the score it printed last' }],
        slip: 'It is the same trick as one wave, one point: act on the change, not on every look.',
        solution: 'Only a change needs a new print, so 2.\nKeep the last printed score in a variable. When score is different from it, print, and then remember the new one.',
      },
    },
  ],
  bench: {
    title: 'Build a countdown screen', minutes: 15,
    intro: 'In TinkerCAD, open the LCD Screen demo from your class slides and press Copy and Tinker. Keep its wiring and the lines that set up the screen. Then change the rest.',
    jobs: [
      'Put Score: in the top row and your own words in the bottom row.',
      'Show a number that starts at 12 and goes down by 1 every second.',
      'Watch 10 turn into 9. Get rid of the leftover 0.',
      'Stop at 0 and show GAME OVER.',
    ],
    stuck: 'int score = 12;           // at the very top\n\n// in loop():\nlcd.setCursor(0, 0);\nlcd.print("Score: ");\nlcd.print(score);\nlcd.print(" ");           // covers an old digit\ndelay(1000);\nscore--;',
    know: 'setCursor takes the column, then the row. To stop at 0, do the counting only while score is more than 0.',
  },
  say: {
    prompt: 'A classmate asks: “Why do you print a space after the score?” Pick the best answer.',
    options: ['To cover a digit left over from a longer number', 'To move the cursor back to the start of the row', 'To give the screen time to show the number'],
    answer: 'To cover a digit left over from a longer number',
    model: 'The screen keeps whatever was printed until something lands on it. 9 is one digit shorter than 10, so the 0 would stay and it would look like 90. The space lands on that 0. For numbers up to 100, print two spaces.',
  },
  done: 'The Face works. The score shows on a screen, with no leftover digits.',
  next: 'Next for the scorekeeper: dice, luck and jobs with names.',
  later: [
    {
      id: 'e10-later-1', kind: 'From 100 down',
      prompt: 'The screen shows Time: 100. The code goes back to the same place and prints Time: 99, with nothing after it. What number do you see? If the time jumps from 100 straight to 9, how many spaces do you need after the 9?',
      parts: [{ label: 'You see', value: 990 }, { label: 'Spaces', value: 2 }],
      slip: 'Write 100 on paper, then write over it from the left.',
      solution: '99 covers the 1 and the first 0. The last 0 stays: 990.\n9 covers only the 1. Two old zeros are left, so you need 2 spaces.',
    },
    {
      id: 'e10-later-2', kind: 'What is printed, what is stored',
      prompt: 'lives is 3. The code runs lcd.print(lives - 1); and nothing else. What does the screen show? What is lives now?',
      parts: [{ label: 'Screen shows', value: 2 }, { label: 'lives is', value: 3 }],
      slip: 'Is there an = in that line? Only = and its relatives, like -- and +=, store something.',
      solution: 'It works out 3 − 1 and prints 2.\nNothing is stored, so lives is still 3. To really take a life away, write lives = lives - 1; first.',
    },
    {
      id: 'e10-later-3', kind: 'Lay out a row',
      prompt: 'A row has 16 columns, counted from 0. You want YOU WIN in the middle of the top row, with one more empty column on the right than on the left. The space counts as a letter. Which column does it start in? Which column does the last N land in?',
      parts: [{ label: 'Start column', value: 4 }, { label: 'Column of the last N', value: 10 }],
      slip: 'YOU WIN takes 7 columns. How many are left to share?',
      solution: '16 − 7 = 9 empty columns: 4 on the left and 5 on the right. It starts in column 4.\nSeven letters from column 4 end in column 10.\nIn code: lcd.setCursor(4, 0);',
    },
  ],
  from: ['tej-17-arduino'],
};
