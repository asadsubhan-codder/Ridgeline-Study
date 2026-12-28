import type { Step } from '../types';

export const m19: Step = {
  id: 'm19', subject: 'math', fills: ['m19'], minutes: 29,
  title: 'Stretch and slide a wave',
  idea: 'In y = a sin(k(x − d)) + c each letter has one job: how far it swings, how fast it repeats, where it starts and where the middle is.',
  guess: {
    prompt: 'One wave of y = sin x is 360° long. How long is one wave of y = sin 2x?',
    options: ['720°', '360°', '180°'], answer: '180°',
    reveal: 'The bracket runs twice as fast as x. By the time x is 180°, the bracket has already gone through all 360°. One wave is always 360° divided by the number in front of x.',
  },
  scene: { type: 'sinefit' },
  touch: {
    ask: 'The dashed wave is y = sin x. Move one slider at a time and see which part of the wave changes.',
    saw: 'a is the swing. c lifts the middle. d slides the wave to the right. k is the odd one: a bigger k makes the wave shorter, because one wave is 360° ÷ k. A minus on a turns the wave upside down.',
  },
  problems: [
    {
      first: {
        id: 'm19-read', kind: 'Read it straight off',
        prompt: 'For $y=3\\sin\\left(2(x-30^\\circ)\\right)+1$, find the amplitude, the period and the highest value. Then find the first $x$ after $0^\\circ$ where the wave goes up through its axis.',
        start: ['Match the letters: $a=3$, $k=2$, $d=30^\\circ$, $c=1$.', 'One wave is $360^\\circ\\div k$.'],
        parts: [{ label: 'Amplitude', value: 3 }, { label: 'Period (degrees)', value: 180 }, { label: 'Highest value', value: 4 }, { label: 'First goes up through the axis at (degrees)', value: 30 }],
        slip: 'The swing starts from the axis at 1, not from 0. And sine goes up through its axis where the bracket is 0.',
        solution: 'Amplitude 3. Period: $360^\\circ\\div2=180^\\circ$.\nHighest: $1+3=4$.\nSine starts a wave where its bracket is 0: $x-30^\\circ=0$, so $x=30^\\circ$.',
      },
      again: {
        id: 'm19-read-b', kind: 'Upside down',
        prompt: 'For $y=-2\\cos(3x)+5$, find the period. $\\cos0^\\circ=1$, so what is $y$ at $x=0^\\circ$? Is that the top or the bottom of the wave?',
        parts: [{ label: 'Period (degrees)', value: 120 }, { label: '$y$ at $x=0^\\circ$', value: 3 }, { label: 'It is the', options: ['top', 'bottom', 'middle'], value: 'bottom' }],
        slip: 'Work out −2 × 1 + 5. Then compare it with the axis at 5.',
        solution: 'Period: $360^\\circ\\div3=120^\\circ$\n$y=-2(1)+5=3$\nThe wave goes from $5-2=3$ to $5+2=7$, so 3 is the bottom. The minus turned the cosine upside down.',
      },
    },
    {
      first: {
        id: 'm19-factor', kind: 'Take the number out first',
        prompt: 'The slide in $y=4\\sin(3x+60^\\circ)-1$ is not 60. Write the inside as $3(x+\\square)$. Then give the slide, the period and the lowest value.',
        parts: [{ label: 'Number in the box (degrees)', value: 20 }, { label: 'It slides', options: ['left', 'right'], value: 'left' }, { label: 'Period (degrees)', value: 120 }, { label: 'Lowest value', value: -5 }],
        slip: 'The 3 has to come out of both parts: 3x and 60°. And plus inside the bracket goes the other way from how it looks.',
        solution: '$3x+60^\\circ=3(x+20^\\circ)$, so it slides $20^\\circ$ to the left.\nPeriod: $360^\\circ\\div3=120^\\circ$\nLowest: $-1-4=-5$\nCheck the slide: at $x=-20^\\circ$ the inside is $-60^\\circ+60^\\circ=0^\\circ$, where a sine wave starts.',
      },
      again: {
        id: 'm19-factor-b', kind: 'A number smaller than 1',
        prompt: 'For $y=\\sin\\left(\\tfrac12x-45^\\circ\\right)$, write the inside as $\\tfrac12(x-\\square)$. Then find the period.',
        parts: [{ label: 'Number in the box (degrees)', value: 90 }, { label: 'Period (degrees)', value: 720 }],
        slip: 'Half of what is 45°? And dividing by a half makes the period longer, not shorter.',
        solution: '$\\tfrac12\\times90^\\circ=45^\\circ$, so the inside is $\\tfrac12(x-90^\\circ)$. It slides $90^\\circ$ to the right.\nPeriod: $360^\\circ\\div\\tfrac12=720^\\circ$. The wave runs half as fast, so it is twice as long.',
      },
    },
    {
      first: {
        id: 'm19-point', kind: 'Move one point of the wave',
        prompt: 'The top of $y=\\sin x$ at $(90^\\circ,1)$ moves when you draw $y=-5\\sin\\left(2(x+10^\\circ)\\right)+3$. Where does it go? What is it on the new wave?',
        parts: [{ label: 'New $x$ (degrees)', value: 35 }, { label: 'New $y$', value: -2 }, { label: 'On the new wave it is a', options: ['top', 'bottom', 'crossing of the axis'], value: 'bottom' }],
        slip: 'Same as any function: the bracket has to equal the old 90°, and the old height 1 goes through the outside.',
        solution: '$2(x+10^\\circ)=90^\\circ$, so $x+10^\\circ=45^\\circ$ and $x=35^\\circ$.\n$y=-5(1)+3=-2$\nThe new wave goes from $3-5=-2$ to $3+5=8$, so the old top is now a bottom.',
      },
      again: {
        id: 'm19-point-b', kind: 'From the picture to the letters',
        prompt: 'The wave $y=a\\sin(kx)+c$ goes between 2 and 10, and one wave is $60^\\circ$ long. $a$ is positive. Find $a$, $k$ and $c$.',
        parts: [{ label: '$a$', value: 4 }, { label: '$k$', value: 6 }, { label: '$c$', value: 6 }],
        slip: 'c is the middle and a is the swing. For k, ask how many of these waves fit into 360°.',
        solution: '$c=\\frac{2+10}{2}=6$ and $a=10-6=4$.\n$360\\div60=6$ waves fit into a full turn, so $k=6$.',
      },
    },
  ],
  say: {
    prompt: 'A classmate asks: “2 is bigger than 1, so why is sin 2x shorter than sin x?” Pick the best answer.',
    options: ['The 2 makes the wave half as high', 'The bracket gets to 360° in half the distance', 'The 2 slides the wave to the left'],
    answer: 'The bracket gets to 360° in half the distance',
    model: 'A wave is finished when its bracket has gone through 360°. In sin 2x the bracket grows twice as fast, so that takes only 180°. A bigger k means a faster wave, and a faster wave is a shorter one: 360° ÷ k.',
  },
  done: 'You can read a wave from its equation, slide and all.',
  next: 'Next in Math: sine and cosine past 90 degrees, where no right triangle fits.',
  later: [
    {
      id: 'm19-later-1', kind: 'What is your first line?',
      prompt: 'You want the slide of $y=5\\cos(4x-80^\\circ)$. Pick your first line, then give the slide to the right and the period.',
      parts: [{ label: 'First line', options: ['4(x − 80°)', '4(x − 20°)', '4x − 20°'], value: '4(x − 20°)' }, { label: 'Slide (degrees)', value: 20 }, { label: 'Period (degrees)', value: 90 }],
      slip: 'Multiply your line back out. It has to give 4x − 80° again.',
      solution: '$4x-80^\\circ=4(x-20^\\circ)$, so it slides $20^\\circ$ to the right.\nPeriod: $360^\\circ\\div4=90^\\circ$',
    },
    {
      id: 'm19-later-2', kind: 'Where is the first top?',
      prompt: 'Find the first top after $0^\\circ$ on $y=2\\sin(x-50^\\circ)+7$.',
      parts: [{ label: '$x$ (degrees)', value: 140 }, { label: '$y$', value: 9 }],
      slip: 'Sine is at its top when the bracket is 90°.',
      solution: '$x-50^\\circ=90^\\circ$, so $x=140^\\circ$.\n$y=2(1)+7=9$',
    },
    {
      id: 'm19-later-3', kind: 'Two names, one wave',
      prompt: '$y=-\\sin x$ is the sine wave upside down. It is also $y=\\sin(x-\\square)$, the sine wave slid to the right. What is the smallest slide that works? And which of these is the same wave as $y=\\cos x$?',
      parts: [{ label: 'Slide (degrees)', value: 180 }, { label: 'Same as $\\cos x$', options: ['sin(x − 90°)', 'sin(x + 90°)', 'sin(x + 180°)'], value: 'sin(x + 90°)' }],
      slip: 'How far do you slide a wave until its bottoms sit where its tops were?',
      solution: 'Half a wave turns tops into bottoms, and half of $360^\\circ$ is $180^\\circ$: $-\\sin x=\\sin(x-180^\\circ)$.\nAt $x=0^\\circ$ cosine is 1, and $\\sin(0^\\circ+90^\\circ)=1$ too. So $\\cos x=\\sin(x+90^\\circ)$.',
    },
  ],
  from: ['mcr-05-transformations', 'mcr-06-sketching'],
};
