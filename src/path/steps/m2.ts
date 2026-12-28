import type { Step } from '../types';

export const m2: Step = {
  id: 'm2', subject: 'math', fills: ['m2'], minutes: 29,
  title: 'Find exactly when it hits the ground',
  idea: 'If two things multiply to 0, one of them has to be 0, and no other number can promise you that.',
  guess: {
    prompt: 'Two secret numbers multiply to 12. Two other secret numbers multiply to 0. Which pair tells you something for certain about one of its numbers?',
    options: ['The pair that makes 12', 'Both pairs', 'The pair that makes 0'], answer: 'The pair that makes 0',
    reveal: 'To make 0, one of the two has to be 0. To make 12 they could be 3 and 4, or 24 and a half, or anything. That is why you make one side 0 before you factor.',
  },
  scene: { type: 'parabola', a: 1, h: 3, k: -4, drag: ['k'] },
  touch: {
    ask: 'Drag the curve straight up and down. Watch the two places where it crosses zero. Stop at k = −4, then go down to −7.',
    saw: 'The crossings always sit the same distance left and right of 3. At k = −4 that distance is 2, so they land on 1 and 5. At k = −7 the distance is √7. Guessing whole numbers will never find those, so you need a way that always works.',
  },
  problems: [
    {
      first: {
        id: 'm2-zero', kind: 'Make one side 0',
        prompt: 'Solve $2x^2+x=15$.',
        start: ['15 promises you nothing, so make one side 0: $2x^2+x-15=0$.', 'Two numbers multiply to $2\\times(-15)=-30$ and add to 1. They are 6 and $-5$.'],
        parts: [{ label: 'Smaller $x$', value: -3 }, { label: 'Larger $x$', value: 2.5 }],
        slip: 'Split the x into 6x − 5x and factor two terms at a time. Then set each bracket equal to 0.',
        solution: '$2x^2+6x-5x-15=0$\n$2x(x+3)-5(x+3)=0$\n$(2x-5)(x+3)=0$\n$2x-5=0$ gives $x=\\frac52$. $x+3=0$ gives $x=-3$.\nCheck one: $2(-3)^2+(-3)=18-3=15$.',
      },
      again: {
        id: 'm2-zero-b', kind: 'The answer that got lost',
        prompt: 'Someone solves $3x^2=12x$ by dividing both sides by $3x$. They get $x=4$ and stop. Which other answer did they lose, and why?',
        parts: [{ label: 'The lost answer', value: 0 }, { label: 'Why it got lost', options: ['3x² and 12x are not like terms', 'You can’t divide by 3x if x might be 0', 'The 12x changes sign when it moves'], value: 'You can’t divide by 3x if x might be 0' }],
        slip: 'Move everything to one side instead of dividing, then factor out 3x.',
        solution: '$3x^2-12x=0$\n$3x(x-4)=0$\n$3x=0$ gives $x=0$. $x-4=0$ gives $x=4$.\nDividing by $3x$ throws away the case where $x$ is 0.',
      },
    },
    {
      first: {
        id: 'm2-exact', kind: 'When it won’t factor',
        prompt: 'No two whole numbers work for $x^2-10x+18=0$. Write it as a square, the way you did for the highest point. Then solve it exactly as $x=p\\pm\\sqrt q$.',
        parts: [{ label: '$p$', value: 5 }, { label: '$q$', value: 7 }, { label: 'Larger $x$ (2 decimals)', value: 7.65 }],
        slip: 'The corner needs 25 and you only have 18, so the square has to equal 7. Undoing a square gives two answers, one on each side.',
        solution: '$x^2-10x+25=25-18$\n$(x-5)^2=7$\n$x-5=\\pm\\sqrt7$, so $x=5\\pm\\sqrt7$\nThe larger one is about 7.65.\nDo the same steps with $a$, $b$ and $c$ in place of numbers and you get one formula for every quadratic: $x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}$',
      },
      again: {
        id: 'm2-exact-b', kind: 'One formula for all of them',
        prompt: 'Do the square once with letters and you get $x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}$. Use it on $2x^2-5x-1=0$ and write the answer as $x=\\frac{p\\pm\\sqrt q}{r}$.',
        parts: [{ label: '$p$', value: 5 }, { label: '$q$', value: 33 }, { label: '$r$', value: 4 }],
        slip: 'b is −5, so −b is +5. And c is −1, so −4ac turns into adding 8.',
        solution: '$a=2$, $b=-5$, $c=-1$\n$b^2-4ac=25-4(2)(-1)=25+8=33$\n$-b=5$ and $2a=4$\n$x=\\frac{5\\pm\\sqrt{33}}{4}$',
      },
    },
    {
      first: {
        id: 'm2-land', kind: 'When does it land?',
        prompt: 'A ball leaves your hand. After $t$ seconds its height is $-5t^2+7t+1$ metres. When does it hit the floor? When is it 2 m high on the way down? Round to 2 decimals.',
        start: ['On the floor the height is 0. Change every sign: $5t^2-7t-1=0$.', 'It won’t factor, so use $x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}$ with $a=5$, $b=-7$, $c=-1$.'],
        parts: [
          { label: 'Hits the floor (s)', value: 1.53 }, { label: '2 m high, on the way down (s)', value: 1.24 },
        ],
        slip: '−b is +7, and −4ac turns into adding 20. For the second part the rule equals 2, so take 2 from both sides first. Then use the formula again.',
        solution: 'Floor: $-5t^2+7t+1=0$, so $5t^2-7t-1=0$.\n$t=\\frac{7\\pm\\sqrt{49+20}}{10}=\\frac{7\\pm\\sqrt{69}}{10}$, about 1.53 or $-0.13$.\n$-0.13$ is before the throw, so it lands at 1.53 s.\n2 m high: $-5t^2+7t+1=2$, so $5t^2-7t+1=0$.\n$t=\\frac{7\\pm\\sqrt{49-20}}{10}=\\frac{7\\pm\\sqrt{29}}{10}$, about 0.16 on the way up and 1.24 on the way down.',
      },
      again: {
        id: 'm2-land-b', kind: 'A phone screen',
        prompt: 'A phone screen is 8 cm taller than it is wide. Its area is 105 cm². How wide is it?',
        parts: [{ label: 'Width (cm)', value: 7 }, { label: 'The answer you throw away', value: -15 }],
        slip: 'Call the width w, so the height is w + 8. Multiply them, then make one side 0.',
        solution: '$w(w+8)=105$\n$w^2+8w-105=0$\n$(w+15)(w-7)=0$\n$w=-15$ or $w=7$. A width can’t be negative.\nThe screen is 7 cm by 15 cm.',
      },
    },
  ],
  say: {
    prompt: 'A classmate has (x − 4)(x + 1) = 6 and writes x − 4 = 6. Why doesn’t that work?',
    options: ['Many pairs multiply to 6, but a product is 0 only if one part is 0', 'It does work, as long as you check both answers at the end', 'The 6 has to be split into 3 and 3, one for each bracket'],
    answer: 'Many pairs multiply to 6, but a product is 0 only if one part is 0',
    model: 'Lots of pairs multiply to 6, so neither bracket has to be 6. Zero is different: if a product is 0, one of its parts must be 0. So multiply out and make one side 0. x² − 3x − 10 = 0 factors to (x − 5)(x + 2) = 0, and x is 5 or −2.',
  },
  done: 'You can find exactly where any quadratic hits zero, even one that won’t factor.',
  next: 'Next in Math: tidy up roots like √48, so your answer matches the answer key.',
  later: [
    {
      id: 'm2-later-1', kind: 'What is your first line?',
      prompt: 'Solve $(x-2)(x+5)=8$. Pick your first line, then finish it.',
      parts: [{ label: 'First line', options: ['x − 2 = 8 or x + 5 = 8', 'x² + 3x − 10 = 0', 'x² + 3x − 18 = 0'], value: 'x² + 3x − 18 = 0' }, { label: 'Smaller $x$', value: -6 }, { label: 'Larger $x$', value: 3 }],
      slip: 'It is already factored, but it equals 8. Multiply out, take away the 8, and factor again.',
      solution: '$x^2+3x-10=8$\n$x^2+3x-18=0$\n$(x+6)(x-3)=0$\n$x=-6$ or $x=3$',
    },
    {
      id: 'm2-later-2', kind: 'Straight from the square',
      prompt: 'Where does $y=2(x+1)^2-10$ cross the $x$-axis? Answer exactly, as $x=p\\pm\\sqrt q$. You don’t need to multiply anything out.',
      parts: [{ label: '$p$', value: -1 }, { label: '$q$', value: 5 }],
      slip: 'Set y to 0 and undo things in order: add 10, halve, then take the root with ±.',
      solution: '$2(x+1)^2=10$\n$(x+1)^2=5$\n$x+1=\\pm\\sqrt5$\n$x=-1\\pm\\sqrt5$',
    },
    {
      id: 'm2-later-3', kind: 'Break even, then do better',
      prompt: 'With tickets at $x$ dollars, a show makes a profit of $-x^2+14x-33$ hundred dollars. At which two prices does it make nothing? Which price makes the most?',
      parts: [{ label: 'Lower price', value: 3 }, { label: 'Higher price', value: 11 }, { label: 'Best price', value: 7 }],
      slip: 'Making nothing means the rule equals 0. The best price is halfway between those two.',
      solution: '$-x^2+14x-33=0$, so $x^2-14x+33=0$\n$(x-3)(x-11)=0$, so the prices are 3 and 11 dollars.\nThe curve is even on both sides, so the top is halfway: $(3+11)\\div2=7$ dollars.',
    },
  ],
  from: ['mcr-11-review-u3a'],
};
