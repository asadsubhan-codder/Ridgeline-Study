import type { Step } from '../types';

export const m16: Step = {
  id: 'm16', subject: 'math', fills: ['m16'], minutes: 28,
  title: 'Join two fractions and find where the graph breaks',
  idea: 'The bottom runs everything: the bottoms must match before you add, and wherever the bottom is 0 the graph breaks.',
  guess: {
    prompt: 'A shop prints shirts for your club. It charges 60 dollars to set up, plus 8 dollars for each shirt. You order more and more of them. What happens to the average price of one shirt?',
    options: ['It drops toward 0', 'It stays the same', 'It drops toward 8'], answer: 'It drops toward 8',
    reveal: 'Every shirt still costs 8, and the 60 is shared by so many shirts that it hardly counts. As a graph, (60 + 8x) ÷ x levels off at 8, because far out only 8x ÷ x matters.',
  },
  scene: { type: 'hole', holeAt: 1, wallAt: -2 },
  touch: {
    ask: 'The bottom of this fraction has the factors x − 1 and x + 2. Only x − 1 is on top too. Slide the point to x = 1, then to x = −2. What is different?',
    saw: 'Both numbers are banned. At 1 the factor cancels, so one dot is missing and the curve carries on. At −2 nothing cancels. The bottom gets close to 0 and the top doesn’t, so the curve shoots off along a wall.',
  },
  clip: { id: 'ROWFur4UrHs', title: 'A hole or a wall?', author: 'Brian McLogan', start: 79, end: 119, look: 'which factor divides out and which one stays.' },
  problems: [
    {
      first: {
        id: 'm16-match', kind: 'Make the bottoms match',
        prompt: 'Write $\\frac{5}{x+2}-\\frac{3}{x-4}$ as one fraction, $\\frac{ax+b}{(x+2)(x-4)}$. Where are the two walls of its graph?',
        start: ['Multiply the first fraction by $\\frac{x-4}{x-4}$ and the second by $\\frac{x+2}{x+2}$. That is multiplying by 1, so nothing changes in value.', 'Now they share a bottom: $\\frac{5(x-4)-3(x+2)}{(x+2)(x-4)}$.'],
        parts: [{ label: '$a$', value: 2 }, { label: '$b$', value: -26 }, { label: 'Left wall, $x=$', value: -2 }, { label: 'Right wall, $x=$', value: 4 }],
        slip: 'The minus belongs to all of 3(x + 2), so that part is −3x − 6.',
        solution: '$5(x-4)-3(x+2)=5x-20-3x-6=2x-26$\nThe top isn’t 0 at $-2$ or at 4, so nothing cancels and both are walls.\nCheck at $x=0$: $\\frac52+\\frac34=\\frac{13}{4}$, and $\\frac{-26}{-8}=\\frac{13}{4}$.',
      },
      again: {
        id: 'm16-match-b', kind: 'Catch it with a number',
        prompt: 'A friend works out $\\frac2x+\\frac{3}{x+1}$ by adding the tops and adding the bottoms, and gets $\\frac{5}{2x+1}$. Put $x=1$ into the question and into the friend’s answer. Then find the right one, $\\frac{ax+b}{x(x+1)}$.',
        parts: [{ label: 'The question at $x=1$', value: 3.5 }, { label: '$a$', value: 5 }, { label: '$b$', value: 2 }],
        slip: 'Give both fractions the bottom x(x + 1). The 2 gets multiplied by x + 1, and the 3 by x.',
        solution: '$\\frac21+\\frac32=3.5$, and the friend’s answer gives $\\frac53$. They don’t match, so it’s wrong.\n$\\frac{2(x+1)}{x(x+1)}+\\frac{3x}{x(x+1)}=\\frac{5x+2}{x(x+1)}$\nCheck at $x=1$: $\\frac72=3.5$',
      },
    },
    {
      first: {
        id: 'm16-graph', kind: 'Read the whole graph',
        prompt: 'Factor $y=\\frac{4x^2-4x-8}{x^2+x-6}$ and sketch its graph. Find the missing dot and the wall. Then find the height where it levels off, far to the right. (Try $x=1000$ and round to a whole number.)',
        start: ['The graph crosses the $x$-axis where the top of the short version is 0.'],
        parts: [{ label: 'Missing dot at $x=$', value: 2 }, { label: 'Height of the missing dot', value: 2.4 }, { label: 'Wall at $x=$', value: -3 }, { label: 'It levels off at $y=$', value: 4 }],
        slip: 'A factor that cancels leaves a missing dot. A factor that stays on the bottom makes a wall. For the height of the dot, put its x into the short version.',
        solution: '$\\frac{4(x-2)(x+1)}{(x+3)(x-2)}=\\frac{4(x+1)}{x+3}$\n$x-2$ cancels: the dot at $x=2$ is missing, and its height is $\\frac{4(3)}{5}=2.4$.\n$x+3$ stays: a wall at $x=-3$.\nFar out, the $x^2$ terms are so big that the rest hardly counts, and $4x^2\\div x^2=4$.\nOn a test, the dot is a hole at $(2,\\ 2.4)$. The wall is the vertical asymptote $x=-3$. The level is the horizontal asymptote $y=4$.',
      },
      again: {
        id: 'm16-graph-b', kind: 'Build one yourself',
        prompt: 'Build a rule for this graph: a dot is missing at $x=3$, there is a wall at $x=-1$, and it crosses the $x$-axis at $-2$. Use $y=\\frac{(x-p)(x+q)}{(x-p)(x+r)}$. How high is the missing dot?',
        parts: [{ label: '$p$', value: 3 }, { label: '$q$', value: 2 }, { label: '$r$', value: 1 }, { label: 'Height of the missing dot', value: 1.25 }],
        slip: 'The factor for the missing dot is on the top and the bottom. The factor for the wall is only on the bottom. Where the graph crosses the axis, the top is 0.',
        solution: '$x-3$ is on the top and the bottom, so it cancels and leaves a missing dot.\n$x+1$ is only on the bottom: a wall at $-1$.\n$x+2$ makes the top 0 at $-2$.\n$y=\\frac{(x-3)(x+2)}{(x-3)(x+1)}$, and at 3 the short version gives $\\frac54=1.25$.',
      },
    },
    {
      first: {
        id: 'm16-both', kind: 'Add, then look again',
        prompt: 'Write $\\frac{4}{x^2-4}+\\frac{1}{2-x}$ as one fraction and cancel all you can. It ends up as $\\frac{\\square}{x+2}$. Then find the missing dot and the wall of its graph.',
        parts: [{ label: 'Number on top', value: -1 }, { label: 'Missing dot at $x=$', value: 2 }, { label: 'Height of the missing dot', value: -0.25 }, { label: 'Wall at $x=$', value: -2 }],
        slip: '2 − x is −(x − 2), so the second fraction is the same as −1 over x − 2. Then give it the bottom (x − 2)(x + 2).',
        solution: '$\\frac{4}{(x-2)(x+2)}-\\frac{1}{x-2}=\\frac{4-(x+2)}{(x-2)(x+2)}=\\frac{2-x}{(x-2)(x+2)}$\n$2-x$ is $-(x-2)$, so $x-2$ cancels and leaves $\\frac{-1}{x+2}$.\nThe dot is missing at $x=2$, at a height of $\\frac{-1}{4}=-0.25$. The wall is at $x=-2$.\nCheck at $x=3$: $\\frac45-1=-\\frac15$, and $\\frac{-1}{3+2}$ matches.',
      },
      again: {
        id: 'm16-both-b', kind: 'Opposite bottoms',
        prompt: 'Put $x=5$ into $x-2$ and into $2-x$, and compare. Then write $\\frac{x+5}{x-2}+\\frac{2x-1}{2-x}$ as $\\frac{ax+b}{x-2}$.',
        parts: [{ label: '$2-x$ at $x=5$', value: -3 }, { label: '$a$', value: -1 }, { label: '$b$', value: 6 }],
        slip: 'Same size, other sign. So when you turn 2 − x into x − 2, the + in front becomes a −, and it reaches the whole top.',
        solution: '$x-2=3$ and $2-x=-3$, so $\\frac{2x-1}{2-x}=-\\frac{2x-1}{x-2}$.\n$\\frac{x+5-(2x-1)}{x-2}=\\frac{-x+6}{x-2}$\nThe minus turns $-1$ into $+1$.\nCheck at $x=5$: $\\frac{10}{3}-3=\\frac13$, and $\\frac{-5+6}{3}=\\frac13$.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “Two numbers are banned. How do I know which one is a hole and which one is an asymptote?” Pick the best answer.',
    options: ['The smaller one is the hole, the larger one the asymptote', 'If the top is 0 there as well, it’s an asymptote', 'If its factor cancels it’s a hole, and if it stays it’s an asymptote'],
    answer: 'If its factor cancels it’s a hole, and if it stays it’s an asymptote',
    model: 'Factor the top and the bottom first. If the factor cancels, the graph is fine all around that number and only one point is missing, so it’s a hole. If the factor stays on the bottom, the bottom gets close to 0 and y shoots off, so it’s a vertical asymptote.',
  },
  done: 'You can put two fractions together and say exactly where the graph breaks.',
  next: 'Next in Math: triangles with no right angle, and how to choose the law that opens them.',
  later: [
    {
      id: 'm16-later-1', kind: 'What is your first line?',
      prompt: 'Write $\\frac3x+\\frac{2}{x-4}$ as one fraction. Pick your first line, then finish it as $\\frac{ax+b}{x(x-4)}$.',
      parts: [
        { label: 'First line', options: ['5, over 2x − 4', '3(x − 4) + 2x, over x(x − 4)', '3x + 2(x − 4), over x(x − 4)'], value: '3(x − 4) + 2x, over x(x − 4)' },
        { label: '$a$', value: 5 }, { label: '$b$', value: -12 },
      ],
      slip: 'Each top gets multiplied by the bottom it was missing. The first one was missing x − 4.',
      solution: '$\\frac{3(x-4)}{x(x-4)}+\\frac{2x}{x(x-4)}$\n$3x-12+2x=5x-12$\nCheck at $x=5$: $\\frac35+2=\\frac{13}{5}$, and $\\frac{25-12}{5}$ matches.',
    },
    {
      id: 'm16-later-2', kind: 'How many shirts?',
      prompt: 'A shop charges 90 dollars to set up, plus 6 dollars a shirt. For $x$ shirts the average price is $\\frac{90+6x}{x}$ dollars. How many shirts bring it down to 7.50? Which price does it get closer and closer to, but never reach?',
      parts: [{ label: 'Shirts', value: 60 }, { label: 'Never reaches (dollars)', value: 6 }],
      slip: 'Split the fraction: 90 ÷ x, plus 6. The first part shrinks as x grows, but it is never 0.',
      solution: '$\\frac{90}{x}+6=7.5$, so $\\frac{90}{x}=1.5$ and $x=60$.\n$\\frac{90}{x}$ gets close to 0 and never gets there, so the price stays above 6.\nThe graph has the horizontal asymptote $y=6$.',
    },
    {
      id: 'm16-later-3', kind: 'Is there really a wall?',
      prompt: 'A friend says that $y=\\frac{x+3}{x^2+9}$ has a wall at $x=-3$. What is the bottom at $x=-3$? How many walls does the graph have? Where does it cross the $x$-axis?',
      parts: [{ label: 'Bottom at $x=-3$', value: 18 }, { label: 'Walls', value: 0 }, { label: 'Crosses at $x=$', value: -3 }],
      slip: 'A wall needs the bottom to be 0. Is there any x that makes x² + 9 equal to 0?',
      solution: '$(-3)^2+9=18$, not 0.\n$x^2$ is never negative, so the bottom is always 9 or more. There is no wall and no hole.\nThe graph crosses where the top is 0, at $x=-3$.\n$x^2+9$ doesn’t factor. Only $x^2-9$ does.',
    },
  ],
  from: ['mcr-10-review-u2b'],
};
