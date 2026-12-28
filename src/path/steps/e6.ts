import type { Step } from '../types';

export const e6: Step = {
  id: 'e6', subject: 'engineering', fills: ['referee'], minutes: 28,
  title: 'Teach it the rule for winning',
  idea: 'Any rule you can say with and, or and not is already a circuit, and the 1s in its table tell you which one.',
  guess: {
    prompt: 'A beeper is wired through an OR gate. It should beep when player A or player B waves. Both of them wave at the same moment. Does it beep?',
    options: ['No, they cancel out', 'Only if one was first', 'Yes, it beeps'], answer: 'Yes, it beeps',
    reveal: 'In a circuit, OR means at least one, so both counts too. “Soup or salad” means only one of them. That kind of “or” has its own gate, called XOR.',
  },
  scene: { type: 'gate', gate: 'AND', a: 'Reached 11', b: 'Lead of 2' },
  touch: {
    ask: 'To win, you need 11 points and a lead of 2. Flip the two switches through all four settings and watch the lamp.',
    saw: 'Only one row out of four lights the lamp: both on. Inside, an AND gate is two transistors in a row, and current gets through only when both doors are open. An N in front of a gate’s name flips its output: NAND is NOT AND, and NOR is NOT OR.',
  },
  clip: { id: 'uZel7wLztM0', title: 'From a table to an expression', author: 'Mandy Elmore', start: 57, end: 118, look: 'that only the rows with a 1 get written down.' },
  problems: [
    {
      first: {
        id: 'e6-code', kind: 'You already wrote one',
        prompt: 'For the Memory you used the test covered && !before. Call covered A and before B. What does it give in each row of its table? Then write it in letters.',
        start: ['In letters, A′ means NOT A, AB means A AND B, and + means OR.', 'Rows 00 and 01 have no hand now, so both give 0.'],
        parts: [{ label: 'Outputs for AB = 00, 01, 10, 11 (four digits)', text: true, value: '0010' }, { label: 'In letters', options: ['A′B', 'AB′', '(AB)′'], value: 'AB′' }],
        slip: 'Row 10 means a hand now and none before. Row 11 means a hand now and one before.',
        solution: 'Row 10: a hand now, none before. That is a new wave, so 1.\nRow 11: a hand now and one before. It is being held, so 0.\nThe outputs are 0, 0, 1, 0.\nThe only 1 is at A = 1, B = 0. Write A as it is and put a dash on B: AB′.',
      },
      again: {
        id: 'e6-code-b', kind: 'Only one hand at a time',
        prompt: 'If both players wave at once, nobody can tell whose point it was. So the output should be 1 only when exactly one hand is there. Rows 00 and 11 give 0. Rows 01 and 10 give 1. Write row 01 in letters, then the whole rule.',
        parts: [{ label: 'Row 01', options: ['A′B', 'AB′', 'A′B′'], value: 'A′B' }, { label: 'Whole rule', options: ['(AB)′', 'AB + A′B′', 'A′B + AB′'], value: 'A′B + AB′' }, { label: 'Which gate is it?', options: ['OR', 'XOR', 'NAND'], value: 'XOR' }],
        slip: 'Write one piece for each row that gives 1, then join the pieces with +.',
        solution: 'Row 01 has A = 0 and B = 1: A′B.\nRow 10 has A = 1 and B = 0: AB′.\nEither one should give 1, so join them with OR: A′B + AB′.\nExactly one of the two is XOR. (AB)′ would also say 1 when nobody waves.',
      },
    },
    {
      first: {
        id: 'e6-wires', kind: 'Follow the wires',
        prompt: 'Start at the output and work backwards. The last gate is an AND. Its first input comes from an OR gate fed by A and B. Its second input is C, through a NOT gate. A and B are the two hands. C is 1 while the game is paused. Write the rule. How many of the 8 rows give 1?',
        parts: [{ label: 'Rule', options: ['A + BC′', '(A + B)C′', '(A + B + C)′'], value: '(A + B)C′' }, { label: 'Rows that give 1', value: 3 }, { label: 'Output at A = 1, B = 0, C = 1', value: 0 }],
        slip: 'The OR happens before the AND, so it needs brackets around it. Then only rows with C = 0 can give 1.',
        solution: 'The OR gate gives A + B. The NOT gate gives C′.\nThe AND joins them: (A + B)C′. The brackets say the OR comes first.\nC has to be 0, and at least one of A and B has to be 1: 010, 100 and 110. That is 3 rows.\nAt 101 the game is paused, so the output is 0.',
      },
      again: {
        id: 'e6-wires-b', kind: 'Gates that add',
        prompt: 'Think back to adding in binary. Two single bits, A and B, are added. One gate makes the digit you write down. Another gate makes the carry. Which is which?',
        parts: [{ label: '1 + 1 in binary (two digits)', text: true, value: '10' }, { label: 'Digit you write', options: ['AND', 'OR', 'XOR'], value: 'XOR' }, { label: 'Carry', options: ['AND', 'OR', 'XOR'], value: 'AND' }],
        slip: 'Fill both tables: 0 + 0, 0 + 1, 1 + 0, 1 + 1. When is the written digit 1? When is the carry 1?',
        solution: '0 + 0 = 00, 0 + 1 = 01, 1 + 0 = 01, 1 + 1 = 10.\nThe written digit goes 0, 1, 1, 0. It is 1 when exactly one input is 1, so it is XOR.\nThe carry goes 0, 0, 0, 1. It is 1 only when both are 1, so it is AND.\nThose two gates together are called a half adder.',
      },
    },
    {
      first: {
        id: 'e6-win', kind: 'One pair of brackets',
        prompt: 'P is 1 when player A has 11 or more. Q is 1 when player B has 11 or more. L is 1 when somebody leads by 2 or more. The game is over when (P + Q)L is 1. Someone forgets the brackets and builds P + QL. How many of the 8 rows give 1 for each? Which score shows the mistake?',
        parts: [{ label: 'Rows with 1: (P + Q)L', value: 3 }, { label: 'Rows with 1: P + QL', value: 5 }, { label: 'Score that shows it', options: ['11 to 9', '9 to 11', '11 to 10'], value: '11 to 10' }],
        slip: 'In P + QL, AND goes first, like multiplying before adding. So P on its own is enough to give 1.',
        solution: '(P + Q)L needs L = 1 and at least one of P and Q: 011, 101, 111. That is 3.\nP + QL gives 1 whenever P is 1 (100, 101, 110, 111), and also at 011. That is 5.\nAt 11 to 10, P = 1, Q = 0 and L = 0.\nThe right rule gives 0 and play goes on. The wrong one gives 1 and ends the game a point early.',
      },
      again: {
        id: 'e6-win-b', kind: 'Moving the NOT',
        prompt: '(AB)′ means “not both”. A′B′ means “not A, and not B”. Fill in the outputs of each for AB = 00, 01, 10, 11. Then find the one that always matches (AB)′.',
        parts: [{ label: 'Outputs of (AB)′ (four digits)', text: true, value: '1110' }, { label: 'Outputs of A′B′ (four digits)', text: true, value: '1000' }, { label: 'Always matches (AB)′', options: ['A′B′', 'A′ + B′', 'A + B'], value: 'A′ + B′' }],
        slip: 'For (AB)′, do the AND first and flip the answer. For A′B′, flip each letter first and then do the AND.',
        solution: 'AB gives 0, 0, 0, 1. Flip it: 1, 1, 1, 0.\nA′B′ is 1 only when both are 0: 1, 0, 0, 0. Not the same.\n“Not both” is the same as “at least one is off”, and that is A′ + B′: 1, 1, 1, 0.\nWhen a NOT moves inside the brackets, AND turns into OR.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “When I write a rule from a table, why can I skip all the rows that give 0?” Pick the best answer.',
    options: ['Those rows never happen in the real circuit', 'If no 1-row fits, the rule already gives 0', 'The 0 rows give the same rule, so they would only repeat it'],
    answer: 'If no 1-row fits, the rule already gives 0',
    model: 'Each row with a 1 turns into one AND that is true for that row and no other. The + between them is OR, so the output is 1 when any of them is true. In every other row all of those pieces are 0, so the output is 0 without writing anything more.',
  },
  done: 'The Referee knows how a game is won: 11 points and a lead of 2.',
  next: 'Next for the scorekeeper: hold the whole score in four switches.',
  later: [
    {
      id: 'e6-later-1', kind: 'Two rows, one rule',
      prompt: 'A three-input table gives 1 in rows 011 and 111, and 0 everywhere else. Write the rule straight from those rows. Then find a shorter rule that does the same job.',
      parts: [{ label: 'Straight from the rows', options: ['ABC + A′B′C′', 'AB′C′ + ABC', 'A′BC + ABC'], value: 'A′BC + ABC' }, { label: 'Shorter rule', options: ['BC', 'AB', 'A + BC'], value: 'BC' }],
      slip: 'In both rows B and C are 1. What does A do?',
      solution: 'Row 011 is A′BC. Row 111 is ABC. Together: A′BC + ABC.\nB and C have to be 1. A can be either one and the output is still 1.\nSo A doesn’t matter, and the rule is BC.',
    },
    {
      id: 'e6-later-2', kind: 'Ready lamp',
      prompt: 'A lamp should be on only when there is no hand over either Eye. A and B are the two hands. Give the outputs for AB = 00, 01, 10, 11. Which gate is it?',
      parts: [{ label: 'Outputs (four digits)', text: true, value: '1000' }, { label: 'Gate', options: ['NAND', 'NOR', 'XOR'], value: 'NOR' }],
      slip: 'Say it as “not (A or B)”. Do the OR, then flip it.',
      solution: 'Only 00 has no hands, so the outputs are 1, 0, 0, 0.\nA OR B gives 0, 1, 1, 1. Flip it and you get 1, 0, 0, 0.\nThat is NOR. NAND would still be on with one hand there.',
    },
    {
      id: 'e6-later-3', kind: 'Three bits in one column',
      prompt: 'You are adding two binary numbers. In one column both digits are 1, and a 1 has been carried in. Which digit do you write, and what do you carry out? And which gate tells you if exactly one of two bits is 1?',
      parts: [{ label: 'Digit you write', value: 1 }, { label: 'Carry out', value: 1 }, { label: 'Gate', options: ['AND', 'XOR', 'NOR'], value: 'XOR' }],
      slip: '1 + 1 + 1 is 3. Write 3 in binary.',
      solution: '1 + 1 + 1 = 3, which is 11 in binary.\nWrite 1 and carry 1.\nXOR is 1 when exactly one of its two inputs is 1. It makes the written digit, and AND helps make the carry.',
    },
  ],
  from: ['tej-09-logic-gates-adders', 'tej-10-boolean-algebra'],
};
