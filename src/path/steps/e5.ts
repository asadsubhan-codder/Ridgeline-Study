import type { Step } from '../types';

export const e5: Step = {
  id: 'e5', subject: 'engineering', fills: ['memory'], minutes: 26,
  title: 'Hold the whole score in four switches',
  idea: 'A switch has two positions, so each new switch doubles how high you can count, and four of them reach 15.',
  guess: {
    prompt: 'A chip keeps the score in 3 tiny switches, each one on or off. The score is 7. Someone scores one more point. What does the chip show now?',
    options: ['It shows 8', 'It stays at 7', 'It shows 0'], answer: 'It shows 0',
    reveal: 'Three switches have only 8 different settings, 0 to 7. At 7 all three are on. One more point turns them all off, like a clock going past midnight.',
  },
  scene: { type: 'binary', bits: 4, start: 7 },
  touch: {
    ask: 'Here are four switches showing 7. Press +1 once and count how many of them move. Then keep going to 15.',
    saw: '0111 turned into 1000. Each full column emptied and passed a 1 to its left, so one point moved four switches. The columns are worth 8, 4, 2 and 1, so four switches reach 15. Each switch is called a bit.',
  },
  problems: [
    {
      first: {
        id: 'e5-write', kind: 'Write it with switches',
        prompt: 'Write 26 in binary, using five switches. What is the biggest number five switches can hold?',
        start: ['Each column is worth double the one on its right: 16, 8, 4, 2, 1.', 'Start with the biggest that fits: $26-16=10$. The 16 column gets a 1.'],
        parts: [{ label: '26 in binary', text: true, value: '11010' }, { label: 'Biggest number', value: 31 }],
        slip: 'Keep taking the biggest column that still fits in what is left. Any column you skip gets a 0, so the others stay in place.',
        solution: '10 is left. 8 fits, and 2 is left. 4 doesn’t fit. 2 fits, and 0 is left. 1 doesn’t fit.\nColumns 16, 8, 4, 2, 1 hold 1, 1, 0, 1, 0, so 26 is 11010.\nWith all five on: $16+8+4+2+1=31$.',
      },
      again: {
        id: 'e5-write-b', kind: 'Read it back',
        prompt: 'A chip shows 1011. What number is that? Now put a 0 on the end to make 10110. What number is that, and what did the 0 do?',
        parts: [{ label: '1011 is', value: 11 }, { label: '10110 is', value: 22 }, { label: 'The 0 on the end', options: ['adds 10', 'doubles it', 'changes nothing'], value: 'doubles it' }],
        slip: 'Write 8, 4, 2, 1 above the digits and add the columns that hold a 1.',
        solution: '1011 is $8+2+1=11$.\n10110 is $16+4+2=22$.\nThe 0 pushed every digit one column to the left, and each column is worth double.',
      },
    },
    {
      first: {
        id: 'e5-borrow', kind: 'Find the other score',
        prompt: '20 points have been played, which is 10100. Player A has 1001. Subtract in binary to find player B’s score. How many switches does B’s score need?\nWhen a column has to borrow, go left to the first 1. It becomes 0, each 0 you passed becomes 1, and your column gets 10.',
        parts: [
          { label: 'The 1s column has to borrow. The 1 it takes is in the column worth', value: 4 }, { label: 'B’s score in binary', text: true, value: '1011' },
          { label: 'In decimal', value: 11 }, { label: 'Switches needed', value: 4 },
        ],
        slip: 'You can’t borrow from a 0, so the 2s column is no help. One 4 becomes a 2 and two 1s, so the column in between ends up holding 1.',
        solution: '1s: 0 take away 1 won’t go. The 2s column is 0, so go to the 4s. That 4 turns into one 2 and two 1s.\n1s: $2-1=1$. 2s: $1-0=1$. 4s: $0-0=0$.\n8s: 0 take away 1 won’t go, so the 16 gives two 8s: $2-1=1$.\nB has 01011, which is $8+2+1=11$. Check: $20-9=11$.\nThe leading 0 can go, so four switches hold it.',
      },
      again: {
        id: 'e5-borrow-b', kind: 'Take a point back',
        prompt: 'The score is 1000 and the last point didn’t count. Take 1 away in binary. What does it show, and how many switches moved?',
        parts: [{ label: 'All four switches show', text: true, value: '0111' }, { label: 'Switches that moved', value: 4 }],
        slip: 'The only 1 is worth 8. Break it into 4 + 2 + 1 + 1, then take one 1 away.',
        solution: '8 breaks into $4+2+1+1$.\nTake away one of the 1s and $4+2+1$ is left: 0111.\nAll four switches moved. It is the +1 from 7 to 8, run backwards.',
      },
    },
    {
      first: {
        id: 'e5-serve', kind: 'Whose serve is it?',
        prompt: 'Player A has 0111 and player B has 0110. Add them in binary to get the points played so far. In ping pong each player serves two points, then the other serves two. So one column of the total tells you whose serve it is. Which one?',
        start: ['In binary, $1+1=10$: write 0 and carry 1.', 'With a 1 carried in, $1+1+1=11$: write 1 and carry 1.'],
        parts: [{ label: 'Total in binary', text: true, value: '1101' }, { label: 'Total in decimal', value: 13 }, { label: 'The serve is in', options: ['the 1s column', 'the 2s column', 'the 4s column'], value: 'the 2s column' }],
        slip: 'Add from the right, and don’t lose a carry. For the serve, count 0, 1, 2, 3, 4, 5 and see which column changes every two points.',
        solution: '1s: $1+0=1$\n2s: $1+1=2$, write 0 and carry 1\n4s: $1+1+1=3$, write 1 and carry 1\n8s: the carried 1\nThat is 1101, or $8+4+1=13$. Check: $7+6=13$.\nThe 2s column goes 0, 0, 1, 1, 0, 0, 1, 1 as points are played. It changes every two points, like the serve.',
      },
      again: {
        id: 'e5-serve-b', kind: 'One point, many switches',
        prompt: 'A counter shows 101111. One more point is added. What does it show now? How many switches had to move?',
        parts: [{ label: 'It shows', text: true, value: '110000' }, { label: 'Switches that moved', value: 5 }, { label: 'In decimal', value: 48 }],
        slip: 'Every 1 on the right end is full. It turns to 0 and passes a 1 along, until a 0 can take it.',
        solution: 'The four 1s on the right turn to 0, one after the other.\nThe 0 beside them takes the carry and becomes 1. The first 1 never moves.\n101111 becomes 110000, and 5 switches moved.\n$32+16=48$, one more than 47.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “Why not keep each score in 3 switches? It would save a part.” Pick the best answer.',
    options: ['Three switches would count more slowly than four', 'Three switches stop at 7, and a game goes to 11', 'Three switches can’t hold odd numbers like 11'],
    answer: 'Three switches stop at 7, and a game goes to 11',
    model: 'Each switch doubles the number of settings. Three give 2 × 2 × 2 = 8 settings, 0 to 7. Four give 16 settings, 0 to 15. A game goes to 11, and a bit past it when the score is close, so each player’s score needs four bits.',
  },
  done: 'The Memory holds a whole game. You can read a score straight off four switches.',
  next: 'Next for the scorekeeper: turn a number into a digit people can read.',
  later: [
    {
      id: 'e5-later-1', kind: 'Eight switches',
      prompt: 'Write 200 in binary with eight switches. What is the biggest number eight switches can hold?',
      parts: [{ label: '200 in binary', text: true, value: '11001000' }, { label: 'Biggest number', value: 255 }],
      slip: 'The columns are 128, 64, 32, 16, 8, 4, 2, 1. Take the biggest that fits each time.',
      solution: '$200-128=72$, $72-64=8$, $8-8=0$\nThe 128, 64 and 8 columns get a 1: 11001000.\nAll eight on is one less than 256, so 255.',
    },
    {
      id: 'e5-later-2', kind: 'Which one is bigger?',
      prompt: 'One counter shows 100110 and another shows 11111. Which is bigger, and by how much?',
      parts: [{ label: 'Bigger', options: ['11111', '100110', 'They are equal'], value: '100110' }, { label: 'By how much', value: 7 }],
      slip: 'More 1s doesn’t mean bigger. Look at what the columns are worth.',
      solution: '100110 is $32+4+2=38$.\n11111 is $16+8+4+2+1=31$.\n38 is bigger by 7. One column on the left is worth more than all the columns to its right together.',
    },
    {
      id: 'e5-later-3', kind: 'A very long game',
      prompt: 'Nobody can get two points ahead, and the score is 15 to 15. Player A scores. Each score is kept in four switches. What does A’s score show? How many switches would hold a score of 21?',
      parts: [{ label: 'A’s score shows', value: 0 }, { label: 'Switches for 21', value: 5 }],
      slip: '15 is 1111. Add 1 and follow the carry. Is there a fifth switch to catch it?',
      solution: '$1111+1=10000$, and that needs five switches.\nWith only four, the 1 on the left is lost and the score shows 0000.\nFive switches go up to 31, so five would hold 21.',
    },
  ],
  from: ['tej-07-number-systems', 'tej-08-binary-arithmetic'],
};
