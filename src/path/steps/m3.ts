import type { Step } from '../types';

export const m3: Step = {
  id: 'm3', subject: 'math', fills: ['m3'], minutes: 29,
  title: 'Get exact answers that match the answer key',
  idea: '√12 is the side of a square with area 12, and that square cuts into four squares of area 3, so √12 is 2√3.',
  guess: {
    prompt: 'You cut out one square with area 8 and one with area 2. You lay one side of each end to end. The sides are √8 and √2. Is the total length √10?',
    options: ['Yes, it is √10', 'No, it is longer', 'No, it is shorter'], answer: 'No, it is longer',
    reveal: '√8 is about 2.8 and √2 is about 1.4, so together they are about 4.2. √10 is only about 3.2. A root is a length, and you can’t add two lengths by adding their areas.',
  },
  scene: { type: 'root', n: 48 },
  touch: {
    ask: 'This square has an area of 48. Cut it into equal squares. Keep cutting while each small area is still a whole number.',
    saw: '4 across and 4 down gives 16 small squares, each with area 3. The big side is 4 small sides, so √48 is 4√3. If you stop at 2 by 2 you get 2√12. That is true, but not finished.',
  },
  clip: { id: 'ENIUcjdPO54', title: 'Get the roots off the bottom', author: 'Khan Academy', start: 15, end: 140, look: 'what is left on the bottom after multiplying, and which terms cancel.' },
  problems: [
    {
      first: {
        id: 'm3-tidy', kind: 'Tidy the formula’s answer',
        prompt: 'The formula says $x^2-8x+4=0$ has the answers $x=\\frac{8\\pm\\sqrt{48}}{2}$. The answer key says $x=p\\pm q\\sqrt3$. Find $p$ and $q$.',
        start: ['16 is the biggest square number inside 48: $48=16\\times3$.', 'So $\\sqrt{48}=4\\sqrt3$, and $x=\\frac{8\\pm4\\sqrt3}{2}$.'],
        parts: [{ label: '$p$', value: 4 }, { label: '$q$', value: 2 }],
        slip: 'The 2 on the bottom divides both parts of the top, the 8 and the 4√3.',
        solution: '$\\frac{8\\pm4\\sqrt3}{2}=\\frac82\\pm\\frac{4\\sqrt3}{2}$\n$x=4\\pm2\\sqrt3$\nHalving only the 8, or only the root, changes the number.',
      },
      again: {
        id: 'm3-tidy-b', kind: 'Cut a length into three',
        prompt: 'A square card has an area of 45 cm². You lay its side end to end with a 6 cm stick, then cut the whole length into 3 equal pieces. Each piece is $p+q\\sqrt5$ cm long.',
        parts: [{ label: 'Side of the square is $\\square\\sqrt5$', value: 3 }, { label: '$p$', value: 2 }, { label: '$q$', value: 1 }],
        slip: 'Every part of the length gets cut in three, the 6 and the root.',
        solution: '$45=9\\times5$, so $\\sqrt{45}=3\\sqrt5$.\nThe whole length is $6+3\\sqrt5$.\n$\\frac{6+3\\sqrt5}{3}=2+\\sqrt5$, so $p=2$ and $q=1$.',
      },
    },
    {
      first: {
        id: 'm3-clear', kind: 'Clear the bottom',
        prompt: 'Your teacher won’t accept a root on the bottom. Rewrite $\\frac{10}{\\sqrt7+\\sqrt2}$ as $p\\sqrt7+q\\sqrt2$.',
        parts: [
          { label: 'Multiply top and bottom by', options: ['√7 + √2', '√7 − √2', '√14'], value: '√7 − √2' }, { label: 'New bottom', value: 5 },
          { label: '$p$', value: 2 }, { label: '$q$', value: -2 },
        ],
        slip: 'Flip only the sign in the middle. The two middle terms cancel, and the bottom is 7 − 2.',
        solution: '$\\frac{10}{\\sqrt7+\\sqrt2}\\times\\frac{\\sqrt7-\\sqrt2}{\\sqrt7-\\sqrt2}$\nBottom: $7-\\sqrt{14}+\\sqrt{14}-2=5$\n$\\frac{10(\\sqrt7-\\sqrt2)}{5}=2\\sqrt7-2\\sqrt2$\nCheck with decimals: both are about 2.46.',
      },
      again: {
        id: 'm3-clear-b', kind: 'Find the missing side',
        prompt: 'A rectangle has an area of 8. Its width is $\\sqrt6-2$. Find its length as $p+q\\sqrt6$.',
        parts: [{ label: 'Bottom, once the roots are gone', value: 2 }, { label: '$p$', value: 8 }, { label: '$q$', value: 4 }],
        slip: 'Length is area over width. Multiply the top and the bottom by √6 + 2.',
        solution: 'Length $=\\frac{8}{\\sqrt6-2}\\times\\frac{\\sqrt6+2}{\\sqrt6+2}$\nBottom: $6+2\\sqrt6-2\\sqrt6-4=2$\n$\\frac{8(\\sqrt6+2)}{2}=4\\sqrt6+8$\nSo $p=8$ and $q=4$.',
      },
    },
    {
      first: {
        id: 'm3-back', kind: 'From the zeros back to the rule',
        prompt: 'A parabola crosses the $x$-axis at $3+\\sqrt2$ and $3-\\sqrt2$. It also goes through $(1,10)$. Find its rule, $y=ax^2+bx+c$.',
        start: ['$(x-3)^2-2$ is 0 at both crossings, so the rule is $y=a\\big((x-3)^2-2\\big)$.'],
        parts: [{ label: '$a$', value: 5 }, { label: '$b$', value: -30 }, { label: '$c$', value: 35 }],
        slip: 'Put x = 1 and y = 10 into that rule to find a. Then multiply out, and multiply every term by a.',
        solution: '$y=a\\big((x-3)-\\sqrt2\\big)\\big((x-3)+\\sqrt2\\big)$\nThe middle terms cancel: $y=a\\big((x-3)^2-2\\big)=a(x^2-6x+7)$\nPut in $(1,10)$: $10=a(1-6+7)=2a$, so $a=5$.\n$y=5x^2-30x+35$',
      },
      again: {
        id: 'm3-back-b', kind: 'Undo it line by line',
        prompt: 'The answers to $x^2+bx+c=0$ are $x=4\\pm\\sqrt5$. Go backwards: take away the 4, square both sides, then make one side 0.',
        parts: [{ label: '$b$', value: -8 }, { label: '$c$', value: 11 }],
        slip: 'x − 4 = ±√5, and squaring the right side gives 5. Remember the middle term when you square x − 4.',
        solution: '$x-4=\\pm\\sqrt5$\n$(x-4)^2=5$\n$x^2-8x+16=5$\n$x^2-8x+11=0$, so $b=-8$ and $c=11$.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “To clear √7 + √2 off the bottom, why flip the sign? Why not multiply by √7 + √2 again?”',
    options: ['With the same sign, the value of the fraction would change', 'With the same sign, the bottom would come out negative', 'With the sign flipped, the middle terms cancel and no root is left'],
    answer: 'With the sign flipped, the middle terms cancel and no root is left',
    model: 'Multiplying by √7 + √2 again gives 7 + 2√14 + 2, so a root is still there. With √7 − √2 the middle terms are −√14 and +√14. They cancel and leave 7 − 2 = 5. Doing the same to the top keeps the fraction equal. A pair like this is called conjugates.',
  },
  done: 'You can leave an exact answer with no root on the bottom, and turn two ugly zeros back into a parabola.',
  next: 'Next in Math: run a parabola backwards, from the height to the time.',
  later: [
    {
      id: 'm3-later-1', kind: 'What is your first move?',
      prompt: 'Simplify $\\frac{\\sqrt6+3}{\\sqrt6-2}$. Leave no root on the bottom. Pick your first move, then finish it as $p+q\\sqrt6$.',
      parts: [{ label: 'Multiply top and bottom by', options: ['√6 − 2', '√6', '√6 + 2'], value: '√6 + 2' }, { label: '$p$', value: 6 }, { label: '$q$ (a decimal is fine)', value: 2.5 }],
      slip: 'The top has two terms too, so there are four products up there. Then divide both parts by the new bottom.',
      solution: '$\\frac{(\\sqrt6+3)(\\sqrt6+2)}{(\\sqrt6-2)(\\sqrt6+2)}$\nTop: $6+2\\sqrt6+3\\sqrt6+6=12+5\\sqrt6$\nBottom: $6-4=2$\n$6+\\frac52\\sqrt6$',
    },
    {
      id: 'm3-later-2', kind: 'Four products',
      prompt: 'Expand $(2\\sqrt3+\\sqrt5)(\\sqrt3-4\\sqrt5)$ and collect it as $p+q\\sqrt{15}$.',
      parts: [{ label: '$p$', value: -14 }, { label: '$q$', value: -7 }],
      slip: 'Numbers in front multiply numbers in front. Roots multiply roots. √3 × √3 is 3.',
      solution: '$2\\sqrt3\\times\\sqrt3=6$\n$2\\sqrt3\\times(-4\\sqrt5)=-8\\sqrt{15}$\n$\\sqrt5\\times\\sqrt3=\\sqrt{15}$\n$\\sqrt5\\times(-4\\sqrt5)=-20$\nTogether: $-14-7\\sqrt{15}$',
    },
    {
      id: 'm3-later-3', kind: 'Side by side',
      prompt: 'Two square signs hang side by side. One has an area of 75 and the other has an area of 27. How wide are they together? Answer exactly, as $\\square\\sqrt3$.',
      parts: [{ label: 'Number in front of $\\sqrt3$', value: 8 }],
      slip: 'Find each side on its own first. The areas can’t be added under one root.',
      solution: '$\\sqrt{75}=\\sqrt{25\\times3}=5\\sqrt3$\n$\\sqrt{27}=\\sqrt{9\\times3}=3\\sqrt3$\n$5\\sqrt3+3\\sqrt3=8\\sqrt3$\n$\\sqrt{75+27}$ would be about 10.1, but the real width is about 13.9.',
    },
  ],
  from: ['mcr-13-review-u3b'],
};
