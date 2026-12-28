import type { Step } from '../types';

export const m7: Step = {
  id: 'm7', subject: 'math', fills: ['m7'], minutes: 29,
  title: 'Find the rule for a cup of tea going cold',
  idea: 'An exponential curve is a floor plus a gap, and the gap gets multiplied by the same number every step.',
  guess: {
    prompt: 'Your tea is 90 degrees and the room is 20 degrees. After 10 minutes the tea is 55 degrees. What is it after 20 minutes?',
    options: ['20 degrees', '27.5 degrees', '37.5 degrees'], answer: '37.5 degrees',
    reveal: 'The tea cools toward the room, not toward zero. The gap went from 70 to 35, so it halved. It halves again to 17.5, and 20 + 17.5 is 37.5.',
  },
  scene: { type: 'growth', a: 3, b: 2, c: 1 },
  touch: {
    ask: 'Drag the floor line up and down. Then change b. Keep watching the gap between the curve and the floor each time x goes up by 1.',
    saw: 'The floor carries the whole curve with it, and the gaps stay the same. With b = 2 they go 3, 6, 12: times 2 every step. Going left they halve and halve, so the curve gets as close to the floor as you like and never touches it.',
  },
  clip: { id: '83gM3ufe1Nw', title: 'Flip it, then drop the floor', author: 'Khan Academy', start: 0, end: 122, look: 'where the floor line ends up.' },
  problems: [
    {
      first: {
        id: 'm7-tidy', kind: 'Tidy it, then read it',
        prompt: 'Rewrite $y=2(3)^{-x+2}-8$ as $y=a\\left(\\frac13\\right)^x+c$. Then read the curve off the rule.',
        start: ['Adding in the exponent means multiplying: $3^{-x+2}=3^2\\times3^{-x}$.', '$3^2=9$, and $3^{-x}=\\left(3^{-1}\\right)^x$, which is $\\left(\\frac13\\right)^x$.'],
        parts: [
          { label: '$a$', value: 18 }, { label: 'The floor is $y=$', value: -8 }, { label: 'Crosses the $y$-axis at $y=$', value: 10 },
          { label: 'As $x$ grows, the curve', options: ['climbs away from the floor', 'falls toward the floor', 'crosses the floor'], value: 'falls toward the floor' },
        ],
        slip: 'The 2 in front multiplies the 9. At x = 0 the power is 1, so y is a plus the floor.',
        solution: '$y=2\\times9\\times\\left(\\frac13\\right)^x-8=18\\left(\\frac13\\right)^x-8$\nThe floor is $y=-8$. Its proper name is the asymptote.\nAt $x=0$: $18-8=10$\nEach step multiplies the gap by $\\frac13$, so it shrinks and the curve falls toward $-8$.',
      },
      again: {
        id: 'm7-tidy-b', kind: 'Test it with two points',
        prompt: 'Take $y=4(2)^{x+1}+1$. Find $y$ at $x=0$ and at $x=1$. Then use the gaps above the floor to write it as $y=a(2)^x+1$.',
        parts: [{ label: '$y$ at $x=0$', value: 9 }, { label: '$y$ at $x=1$', value: 17 }, { label: '$a$', value: 8 }],
        slip: 'Do the power before the 4 multiplies it. The gap at x = 0 is the y-value take away the floor.',
        solution: '$x=0$: $4\\times2^1+1=9$\n$x=1$: $4\\times2^2+1=17$\nThe floor is 1, so the gaps are 8 and 16. They double, which fits $b=2$.\nThe gap at $x=0$ is $a$, so $y=8(2)^x+1$.',
      },
    },
    {
      first: {
        id: 'm7-jumps', kind: 'When nobody tells you the floor',
        prompt: 'A curve $y=ab^x+c$ goes through 5, 9, 21 and 57 at $x=0,1,2,3$. You don’t know the floor. Look at the jumps from one value to the next. The floor cancels when you subtract, so the jumps get multiplied by $b$ too.',
        start: ['The first jump goes from $a+c$ to $ab+c$, so it is $ab-a$.'],
        parts: [{ label: 'First jump', value: 4 }, { label: '$b$', value: 3 }, { label: '$a$', value: 2 }, { label: '$c$', value: 3 }],
        slip: 'b is one jump divided by the jump before it. The first jump is ab − a, and that gives you a.',
        solution: 'The jumps are 4, 12 and 36.\nEach is 3 times the one before, so $b=3$.\nThe first jump is $3a-a=2a$. That is 4, so $a=2$.\nAt $x=0$: $a+c=5$, so $c=3$.\nCheck at $x=2$: $2(3)^2+3=21$.',
      },
      again: {
        id: 'm7-jumps-b', kind: 'Soup in a cold kitchen',
        prompt: 'Soup starts at 84 degrees in a 20 degree kitchen. After 30 minutes it is 28 degrees. The gap is multiplied by the same number every 10 minutes. Find that number. Then find the temperature after 40 minutes.',
        parts: [{ label: 'Gap at the start', value: 64 }, { label: 'Every 10 minutes, times', value: 0.5 }, { label: 'After 40 minutes (degrees)', value: 24 }],
        slip: 'Take away the 20 first. Then ask what you multiply 64 by, three times, to get 8.',
        solution: 'The gap goes from $84-20=64$ to $28-20=8$ in three steps.\n$64\\times b^3=8$, so $b^3=\\frac18$ and $b=\\frac12$.\nOne more step halves the gap to 4.\n$20+4=24$ degrees',
      },
    },
    {
      first: {
        id: 'm7-ceiling', kind: 'The floor is on top',
        prompt: 'Rewrite $y=-8(2)^{-2x-1}+3$ as $y=ab^x+c$. Then sketch it and answer these.',
        parts: [
          { label: '$a$', value: -4 }, { label: '$b$', value: 0.25 }, { label: 'Crosses the $y$-axis at $y=$', value: -1 },
          { label: 'As $x$ grows, the curve', options: ['falls', 'rises'], value: 'rises' }, { label: 'Range', options: ['y > 3', 'y < −1', 'y < 3'], value: 'y < 3' },
        ],
        slip: '2 to the power −1 is ½, and 2 to the power −2 is ¼. A negative a means the gap hangs below the line y = 3.',
        solution: '$2^{-2x-1}=2^{-1}\\times\\left(2^{-2}\\right)^x=\\frac12\\left(\\frac14\\right)^x$\n$y=-8\\times\\frac12\\left(\\frac14\\right)^x+3=-4\\left(\\frac14\\right)^x+3$\nAt $x=0$: $-4+3=-1$\nThe gap hangs below 3 and shrinks each step, so the curve rises toward 3.\nIt never gets there, so the range is $y<3$.',
      },
      again: {
        id: 'm7-ceiling-b', kind: 'Plot it to see it',
        prompt: 'For $y=-6\\left(\\frac12\\right)^x+10$, find $y$ at $x=0$, 1 and 2, and plot the points. Which number does $y$ get closer and closer to?',
        parts: [{ label: '$y$ at $x=0$', value: 4 }, { label: '$y$ at $x=1$', value: 7 }, { label: '$y$ at $x=2$', value: 8.5 }, { label: 'It gets closer to', value: 10 }],
        slip: 'Do the power first, then multiply by −6, then add 10.',
        solution: '$x=0$: $-6+10=4$\n$x=1$: $-3+10=7$\n$x=2$: $-1.5+10=8.5$\nThe gap under 10 goes 6, 3, 1.5. It keeps halving, so $y$ rises toward 10 and never reaches it.',
      },
    },
  ],
  say: {
    prompt: 'A classmate has the values 5, 9 and 21 and asks: “Why can’t I find b by doing 9 ÷ 5?” Pick the best answer.',
    options: ['The floor is inside both numbers, and only the gaps have a steady ratio', 'You can, but only when the curve goes up and not when it goes down', 'You have to divide the x-values and subtract the y-values instead'],
    answer: 'The floor is inside both numbers, and only the gaps have a steady ratio',
    model: '5 and 9 both have the floor, 3, inside them. Take it off and the gaps are 2 and 6, and 6 ÷ 2 = 3. If you don’t know the floor, use the jumps. Subtracting two values cancels the floor, so the jumps are multiplied by b as well.',
  },
  done: 'You can turn a few readings into a rule, and see the floor without a graph.',
  next: 'Next in Math: solve for an x that is stuck up in the exponent.',
  later: [
    {
      id: 'm7-later-1', kind: 'What is your first line?',
      prompt: 'Write $y=5(2)^{3x-2}+1$ in the form $y=ab^x+c$. Pick your first line, then finish it.',
      parts: [{ label: 'First line', options: ['y = 10^(3x − 2) + 1', 'y = 5 × 2^(−2) × (2^3)^x + 1', 'y = 5 × 2^2 × (2^3)^x + 1'], value: 'y = 5 × 2^(−2) × (2^3)^x + 1' }, { label: '$a$', value: 1.25 }, { label: '$b$', value: 8 }],
      slip: 'The power belongs to the 2 only, so 5 and 2 can’t join. Taking away 2 in the exponent divides by 2².',
      solution: '$y=5\\times2^{-2}\\times\\left(2^3\\right)^x+1$\n$2^{-2}=\\frac14$ and $2^3=8$\n$y=1.25(8)^x+1$',
    },
    {
      id: 'm7-later-2', kind: 'Build it from three facts',
      prompt: 'A curve $y=ab^x+c$ has the asymptote $y=-6$. It crosses the $y$-axis at $-2$ and goes through $(-2,58)$. Find $a$, $b$ and $c$.',
      parts: [{ label: '$c$', value: -6 }, { label: '$a$', value: 4 }, { label: '$b$', value: 0.25 }],
      slip: 'Take the floor off both y-values first. The gaps are 4 and 64. At x = −2 the exponent is negative.',
      solution: 'The floor gives $c=-6$.\nGap at $x=0$: $-2-(-6)=4$, so $a=4$.\nGap at $x=-2$: $58+6=64$, so $4b^{-2}=64$ and $b^{-2}=16$.\n$b^2=\\frac{1}{16}$, so $b=\\frac14$.\n$y=4\\left(\\frac14\\right)^x-6$',
    },
    {
      id: 'm7-later-3', kind: 'Running out',
      prompt: 'A battery shows $20-5(2)^x$ percent, where $x$ is in hours from now. What does it show now? When is it empty? Going back in time, which number was it always below?',
      parts: [{ label: 'Now (percent)', value: 15 }, { label: 'Empty at $x=$', value: 2 }, { label: 'Always below', value: 20 }],
      slip: 'Now means x = 0, and 2⁰ is 1. Empty means the rule equals 0.',
      solution: 'Now: $20-5(1)=15$\nEmpty: $5(2)^x=20$, so $2^x=4$ and $x=2$.\nGoing back, $5(2)^x$ gets close to 0 but is never 0. The battery was always below 20.',
    },
  ],
  from: ['mcr-14-review-u4a'],
};
