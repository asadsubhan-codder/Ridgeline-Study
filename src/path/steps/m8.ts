import type { Step } from '../types';

export const m8: Step = {
  id: 'm8', subject: 'math', fills: ['m8'], minutes: 28,
  title: 'Get x down out of the exponent',
  idea: 'Two powers of 2 are only equal when their exponents are equal, so turn both sides into powers of the same number.',
  guess: {
    prompt: 'A video gets 4 times as many views every day. How long until it has 32 times as many views as today?',
    options: ['2.5 days', '3 days', '8 days'], answer: '2.5 days',
    reveal: 'After 2 days it is 16 times, after 3 days it is 64 times, so it is somewhere between. 4 is two 2s multiplied and 32 is five 2s multiplied. Each day gives two of them, so five take 2.5 days.',
  },
  scene: { type: 'powers', base: 2, from: -2, to: 6, half: false },
  touch: {
    ask: 'Find 4, 8 and 32 on this ladder of 2s. Count how many steps each one is from 1.',
    saw: '4 is 2 steps up, 8 is 3 and 32 is 5. No number appears twice, so if two powers of 2 are equal, they are on the same step. You can drop the 2s and solve with the exponents.',
  },
  clip: { id: 'E8E-tmwaR_E', title: 'Make the bases match', author: 'MyMathEducation', start: 106, end: 215, look: 'the brackets around x − 1 and 3x + 4 when the powers multiply.' },
  problems: [
    {
      first: {
        id: 'm8-match', kind: 'Match the bases',
        prompt: 'Solve $8^{x-1}=4^{x+2}$.',
        start: ['8 and 4 are both on the ladder of 2s: $8=2^3$ and $4=2^2$.', 'So $2^{3(x-1)}=2^{2(x+2)}$, and the exponents have to be equal.'],
        parts: [{ label: 'Left exponent is $3x-\\square$', value: 3 }, { label: 'Right exponent is $2x+\\square$', value: 4 }, { label: '$x$', value: 7 }],
        slip: 'The 3 multiplies the whole x − 1, so it makes 3x − 3. The 2 does the same on the other side.',
        solution: '$3(x-1)=2(x+2)$\n$3x-3=2x+4$\n$x=7$\nCheck: $8^6=262144$ and $4^9=262144$.',
      },
      again: {
        id: 'm8-match-b', kind: 'A fraction on one side',
        prompt: 'Solve $9^x=\\frac{1}{27}$. Put everything on the ladder of 3s.',
        parts: [{ label: '9 is 3 to the power', value: 2 }, { label: '$\\frac{1}{27}$ is 3 to the power', value: -3 }, { label: '$x$', value: -1.5 }],
        slip: 'One over a power is a step to the left of 1, so that exponent is negative.',
        solution: '$9^x=\\left(3^2\\right)^x=3^{2x}$\n$\\frac{1}{27}=\\frac{1}{3^3}=3^{-3}$\n$2x=-3$, so $x=-1.5$.',
      },
    },
    {
      first: {
        id: 'm8-lots', kind: 'Two powers added together',
        prompt: 'Solve $3^{x+2}+3^x=270$. You can’t compare exponents while two powers are being added, so first find how many lots of $3^x$ there are.',
        parts: [{ label: '$3^{x+2}$ is $3^x$ times', value: 9 }, { label: 'Lots of $3^x$ altogether', value: 10 }, { label: '$x$', value: 3 }],
        slip: '3 to the power x + 2 is 3² times 3 to the power x. That is 9 lots, and the other term is 1 more.',
        solution: '$3^{x+2}=3^2\\times3^x=9(3^x)$\n$9(3^x)+1(3^x)=10(3^x)$\n$10(3^x)=270$, so $3^x=27$\n$27=3^3$, so $x=3$.\nCheck: $3^5+3^3=243+27=270$.',
      },
      again: {
        id: 'm8-lots-b', kind: 'Count the lots',
        prompt: 'Solve $2^x+2^x+2^x+2^x=128$.',
        parts: [{ label: 'Lots of $2^x$', value: 4 }, { label: '$2^x$ equals', value: 32 }, { label: '$x$', value: 5 }],
        slip: 'Adding the same thing four times is 4 times it. It doesn’t change the exponent of each one.',
        solution: '$4(2^x)=128$\n$2^x=32$\n$32=2^5$, so $x=5$.\nThe four of them don’t make $2^{4x}$. That would be multiplying them.',
      },
    },
    {
      first: {
        id: 'm8-hidden', kind: 'A quadratic in disguise',
        prompt: 'Solve $4^x-6(2^x)-16=0$. Look for the same thing appearing twice, once squared.',
        parts: [{ label: 'Value of $2^x$ that works', value: 8 }, { label: 'Value of $2^x$ that can’t happen', value: -2 }, { label: '$x$', value: 3 }],
        slip: '4 to the power x is 2 to the power x, squared. Write u for 2 to the power x and you get u² − 6u − 16 = 0.',
        solution: '$4^x=\\left(2^2\\right)^x=\\left(2^x\\right)^2$\nWrite $u=2^x$: $u^2-6u-16=0$\n$(u-8)(u+2)=0$, so $u=8$ or $u=-2$.\n$2^x$ always sits above its floor, 0, so it can’t be $-2$.\n$2^x=8=2^3$, so $x=3$.\nCheck: $64-48-16=0$.',
      },
      again: {
        id: 'm8-hidden-b', kind: 'Swap in a letter',
        prompt: 'Solve $25^x-6(5^x)+5=0$. Write $u$ for $5^x$, solve for $u$, then go back to $x$.',
        parts: [{ label: 'Smaller $u$', value: 1 }, { label: 'Larger $u$', value: 5 }, { label: 'Smaller $x$', value: 0 }, { label: 'Larger $x$', value: 1 }],
        slip: 'u is not the answer yet. Ask which power of 5 gives each u, and remember what makes a power equal 1.',
        solution: '$25^x=\\left(5^x\\right)^2=u^2$\n$u^2-6u+5=0$\n$(u-1)(u-5)=0$\n$5^x=1$ gives $x=0$. $5^x=5$ gives $x=1$.\nBoth values of $u$ are above 0, so both count.',
      },
    },
  ],
  say: {
    prompt: 'In 2³ˣ = 2¹², a classmate asks: “Why can I throw both 2s away?” Pick the best answer.',
    options: ['Dividing both sides by 2 cancels the 2s', 'No power of 2 repeats, so equal powers have equal exponents', '2 is the smallest base there is, so it doesn’t count'],
    answer: 'No power of 2 repeats, so equal powers have equal exponents',
    model: '2, 4, 8, 16: the powers of 2 only ever grow, so no value comes up twice. If two powers of 2 are equal, they are on the same step of the ladder, and their exponents are the same. It only works once both sides have the same base.',
  },
  done: 'You can solve for an x in the exponent, even when the bases don’t match at first.',
  next: 'Next in Math: find how fast something grows or fades, from two readings.',
  later: [
    {
      id: 'm8-later-1', kind: 'What is your first line?',
      prompt: 'Solve $9^x\\times\\sqrt3=\\frac{1}{27}$. Pick your first line, then finish it.',
      parts: [{ label: 'First line', options: ['3^(2x) × 3^2 = 3^(−3)', '(9√3)^x = 27^(−1)', '3^(2x) × 3^(1/2) = 3^(−3)'], value: '3^(2x) × 3^(1/2) = 3^(−3)' }, { label: '$x$', value: -1.75 }],
      slip: 'A square root is the power ½. Multiplying powers of 3 adds their exponents.',
      solution: '$3^{2x}\\times3^{\\frac12}=3^{-3}$\n$2x+\\frac12=-3$\n$2x=-3.5$\n$x=-1.75$',
    },
    {
      id: 'm8-later-2', kind: 'How long does it take?',
      prompt: 'After $t$ hours a dish holds $5\\times2^{\\frac t3}$ thousand cells. When does it hold 160 thousand?',
      parts: [{ label: '$2^{t/3}$ equals', value: 32 }, { label: '$t$ (hours)', value: 15 }],
      slip: 'Divide by the 5 first. It isn’t part of the power.',
      solution: '$5\\times2^{\\frac t3}=160$\n$2^{\\frac t3}=32=2^5$\n$\\frac t3=5$, so $t=15$ hours.\nIt doubles every 3 hours, and it needs 5 doublings.',
    },
    {
      id: 'm8-later-3', kind: 'Find the first wrong line',
      prompt: 'A friend solves $27^{x+1}=9^{2x-1}$.\nLine 1: $\\left(3^3\\right)^{x+1}=\\left(3^2\\right)^{2x-1}$\nLine 2: $3^{3x+1}=3^{4x-1}$\nLine 3: $x=2$\nWhich line goes wrong first? What is the correct $x$?',
      parts: [{ label: 'First wrong line', value: 2 }, { label: 'Correct $x$', value: 5 }],
      slip: 'Check what the outside 3 and the outside 2 multiply in line 1.',
      solution: 'The outside power multiplies the whole bracket.\nLine 2 should be $3^{3x+3}=3^{4x-2}$.\n$3x+3=4x-2$, so $x=5$.\nCheck: $27^6=387420489$ and $9^9=387420489$.',
    },
  ],
  from: ['mcr-15-review-u4b'],
};
