import type { Step } from '../types';

export const e9: Step = {
  id: 'e9', subject: 'engineering', fills: ['eye', 'switch', 'brain', 'memory', 'referee', 'face'], minutes: 46,
  title: 'Run a whole match on your own code',
  idea: 'A whole match is the same four jobs, over and over: look, count, decide, remember.',
  guess: {
    prompt: 'It is 11 to 10, and the machine says that A has won. Nobody missed a point. Which part is wrong?',
    options: ['The Eye, it missed a hand', 'The Referee, it forgot a rule', 'The Memory, it lost count'], answer: 'The Referee, it forgot a rule',
    reveal: 'Both scores are right, so the Eye and the Memory did their jobs. The Referee checked for 11 and forgot the lead of 2. When a machine is wrong, find the last part that was right. The trouble starts right after it.',
  },
  scene: { type: 'build' },
  touch: {
    ask: 'Cover an Eye and let go. Then hold one covered for a while. Play on until somebody wins.',
    saw: 'One cover is one point, however long it lasts. 11 to 10 isn’t a win, and after a win nothing counts. For now it runs on a spare program. Next you write the real one.',
  },
  problems: [
    {
      first: {
        id: 'e9-shared', kind: 'One memory for two players',
        prompt: 'To save a line, someone lets both players share one memory of the last look. At the end of every look, the loop stores what A’s Eye saw. Then it stores what B’s Eye saw, in the same place. The memory starts as “no hand”.\nA holds a hand still for 5 looks while B does nothing. Later, B holds still for 5 looks while A does nothing. How many points does each hold give?',
        parts: [{ label: 'A’s hold gives', value: 5 }, { label: 'B’s hold gives', value: 1 }, { label: 'What fixes it', options: ['store A’s look last', 'a memory for each player', 'look less often'], value: 'a memory for each player' }],
        slip: 'Two things go into one place, so only the last one is still there. What does the memory say when the next look starts?',
        solution: 'While A holds, B’s “no hand” goes in last and wipes out A’s “hand”. Every look thinks the hand is new. That is 5 points.\nWhile B holds, B’s “hand” goes in last, so the memory is right. That is 1 point.\nStoring A last would only move the trouble to B.\nEach player needs their own memory, the same way each has their own score.',
      },
      again: {
        id: 'e9-shared-b', kind: 'One each, or one for both?',
        prompt: 'Your lines work for one player, and now there are two. Both Eyes are in the same light. Which of these can be different for A and B at the same moment, so that each player needs their own?',
        parts: [
          { label: 'The score', options: ['one each', 'one for both'], value: 'one each' }, { label: 'The line at 500', options: ['one each', 'one for both'], value: 'one for both' },
          { label: 'What the Eye saw last time', options: ['one each', 'one for both'], value: 'one each' }, { label: 'Whether the match is over', options: ['one each', 'one for both'], value: 'one for both' },
        ],
        slip: 'Ask it about each one: could A’s and B’s be different right now?',
        solution: 'The scores can be different. So can the last looks, because A can be holding while B isn’t. Each player needs their own.\nIn the same light, 500 works for both Eyes.\nThe match is over for both players or for neither.\nAnything that can be different needs its own name in the code.',
      },
    },
    {
      first: {
        id: 'e9-rule', kind: 'A win the wrong way around',
        prompt: 'Scores are written A to B. Someone’s loop tests these rules in order, and the last one that fits is the answer.\nRule 1: A wins if A has 11 or more, and A − B is 2 or more.\nRule 2: B wins if B has 11 or more, and A − B is 2 or more.\nWhat does it say at 9 to 11? And at 13 to 11?',
        parts: [
          { label: 'A − B at 9 to 11', value: -2 }, { label: 'At 9 to 11 it says', options: ['B wins', 'play on', 'A wins'], value: 'play on' },
          { label: 'At 13 to 11 it says', options: ['A wins', 'play on', 'B wins'], value: 'B wins' },
        ],
        slip: 'A − B is A’s lead. When B is ahead it is negative, and a negative number is never 2 or more.',
        solution: '$9-11=-2$, which isn’t 2 or more. No rule fits, so B has won and the machine says play on.\nAt 13 to 11, rule 1 fits. Rule 2 fits as well: B has 11, and $13-11=2$. The last one is the answer, so it says B.\nB’s lead is B − A, so rule 2 has to turn the subtraction around.',
      },
      again: {
        id: 'e9-rule-b', kind: 'Whose lead is it?',
        prompt: 'Your lead is your points minus the other player’s. The score is 14 to 15, written A to B. What is each player’s lead? A doesn’t score again. How many points does B need to win?',
        parts: [{ label: 'A’s lead', value: -1 }, { label: 'B’s lead', value: 1 }, { label: 'B wins with this many points', value: 16 }],
        slip: 'Both are past 11, so only the lead matters now. It has to be 2.',
        solution: 'A’s lead: $14-15=-1$\nB’s lead: $15-14=1$\nB needs 2 more than 14, so B wins with 16.\nTurn the subtraction around and the sign turns around too.',
      },
    },
    {
      first: {
        id: 'e9-follow', kind: 'Follow one wave',
        prompt: 'The score is A 11, B 12. Player B’s hand arrives over the Eye. Follow that wave through the machine, one part at a time.',
        start: ['The Eye: under a hand the sensor is 40 kΩ, with 10 kΩ below it. The join gets 10 of the 50, so 1 V.', 'The Brain: 1 V reads as 205. That is below 500, and there was no hand last time. B gets a point.'],
        parts: [
          { label: 'The Memory now holds B’s score as (four switches)', text: true, value: '1101' },
          { label: 'The Referee says', options: ['A wins', 'play on', 'B wins'], value: 'B wins' },
          { label: 'Segments lit on the Face to show B’s score', value: 7 },
        ],
        slip: 'Add 1 to 1100 first. Then ask the Referee’s two questions: 11 or more, and a lead of 2? For the Face, count each digit of the score on its own.',
        solution: 'The Memory: $12+1=13$, and $13=8+4+1$, so 1101.\nThe Referee: 13 is past 11 and the lead is $13-11=2$, so B wins.\nThe Face: a 1 lights 2 segments and a 3 lights 5. That makes 7.\nThen a pin goes HIGH, and the Switch turns on the winner’s lamp.',
      },
      again: {
        id: 'e9-follow-b', kind: 'Find the part that failed',
        prompt: 'Player A’s hand arrives. A meter at the join reads 1 V. The Arduino prints 205. The Memory goes from 1010 to 1011. The Face still says 10. Go through the parts in order. What should the Face say, and which part failed?',
        parts: [{ label: 'The Face should say', value: 11 }, { label: 'The part that failed', options: ['the Brain', 'the Face', 'the Memory'], value: 'the Face' }],
        slip: 'Check each part against the one before it. Stop at the first one that doesn’t fit.',
        solution: 'The Eye: 1 V under a hand is right.\nThe Brain: 205 is right for 1 V.\nThe Memory: 1010 is 10 and 1011 is 11, so the point was counted.\nThe Face was sent 11 and still says 10. That is the first thing that doesn’t fit.',
      },
    },
  ],
  bench: {
    title: 'Make it a whole game', minutes: 20,
    intro: 'Copy your working lines into TinkerCAD, next to your screen. Use two buttons or two light sensors for the players. If you can borrow a real Arduino, build it for real afterwards.',
    jobs: [
      'Start: the screen says PRESS TO START, and nothing counts until somebody does.',
      'Score: both scores are on the screen, with no leftover digits.',
      'Winner: the screen says who won, and the counting stops.',
      'Sound: a short beep for a point and a longer one for a win.',
      'Restart: one press puts both scores and winner back to 0.',
    ],
    stuck: 'int mode = 0;            // 0 start, 1 playing, 2 over\n\n// in loop():\nbool pressed = digitalRead(7) == LOW;\nif (pressed && !wasPressed) {\n  if (mode == 0) mode = 1;\n  // from 2, set everything back to 0\n}\nwasPressed = pressed;\n\ntone(6, 880, 100);       // pin, pitch, milliseconds',
    know: 'Make wasPressed at the very top, as a bool. The button uses INPUT_PULLUP, so pressed is LOW. If something fails, print the numbers to the Serial Monitor and find the first one that is wrong.',
  },
  say: {
    prompt: 'A classmate asks: “Why are the scores made at the very top, and not inside loop()?” Pick the best answer.',
    options: ['Names made inside loop() can’t hold numbers', 'Inside loop() they would start at 0 on every look', 'The lines at the top run faster than loop() does'],
    answer: 'Inside loop() they would start at 0 on every look',
    model: 'loop() starts again thousands of times a second. A score made inside it would be new each time, and 0 each time. At the top it is made once, and it keeps its value from one look to the next. The memory of the last look has to be up there for the same reason.',
  },
  done: 'The scorekeeper runs, all the way from the Eye to the Face.',
  next: 'Next for the scorekeeper: a practice paper that asks about every part of it.',
  later: [
    {
      id: 'e9-later-1', kind: 'From 10 to 10',
      prompt: 'It is 10 to 10. The next waves come from A, B, B, A, A, A, B, in that order. After which wave does the machine stop counting? What is the final score?',
      parts: [{ label: 'It stops after wave number', value: 6 }, { label: 'A’s final score', value: 14 }, { label: 'B’s final score', value: 12 }],
      slip: 'Write down the score after each wave and check the lead every time. One of these waves comes too late.',
      solution: 'The score goes 11 to 10, 11 to 11, 11 to 12, 12 to 12, 13 to 12, 14 to 12.\nWave 6 is the first time that somebody past 11 leads by 2. A wins 14 to 12.\nWave 7 comes after the match is over, so it doesn’t count.',
    },
    {
      id: 'e9-later-2', kind: 'The new match won’t start',
      prompt: 'You add a button for a new match. It sets both scores back to 0, but it leaves winner alone. A won the last match. Now B waves. What is B’s score, and why?',
      parts: [{ label: 'B’s score', value: 0 }, { label: 'Why', options: ['the button is still being pressed', 'winner still says that A has won', 'B’s last look was never stored'], value: 'winner still says that A has won' }],
      slip: 'When does your loop give points? Only while nobody has won.',
      solution: 'Your loop gives points only while winner is 0. It is still 1 from the last match, so B’s wave is ignored.\nThe score stays 0.\nA new match needs both scores and winner back at 0.',
    },
    {
      id: 'e9-later-3', kind: 'One Eye in the shade',
      prompt: 'B’s Eye sits in the shade. It reads 430 with no hand and 90 with a hand. The code says that anything below 500 is a hand. You switch the machine on, and B waves 4 times. What is B’s score? Which line, halfway between the two readings, would work for B?',
      parts: [{ label: 'B’s score', value: 1 }, { label: 'Halfway', value: 260 }],
      slip: '430 is below 500 too, so the code thinks a hand is always there. How many times does that hand arrive?',
      solution: '430 and 90 are both below 500. The code sees a hand on the very first look and never sees it leave.\nThat is one arrival, so 1 point. The waves change nothing.\nHalfway: $(430+90)\\div2=260$\nNow 430 is above the line and 90 is below it.',
    },
  ],
  from: ['tej-16-pseudocode', 'tej-17-arduino'],
};

/** Plays a row of looks. Each letter says whose Eye has a hand over it. X is both, and a dash is nobody. */
function play(looks: string) {
  const scoreA: number[] = [], scoreB: number[] = [], winner: number[] = [];
  let a = 0, b = 0, won = 0;
  const covers = (hand: string | undefined, player: string) => hand === player || hand === 'X';
  [...looks].forEach((hand, i) => {
    const arrives = (player: string) => covers(hand, player) && !covers(looks[i - 1], player);
    if (!won) { if (arrives('A')) a++; if (arrives('B')) b++; }
    if (!won && Math.max(a, b) >= 11 && Math.abs(a - b) >= 2) won = a > b ? 1 : 2;
    scoreA.push(a); scoreB.push(b); winner.push(won);
  });
  const reads = (player: string) => [...looks].map((hand) => covers(hand, player) ? 205 : 818);
  return { readings: reads('A'), readingsB: reads('B'), expect: { scoreA, scoreB, winner } };
}

const holds = play('-AAA-BBB-');

export const e9Code = {
  task: 'Two players, two Eyes: A is on pin A0 and B is on pin A1. Give one point for each hand that arrives. When somebody has won, set winner to 1 for A or 2 for B, and stop counting. First to 11, win by 2.',
  given: `int scoreA = 0;
int scoreB = 0;
int winner = 0;  // 0 is nobody, 1 is A, 2 is B

// Each player needs a memory of the last look,
// like bool before = false; from last time.
// Make them here.


void setup() {
}

void loop() {
  bool coveredA = analogRead(A0) < 500;
  bool coveredB = analogRead(A1) < 500;

  // Your lines go here.
  // 1. While nobody has won, add a point for each new hand.
  // 2. See if somebody has won.
  // 3. Remember this look for next time.

}
`,
  blankHint: 'Do player A first: your Memory code with new names. Run it. Then do the same for B, with a memory of its own. Then the winner: one test for each player, 11 or more and a lead of 2. A lead is your score minus the other one. == asks if two things are equal, and = stores a value. >= means “this number or more”.',
  tests: [
    {
      name: 'Two long holds', readings: holds.readings, readingsB: holds.readingsB, expect: { scoreA: holds.expect.scoreA, scoreB: holds.expect.scoreB },
      say: 'A holds for 3 looks, then B holds for 3. Each hold is worth 1 point. If a score kept climbing, that player’s last look isn’t being remembered. If it stayed at 0, the point was never added.',
    },
    {
      name: 'A wins 11 to 8', ...play(`A-A-A-${'BA'.repeat(8)}-`),
      say: 'A led by 3 early on, but nobody wins before 11. At 11 to 8, winner should turn to 1 on the same look as the point. If yours came one look late, test for a winner after you add the points.',
    },
    {
      name: 'Past 10 to 10', ...play(`${'AB'.repeat(11)}A-A-`),
      say: 'At 11 to 10 and at 12 to 11 the lead is only 1, so winner should still be 0. At 13 to 11 it should be 1. If yours says 2 there, B’s rule fits as well. Check whose lead it looks at.',
    },
    {
      name: 'B wins 11 to 8', ...play(`B-B-B-${'AB'.repeat(8)}-`),
      say: 'B has 11 and A has 8, so winner should be 2. B’s lead is scoreB minus scoreA. If you copied A’s line, check that the subtraction was turned around.',
    },
    {
      name: 'Waves after the win', ...play(`${'A-'.repeat(11)}A-B-`),
      say: 'The match was over at 11 to 0. Then both players waved, and something still changed. Give points only while winner is 0.',
    },
    {
      name: 'Both at once, then B wins', ...play(`${'X-'.repeat(10)}B-B-X-`),
      say: 'Both hands arrive on the same look, so both get a point. If B’s score fell behind, B’s test only runs when A’s says no. At 10 to 12 winner should be 2, and after that both scores stay put.',
    },
  ],
};
