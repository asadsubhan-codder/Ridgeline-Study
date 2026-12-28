import type { Step } from '../types';

export const m4: Step = {
  id: 'm4', subject: 'math', fills: ['m4'], minutes: 29,
  title: 'Go from the height back to the time',
  idea: 'Two different inputs can give the same output, so before you go backwards you have to throw one side of the curve away.',
  guess: {
    prompt: 'A ball goes up and comes back down. You have one photo of it, 15 metres up and still moving. You also have the rule for its height. Can you tell exactly when the photo was taken?',
    options: ['Yes, one time fits', 'No, two times fit', 'No, a rule can’t run backwards'], answer: 'No, two times fit',
    reveal: 'It passes 15 metres once going up and once coming down. If someone tells you “it was on the way down”, only one time is left. Going backwards needs that extra fact.',
  },
  scene: { type: 'mirror', a: 1, h: 2, k: 1, side: 'right' },
  touch: {
    ask: 'Going backwards swaps every x with its y, so the curve flips over the line y = x. Fold it. Then drag the cut until each x on the flipped curve has only one y.',
    saw: 'With the whole parabola, x = 5 on the flipped curve gives both 0 and 4. Keep only the right side, from x = 2 on, and every x gives one y. The lowest point (2, 1) lands on (1, 2).',
  },
  problems: [
    {
      first: {
        id: 'm4-undo', kind: 'Undo it, last thing first',
        prompt: 'Here is $f(x)=x^2-6x+11$, using only $x\\ge3$. Find $f^{-1}(x)$, the rule that undoes it. Then use it to find $f^{-1}(6)$.',
        start: ['You can’t undo a rule with two $x$’s in it, so make a square, as you did for the highest point: $y=(x-3)^2+\\square$.', 'Swap $x$ and $y$: $x=(y-3)^2+\\square$. Now get $y$ alone.'],
        parts: [
          { label: 'Number in the box', value: 2 }, { label: 'Sign in front of the root', options: ['plus', 'minus'], value: 'plus' },
          { label: 'Smallest $x$ that $f^{-1}$ accepts', value: 2 }, { label: '$f^{-1}(6)$', value: 5 },
        ],
        slip: 'The square already holds 9 of the 11. After the root, choose the sign that keeps y at 3 or more.',
        solution: '$x=(y-3)^2+2$\n$x-2=(y-3)^2$\n$y-3=\\sqrt{x-2}$, with a plus because $f$ only used $x\\ge3$\n$f^{-1}(x)=3+\\sqrt{x-2}$\nNothing under the root can be negative, so $x\\ge2$.\n$f^{-1}(6)=3+\\sqrt4=5$. Check: $f(5)=25-30+11=6$.',
      },
      again: {
        id: 'm4-undo-b', kind: 'Undo it with a number',
        prompt: 'You think of a number, take away 4, square the result, then add 1. You end at 26. What was there before you added 1? What was your number, if it was more than 4? And if it was less than 4?',
        parts: [{ label: 'Before adding 1', value: 25 }, { label: 'Number, if more than 4', value: 9 }, { label: 'Number, if less than 4', value: -1 }],
        slip: 'Undo the last step first. And two numbers square to 25.',
        solution: '$26-1=25$\nThe number inside the square was 5 or $-5$.\nAdd the 4 back: $5+4=9$, or $-5+4=-1$.\nTwo numbers fit, so you need to know which side of 4 it was on.',
      },
    },
    {
      first: {
        id: 'm4-points', kind: 'Swap the points',
        prompt: 'This time only the left side is kept: $f(x)=2(x-1)^2-3$ with $x\\le1$. Find these without a rule for $f^{-1}$. Then choose the rule that agrees with them.',
        parts: [
          { label: '$f^{-1}(-3)$', value: 1 }, { label: '$f^{-1}(5)$', value: -1 },
          { label: 'The rule', options: ['1 + √((x + 3)/2)', '1 − √(x + 3)/2', '1 − √((x + 3)/2)'], value: '1 − √((x + 3)/2)' },
        ],
        slip: 'f⁻¹(5) asks: which x makes f equal 5? Two of them do, but only one is 1 or less.',
        solution: '$f(1)=-3$, so $f^{-1}(-3)=1$.\n$2(x-1)^2-3=5$ gives $(x-1)^2=4$, so $x=3$ or $x=-1$. Only $-1$ is allowed.\nSo $f^{-1}(5)=-1$.\nTry 5 in each rule: the first gives 3, the second about $-0.41$, the third $1-\\sqrt4=-1$.\nThe left side needs the minus. The 2 divides before the root is taken, so it stays under the root.',
      },
      again: {
        id: 'm4-points-b', kind: 'The photo, settled',
        prompt: 'The ball’s height is $20-5(t-2)^2$ metres. It is 15 m up in the photo. Find both times. Which sign belongs to the way down?',
        parts: [{ label: 'Time on the way up (s)', value: 1 }, { label: 'Time on the way down (s)', value: 3 }, { label: 'On the way down, $t=2$ and then', options: ['minus the root', 'plus the root'], value: 'plus the root' }],
        slip: 'Set the rule equal to 15 and undo it. It peaks at 2 seconds, so the way down is after that.',
        solution: '$20-5(t-2)^2=15$\n$(t-2)^2=1$, so $t-2=\\pm1$\n$t=1$ on the way up, $t=3$ on the way down.\nThe way down comes after 2 s, so it takes the plus.',
      },
    },
    {
      first: {
        id: 'm4-test', kind: 'The whole thing',
        prompt: 'Take $f(x)=-2x^2+8x+1$ and keep only the half that goes down as $x$ grows. Which half is that? Find its inverse, and say which $x$ the inverse accepts. Write $f$ as $-2(x-2)^2+k$ first.',
        parts: [
          { label: '$k$', value: 9 }, { label: 'The half you keep', options: ['x ≤ 2', 'x ≥ 2', 'x ≤ 9'], value: 'x ≥ 2' },
          { label: '$f^{-1}$ accepts', options: ['x ≥ 9', 'x ≥ 2', 'x ≤ 9'], value: 'x ≤ 9' }, { label: '$f^{-1}(1)$', value: 4 },
        ],
        slip: 'The corner 4 sits inside a bracket times −2, so 8 goes back on: 1 + 8. This one opens down, so it falls after its top. The highest output of f becomes the largest input of f⁻¹.',
        solution: '$f(x)=-2(x^2-4x+4)+8+1=-2(x-2)^2+9$\nIt opens down from $x=2$, so the falling half is $x\\ge2$.\nSwap: $x=-2(y-2)^2+9$\n$(y-2)^2=\\frac{9-x}{2}$\n$f^{-1}(x)=2+\\sqrt{\\frac{9-x}{2}}$, with a plus because $x\\ge2$ was kept\n$9-x$ can’t be negative, so $x\\le9$.\n$f^{-1}(1)=2+\\sqrt4=4$. Check: $f(4)=-32+32+1=1$.',
      },
      again: {
        id: 'm4-test-b', kind: 'From the inverse to the parabola',
        prompt: 'Someone already found an inverse: $f^{-1}(x)=3-\\sqrt{x+4}$. Undo it to get $f(x)=(x-h)^2+k$. Which side of the parabola did they keep?',
        parts: [{ label: '$h$', value: 3 }, { label: '$k$', value: -4 }, { label: 'They kept', options: ['x ≤ 3', 'x ≥ 3', 'x ≥ −4'], value: 'x ≤ 3' }],
        slip: 'Swap x and y, get the root alone, then square both sides. The minus says the answers are 3 or less.',
        solution: '$x=3-\\sqrt{y+4}$\n$\\sqrt{y+4}=3-x$\n$y+4=(3-x)^2=(x-3)^2$\n$f(x)=(x-3)^2-4$\n$3-\\sqrt{\\ }$ is never more than 3, so they kept $x\\le3$.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “Why do I have to cut the parabola in half before I find its inverse?” Pick the best answer.',
    options: ['Most outputs come from two inputs, so going back would give two answers', 'A whole parabola is too wide to flip over the line y = x', 'The square root in the inverse only works on positive values of x'],
    answer: 'Most outputs come from two inputs, so going back would give two answers',
    model: 'A function has to give one answer. On a whole parabola, almost every height comes from two values of x, one on each side. Going backwards you would get both. Keep one side and each height has only one x. The side you keep decides the plus or minus in front of the root.',
  },
  done: 'You can run a parabola backwards and say exactly where that is allowed.',
  next: 'Next in Math: tell how many times a line meets a parabola before you find where.',
  later: [
    {
      id: 'm4-later-1', kind: 'What is your first line?',
      prompt: 'Find the inverse of $f(x)=x^2+8x+3$ for $x\\ge-4$. Pick your first line. Then find $f^{-1}(12)$.',
      parts: [{ label: 'First line', options: ['y = 1 ÷ (x² + 8x + 3)', 'y = (x + 4)² − 13', 'y = (x + 4)² + 3'], value: 'y = (x + 4)² − 13' }, { label: '$f^{-1}(12)$', value: 1 }],
      slip: 'f⁻¹ means undo, not “one over”. To undo it you need x in one place, so make the square.',
      solution: 'Half of 8 is 4, and the corner is 16. $3-16=-13$, so $y=(x+4)^2-13$.\nSwap and undo: $f^{-1}(x)=-4+\\sqrt{x+13}$\n$f^{-1}(12)=-4+\\sqrt{25}=1$\nCheck: $f(1)=1+8+3=12$.',
    },
    {
      id: 'm4-later-2', kind: 'Which half was it?',
      prompt: 'An inverse is $4-\\sqrt{\\frac{x+1}{2}}$. The parabola it came from is $2(x-h)^2+k$. Find $h$ and $k$, and say which half was kept.',
      parts: [{ label: '$h$', value: 4 }, { label: '$k$', value: -1 }, { label: 'Half kept', options: ['x ≥ 4', 'x ≤ 4', 'x ≥ −1'], value: 'x ≤ 4' }],
      slip: 'Read it as undoing: add 1, halve, take the root, subtract from 4. Now run that list backwards.',
      solution: '$x=4-\\sqrt{\\frac{y+1}{2}}$\n$(x-4)^2=\\frac{y+1}{2}$\n$y=2(x-4)^2-1$\nThe minus means the answers were 4 or less, so $x\\le4$ was kept.',
    },
    {
      id: 'm4-later-3', kind: 'A frame',
      prompt: 'A square photo is $w$ cm wide. A frame adds 4 cm to its width and 4 cm to its height, so the framed area is $A=(w+4)^2$. Go backwards: how wide is the photo when $A=144$? What must $A$ be bigger than for there to be a photo at all?',
      parts: [{ label: 'Width of the photo (cm)', value: 8 }, { label: '$A$ must be bigger than', value: 16 }],
      slip: 'Take the root first, then take away 4. For the second part, the width has to be more than 0.',
      solution: '$w+4=\\sqrt{144}=12$, so $w=8$. A width can’t be negative, so there is no minus here.\nThe rule backwards is $w=\\sqrt A-4$.\n$w$ is above 0 only when $\\sqrt A$ is above 4, so $A$ must be bigger than 16.',
    },
  ],
  from: ['mcr-13-review-u3b'],
};
