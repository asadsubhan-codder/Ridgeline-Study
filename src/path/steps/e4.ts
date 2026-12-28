import type { Step } from '../types';

export const e4: Step = {
  id: 'e4', subject: 'engineering', fills: ['memory'], minutes: 29,
  title: 'Make one wave count as one point',
  idea: 'The loop looks thousands of times a second, so count the moment a hand arrives and ignore every look where nothing changed.',
  guess: {
    prompt: 'Your code says: if there is a hand, add 1 to the score. You hold your hand over the Eye for half a second. About what does the score say?',
    options: ['About 1', 'About 5', 'Hundreds or more'], answer: 'Hundreds or more',
    reveal: 'loop() runs thousands of times a second, and every run sees your hand and adds 1. You want a point for the moment the hand arrives, not for every look.',
  },
  scene: { type: 'wave', readings: [818, 205, 210, 198, 815, 820, 202, 818], threshold: 500 },
  touch: {
    ask: 'Step through time, one look at a time. Two people waved. Watch the two counters.',
    saw: 'Counting every look with a hand gives 4. Counting only the change from no hand to hand gives 2, one for each wave. To notice a change, the Arduino has to remember what it saw last time. In code, && means “and”, and ! means “not”.',
  },
  problems: [
    {
      first: {
        id: 'e4-trace', kind: 'Follow the memory',
        prompt: 'Below 500 means a hand. A point is scored only when there is a hand now and there wasn’t one on the look before. The readings are 790, 240, 230, 780, 250. The score starts at 0.',
        start: ['Look 1: 790, no hand. Score 0. It remembers “no hand”.', 'Look 2: 240, a hand, and last time there was none. Score 1. It remembers “hand”.', 'Look 3: 230, a hand, but there was one last time. Score still 1.'],
        parts: [{ label: 'Score after look 4', value: 1 }, { label: 'Score after look 5', value: 2 }, { label: 'Score if every look with a hand counted', value: 3 }],
        slip: 'For each look ask two things: is there a hand now, and was there one last time? You need a yes, then a no.',
        solution: 'Look 4: 780, no hand. No point, but it now remembers “no hand”.\nLook 5: 250, a hand, and last time there was none. Score 2.\nThree looks saw a hand (240, 230, 250), so counting every look would give 3.',
      },
      again: {
        id: 'e4-trace-b', kind: 'Read the strip',
        prompt: 'Here are ten looks. 1 is a hand and 0 is no hand: 0 1 1 0 0 1 0 1 1 1. How many waves were there? How many looks saw a hand?',
        parts: [{ label: 'Waves', value: 3 }, { label: 'Looks with a hand', value: 6 }],
        slip: 'A wave starts wherever a 1 comes right after a 0.',
        solution: 'A 0 is followed by a 1 in three places, at looks 2, 6 and 8. That is 3 waves.\nThere are six 1s, so counting every look would give 6.',
      },
    },
    {
      first: {
        id: 'e4-break', kind: 'Break the memory',
        prompt: 'On every look the loop does three jobs, in this order.\nJob 1: see if there is a hand.\nJob 2: add a point if a hand has just arrived.\nJob 3: remember this look for next time.\nA hand stays for 5 looks, goes away for 3, then comes back for 4. The score starts at 0, and the memory starts as “no hand”. Find the final score each way.',
        parts: [{ label: 'All three jobs', value: 2 }, { label: 'Job 3 left out', value: 9 }, { label: 'Job 3 done before job 2', value: 0 }],
        slip: 'Ask what the memory says when job 2 starts. Without job 3 it never changes. With job 3 too early, it already says what this look saw.',
        solution: 'All three jobs: one point each time a hand arrives, so 2.\nJob 3 left out: the memory says “no hand” for ever, so every look with a hand seems like a new one. $5+4=9$\nJob 3 before job 2: the memory already matches this look, so nothing ever seems to change. 0.\nThe order matters: test first, then remember.',
      },
      again: {
        id: 'e4-break-b', kind: 'Stored in the wrong place',
        prompt: 'Someone does the remembering only on looks that score a point. A hand arrives and leaves three times. What is the final score, and why?',
        parts: [{ label: 'Final score', value: 1 }, { label: 'Why', options: ['the Eye keeps seeing a hand after the first wave', 'the memory never goes back to “no hand”', 'each new wave sets the score back to 1'], value: 'the memory never goes back to “no hand”' }],
        slip: 'After the first point the memory says “hand”. What could ever change it back?',
        solution: 'Wave 1 scores, and the memory becomes “hand”.\nWhen the hand leaves, no point is scored, so nothing is remembered. The memory still says “hand”.\nFrom then on no hand ever seems new. The score sticks at 1.\nThe Arduino has to remember every look, with a point or without one.',
      },
    },
    {
      first: {
        id: 'e4-reset', kind: 'Reset beats everything',
        prompt: 'You add a reset button. It reads LOW while it is pressed and HIGH when nobody touches it. On every look, the loop does this:\nTest 1: if the button is pressed, the score goes to 0.\nTest 2: if it isn’t pressed and a hand has just arrived, add a point.\nLast, every time: remember whether a hand was there.\nThe score is 5 and no hand is there.\nLook 1: a hand arrives, and the button reads LOW.\nLook 2: the same hand, HIGH.\nLook 3: no hand, HIGH.\nLook 4: a hand, HIGH.',
        parts: [
          { label: 'Score after look 1', value: 0 }, { label: 'Score after look 2', value: 0 }, { label: 'Score after look 4', value: 1 },
          { label: 'Score after look 1, if a new hand is tested first and the button only when there is none', value: 6 },
        ],
        slip: 'While the button is pressed, test 2 is skipped. The last job still runs every time, so the hand is remembered even during a reset.',
        solution: 'Look 1: the button is pressed, so the score is 0. No point for the hand, but it is remembered.\nLook 2: the hand was there last time, so there is no point. Still 0.\nLook 3: the hand leaves. Look 4: a new hand arrives, so the score is 1.\nWith the hand tested first, look 1 would give 6 and the reset would never get its turn. The test that matters most goes first.',
      },
      again: {
        id: 'e4-reset-b', kind: 'Count the presses',
        prompt: 'A button reads HIGH when nobody touches it and LOW while it is pressed. Seven looks give H, L, L, H, H, L, H. How many times was it pressed? Which change means “just pressed”? And if someone thinks HIGH means pressed, how many looks would they call pressed?',
        parts: [{ label: 'Presses', value: 2 }, { label: 'Just pressed is', options: ['LOW to HIGH', 'any LOW', 'HIGH to LOW'], value: 'HIGH to LOW' }, { label: 'Looks they would call pressed', value: 4 }],
        slip: 'Pressed is LOW here. Look for the places where an H is followed by an L.',
        solution: 'H turns into L twice, at looks 2 and 6. That is 2 presses.\n“Any LOW” would count look 3 again, though the button was only being held.\nThe four H looks are the ones where nobody touched it.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “Why does it have to remember every look, even the ones with no point?” Pick the best answer.',
    options: ['So the next look knows what this look saw', 'So the score isn’t lost when the power goes off', 'So the Eye goes back to “no hand” by itself'],
    answer: 'So the next look knows what this look saw',
    model: 'The test needs two facts: what the Eye sees now, and what it saw last time. If it remembers too early, last time is the same as now, and no change is ever seen. If it remembers only after a point, it never finds out that the hand left.',
  },
  done: 'The Memory works. One wave is one point, however long you hold your hand there.',
  next: 'Next for the scorekeeper: a screen that shows the score.',
  later: [
    {
      id: 'e4-later-1', kind: 'A different moment',
      prompt: 'Someone writes: if (!covered && before) score = score + 1; and stores before correctly at the end. The readings are 818, 205, 205, 818, 205, and below 500 means a hand. When does a point come, and what is the final score?',
      parts: [{ label: 'A point comes when', options: ['the hand arrives', 'the hand leaves', 'nobody is there'], value: 'the hand leaves' }, { label: 'Final score', value: 1 }],
      slip: 'Read it out loud: not covered now, and covered before.',
      solution: '“Not covered now, covered before” is the moment the hand leaves.\nThat happens once, at the fourth reading. The last hand hasn’t left yet.\nThe final score is 1.',
    },
    {
      id: 'e4-later-2', kind: 'One slow hand, two points',
      prompt: 'One slow hand gives 510, 490, 505, 380, 470, 610, 800. With a single line at 500, how many points does it score? Then try two lines: a hand has arrived when a reading is below 400, and it has left only when a reading is above 600.',
      parts: [{ label: 'Points with one line', value: 2 }, { label: 'Points with two lines', value: 1 }],
      slip: 'With one line, 490 is a hand, 505 is not, and 380 is a hand again. Count the arrivals.',
      solution: 'One line: 490 arrives, 505 leaves, 380 arrives again. That is 2 points for one hand.\nTwo lines: it arrives at 380. 470 is not above 600, so it hasn’t left. It leaves at 610. That is 1 point.\nThe space between the two lines ignores the wobble.',
    },
    {
      id: 'e4-later-3', kind: 'Stuck at zero',
      prompt: 'A reset button on pin 7 reads LOW when it is pressed. The loop starts with: if (digitalRead(7) == HIGH) score = 0; Only when that isn’t true does it look for a new hand. (== asks whether two things are equal.) Nobody touches the button, and three hands wave. What does the score say? What fixes it?',
      parts: [{ label: 'Score', value: 0 }, { label: 'Fix', options: ['test the button for LOW', 'look for a hand first', 'remember the hand more often'], value: 'test the button for LOW' }],
      slip: 'What does the button read when nobody touches it?',
      solution: 'Nobody is pressing, so the pin reads HIGH. The test is true on every look and the score is wiped every time.\nIt stays at 0.\nPressed is LOW, so test for LOW.',
    },
  ],
  from: ['tej-16-pseudocode', 'tej-17-arduino'],
};

export const e4Code = {
  task: 'Add one point each time a hand arrives. Holding it there must not score again.',
  given: `int score = 0;
bool before = false;

void setup() {
}

void loop() {
  int reading = analogRead(A0);
  bool covered = reading < 500;

  // Your lines go here.
  // 1. Add a point if a hand has arrived.
  // 2. Remember this look for next time.

}
`,
  blankHint: 'A point needs two things to be true at once. Say them out loud first, then write them. && means and. ! means not. A name can use its own old value: lives = lives - 1; takes one life away.',
  tests: [
    {
      name: 'One quick wave', readings: [818, 205, 818, 820], expect: [0, 1, 1, 1],
      say: 'One wave should take score from 0 to 1 and leave it there. Yours didn’t. The point comes on the look where there is a hand now and there wasn’t one before.',
    },
    {
      name: 'A long hold', readings: [818, 205, 210, 198, 202, 818], expect: [0, 1, 1, 1, 1, 1],
      say: 'The hand stayed for 4 looks and your score didn’t stay at 1. At the end of every loop, store covered in before, so the next look knows the hand was already there.',
    },
    {
      name: 'Two waves', readings: [205, 818, 205, 205, 818], expect: [1, 1, 2, 2, 2],
      say: 'The second wave should bring score to 2. If yours stuck at 1, before never went back to false. Store covered in before on its own line, outside the if.',
    },
    {
      name: 'Short, long, short', readings: [818, 205, 818, 210, 205, 203, 818, 199, 818], expect: [0, 1, 1, 2, 2, 2, 2, 3, 3],
      say: 'Three waves should end at 3, and score should only move on the look where a hand arrives. Yours moved at another time.',
    },
  ],
};
