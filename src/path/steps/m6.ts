import type { Step } from '../types';

export const m6: Step = {
  id: 'm6', subject: 'math', fills: ['m6'], minutes: 28,
  title: 'Read any exponent, even a negative or a fraction',
  idea: 'Going down one power always divides by the base, so 2⁰ has to be 1 and 2⁻¹ has to be a half.',
  guess: {
    prompt: 'A mould doubles its weight every hour. Right now it weighs 1 gram, so after t hours it weighs 2 to the power t grams. Then what is 2⁻¹?',
    options: ['Minus 2 grams', 'Half a gram, one hour ago', 'Nothing, a power can’t be negative'], answer: 'Half a gram, one hour ago',
    reveal: 'Go back one hour and you undo one doubling. 2¹ is 2, 2⁰ is 1, 2⁻¹ is a half. A negative exponent divides. It never makes the answer negative.',
  },
  scene: { type: 'powers', base: 4, from: -2, to: 2, half: true },
  touch: {
    ask: 'Start at 4² and step left. See what each step divides by, and don’t stop at zero. Then take the half steps.',
    saw: 'Each whole step divides by 4: 16, 4, 1, a quarter. Two half steps have to do the same job as one whole step, so each half step divides by 2. That makes 4 to the power ½ equal to 2, which is √4.',
  },
  clip: { id: 'Tqpcku0hrPU', title: 'Why a negative exponent is one over', author: 'Khan Academy', start: 42, end: 225, look: 'what each step to the left does. Nothing changes when it passes zero.' },
  problems: [
    {
      first: {
        id: 'm6-flip', kind: 'Flip, root, power',
        prompt: 'Find the exact value of $\\left(\\frac49\\right)^{-\\frac32}$.',
        start: ['The minus means “one over”, and that flips the fraction: $\\left(\\frac94\\right)^{\\frac32}$.', 'In $\\frac32$, the 2 on the bottom is a square root and the 3 on top is a cube.'],
        parts: [{ label: 'After the square root (as a decimal)', value: 1.5 }, { label: 'Answer: top number', value: 27 }, { label: 'Answer: bottom number', value: 8 }],
        slip: 'Take the root first, while the numbers are small. Then cube the top and the bottom.',
        solution: '$\\sqrt{\\frac94}=\\frac32=1.5$\n$\\left(\\frac32\\right)^3=\\frac{27}{8}$\nCubing means $3\\times3\\times3$ on top and $2\\times2\\times2$ on the bottom, not times 3.',
      },
      again: {
        id: 'm6-flip-b', kind: 'One number, three exponents',
        prompt: 'Find $27^{\\frac13}$. Use it to find $27^{-\\frac13}$ and then $27^{-\\frac23}$.',
        parts: [{ label: '$27^{\\frac13}$', value: 3 }, { label: '$27^{-\\frac13}$ is 1 over', value: 3 }, { label: '$27^{-\\frac23}$ is 1 over', value: 9 }],
        slip: 'The minus puts it under 1. The 2 on top of the last exponent squares what you found.',
        solution: '$3\\times3\\times3=27$, so $27^{\\frac13}=3$.\nThe minus puts it on the bottom: $27^{-\\frac13}=\\frac13$\nThe 2 squares it: $27^{-\\frac23}=\\left(\\frac13\\right)^2=\\frac19$',
      },
    },
    {
      first: {
        id: 'm6-bracket', kind: 'Everything in the bracket',
        prompt: 'Simplify $\\left(27x^6y^{-3}\\right)^{-\\frac23}$. Use only positive exponents, so it looks like $\\frac{y^{\\square}}{\\square x^{\\square}}$.',
        start: ['A power of a power multiplies: $\\left(x^2\\right)^3=x^6$. Dividing takes exponents away: $x^5\\div x^2=x^3$.'],
        parts: [{ label: 'Power of $y$ on top', value: 2 }, { label: 'Number on the bottom', value: 9 }, { label: 'Power of $x$ on the bottom', value: 4 }],
        slip: 'The outside power goes to all three things inside, the 27 too. A power of a power multiplies.',
        solution: '$27^{-\\frac23}=\\frac{1}{(\\sqrt[3]{27})^2}=\\frac19$\n$x$: $6\\times\\left(-\\frac23\\right)=-4$\n$y$: $-3\\times\\left(-\\frac23\\right)=2$\n$\\frac19x^{-4}y^2=\\frac{y^2}{9x^4}$',
      },
      again: {
        id: 'm6-bracket-b', kind: 'Catch it with a number',
        prompt: '$x$ is positive. A friend says $\\left(4x^6\\right)^{\\frac12}=4x^3$. Put $x=1$ into both sides. Then use what you found to finish $\\left(4x^6\\right)^{-\\frac12}=\\frac{1}{\\square x^3}$.',
        parts: [{ label: 'Left side at $x=1$', value: 2 }, { label: 'Friend’s side at $x=1$', value: 4 }, { label: 'Number in the box', value: 2 }],
        slip: 'At x = 1 the left side is the square root of 4. The 4 is inside the bracket, so it gets the power too.',
        solution: 'Left: $4^{\\frac12}=2$. Friend: 4. They don’t match, so it is wrong.\nThe power has to reach the 4: $\\left(4x^6\\right)^{\\frac12}=2x^3$\nThe minus puts it all on the bottom: $\\frac{1}{2x^3}$\nTrying $x=1$ takes five seconds and catches this every time.',
      },
    },
    {
      first: {
        id: 'm6-roots', kind: 'Turn every root into a power',
        prompt: 'Write $\\frac{x^2\\sqrt x}{\\sqrt[3]{x}}$ as one power of $x$. Give the exponent as one reduced fraction.',
        parts: [{ label: '$\\sqrt x=x^{1/\\square}$', value: 2 }, { label: '$\\sqrt[3]{x}=x^{1/\\square}$', value: 3 }, { label: 'Final exponent: top number', value: 13 }, { label: 'Final exponent: bottom number', value: 6 }],
        slip: 'Multiplying adds the exponents and dividing takes them away. Put 2, ½ and ⅓ over 6 before you combine them.',
        solution: '$\\sqrt x=x^{\\frac12}$ and $\\sqrt[3]{x}=x^{\\frac13}$\nThe exponent is $2+\\frac12-\\frac13$.\nOver 6: $\\frac{12}{6}+\\frac36-\\frac26=\\frac{13}{6}$\nSo it is $x^{\\frac{13}{6}}$.',
      },
      again: {
        id: 'm6-roots-b', kind: 'A cube of volume x',
        prompt: 'A cube has a volume of $x$ cm³. Write its side and the area of one face as powers of $x$. Then find the area of all six faces when $x=64$.',
        parts: [{ label: 'Side is $x^{1/\\square}$', value: 3 }, { label: 'One face is $x^{\\square/3}$', value: 2 }, { label: 'Six faces when $x=64$ (cm²)', value: 96 }],
        slip: 'Side × side × side has to make x. One face is the side squared.',
        solution: 'Three equal exponents add up to 1, so the side is $x^{\\frac13}$.\nOne face: $x^{\\frac13}\\times x^{\\frac13}=x^{\\frac23}$\nWhen $x=64$ the side is 4, a face is 16, and six faces are 96 cm².',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “Why is 5⁰ equal to 1? Shouldn’t it be 0?” Pick the best answer.',
    options: ['It was agreed that way, so that answers don’t turn into 0', '5 times 0 is 0, and a power is always one more than that', 'Each step down divides by 5, and 5¹ divided by 5 is 1'],
    answer: 'Each step down divides by 5, and 5¹ divided by 5 is 1',
    model: '5² is 25 and 5¹ is 5. Each step down divides by 5, so 5⁰ is 5 ÷ 5 = 1. One more step gives 1 ÷ 5, so 5⁻¹ is a fifth. Nothing special happens at zero. The pattern keeps going.',
  },
  done: 'You can read any exponent: zero, negative or a fraction.',
  next: 'Next in Math: write the equation of a big wheel from a story.',
  later: [
    {
      id: 'm6-later-1', kind: 'What is your first line?',
      prompt: 'Simplify $\\left(3a^2b\\right)^3\\div\\left(9a^{-1}b^4\\right)$. Pick your first line, then give the final exponents.',
      parts: [
        { label: 'First line', options: ['9a⁶b³ ÷ (9a⁻¹b⁴)', '3a⁶b³ ÷ (9a⁻¹b⁴)', '27a⁶b³ ÷ (9a⁻¹b⁴)'], value: '27a⁶b³ ÷ (9a⁻¹b⁴)' },
        { label: 'Number in front', value: 3 }, { label: 'Power of $a$', value: 7 }, { label: 'Power of $b$ (use a minus if it goes below)', value: -1 },
      ],
      slip: 'The cube reaches the 3 as well: 3 × 3 × 3. Taking away −1 adds 1.',
      solution: '$(3a^2b)^3=27a^6b^3$\n$27\\div9=3$\n$a$: $6-(-1)=7$\n$b$: $3-4=-1$\n$\\frac{3a^7}{b}$',
    },
    {
      id: 'm6-later-2', kind: 'Which is bigger?',
      prompt: 'No calculator. Find $16^{-\\frac12}$ and $16^{-\\frac34}$. Which one is bigger?',
      parts: [{ label: '$16^{-\\frac12}$', value: 1 / 4 }, { label: '$16^{-\\frac34}$', value: 1 / 8 }, { label: 'Bigger', options: ['the one with −½', 'the one with −¾', 'they are equal'], value: 'the one with −½' }],
      slip: 'The fourth root of 16 is 2. Cube it, then put it under 1.',
      solution: '$16^{\\frac12}=4$, so $16^{-\\frac12}=\\frac14$\n$16^{\\frac34}=2^3=8$, so $16^{-\\frac34}=\\frac18$\n$\\frac14$ is bigger. Stepping further left keeps dividing.',
    },
    {
      id: 'm6-later-3', kind: 'Find the base',
      prompt: '$x$ is positive in both. Solve $x^{\\frac32}=27$. Then solve $x^{-2}=\\frac{1}{25}$.',
      parts: [{ label: 'First $x$', value: 9 }, { label: 'Second $x$', value: 5 }],
      slip: 'Undo the cube first by taking the cube root. What is left is a square root.',
      solution: '$x^{\\frac32}=(\\sqrt x)^3=27$, so $\\sqrt x=3$ and $x=9$.\n$x^{-2}=\\frac{1}{x^2}=\\frac{1}{25}$, so $x^2=25$ and $x=5$.',
    },
  ],
  from: ['mcr-14-review-u4a'],
};
