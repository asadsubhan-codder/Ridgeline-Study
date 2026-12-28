import type { Step } from '../types';

export const e12: Step = {
  id: 'e12', subject: 'engineering', fills: ['referee'], minutes: 38,
  title: 'Build a small game for two',
  idea: 'A game needs an answer for every case, and the case you forgot is the one that breaks it.',
  guess: {
    prompt: 'Two players each turn a knob. The closest to 428 without going over wins. A stops at 300 and B stops at 429. Who wins?',
    options: ['A', 'B', 'Nobody'], answer: 'A',
    reveal: 'B is only 1 away, but B went over, and over is out. So the code can’t just look for the closest. It has to ask who is still in first.',
  },
  scene: { type: 'knobs', target: 428 },
  touch: {
    ask: 'Turn both knobs. Find a turn where the closer player loses. Then find one where nobody wins.',
    saw: 'Over 428 you are out, however close you are. If only one player is in, that player wins. If both are in, the bigger number wins. If both are out, or both show the same number, nobody wins. Your code needs all of those.',
  },
  problems: [
    {
      first: {
        id: 'e12-cases', kind: 'Try to break the rule',
        prompt: 'The closest to 428 without going over wins. Exactly 428 is allowed. Who wins each round?\nRound 1: A 428, B 427.\nRound 2: A 500, B 90.\nRound 3: A 600, B 700.',
        start: ['First ask who is still in: 428 or less.', 'Then compare only the players who are in.'],
        parts: [{ label: 'Round 1', options: ['A', 'B', 'nobody'], value: 'A' }, { label: 'Round 2', options: ['A', 'B', 'nobody'], value: 'B' }, { label: 'Round 3', options: ['A', 'B', 'nobody'], value: 'nobody' }],
        slip: 'Cross out everybody who is over 428 before you compare anything.',
        solution: 'Round 1: both are in, and 428 is the bigger number. A.\nRound 2: A is out. B is the only one left, so B wins with 90.\nRound 3: both are out. Nobody.',
      },
      again: {
        id: 'e12-near', kind: 'A different rule',
        prompt: 'Now the closest wins from either side, and going over is fine. The target is 500. A has 460 and B has 530. abs() takes the minus sign off a number, so abs(460 - 500) is how far off A is. How far off is each player? Who wins?',
        parts: [{ label: 'A is off by', value: 40 }, { label: 'B is off by', value: 30 }, { label: 'Winner', options: ['A', 'B', 'nobody'], value: 'B' }],
        slip: 'The smaller distance wins, not the bigger number.',
        solution: '460 − 500 = −40, and abs makes it 40.\n530 − 500 = 30.\n30 is closer, so B wins. Under the first rule, B would have been out.',
      },
    },
    {
      first: {
        id: 'e12-last', kind: 'The last line that fits',
        prompt: 'Someone writes four lines. They run in order, and a later line can change the answer again.\nif (a > b) winner = 1;\nif (b > a) winner = 2;\nif (a > 428) winner = 2;\nif (b > 428) winner = 1;\n1 is A, 2 is B and 0 is nobody. What does winner say for A 450, B 100? And for A 450, B 500? What should it say for the second one?',
        parts: [{ label: 'A 450, B 100', value: 2 }, { label: 'A 450, B 500', value: 1 }, { label: 'A 450, B 500 should be', value: 0 }],
        slip: 'Go down all four lines for each pair and write winner down each time it changes.',
        solution: 'A 450, B 100: the first line says 1, then the third says 2. It ends at 2, and that is right.\nA 450, B 500: the second line says 2, the third says 2, the fourth says 1. It ends at 1.\nBoth are over, so it should be 0. No line ever says “both are out”. That is the forgotten case.',
      },
      again: {
        id: 'e12-stale', kind: 'Yesterday’s winner',
        prompt: 'winner starts at 0. The loop sets it to 1 or 2 when somebody wins, and has no line for anything else. In round 1, A wins. In round 2, both players go over. What does winner say after round 2? What fixes it?',
        parts: [{ label: 'winner', value: 1 }, { label: 'Fix', options: ['set winner to 0 at the start of each look', 'test player B first', 'make winner inside setup()'], value: 'set winner to 0 at the start of each look' }],
        slip: 'A variable keeps its value until a line changes it. Which line ran in round 2?',
        solution: 'No line ran in round 2, so winner is still 1 from round 1.\nPut winner = 0; at the start of each look. Then only a real win can change it.',
      },
    },
  ],
  bench: {
    title: 'Put your game on a real screen', minutes: 15,
    intro: 'Copy your working lines into TinkerCAD, next to the screen you built. If tonight is full, leave this for the weekend.',
    jobs: [
      'Put two knobs on A0 and A1. Show both numbers on the screen.',
      'Light one LED when A wins and another when B wins.',
      'Add a button. Nobody wins until it is pressed.',
      'Pick a new target with random at the start of each round.',
    ],
    stuck: '// in setup():\npinMode(7, INPUT_PULLUP);      // the button\npinMode(8, OUTPUT);            // A’s LED\npinMode(9, OUTPUT);            // B’s LED\n\n// in loop():\nif (digitalRead(7) == LOW) {   // pressed\n  // your winner lines\n}\ndigitalWrite(8, winner == 1);\ndigitalWrite(9, winner == 2);',
    know: 'With INPUT_PULLUP the button sits between the pin and ground, so it reads LOW while it is pressed. Each LED needs its own resistor. Use other pins if your screen already uses these.',
  },
  say: {
    prompt: 'A classmate asks: “Why check who went over before you check who is bigger?” Pick the best answer.',
    options: ['The bigger number might belong to someone who is out', 'The Arduino reads A0 before it reads A1', 'Checking who is bigger takes longer'],
    answer: 'The bigger number might belong to someone who is out',
    model: 'Among players who are still in, the bigger number is closer. But 429 is bigger than 300 and it loses. So you first find out who is in, and only compare the ones who are.',
  },
  done: 'You built a whole game: a rule for every case, and a winner.',
  next: 'Next for the scorekeeper: build night. All the parts run together, with your code.',
  later: [
    {
      id: 'e12-later-1', kind: 'First to three',
      prompt: 'A match goes to the first player with 3 round wins. The rounds go A, B, A, nobody, B, B, A. Who wins the match, and after which round?',
      parts: [{ label: 'Winner', options: ['A', 'B'], value: 'B' }, { label: 'After round number', value: 6 }],
      slip: 'Write down the count after each round. A round with no winner still counts as a round.',
      solution: '1 to 0, 1 to 1, 2 to 1, still 2 to 1, 2 to 2, 2 to 3.\nB has 3 wins after round 6. The last round comes too late.',
    },
    {
      id: 'e12-later-2', kind: 'Where is the game now?',
      prompt: 'A game keeps a number called mode: 0 is the start screen, 1 is playing, 2 is over. A press moves it from 0 to 1, or from 2 to 0. While playing, a press does nothing. A win moves it from 1 to 2. The game starts at 0. Then: press, press, win, press, press. What is mode at the end?',
      parts: [{ label: 'mode after the win', value: 2 }, { label: 'mode at the end', value: 1 }],
      slip: 'Write mode down after every event. One of the presses does nothing.',
      solution: 'press: 0 to 1. press: still 1. win: 1 to 2. press: 2 to 0. press: 0 to 1.\nIt ends at 1, playing again.\nOne number that says where the game is keeps start, play and game over from getting mixed up.',
    },
    {
      id: 'e12-later-3', kind: 'One press, a hundred rounds',
      prompt: 'loop() runs 200 times a second. A button is held for half a second. The code starts a new round on every look that finds the button pressed. How many rounds is that? How many if it only acts on the change from not pressed to pressed?',
      parts: [{ label: 'Every look', value: 100 }, { label: 'Only the change', value: 1 }],
      slip: 'How many looks fit into half a second?',
      solution: 'Half of 200 looks is 100 looks, so 100 rounds.\nThe change happens once, so 1 round. It is the same memory you used for one wave, one point.',
    },
  ],
  from: ['tej-16-pseudocode', 'tej-17-arduino'],
};

export const e12Code = {
  task: 'Knob A is on pin A0 and knob B is on A1. The closest to 428 without going over wins. Set winner to 1 for A, 2 for B, or 0 for nobody.',
  given: `int winner = 0;  // 0 is nobody, 1 is A, 2 is B

void setup() {
}

void loop() {
  int a = analogRead(A0);
  int b = analogRead(A1);

  // Your lines go here.
  // 1. Start each look with no winner.
  // 2. Who is still in? 428 or less.
  // 3. Who wins, out of the players who are in?

}
`,
  blankHint: 'Say it for A first: A wins if A is in, and either B is out or A is bigger. && means and, || means or, ! means not. Put brackets around the “either, or” part. Run it, then do the same for B.',
  tests: [
    {
      name: 'Both are in', readings: [300, 200, 427], readingsB: [250, 410, 100], expect: { winner: [1, 2, 1] },
      say: 'Nobody is over here, so the bigger number is closer to 428 and wins. If B never wins, B still needs a line of its own.',
    },
    {
      name: 'The closer one is over', readings: [300, 450], readingsB: [429, 100], expect: { winner: [1, 2] },
      say: 'One player is over 428 and out, so the other one wins, even from far away. Test who is in before you compare.',
    },
    {
      name: 'Exactly 428', readings: [428, 400, 428], readingsB: [427, 428, 900], expect: { winner: [1, 2, 1] },
      say: '428 is not over. If yours threw that player out, look at the difference between < and <=.',
    },
    {
      name: 'Both are over', readings: [600, 429], readingsB: [700, 1023], expect: { winner: [0, 0] },
      say: 'Both players are out, so winner should be 0. Being bigger only counts for a player who is in.',
    },
    {
      name: 'A new round with no winner', readings: [300, 900, 200, 200], readingsB: [100, 900, 350, 200], expect: { winner: [1, 0, 2, 0] },
      say: 'In rounds 2 and 4 nobody wins: both are over, then both are the same. If the last winner is still there, start each look with winner = 0;',
    },
  ],
};
