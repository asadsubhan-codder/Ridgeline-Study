import type { Step } from '../types';

export const m10: Step = {
  id: 'm10', subject: 'math', fills: ['m10'], minutes: 28,
  title: 'Know what you are allowed to cancel',
  idea: 'Only a factor of the whole top and the whole bottom can go, and the numbers it banned stay banned.',
  guess: {
    prompt: 'A friend looks at (x + 6) ÷ 6, crosses out both 6s and says the answer is x. Try it with x = 6. What does (x + 6) ÷ 6 really give?',
    options: ['6', '2', '7'], answer: '2',
    reveal: '12 ÷ 6 is 2, not 6. The 6 on top is only being added, so it isn’t a factor of the whole top. You can cancel something only if it multiplies everything above and everything below.',
  },
  scene: { type: 'hole', holeAt: 3, wallAt: -3 },
  touch: {
    ask: 'The bottom of this fraction has the factors x − 3 and x + 3. The x − 3 is on top too, so it cancels. Slide the point along the curve to x = 3 and see what is there.',
    saw: 'One dot is missing. At x = 3 the fraction still says 0 ÷ 0, whatever you cancelled. The short version looks fine there, but 3 stays banned.',
  },
  clip: { id: '4VD-uhNsjSc', title: 'The wrong way to cancel', author: 'Brian McLogan', start: 24, end: 115, look: 'why the first cancelling is wrong, and what has to happen before anything can go.' },
  problems: [
    {
      first: {
        id: 'm10-ban', kind: 'Ban first, cancel second',
        prompt: 'Simplify $\\frac{x^2+x-12}{x^2-9}$ and give every $x$ that is not allowed.',
        start: ['Turn sums into factors, because only factors cancel: $\\frac{(x+4)(x-3)}{(x+3)(x-3)}$.', 'A bottom can’t be 0. Write down the banned numbers now, while every factor is still there.'],
        parts: [{ label: 'Smaller banned $x$', value: -3 }, { label: 'Larger banned $x$', value: 3 }, { label: 'What is left: $\\frac{x+\\square}{x+3}$', value: 4 }],
        slip: 'Set each factor on the bottom equal to 0, the one that cancels as well.',
        solution: '$x+3=0$ bans $-3$. $x-3=0$ bans 3.\nNow $x-3$ divides the whole top and the whole bottom, so it goes.\n$\\frac{x+4}{x+3}$, $x\\ne-3,\\ 3$\nThe 3 has to be written down, because nobody can see it in the short version.',
      },
      again: {
        id: 'm10-ban-b', kind: 'Two fractions that nearly match',
        prompt: 'Compare $\\frac{(x-5)(x+2)}{(x-5)(x+1)}$ with its short version, $\\frac{x+2}{x+1}$. What do both give at $x=4$? For which $x$ does only the short one work?',
        parts: [{ label: 'Both at $x=4$', value: 1.2 }, { label: 'Only the short one works at $x=$', value: 5 }],
        slip: 'Put 4 in both and you get the same number. Then look for the x that makes the long bottom 0 but not the short one.',
        solution: 'Long: $\\frac{(-1)(6)}{(-1)(5)}=\\frac65$. Short: $\\frac65=1.2$.\nAt $x=5$ the long one is $0\\div0$, which has no value. The short one gives $\\frac76$.\nThey match everywhere except at 5, so 5 has to be banned.',
      },
    },
    {
      first: {
        id: 'm10-divide', kind: 'Dividing hides one more',
        prompt: 'Simplify $\\frac{x^2-9}{2x}\\div\\frac{3-x}{4x^2}$ and write it as $ax^2+bx$. Find every banned $x$.',
        start: ['$3-x$ is $x-3$ with every sign turned around, so $3-x=-(x-3)$.'],
        parts: [{ label: 'Banned by the bottoms', value: 0 }, { label: 'Banned because you can’t divide by 0', value: 3 }, { label: '$a$', value: -2 }, { label: '$b$', value: -6 }],
        slip: 'Cancelling x − 3 with −(x − 3) leaves −1. And the fraction you divide by can’t be 0 either.',
        solution: 'The bottoms $2x$ and $4x^2$ ban 0. The second fraction is 0 at $x=3$, so 3 is banned too.\n$\\frac{(x-3)(x+3)}{2x}\\times\\frac{4x^2}{-(x-3)}$\n$x-3$ cancels and leaves a minus. $4x^2\\div2x=2x$.\n$-2x(x+3)=-2x^2-6x$, $x\\ne0,\\ 3$',
      },
      again: {
        id: 'm10-divide-b', kind: 'Same numbers, other order',
        prompt: 'Work out $\\frac{7-x}{x-7}$ at $x=10$. Try another $x$ and see what stays the same. Then use it to finish $\\frac{x^2-49}{7-x}=-x-\\square$.',
        parts: [{ label: 'Value at $x=10$', value: -1 }, { label: 'Number in the box', value: 7 }, { label: 'Banned $x$', value: 7 }],
        slip: '7 − x and x − 7 are the same distance, one with a minus sign. So one divided by the other is always −1.',
        solution: '$\\frac{7-10}{10-7}=\\frac{-3}{3}=-1$, and every other $x$ gives $-1$ too.\n$\\frac{(x-7)(x+7)}{7-x}=-1\\times(x+7)$\n$=-x-7$, $x\\ne7$',
      },
    },
    {
      first: {
        id: 'm10-test', kind: 'The whole thing',
        prompt: 'Simplify $\\frac{2x^2-5x-3}{x^2+2x}\\times\\frac{x^2-4}{4x^2-1}$. Find every banned number first.',
        parts: [
          { label: 'How many numbers are banned', value: 4 }, { label: 'Smallest banned number', value: -2 }, { label: 'Largest banned number', value: 0.5 },
          { label: 'Top: $(x-3)(x-\\square)$', value: 2 }, { label: 'Bottom: $x(\\square x-1)$', value: 2 },
        ],
        slip: 'Factor all four pieces before you cross anything out. 4x² − 1 is (2x)² − 1², so it splits into two factors.',
        solution: '$\\frac{(2x+1)(x-3)}{x(x+2)}\\times\\frac{(x-2)(x+2)}{(2x-1)(2x+1)}$\nBottoms: $x$, $x+2$, $2x-1$ and $2x+1$ ban 0, $-2$, $\\frac12$ and $-\\frac12$. That is four.\n$2x+1$ and $x+2$ cancel.\n$\\frac{(x-3)(x-2)}{x(2x-1)}$, $x\\ne-2,\\ -\\frac12,\\ 0,\\ \\frac12$',
      },
      again: {
        id: 'm10-test-b', kind: 'Work back to the start',
        prompt: 'A fraction with the bottom $x^2-4x$ was simplified to $\\frac{x+1}{x}$, $x\\ne0,\\ 4$. Which factor was cancelled? Find the top it started with, $x^2-\\square x-4$.',
        parts: [{ label: 'Cancelled factor: $x-\\square$', value: 4 }, { label: 'Number in the top', value: 3 }],
        slip: 'Factor the old bottom and compare it with the new one. The missing piece was on top as well.',
        solution: '$x^2-4x=x(x-4)$, and only $x$ is left, so $x-4$ was cancelled.\nPut it back on top: $(x+1)(x-4)=x^2-3x-4$\nThe banned 4 was the clue that something had gone.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “The x − 3 cancelled. Why is x = 3 still banned?” Pick the best answer.',
    options: ['The short version would give a negative answer at 3', 'The original has no value at 3, and the short one must match it', 'Every number you see in the question gets banned at the end'],
    answer: 'The original has no value at 3, and the short one must match it',
    model: 'At x = 3 the original is 0 ÷ 0, which has no value. The short version would give a number there, so the two match only if you leave 3 out. That is why you list the banned numbers from the original bottom before you cancel.',
  },
  done: 'You know what can be cancelled, and you keep every banned number.',
  next: 'Next in Math: add fractions that have x on the bottom, and see where their graphs break.',
  later: [
    {
      id: 'm10-later-1', kind: 'What is your first line?',
      prompt: 'Simplify $\\frac{x^2-5x+6}{x^2-4}$. Pick your first line, then finish it.',
      parts: [
        { label: 'First line', options: ['(−5x + 6) over (−4)', '(x − 2)(x − 3) over (x − 2)(x + 2)', '1 − 5x − 6/4'], value: '(x − 2)(x − 3) over (x − 2)(x + 2)' },
        { label: 'What is left: $\\frac{x-\\square}{x+2}$', value: 3 }, { label: 'Smaller banned $x$', value: -2 }, { label: 'Larger banned $x$', value: 2 },
      ],
      slip: 'The x² on top is only one term of a sum, so it can’t cancel. Factor first.',
      solution: '$\\frac{(x-2)(x-3)}{(x-2)(x+2)}$\nThe bottom bans 2 and $-2$.\n$\\frac{x-3}{x+2}$, $x\\ne-2,\\ 2$',
    },
    {
      id: 'm10-later-2', kind: 'Test a friend’s answer',
      prompt: 'A friend turns $\\frac{x^2+3x}{x^2-9}$ into $\\frac{3x}{-9}$ by crossing out both $x^2$. What does the original really give at $x=1$? Find the correct short version, $\\frac{x}{x-\\square}$, and the banned number that you can’t see in it.',
      parts: [{ label: 'Original at $x=1$', value: -0.5 }, { label: 'Number in the box', value: 3 }, { label: 'Hidden banned number', value: -3 }],
      slip: 'Factor both parts. Something in brackets is shared, and it bans a number on its way out.',
      solution: 'At $x=1$: $\\frac{1+3}{1-9}=\\frac{4}{-8}=-0.5$. The friend’s version gives $-\\frac13$.\n$\\frac{x(x+3)}{(x-3)(x+3)}=\\frac{x}{x-3}$\n$x+3$ cancelled, but it still bans $-3$.',
    },
    {
      id: 'm10-later-3', kind: 'How fast?',
      prompt: 'A car travels $x^2+5x$ km in $\\frac{x+5}{2}$ hours. Speed is distance divided by time. Write the speed as $\\square x$. How fast is that when $x=30$?',
      parts: [{ label: 'Number in the box', value: 2 }, { label: 'Speed at $x=30$ (km/h)', value: 60 }],
      slip: 'Dividing by a fraction means multiplying by it upside down. Factor the distance first.',
      solution: '$x(x+5)\\div\\frac{x+5}{2}=x(x+5)\\times\\frac{2}{x+5}$\n$x+5$ cancels and leaves $2x$.\nAt $x=30$ the speed is 60 km/h.',
    },
  ],
  from: ['mcr-10-review-u2b'],
};
