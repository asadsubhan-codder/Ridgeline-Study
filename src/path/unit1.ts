import { planDate } from '../domain/start';
import type { Problem } from './types';

/** Unit 1 is on every Math paper but has no step of its own, so the two small days in the break carry it. */
export const unit1Days: Readonly<Record<string, readonly string[]>> = {
  [planDate(1)]: ['u1-inside', 'u1-point', 'u1-undo'],
  [planDate(8)]: ['u1-ends', 'u1-order', 'u1-trip'],
};

export const unit1: readonly Problem[] = [
  {
    id: 'u1-inside', kind: 'Where can it start?',
    prompt: 'You can’t take the square root of a negative number. So which $x$ values are allowed in $y=\\sqrt{x-3}+2$, and how low can $y$ go?',
    parts: [{ label: 'Smallest $x$ allowed', value: 3 }, { label: 'Lowest $y$', value: 2 }],
    slip: 'The part under the root has to be 0 or more. Then the root itself is 0 or more, and the 2 is added after.',
    solution: '$x-3\\ge0$, so $x\\ge3$. That is the domain.\nA square root is never below 0, so $y\\ge0+2$.\nThe range is $y\\ge2$.',
  },
  {
    id: 'u1-point', kind: 'Move one point',
    prompt: 'The point $(6,5)$ is on $y=f(x)$. Where does it go on $y=2f(x-1)-3$?',
    start: ['Inside the bracket is about $x$. The old input was 6, so $x-1=6$.', 'Outside the bracket is about $y$. The old height was 5.'],
    parts: [{ label: 'New $x$', value: 7 }, { label: 'New $y$', value: 7 }],
    slip: 'Make the bracket equal the old x. Then put the old height through the outside: times 2, take away 3.',
    solution: '$x-1=6$, so $x=7$.\n$y=2(5)-3=7$.\nThe point moves to $(7,7)$.',
  },
  {
    id: 'u1-undo', kind: 'Run it backwards',
    prompt: 'A taxi costs 4 dollars plus 2 dollars a kilometre, so $C(d)=2d+4$. What does $C^{-1}(18)$ tell you?',
    parts: [{ label: '$C^{-1}(18)$', value: 7 }, { label: 'It is', options: ['a cost in dollars', 'a distance in kilometres', 'a cost for each kilometre'], value: 'a distance in kilometres' }],
    slip: 'The inverse swaps the two jobs. 18 is now the cost you know, and the distance is what you want.',
    solution: '$18=2d+4$ gives $2d=14$, so $d=7$.\nThe inverse takes a cost and gives back the distance: 7 km.',
  },
  {
    id: 'u1-ends', kind: 'Swap the ends',
    prompt: '$f(x)=10-2x$ is only used from $x=1$ to $x=4$. Its inverse has its own domain. What are the ends of it?',
    parts: [{ label: 'Smallest $x$ in the inverse', value: 2 }, { label: 'Largest $x$ in the inverse', value: 8 }],
    slip: 'What goes into the inverse is what came out of f. Find both ends of the outputs, then put them in order.',
    solution: '$f(1)=8$ and $f(4)=2$.\nThe outputs run from 2 to 8, and those are the inputs of the inverse.\nIts domain is $2\\le x\\le8$.',
  },
  {
    id: 'u1-order', kind: 'Find the slide',
    prompt: 'The point $(4,2)$ is on $y=\\sqrt{x}$. Where does it go on $y=\\sqrt{2x+6}$? Then write the inside as $2(x+\\square)$ to see the slide.',
    parts: [{ label: 'New $x$', value: -1 }, { label: 'Number in the box', value: 3 }],
    slip: 'The inside has to equal the old input: 2x + 6 = 4. The slide only shows once the 2 is taken out of both terms.',
    solution: '$2x+6=4$ gives $x=-1$. The height is still 2.\n$2x+6=2(x+3)$, so the graph is squeezed to half as wide and slid 3 to the left.\nCheck: $4\\div2-3=-1$.',
  },
  {
    id: 'u1-trip', kind: 'Which way does it open?',
    prompt: 'For $y=5-\\sqrt{4-x}$, find the largest $x$ allowed. Is 5 the highest $y$ or the lowest?',
    parts: [{ label: 'Largest $x$ allowed', value: 4 }, { label: '5 is the', options: ['highest y', 'lowest y'], value: 'highest y' }, { label: '$y$ when $x$ is $-5$', value: 2 }],
    slip: 'Solve 4 − x ≥ 0 with care. Then notice that the root is being taken away from 5.',
    solution: '$4-x\\ge0$ gives $x\\le4$.\nThe root is 0 or more and it is subtracted, so $y$ is never above 5.\nAt $x=-5$: $5-\\sqrt9=2$.',
  },
];
