import type { Step } from '../types';

export const m17: Step = {
  id: 'm17', subject: 'math', fills: ['m17'], minutes: 29,
  title: 'See what goes in and what comes out',
  idea: 'Whatever is inside the bracket goes into the function, and whatever is outside happens to the answer that comes out.',
  guess: {
    prompt: 'f is a machine. Put in 6 and it gives back 5. Now look at f(x − 1). Which x makes it give back 5?',
    options: ['x = 5', 'x = 6', 'x = 7'], answer: 'x = 7',
    reveal: 'The machine still needs a 6 to give back 5. The bracket is x − 1, and x − 1 = 6 when x is 7. So taking away 1 inside the bracket moves the graph 1 to the right.',
  },
  scene: { type: 'machine', shift: 1, times: 2, add: -3 },
  touch: {
    ask: 'Follow one number through, from left to right. Slide x all the way down, then all the way up.',
    saw: 'Below x = 1 the bracket is negative, and a negative number has no square root, so nothing comes out. The x values that work are called the domain: x ≥ 1. The root itself is never below 0, so y is never below −3. The y values that come out are called the range: y ≥ −3.',
  },
  problems: [
    {
      first: {
        id: 'm17-ends', kind: 'Where does it start?',
        prompt: 'For $y=3\\sqrt{x-2}+1$, find the smallest $x$ allowed and the lowest $y$. Then find $y$ when $x$ is 11.',
        start: ['You can’t take the root of a negative number, so $x-2$ has to be 0 or more.', 'The root of 0 is 0. That is the smallest a root can be.'],
        parts: [{ label: 'Smallest $x$ allowed', value: 2 }, { label: 'Lowest $y$', value: 1 }, { label: '$y$ when $x$ is 11', value: 10 }],
        slip: 'Ask what x makes the inside 0. Then put that 0 through the outside: times 3, add 1.',
        solution: '$x-2\\ge0$ gives $x\\ge2$. That is the domain.\nAt $x=2$ the root is 0, so $y=3(0)+1=1$. After that it only goes up. The range is $y\\ge1$.\nAt $x=11$: $\\sqrt9=3$, so $y=3(3)+1=10$.',
      },
      again: {
        id: 'm17-ends-b', kind: 'The one number it can’t take',
        prompt: 'You can’t divide by 0. So which $x$ is not allowed in $y=\\frac{1}{x-5}+2$? The fraction can never be exactly 0, so which $y$ never comes out? What is $y$ when $x$ is 6?',
        parts: [{ label: '$x$ that isn’t allowed', value: 5 }, { label: '$y$ that never comes out', value: 2 }, { label: '$y$ when $x$ is 6', value: 3 }],
        slip: 'The bottom must not be 0. And if the fraction can’t be 0, y can’t be 0 + 2.',
        solution: '$x-5=0$ when $x=5$, so the domain is every number except 5.\n1 divided by something is never 0, so $y$ is never $0+2$. The range is every number except 2.\nAt $x=6$: $\\frac11+2=3$.',
      },
    },
    {
      first: {
        id: 'm17-move', kind: 'Move one point',
        prompt: 'The point $(4,10)$ is on $y=f(x)$. Where does it go on $y=-f\\left(2(x+3)\\right)+1$?',
        start: ['Read $(4,10)$ as: put in 4, get back 10.', 'So everything in the bracket has to come to 4.'],
        parts: [{ label: '$2(x+3)$ has to equal', value: 4 }, { label: 'New $x$', value: -1 }, { label: 'New $y$', value: -9 }],
        slip: 'Solve 2(x + 3) = 4 for the new x. Then take the 10 that comes out, make it negative, and add 1.',
        solution: '$2(x+3)=4$, so $x+3=2$ and $x=-1$.\nThe machine gives back 10, and the outside turns it into $-10+1=-9$.\nThe point moves to $(-1,-9)$.\nEvery point moves by the same two rules: solve the bracket for $x$, then put the old height through the outside.\nIn class this is $y=a\\,f(k(x-d))+c$. Here $a=-1$ (flipped), $k=2$ (half as wide), $d=-3$ (3 to the left) and $c=1$ (1 up).',
      },
      again: {
        id: 'm17-move-b', kind: 'Write the move yourself',
        prompt: 'The graph of $g$ is the graph of $f$ moved 5 to the right and 2 up. Pick the rule for $g$. If $f(3)=4$, what is $g(8)$?',
        parts: [{ label: 'Rule', options: ['g(x) = f(x + 5) + 2', 'g(x) = f(x − 5) + 2', 'g(x) = f(x − 2) + 5'], value: 'g(x) = f(x − 5) + 2' }, { label: '$g(8)$', value: 6 }],
        slip: 'Test your rule: at x = 8 the bracket should come to 3, because that is what f already knows.',
        solution: 'To move right by 5, $x$ has to be 5 bigger to put the same number in: $f(x-5)$.\nUp by 2 is outside: $g(x)=f(x-5)+2$.\n$g(8)=f(3)+2=4+2=6$.',
      },
    },
    {
      first: {
        id: 'm17-back', kind: 'Backwards, then two in a row',
        prompt: 'Printing $n$ photos costs $f(n)=3n+2$ dollars. A coupon turns a price $p$ into $g(p)=p-5$ dollars. Find $f^{-1}(20)$ and say what it counts. Then find $g(f(4))$.',
        parts: [{ label: '$f^{-1}(20)$', value: 6 }, { label: 'It counts', options: ['dollars', 'photos', 'coupons'], value: 'photos' }, { label: '$g(f(4))$', value: 9 }],
        slip: 'The inverse starts from what came out: 20 dollars. For g(f(4)), do the inside one first and hand its answer to g.',
        solution: '$f^{-1}(20)$ asks which $n$ gives 20. $3n+2=20$, so $n=6$ photos.\n$f(4)=3(4)+2=14$ dollars.\nThat 14 goes into the coupon: $g(14)=14-5=9$ dollars.',
      },
      again: {
        id: 'm17-back-b', kind: 'Is it still a function?',
        prompt: 'In a function, each input gives back exactly one answer. $A$ is $\\{(1,3),(2,3),(4,5)\\}$. Swap every pair to run it backwards: $B$ is $\\{(3,1),(3,2),(5,4)\\}$.',
        parts: [{ label: 'Is $A$ a function?', options: ['Yes', 'No'], value: 'Yes' }, { label: 'Is $B$ a function?', options: ['Yes', 'No'], value: 'No' }, { label: 'The input that settles it for $B$', value: 3 }],
        slip: 'Two inputs may share an answer. One input may not have two answers.',
        solution: 'In $A$ the inputs 1, 2 and 4 each have one answer. 1 and 2 share the answer 3, and that is fine.\nIn $B$ the input 3 gives back 1 and also 2. One input with two answers isn’t a function.\nOn a graph, that is the vertical line test: no vertical line may hit it twice.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “Why does f(x − 1) move the graph right, when it says minus?” Pick the best answer.',
    options: ['x has to be 1 bigger to put the same number into f', 'Every minus sign flips the direction of a graph', 'The answer that comes out gets 1 smaller'],
    answer: 'x has to be 1 bigger to put the same number into f',
    model: 'The bracket changes what goes in. To put in a 6, x has to be 7, because 7 − 1 is 6. So every point sits 1 farther right. Only things outside the bracket change the heights, and those work the way they look.',
  },
  done: 'You can follow a number through any function, forwards and backwards.',
  next: 'Next in Math: find exactly how high a throw goes.',
  later: [
    {
      id: 'm17-later-1', kind: 'What is your first line?',
      prompt: 'The point $(-2,7)$ is on $y=f(x)$. Where does it go on $y=f(x+5)-4$? Pick your first line, then finish it.',
      parts: [{ label: 'First line', options: ['x + 5 = 7', 'x + 5 = −2', 'x = −2 + 5'], value: 'x + 5 = −2' }, { label: 'New $x$', value: -7 }, { label: 'New $y$', value: 3 }],
      slip: 'The bracket has to equal the old input. The old input is the first number in the point.',
      solution: '$x+5=-2$, so $x=-7$.\n$y=7-4=3$.\nThe point moves to $(-7,3)$, which is 5 to the left and 4 down.',
    },
    {
      id: 'm17-later-2', kind: 'A corner instead of a curve',
      prompt: '$|x|$ means how far $x$ is from 0, so it is never negative. For $y=-2|x+1|+6$, find the highest $y$ and the $x$ where it happens. Then find the larger $x$ where $y$ is 0.',
      parts: [{ label: 'Highest $y$', value: 6 }, { label: 'at $x$', value: -1 }, { label: 'Larger $x$ where $y=0$', value: 2 }],
      slip: 'The part with the minus can only take away. When does it take away nothing?',
      solution: '$|x+1|$ is 0 at $x=-1$, and there $y=6$. Everywhere else something is taken away.\nFor $y=0$: $2|x+1|=6$, so $|x+1|=3$.\n$x+1=3$ gives $x=2$, and $x+1=-3$ gives $x=-4$. The larger one is 2.',
    },
    {
      id: 'm17-later-3', kind: 'The order matters',
      prompt: '$f(x)=x^2-1$ and $g(x)=2x+3$. Find $f(g(-2))$ and $g(f(-2))$.',
      parts: [{ label: '$f(g(-2))$', value: 0 }, { label: '$g(f(-2))$', value: 9 }],
      slip: 'Start with the function closest to the −2. Its answer goes into the other one.',
      solution: '$g(-2)=2(-2)+3=-1$, and $f(-1)=(-1)^2-1=0$.\n$f(-2)=4-1=3$, and $g(3)=2(3)+3=9$.\nThe same two machines in the other order give a different answer.',
    },
  ],
  from: ['mcr-04-review-u1'],
};
