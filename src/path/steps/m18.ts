import type { Step } from '../types';

export const m18: Step = {
  id: 'm18', subject: 'math', fills: ['m18'], minutes: 30,
  title: 'Turn a spinning wheel into a wave',
  idea: 'Draw the height of a turning wheel over time and you get a wave with a middle, a swing and a time for one turn.',
  guess: {
    prompt: 'A seat on a big wheel goes between 2 metres and 18 metres high. One full turn takes 40 seconds. Right now it is at the very top. Where is it 20 seconds from now?',
    options: ['At the bottom', 'Halfway down', 'Back at the top'], answer: 'At the bottom',
    reveal: '20 seconds is half a turn, and half a turn from the top is the bottom. You never needed the shape of the graph, only how long one turn takes.',
  },
  scene: { type: 'unroll' },
  touch: {
    ask: 'Turn the wheel past one full turn. Watch its height draw itself on the right.',
    saw: 'After 360° the wave starts over, so its period is 360°. The middle line is called the axis. The wave goes 1 above it and 1 below, so its amplitude is 1. This is y = sin x. It starts in the middle, going up.',
  },
  clip: { id: 's4cLM0l1gd4', title: 'Middle line, amplitude and period', author: 'Khan Academy', start: 0, end: 298, look: 'how he finds the middle line first, then the swing, then how long it takes to repeat. He says “midline”. Your class says “axis”.' },
  problems: [
    {
      first: {
        id: 'm18-read', kind: 'Three numbers describe it',
        prompt: 'The highest points of a wave are at 7 and the lowest at $-1$. One top is at $x=30^\\circ$ and the next top is at $x=150^\\circ$. Find the axis, the amplitude and the period.',
        start: ['The axis is halfway between the top and the bottom.', 'The amplitude is from the axis to the top, not from the bottom to the top.'],
        parts: [{ label: 'Axis: $y=$', value: 3 }, { label: 'Amplitude', value: 4 }, { label: 'Period (degrees)', value: 120 }],
        slip: 'Halfway means add the two heights and divide by 2. The period is the distance from one top to the next one.',
        solution: 'Axis: $\\frac{7+(-1)}{2}=3$\nAmplitude: $7-3=4$. Check the other side: $3-4=-1$.\nPeriod: $150^\\circ-30^\\circ=120^\\circ$, from one top to the next.',
      },
      again: {
        id: 'm18-read-b', kind: 'You only see half a turn',
        prompt: 'A seat is at its lowest, 2 m, after 5 seconds. It gets to its highest, 18 m, after 17 seconds. How long is a full turn? What are the axis and the amplitude?',
        parts: [{ label: 'Period (s)', value: 24 }, { label: 'Axis: $y=$', value: 10 }, { label: 'Amplitude', value: 8 }],
        slip: 'From the bottom to the top is only half of a turn.',
        solution: 'Bottom to top: $17-5=12$ seconds. That is half a turn, so the period is 24 seconds.\nAxis: $\\frac{2+18}{2}=10$\nAmplitude: $18-10=8$',
      },
    },
    {
      first: {
        id: 'm18-repeat', kind: 'Use the repeat',
        prompt: 'The water in a harbour rises and falls like a wave. It is deepest, 5 m, at 2:00 in the morning. The next time it is at its lowest, 1 m, is 8:00 in the morning. How deep is it at 11:00 that morning? How deep is it at 8:00 the next morning?',
        parts: [{ label: 'Period (hours)', value: 12 }, { label: 'Depth at 11:00 (m)', value: 3 }, { label: 'Depth at 8:00 the next morning (m)', value: 1 }],
        slip: 'From deepest to lowest is half a period. 11:00 is halfway from the lowest back to the deepest. The next morning is 24 hours on.',
        solution: 'Deepest to lowest takes 6 hours, so the period is 12 hours.\nLowest at 8:00, deepest again at 14:00. 11:00 is halfway between, on the axis: $\\frac{5+1}{2}=3$ m.\n24 hours is exactly 2 periods, so 8:00 the next morning is the same as 8:00 today: 1 m.',
      },
      again: {
        id: 'm18-repeat-b', kind: 'Jump whole periods',
        prompt: 'A function repeats every 8. You know that $f(3)=11$ and $f(6)=-2$. Find $f(27)$ and $f(-2)$.',
        parts: [{ label: '$f(27)$', value: 11 }, { label: '$f(-2)$', value: -2 }],
        slip: 'Take away 8 as often as you like, or add 8. The answer never changes.',
        solution: '$27-8-8-8=3$, so $f(27)=f(3)=11$.\n$-2+8=6$, so $f(-2)=f(6)=-2$.',
      },
    },
    {
      first: {
        id: 'm18-cos', kind: 'The same wave, a different start',
        prompt: '$y=\\sin x$ starts on the axis and goes up. $y=\\cos x$ is the same wave, but it starts at the top. Sketch $y=\\cos x$ from $0^\\circ$ to $360^\\circ$. Where does it first cross the axis? Where is it lowest? Then finish this: $\\cos x=\\sin(x+\\square)$.',
        parts: [{ label: 'First crosses the axis at (degrees)', value: 90 }, { label: 'Lowest at (degrees)', value: 180 }, { label: 'Number in the box (degrees)', value: 90 }],
        slip: 'Split 360° into four equal steps: top, axis, bottom, axis, top. Then ask where the sine wave is at its top.',
        solution: 'Each quarter of the wave is $90^\\circ$: top at $0^\\circ$, axis at $90^\\circ$, bottom at $180^\\circ$, axis at $270^\\circ$, top at $360^\\circ$.\nSine gets to its top at $90^\\circ$. Cosine is already there at $0^\\circ$, so it is $90^\\circ$ ahead: $\\cos x=\\sin(x+90^\\circ)$.',
      },
      again: {
        id: 'm18-cos-b', kind: 'Where the two meet',
        prompt: 'Sketch $y=\\sin x$ and $y=\\cos x$ on one graph from $0^\\circ$ to $360^\\circ$. They cross twice. Where? How many times do they cross from $0^\\circ$ to $720^\\circ$?',
        parts: [{ label: 'First crossing (degrees)', value: 45 }, { label: 'Second crossing (degrees)', value: 225 }, { label: 'Crossings from 0° to 720°', value: 4 }],
        slip: 'The height and the distance across are equal when the arm is exactly between the two axes. That happens once up right and once down left.',
        solution: 'On the circle, sine is the height and cosine is the distance across. They are equal at $45^\\circ$, and at $225^\\circ$, where both are negative.\n$720^\\circ$ is two full turns, so they cross $2\\times2=4$ times.',
      },
    },
  ],
  say: {
    prompt: 'A classmate says: “It goes from 4 up to 10, so the amplitude is 6.” Pick the best answer.',
    options: ['It is 3, because you measure from the middle', 'It is 7, because that is where the middle is', 'It is 10, because that is the highest point'],
    answer: 'It is 3, because you measure from the middle',
    model: 'The middle of 4 and 10 is 7, so the axis is y = 7. The wave goes 3 above it and 3 below it. That swing, 3, is the amplitude. The 6 is the whole height from bottom to top, which is two swings.',
  },
  done: 'You can look at any wave and say its axis, amplitude and period.',
  next: 'Next in Math: stretch the wave and slide it.',
  later: [
    {
      id: 'm18-later-1', kind: 'What is your first line?',
      prompt: 'A wave goes between $-4$ and 12. Pick the first line that finds its axis. Then give the axis and the amplitude.',
      parts: [{ label: 'First line', options: ['(12 − (−4)) ÷ 2', '(12 + (−4)) ÷ 2', '12 − 4'], value: '(12 + (−4)) ÷ 2' }, { label: 'Axis: $y=$', value: 4 }, { label: 'Amplitude', value: 8 }],
      slip: 'The middle of two numbers is their sum divided by 2. Half of the difference gives you the other thing.',
      solution: 'Axis: $\\frac{12+(-4)}{2}=4$\nAmplitude: $12-4=8$, or half of the difference: $\\frac{12-(-4)}{2}=8$',
    },
    {
      id: 'm18-later-2', kind: 'Build it back up',
      prompt: 'A wave has its axis at $y=-2$, an amplitude of 5 and a period of $90^\\circ$. What are its lowest and highest values? How many full waves fit from $0^\\circ$ to $360^\\circ$?',
      parts: [{ label: 'Lowest', value: -7 }, { label: 'Highest', value: 3 }, { label: 'Full waves', value: 4 }],
      slip: 'Start on the axis and swing 5 down, then 5 up.',
      solution: '$-2-5=-7$ and $-2+5=3$. The range is $-7\\le y\\le3$.\n$360\\div90=4$ full waves.',
    },
    {
      id: 'm18-later-3', kind: 'Does it really repeat?',
      prompt: 'Two things go up and down. A dropped ball bounces, and each bounce is lower than the last. A traffic light runs through the same 50 seconds again and again. Which one is periodic? The light turns green at 30 seconds. When is it doing the very same thing for the first time after 200 seconds?',
      parts: [{ label: 'Periodic', options: ['the ball', 'the light', 'both of them'], value: 'the light' }, { label: 'Time (s)', value: 230 }],
      slip: 'Periodic means exactly the same again, not only up and down again.',
      solution: 'The bounces change, so the ball isn’t periodic. The light does exactly the same every 50 seconds.\n30, 80, 130, 180, 230. The first one after 200 is 230 seconds.',
    },
  ],
  from: ['mcr-02-sin-cos', 'mcr-03-interpreting'],
};
