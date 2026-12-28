import type { Step } from '../types';

export const m5: Step = {
  id: 'm5', subject: 'math', fills: ['m5'], minutes: 30,
  title: 'Know how many times they meet before you look',
  idea: 'The number under the root tells you how many times a line and a curve meet, before you find where.',
  guess: {
    prompt: 'You want to know where a line crosses a curve. You do every step right, and the formula gives x = (4 ± √(−12)) ÷ 2. What does that tell you?',
    options: ['There is a mistake somewhere', 'They never meet', 'They meet where x is negative'], answer: 'They never meet',
    reveal: 'No number squares to −12, so there is no x that works. That is an answer, not a mistake. The line misses the curve.',
  },
  scene: { type: 'crossing', a: 1, b: 0, c: -2, m: 2, start: 1 },
  touch: {
    ask: 'Slide the line down slowly. Watch the number b² − 4ac, the part that sits under the root. Stop when the line only touches the curve.',
    saw: 'It starts at 16, and they meet twice. It shrinks as the line drops. At the touch it is exactly 0. Lower than that it goes negative, and the line misses. More than 0 means two meetings, 0 means one, less than 0 means none.',
  },
  clip: { id: 'sIPYTL3t6oY', title: 'Two meetings, one, or none', author: 'Gradileo', start: 39, end: 124, look: 'how one line can touch the curve once, and how they check both points.' },
  problems: [
    {
      first: {
        id: 'm5-meet', kind: 'Count, then find',
        prompt: 'Where does the line $y=x+1$ meet the curve $y=x^2-3x-4$? Find $b^2-4ac$ first, so you know how many points to look for.',
        start: ['Where they meet, both rules give the same $y$: $x^2-3x-4=x+1$.', 'Make one side 0: $x^2-4x-5=0$.'],
        parts: [
          { label: '$b^2-4ac$', value: 36 }, { label: 'Left point: $x$', value: -1 }, { label: 'Left point: $y$', value: 0 },
          { label: 'Right point: $x$', value: 5 }, { label: 'Right point: $y$', value: 6 },
        ],
        slip: 'Use a, b and c from the equation that equals 0. Then put each x into the line to get its y.',
        solution: '$a=1$, $b=-4$, $c=-5$\n$b^2-4ac=16+20=36$, more than 0, so two meetings.\n$(x-5)(x+1)=0$, so $x=5$ or $x=-1$.\nPut each into $y=x+1$: 6 and 0.\nThey meet at $(5,6)$ and $(-1,0)$.',
      },
      again: {
        id: 'm5-meet-b', kind: 'Check a friend’s points',
        prompt: 'A friend says $y=x-1$ and $y=x^2-2x-5$ meet at $(4,3)$ and $(1,0)$. One of those is wrong. What does the curve really give at $x=1$? What is the correct second point?',
        parts: [{ label: 'Curve at $x=1$', value: -6 }, { label: 'Correct point: $x$', value: -1 }, { label: 'Correct point: $y$', value: -2 }],
        slip: 'A meeting point has to fit both rules. (1, 0) fits the line. Try it in the curve.',
        solution: '$1^2-2(1)-5=-6$, not 0, so $(1,0)$ is only on the line.\n$x^2-2x-5=x-1$ gives $x^2-3x-4=0$.\n$(x-4)(x+1)=0$, so the other $x$ is $-1$, not 1.\n$y=-1-1=-2$. The point is $(-1,-2)$.',
      },
    },
    {
      first: {
        id: 'm5-letter', kind: 'The number you get to choose',
        prompt: 'For which values of $k$ does $y=x^2+(k+1)x+16$ touch the $x$-axis exactly once?',
        parts: [{ label: '$b^2-4ac$ has to be', options: ['more than 0', '0', 'less than 0'], value: '0' }, { label: 'Smaller $k$', value: -9 }, { label: 'Larger $k$', value: 7 }],
        slip: 'b is the whole bracket, k + 1, so square all of it. And two numbers square to 64.',
        solution: 'One touch means $b^2-4ac=0$.\n$(k+1)^2-4(1)(16)=0$\n$(k+1)^2=64$\n$k+1=8$ or $k+1=-8$\n$k=7$ or $k=-9$',
      },
      again: {
        id: 'm5-letter-b', kind: 'See it from the lowest point',
        prompt: 'Write $x^2-8x+k$ as $(x-4)^2+\\square$. Which $k$ puts the lowest point exactly on the $x$-axis? What is the lowest value when $k=20$, and how many zeros are there then?',
        parts: [{ label: '$k$ for one touch', value: 16 }, { label: 'Lowest value when $k=20$', value: 4 }, { label: 'Zeros when $k=20$', value: 0 }],
        slip: 'The square already holds 16, so the box is k − 16. That box is the lowest value.',
        solution: '$x^2-8x+k=(x-4)^2+(k-16)$\nThe lowest value is $k-16$. It is 0 when $k=16$.\nWhen $k=20$ the lowest value is 4, so the curve never comes down to 0. No zeros.\n$b^2-4ac=64-80=-16$ says the same thing.',
      },
    },
    {
      first: {
        id: 'm5-touch', kind: 'One touch, no more',
        prompt: 'A hill has the shape $y=-x^2+6x$. A straight cable $y=2x+k$ has to touch it at one point only. Find $k$ and the point where it touches. What happens if the cable is hung at $k=5$?',
        parts: [
          { label: '$k$', value: 4 }, { label: 'Touches at $x=$', value: 2 }, { label: 'Touches at $y=$', value: 8 },
          { label: 'At $k=5$ they meet', options: ['twice', 'once', 'never'], value: 'never' },
        ],
        slip: 'Set the rules equal and bring everything to one side. Then b² − 4ac has to be 0. Keep k as part of c.',
        solution: '$-x^2+6x=2x+k$\n$0=x^2-4x+k$\nOne touch: $(-4)^2-4(1)(k)=0$, so $16=4k$ and $k=4$.\n$x^2-4x+4=(x-2)^2=0$, so $x=2$ and $y=2(2)+4=8$.\nAt $k=5$: $16-20=-4$. Below 0, so the cable hangs clear of the hill.',
      },
      again: {
        id: 'm5-touch-b', kind: 'A flat line',
        prompt: 'A flat line $y=k$ touches the curve $y=-x^2+6x-2$ at one point only. Think about where on the curve that has to be. Find $k$ and $x$.',
        parts: [{ label: '$k$', value: 7 }, { label: '$x$', value: 3 }, { label: 'A flat line at $y=8$ meets it', options: ['twice', 'once', 'never'], value: 'never' }],
        slip: 'A flat line can only touch the very top. Find the highest point by making a square.',
        solution: '$-(x^2-6x+9)+9-2=-(x-3)^2+7$\nThe top is at $(3,7)$, so $k=7$ and $x=3$.\nA line at 8 is above the top, so it never meets the curve.\nThe other way agrees: $-x^2+6x-2=7$ gives $x^2-6x+9=0$, and $36-36=0$.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “Why does b² − 4ac = 0 mean they meet only once?” Pick the best answer.',
    options: ['The formula ends up dividing by 0, which leaves one answer', 'The parabola then has its lowest point at (0, 0)', 'Adding or taking away √0 gives the same x both times'],
    answer: 'Adding or taking away √0 gives the same x both times',
    model: 'The formula gets its two answers by adding the root and then taking it away. If the number under the root is 0, both give the same x. One x means one meeting. That number, b² − 4ac, is called the discriminant.',
  },
  done: 'You can tell how many times a line meets a curve before you solve anything.',
  next: 'Next in Math: a practice paper. It only asks for things you have already done.',
  later: [
    {
      id: 'm5-later-1', kind: 'What is your first line?',
      prompt: 'For which positive values of $k$ does $kx^2-6x+1=0$ have no real answers? Pick your first line, then finish it.',
      parts: [{ label: 'First line', options: ['36 − 4k = 0', '36 − 4k < 0', '36 − 4k > 0'], value: '36 − 4k < 0' }, { label: '$k$ is more than', value: 9 }],
      slip: 'No real answers means the number under the root is below 0.',
      solution: '$b^2-4ac=(-6)^2-4(k)(1)=36-4k$\nNo real answers: $36-4k<0$\n$36<4k$, so $k>9$.\nTry $k=10$: $36-40=-4$. That fits.',
    },
    {
      id: 'm5-later-2', kind: 'Does it ever pay for itself?',
      prompt: 'A shop sells $x$ hundred games. The money in is $-x^2+10x$ and the costs are $2x+12$, both in thousands of dollars. When are they equal? What happens if the costs rise to $2x+17$?',
      parts: [{ label: 'Smaller $x$', value: 2 }, { label: 'Larger $x$', value: 6 }, { label: 'With the higher costs they are equal', options: ['at two values of x', 'at one value of x', 'at no value of x'], value: 'at no value of x' }],
      slip: 'Set money in equal to costs, make one side 0, and solve. Then change 12 to 17 and check b² − 4ac.',
      solution: '$-x^2+10x=2x+12$\n$x^2-8x+12=0$\n$(x-2)(x-6)=0$, so $x=2$ or $x=6$.\nWith 17: $x^2-8x+17=0$, and $64-68=-4$.\nBelow 0, so the money in never catches up with the costs.',
    },
    {
      id: 'm5-later-3', kind: 'Something is off',
      prompt: 'For $y=(x-3)^2+2$, someone uses $a=1$, $b=-3$, $c=2$. They get $b^2-4ac=9-8=1$ and say it has two zeros. What is the real $b^2-4ac$? How many zeros are there?',
      parts: [{ label: 'Real $b^2-4ac$', value: -8 }, { label: 'Number of zeros', value: 0 }],
      slip: 'a, b and c only exist once the rule is multiplied out: ax² + bx + c.',
      solution: '$(x-3)^2+2=x^2-6x+9+2=x^2-6x+11$\n$a=1$, $b=-6$, $c=11$\n$36-44=-8$, so no zeros.\nThe square form shows it too: the lowest value is 2, so it never reaches 0.',
    },
  ],
  from: ['mcr-11-review-u3a', 'mcr-13-review-u3b'],
};
