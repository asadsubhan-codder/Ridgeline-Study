import type { Step } from '../types';

export const e7: Step = {
  id: 'e7', subject: 'engineering', fills: ['referee'], minutes: 28,
  title: 'Shrink the rule until it fits in a few gates',
  idea: 'If a rule gives 1 whether C is 0 or 1, then C never mattered, and a map puts those twins side by side.',
  guess: {
    prompt: 'The lead is kept in three bits: A is worth 4, B is worth 2, C is worth 1. “A lead of 2 or more” gives 1 in six of the eight rows. How many gates does that rule really need?',
    options: ['One', 'Six, one for each row', 'Seven, to join them all'], answer: 'One',
    reveal: 'If A or B is on, the lead is already 2 or more. C only adds 1, so it can’t change the answer. The whole rule is A OR B, and that is one gate.',
  },
  scene: { type: 'map', names: ['A', 'B', 'C'], ones: [2, 3, 4, 5, 6, 7] },
  touch: {
    ask: 'This map has the same eight rows, moved so that neighbours differ in one letter only. The 1s are the leads of 2 or more. Tap four of them that sit together and see which letters drop out.',
    saw: 'In one group of four, B and C take every value and A is always 1. So B and C drop out and the group is A. The other group is B. Together they are A + B.',
  },
  clip: { id: 'Mf4pTlwV_Cc', title: 'Why a letter drops out', author: 'The CE Lounge', start: 58, end: 150, look: 'the letter that changes inside a group. That is the one that disappears.' },
  problems: [
    {
      first: {
        id: 'e7-pair', kind: 'Find the twins',
        prompt: 'A rule gives 1 in rows 010, 011 and 111 of ABC. Draw a map with rows AB in the order 00, 01, 11, 10 and columns C = 0 and C = 1. Put in the three 1s and pair them up.',
        start: ['Straight from the rows, the rule is A′BC′ + A′BC + ABC. That is 9 letters.', 'First pair: 010 and 011. Only C changes, so C drops out and the pair is A′B.', 'A 1 can be used in more than one pair.'],
        parts: [
          { label: 'Letter that drops out of 011 and 111', options: ['A', 'B', 'C'], value: 'A' }, { label: 'That pair in letters', options: ['AC', 'AB', 'BC'], value: 'BC' },
          { label: 'Letters in the short rule', value: 4 },
        ],
        slip: 'Write the two rows under each other, 011 and 111. Keep the letters that stay the same.',
        solution: '011 and 111 have the same B and the same C. Only A changes, so A drops out: BC.\nThe short rule is A′B + BC.\nThat is 4 letters in place of 9. The 1 at 011 was used twice, and that is allowed.',
      },
      again: {
        id: 'e7-pair-b', kind: 'Say it in words',
        prompt: 'A rule says: “A is on, B is off and C is on, or A is on, B is on and C is on.” Say it in fewer words. Which letter doesn’t matter, and what is the short rule?',
        parts: [{ label: 'Doesn’t matter', options: ['A', 'B', 'C'], value: 'B' }, { label: 'Short rule', options: ['AB', 'AC', 'BC'], value: 'AC' }],
        slip: 'Both halves say A is on and C is on. What do they say about B?',
        solution: 'B is off in one half and on in the other, so B can be anything.\nWhat is left is “A is on and C is on”.\nAB′C + ABC = AC',
      },
    },
    {
      first: {
        id: 'e7-order', kind: 'The rows in the wrong order',
        prompt: 'Someone draws a map with the rows in counting order: 00, 01, 10, 11. Then they pair up two 1s in rows 01 and 10, because those rows touch. What went wrong? And in a correct map, how do you write the 1s at 000 and 100?',
        parts: [
          { label: 'Letters that change from 01 to 10', value: 2 }, { label: 'The row that belongs after 01', text: true, value: '11' },
          { label: 'The 1s at 000 and 100', options: ['they can’t be paired', 'A′C′', 'B′C′'], value: 'B′C′' },
        ],
        slip: 'Neighbours may differ in one letter only. And the top row, 00, and the bottom row, 10, differ in one letter too.',
        solution: 'From 01 to 10 both A and B change, so nothing can drop out.\nThe order is 00, 01, 11, 10. One letter changes each time.\n000 and 100 are in the top and bottom rows. Only A changes, so they pair up around the edge.\nB = 0 and C = 0 stay the same: B′C′.',
      },
      again: {
        id: 'e7-order-b', kind: 'A whole column',
        prompt: 'The 1s are at 000, 010, 110 and 100. On the map they fill one column. How many letters drop out, and what is left?',
        parts: [{ label: 'Letters that drop out', value: 2 }, { label: 'Rule', options: ['C', 'C′', 'A′B′'], value: 'C′' }],
        slip: 'Go down the list. A changes, B changes. What stays the same in all four?',
        solution: 'A is 0, 0, 1, 1 and B is 0, 1, 1, 0. Both change, so both drop out.\nC is 0 in all four, so the rule is C′.\nTwo cells lose one letter. Four cells lose two.',
      },
    },
    {
      first: {
        id: 'e7-lead', kind: 'A safe lead',
        prompt: 'You want a lamp for a lead of 3 or more. The lead is ABC, with A worth 4, B worth 2 and C worth 1. Write the outputs for leads 0 to 7, fill in the map, and find the shortest rule.',
        parts: [
          { label: 'Outputs for 0 to 7 (eight digits)', text: true, value: '00011111' }, { label: 'Cells in the biggest group', value: 4 },
          { label: 'Shortest rule', options: ['A + B + C', 'AB + BC', 'A + BC'], value: 'A + BC' },
        ],
        slip: 'Groups hold 1, 2, 4 or 8 cells, and cells can be shared. After the four A cells, only 011 is left. Give it a partner.',
        solution: 'Leads 3, 4, 5, 6 and 7 give 1: 00011111.\n100, 101, 110 and 111 make a group of four. Only A stays the same, so it is A.\n011 is left over. Pair it with 111, which can be used again. A drops out: BC.\nThe rule is A + BC. In words: a 4, or a 2 and a 1 together.',
      },
      again: {
        id: 'e7-lead-b', kind: 'From the rule back to the map',
        prompt: 'Start from the rule A′C′ + AB. Write its outputs for ABC = 000 up to 111. Someone notices that 010 and 110 could be paired too, and adds BC′. What does that change?',
        parts: [{ label: 'Outputs (eight digits)', text: true, value: '10100011' }, { label: 'Adding BC′', options: ['adds a new 1 at 010', 'changes nothing in the outputs', 'takes away the 1 at 111'], value: 'changes nothing in the outputs' }],
        slip: 'A′C′ covers two rows and AB covers two rows. Check if 010 and 110 are already in there.',
        solution: 'A′C′ is 1 at 000 and 010. AB is 1 at 110 and 111.\nThe outputs are 1, 0, 1, 0, 0, 0, 1, 1.\n010 and 110 are already covered, so BC′ adds nothing but an extra gate.\nStop as soon as every 1 is in a group.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “Why do the rows go 00, 01, 11, 10? That isn’t how you count.” Pick the best answer.',
    options: ['11 comes up more often than 10 in a real circuit', 'It puts all the 1s together in the middle of the map', 'It makes every pair of neighbours differ in one letter'],
    answer: 'It makes every pair of neighbours differ in one letter',
    model: 'Two cells can be grouped when they are the same except for one letter, because that letter drops out. From 01 to 10 both letters change. With 11 between them only one letter changes at each step, and also from the last row back to the first.',
  },
  done: 'The Referee’s rule now fits in a few gates, and you can show that nothing was lost.',
  next: 'That’s the last of the circuits. Rest before the exam.',
  later: [
    {
      id: 'e7-later-1', kind: 'Did they reach 11?',
      prompt: 'A score is four bits, ABCD, worth 8, 4, 2 and 1. A chip decides “11 or more” with the rule AB + ACD. Test it. What does it give for 10, 11 and 13? How many of the scores 0 to 15 give 1?',
      parts: [{ label: 'Score 10', value: 0 }, { label: 'Score 11', value: 1 }, { label: 'Score 13', value: 1 }, { label: 'Scores that give 1', value: 5 }],
      slip: 'Write each score in binary first. 10 is 1010, 11 is 1011 and 13 is 1101.',
      solution: '10 is 1010: AB = 0, and D is 0, so ACD = 0. Output 0.\n11 is 1011: A, C and D are all 1. Output 1.\n13 is 1101: A and B are both 1. Output 1.\n11, 12, 13, 14 and 15 give 1. That is 5, so the rule works.',
    },
    {
      id: 'e7-later-2', kind: 'How many gates?',
      prompt: 'For ABC = 000 up to 111 the outputs are 0, 1, 0, 1, 0, 1, 0, 1. Find the shortest rule. How many gates does it need?',
      parts: [{ label: 'Rule', options: ['C', 'C′', 'AC + BC'], value: 'C' }, { label: 'Gates needed (a plain wire is 0)', value: 0 }],
      slip: 'Compare the outputs with the last digit of each row.',
      solution: 'The output is 1 when the last digit, C, is 1. A and B change nothing.\nThe rule is C.\nThat needs no gate at all. A wire from C does the job.',
    },
    {
      id: 'e7-later-3', kind: 'Nothing to pair',
      prompt: 'The 1s are at 001, 010, 100 and 111. Draw the map. How many pairs can you make? How many pieces does the shortest “sum of ANDs” rule have?',
      parts: [{ label: 'Pairs', value: 0 }, { label: 'Pieces in the rule', value: 4 }],
      slip: 'Two cells touch only if one letter changes. Compare each 1 with the other three.',
      solution: 'Any two of these rows differ in two letters, so no two of them touch.\nNothing drops out: A′B′C + A′BC′ + AB′C′ + ABC, 4 pieces.\nA map shows you when there is something to save, and also when there isn’t.\nThis one is the digit you write when you add three bits.',
    },
  ],
  from: ['tej-11-kmaps-basics'],
};
